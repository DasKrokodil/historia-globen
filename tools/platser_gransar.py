#!/usr/bin/env python3
"""Hämtar dagens gräns för platserna i data/platser.json ur Natural Earth (public domain) och skriver dem som GeoJSON i
platsens fält boundary.geometry (#579): länder ur 1:50m admin 0 via world-atlas 2.0.2, län och delstater ur 1:10m admin 1 (#1159).

Körs för hand: python3 tools/platser_gransar.py
Ett land väljs med ISO 3166-1 numeriskt id (boundary.ne), eller KOS för Kosovos namngivna polygon utan id. Polygoner vars första punkt ligger i en ruta i boundary.exclude ([väst, syd, öst, nord]) tas bort; Natural Earth
räknar Tokelau till Nya Zeeland, men Tokelau ingår inte i konturen (beslut 2026-11-10 i #579). Koordinaterna avrundas till två decimaler (cirka 1 km) och polygoner med färre än
fyra punkter tas bort.
Sammanslagna regioner (#3760): python3 tools/platser_gransar.py --region=ITA:Lazio ne_10m_admin_1_states_provinces.geojson
skriver en GeoJSON-geometri till standardutmatningen utan att ändra platser.json. Kräver Shapely 2.
Ett län eller en delstat väljs med adm1_code (boundary.admin1, till exempel SWE-3429 för Skåne län) ur Natural Earth 1:10m admin 1
version 5.1.2; koordinaterna avrundas där till tre decimaler (cirka 100 m). Filen är cirka 40 MB; en nedladdad kopia kan ges som
argument: python3 tools/platser_gransar.py ne_10m_admin_1_states_provinces.geojson
En sammanslagen region (#4768) skrivs som LAND:region i samma fält (boundary.admin1, till exempel ITA:Lazio) och måste finnas i REGION_COUNTS.
Ett landskap (#1847, beslut 2026-11-27) väljs med namnet i boundary.landskap (till exempel "Uppland") ur svenska-landskap.geo.json i
perliedman/svenska-landskap (Lantmäteriets Distriktsindelning, CC0), fastlåst till en commit (LANDSKAP_URL); filen är cirka 1 MB och en
nedladdad kopia kan ges med --landskap=<fil>. Landskapet klipps mot Natural Earth 1:10m (data/land-10m.json, public domain),
förenklas till LANDSKAP_FORENKLA grader och avrundas till tre decimaler; delar mindre än LANDSKAP_MIN_DEL grader² tas bort.
Kör bara de platser som anges med --plats=<id>[,<id>] (annars alla); övriga platser rörs inte. Kräver shapely, som de andra verktygen.
Ett land som saknas i 50m-filen (Tuvalu), eller saknar öar där (BARA_10M: Tonga, #4448), läses i stället ur 1:10m i samma paket.
Ringar som korsar datumlinjen (±180°, till exempel Ryssland och Fiji) delas vid 180° med nya sömpunkter, så att varje delring ligger
på ena sidan och ingen ring har ett hopp större än 180° i längdgrad (#1268). Delningen är data: schemat är oförändrat, och
js/place-geo.js och scripts/validate-site.py skyddar ändå mot en ring som hoppar.
Grannländerna (#1449): för varje plats skrivs också boundary.neighbours, polygonerna för alla andra länder i Natural Earth admin 0
(1:50m, via world-atlas) som kommer inom boundary.neighbourKm (30 km) från platsens gräns, klippta till rutor runt gränsen (clip_neighbours).
placeEvents() i js/place-geo.js räknar en punkt inne i en av dem som utanför platsen, också inom kustmarginalen på 20 km: en punkt
på land hör bara till landet den ligger i, och marginalen hjälper bara punkter som hamnat i havet av kustens skull. Platsens eget land
är inte med (för Skåne är det Sverige). För admin1 klipps också grannregionerna i samma land ur Natural Earth 1:10m (#3751)."""
import contextlib, io, json, math, re, sys, urllib.request
from pathlib import Path

URL = 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-50m.json'
# Reserv: ett land som saknas i 50m-filen (hittills bara Tuvalu, ISO 798) läses ur samma paket i 1:10m. Ingen ny datakälla.
URL_10M = 'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-10m.json'
# Länder vars 50m-polygoner saknar öar som har händelser, och därför läses ur 1:10m: Tonga, där 50m saknar Haʻapai (#4448), och
# Kiribati (Phoenixöarna), Belize (revet), Palau (Eil Malk), Seychellerna (Aldabra) och Marshallöarna (Bikini) (#4574). De två sista har
# boundary.frameExclude, så att de avlägsna öarna räknas men inte styr platskartans ram.
# Italien saknar Egadiska öarna, Australien Houtman Abrolhos och Rottnest (Wadjemup) och Japan Kōzushima i 50m, så händelser där räknades
# till regionen men inte till landet (#4786).
BARA_10M = {'776', '296', '084', '585', '690', '584', '380', '036', '392'}
# Län och delstater (boundary.admin1 = adm1_code): Natural Earth 1:10m admin 1, version 5.1.2, public domain.
# Skåne finns bara i 1:10m. Koordinaterna avrundas till tre decimaler (cirka 100 m).
ADMIN1_URL = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_10m_admin_1_states_provinces.geojson'
# Landskap (#1847): Lantmäteriets Distriktsindelning (CC0) sammanslagen till landskap av Per Liedman (CC0 enligt repots README), den oklippta
# filen, fastlåst till commit 64f033e (2022-03-22). Klipps mot data/land-10m.json (Natural Earth 1:10m, public domain).
LANDSKAP_URL = ('https://raw.githubusercontent.com/perliedman/svenska-landskap/'
                '64f033ea4cab359d6810e27b221ca6b7f10ce649/svenska-landskap.geo.json')
LANDSKAP_FORENKLA = 0.001   # grader (cirka 100 m), samma ordning som avrundningen till tre decimaler
LANDSKAP_MIN_DEL = 0.0005   # grader² (cirka 3,5 km²): mindre öar och skär tas bort ur konturen
# Grannländerna (#1449): delarna av andra länders polygoner som ligger inom så här många km från platsens gräns. Måste vara minst
# COAST_MARGIN_KM i js/place-geo.js (20 km), eftersom bara punkter inom marginalen prövas mot dem; 10 km extra för det platta
# närmevärdet och avrundningen. tests/place-geo.test.mjs kontrollerar att fältet boundary.neighbourKm är minst marginalen.
NEIGHBOUR_KM = 30
# Länder utan id i world-atlas som får ett eget id i grannlistan (#2782): Kosovo har ADM0_A3 KOS i Natural Earth (ISO_N3 är −99).
NE_UTAN_ID = {'Kosovo': 'KOS'}
# Gränsen delas i bitar som är högst så här många grader stora, och varje bit får en ruta runt sig (border_windows).
CHUNK_DEG = 2.0
FILE = Path(__file__).resolve().parent.parent / 'data' / 'platser.json'


def decode(topo):
    sx, sy = topo['transform']['scale']
    tx, ty = topo['transform']['translate']
    arcs = []
    for arc in topo['arcs']:
        x = y = 0
        pts = []
        for dx, dy in arc:
            x += dx; y += dy
            pts.append([x * sx + tx, y * sy + ty])
        arcs.append(pts)
    return arcs


def krim_till_ukraina(topo):
    """Följ kartbeslutets fall 1 även för landskorten och deras grannar (#1843).
    I world-atlas 2.0.2 består halvön av den gemensamma landbågen (282 baklänges)
    och kustbågen (639). Ersätt landbågen med kusten i Ukrainas ytterring.
    """
    lander = topo['objects']['countries']['geometries']
    ukraina = next(g for g in lander if g.get('id') == '804')
    ryssland = next(g for g in lander if g.get('id') == '643')
    fastlandet = ukraina['arcs'][0][0]
    halvon = [[~282, 639]]
    if fastlandet.count(282) != 1 or halvon not in ryssland['arcs']:
        raise ValueError('Kontrollera Krims kust och landgräns i world-atlas')
    fastlandet[fastlandet.index(282)] = 639
    ryssland['arcs'].remove(halvon)


def norra_cypern_till_cypern(topo):
    """Följ kartbeslutets fall 5 även för landskorten och deras grannar (#1832): hela ön räknas som Cypern.
    I world-atlas 2.0.2 är N. Cyprus (utan id) ringen [1449, 1450] och Cyprus (196) ringen [~1449, 1451],
    där båge 1449 är den gemensamma gränsen. Ta bort den och slå ihop ringarna till [1450, 1451], och ta
    bort N. Cyprus ur listan så att den inte blir en egen granne.
    """
    lander = topo['objects']['countries']['geometries']
    norr = next(g for g in lander if g.get('properties', {}).get('name') == 'N. Cyprus')
    cypern = next(g for g in lander if g.get('id') == '196')
    if norr['arcs'] != [[1449, 1450]] or cypern['arcs'] != [[~1449, 1451]]:
        raise ValueError('Kontrollera Cyperns och Norra Cyperns bågar i world-atlas')
    cypern['arcs'] = [[1450, 1451]]
    lander.remove(norr)


def somaliland_till_somalia(topo):
    """Somaliland räknas till Somalia (DasKrokodils beslut 2026-12-11, fall 13 i docs/omstridda-granser.md): Sverige erkänner
    inte Somaliland som eget land, och kortet följer de erkända gränserna, som för Abchazien och Nagorno-Karabach.
    I world-atlas 2.0.2 är Somaliland (utan id) ringen [~442, 444, 445, 446] och Somalia (706) ringen [440, 441, 442, 443],
    där båge 442 är den gemensamma gränsen. Ta bort den och slå ihop ringarna till [440, 441, 444, 445, 446, 443], och ta
    bort Somaliland ur listan så att det inte blir en egen granne till Somalia, Etiopien och Djibouti.
    """
    lander = topo['objects']['countries']['geometries']
    norr = next(g for g in lander if g.get('properties', {}).get('name') == 'Somaliland')
    somalia = next(g for g in lander if g.get('id') == '706')
    if norr['arcs'] != [[~442, 444, 445, 446]] or somalia['arcs'] != [[440, 441, 442, 443]]:
        raise ValueError('Kontrollera Somalias och Somalilands bågar i world-atlas')
    somalia['arcs'] = [[440, 441, 444, 445, 446, 443]]
    lander.remove(norr)


def serbien_donau(arcs):
    """Donausträckan mot Kroatien enligt beslutet i #1836. Övriga gränser följer Natural Earth.
    I world-atlas 2.0.2 går den gemensamma bågen 488 från Bosnien till Ungern, förbi Ilok vid punkt 18.
    Mellan Ilok och trelandsgränsen används de gemensamma brytpunkterna för Republic of Serbia och
    Republic of Croatia år 2024 i Cliopatria v0.2.1 (CC BY 4.0), i samma precision som platskortet.
    Behåll anslutningarna till Natural Earth i båda ändar. Grannpolygonen läser samma båge baklänges.
    """
    delad = arcs[488]
    if [round(v, 2) for v in delad[18]] != [19.33, 45.27] or [round(v, 2) for v in delad[-1]] != [18.91, 45.93]:
        raise ValueError('Donaubågen i world-atlas har ändrats; kontrollera anslutningarna för Serbien')
    donau = [[19.24, 45.30], [19.00, 45.37], [19.00, 45.50], [18.93, 45.56],
             [18.93, 45.63], [18.93, 45.69], [18.85, 45.69], [18.85, 45.76],
             [18.86, 45.82], [18.78, 45.82], [18.78, 45.89]]
    anpassade = arcs.copy()
    anpassade[488] = delad[:19] + donau + [delad[-1]]
    return anpassade


def slovenien_kroatien(arcs):
    """Byt den gemensamma landgränsen mot Cliopatrias linje för 2024 (#1833, #1834)."""
    arc = arcs[472]
    if [[round(x, 2), round(y, 2)] for x, y in (arc[0], arc[-1])] != [[16.52, 46.50], [13.58, 45.52]]:
        raise ValueError('Kontrollera anslutningarna för Slovenien och Kroatien i world-atlas')
    # Republic of Croatia och Republic of Slovenia i Cliopatria v0.2.1 (CC BY 4.0).
    # Anslut linjen till Natural Earths trelandsgräns och kust i varsin ände.
    delad = [[16.10, 46.35], [15.60, 46.22], [15.68, 45.96],
             [15.26, 45.76], [15.26, 45.63], [15.34, 45.63], [15.34, 45.56],
             [14.93, 45.50], [14.45, 45.63], [14.36, 45.50], [13.71, 45.50]]
    anpassade = arcs.copy()
    anpassade[472] = [arc[0], *delad, arc[-1]]
    return anpassade


def olivenza_grans(arcs):
    """Olivenza/Olivença (#1828): byt den lokala sträckan på Spaniens och Portugals gemensamma båge.
    De fyra punkterna kommer ur Kingdom of Spain, kartåret 2024 i Cliopatria v0.2.1 (CC BY 4.0),
    avrundade till kartans två decimaler. Portugals polygon har samma punkter i omvänd ordning.
    """
    # world-atlas 2.0.2: båge 412 går söderifrån mot norr. Behåll Natural Earth på båda sidor om avsnittet.
    arc = arcs[412]
    if [[round(x, 2), round(y, 2)] for x, y in (arc[13], arc[23])] != [[-7.10, 38.18], [-7.00, 39.06]]:
        raise ValueError('Natural Earth: den gemensamma bågen vid Olivenza har ändrats')
    arc[14:23] = [[-7.24, 38.35], [-7.27, 38.67], [-7.12, 38.74], [-6.99, 39.00]]


def ring(arcs, idxs):
    out = []
    for i in idxs:
        pts = arcs[i] if i >= 0 else arcs[~i][::-1]
        out.extend(pts if not out else pts[1:])
    return [[round(x, 2), round(y, 2)] for x, y in out]


def dedupe(r):
    res = [r[0]]
    for p in r[1:]:
        if p != res[-1]:
            res.append(p)
    return res


def unwrap_ring(ring):
    """Vecklar ut en sluten ring så att varje punkt ligger på den längdgrad som är närmast den förra (som traceRing i
    js/layers/area-style.js). Ger None om ringen inte blir sluten, till exempel en ring runt en pol."""
    out, prev = [], None
    for x, y in ring:
        if prev is not None:
            x = x - 360 * round((x - prev) / 360)
        prev = x
        out.append([x, y])
    return out if abs(out[-1][0] - out[0][0]) < 1e-9 and out[-1][1] == out[0][1] else None


def _cross(a, b, bound):
    """Där kanten a-b skär linjen x = bound, med breddgraden avrundad som övriga koordinater."""
    t = (bound - a[0]) / (b[0] - a[0])
    return [bound, round(a[1] + t * (b[1] - a[1]), 2)]


def clip_half(ring, bound, below):
    """Klipper en sluten ring mot halvplanet x <= bound (below) eller x >= bound. Delarna som blir kvar sluts längs linjen:
    skärningspunkterna sorteras på breddgrad och paras ihop (0-1, 2-3 ...), eftersom linjen växelvis ligger inne i och
    utanför en enkel polygon, och varje del som lämnar halvplanet fortsätter vid sin partner. Ger en lista med ringar."""
    inside = (lambda p: p[0] <= bound) if below else (lambda p: p[0] >= bound)
    pts = ring[:-1]
    flags = [inside(p) for p in pts]
    if all(flags):
        return [ring]
    if not any(flags):
        return []
    start = flags.index(False)  # börja utanför, så att varje del har en början och ett slut
    pts = pts[start:] + pts[:start]
    frags, cur = [], None
    for i, a in enumerate(pts):
        b = pts[(i + 1) % len(pts)]
        ina, inb = inside(a), inside(b)
        if ina and inb:
            cur.append(b)
        elif ina:
            cur.append(_cross(a, b, bound))
            frags.append(cur)
            cur = None
        elif inb:
            cur = [_cross(a, b, bound), b]
    frags = [dedupe(f) for f in frags]
    frags = [f for f in frags if len(f) > 1]  # en ring som bara nuddar linjen ger en enda punkt
    if not frags:
        return []
    ends = sorted([(f[0][1], k, 'in') for k, f in enumerate(frags)] + [(f[-1][1], k, 'out') for k, f in enumerate(frags)])
    partner = {}
    for (_, k1, t1), (_, k2, t2) in zip(ends[::2], ends[1::2]):
        if t1 != t2:
            partner[k1 if t1 == 'out' else k2] = k2 if t1 == 'out' else k1
    out, seen = [], set()
    for k in range(len(frags)):
        if k in seen:
            continue
        r, c = [], k
        while c is not None and c not in seen:
            seen.add(c)
            r.extend(frags[c])
            c = partner.get(c)
        out.append(dedupe(r + [r[0]]))
    return out


def _area(ring):
    return abs(sum(ring[i][0] * ring[i + 1][1] - ring[i + 1][0] * ring[i][1] for i in range(len(ring) - 1))) / 2


def split_ring(ring):
    """Delar en ring som korsar datumlinjen vid ±180°: [ring] oförändrad om ingen kant hoppar mer än 180° i längdgrad,
    annars en ring per sida, med nya sömpunkter på exakt 180 eller −180 (#1268). Ringen vecklas ut, klipps mot varje
    längdgradsband på 360° och flyttas tillbaka. Delar utan yta (en ring som bara nuddar sömmen) tas bort."""
    if not any(abs(a[0] - b[0]) > 180 for a, b in zip(ring, ring[1:])):
        return [ring]
    flat = unwrap_ring(ring)
    if flat is None:
        print('platser_gransar: en ring som inte blir sluten när den vecklas ut (en pol?) delas inte', file=sys.stderr)
        return [ring]
    lo, hi = min(p[0] for p in flat), max(p[0] for p in flat)
    out = []
    for k in range(math.floor((lo + 180) / 360), math.floor((hi + 180) / 360) + 1):
        for piece in clip_half(flat, 180 + 360 * k, True):
            for part in clip_half(piece, -180 + 360 * k, False):
                moved = [[round(x - 360 * k, 2), y] for x, y in part]
                if len(moved) >= 4 and _area(moved) > 1e-9:
                    out.append(moved)
    return out


def split_polygon(rings):
    """En polygon (yttre ring och hål) som en lista med polygoner efter delningen vid datumlinjen. Ett hål följer med den
    delring som innehåller dess första punkt."""
    polys = [[o] for o in split_ring(rings[0])]
    for hole in rings[1:]:
        for piece in split_ring(hole):
            for poly in polys:
                if len(polys) == 1 or point_in_ring(poly[0], piece[0][0], piece[0][1]):
                    poly.append(piece)
                    break
    return polys


def point_in_ring(ring, lon, lat):
    inside = False
    for i in range(len(ring) - 1):
        (xi, yi), (xj, yj) = ring[i], ring[i + 1]
        if (yi > lat) != (yj > lat) and lon < (xj - xi) * (lat - yi) / (yj - yi) + xi:
            inside = not inside
    return inside


def country_matches(feature, key):
    """I world-atlas saknar Kosovo numeriskt id. Matcha just den polygonen på namn."""
    if feature.get('id') is not None:
        return feature['id'] == key
    name = feature.get('properties', {}).get('name')
    return name in NE_UTAN_ID and NE_UTAN_ID[name] == key


def geometry(topo, arcs, ne_id, exclude=()):
    g = next(g for g in topo['objects']['countries']['geometries'] if country_matches(g, ne_id))
    polys = g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]
    out = []
    for poly in polys:
        rings = [dedupe(ring(arcs, r)) for r in poly]
        rings = [r for r in rings if len(r) >= 4]
        if rings and not any(box[0] <= rings[0][0][0] <= box[2] and box[1] <= rings[0][0][1] <= box[3] for box in exclude):
            out.extend(split_polygon(rings))
    return {'type': 'MultiPolygon', 'coordinates': out}


# De 16 grupperna i regionkort-1, med antalet enheter i Natural Earth 5.1.2.
# Kontroll mot officiella listor i docs/granskningar/2026-12-16-regionniva-3760.md.
REGION_COUNTS = {
    'FRA:Île-de-France': 8, 'FRA:Auvergne-Rhône-Alpes': 12, 'FRA:Hauts-de-France': 5,
    'FRA:Grand Est': 10, "FRA:Provence-Alpes-Côte-d'Azur": 6, 'FRA:Centre-Val de Loire': 6,
    'FRA:Occitanie': 13, 'FRA:Pays de la Loire': 5,
    'ITA:Lazio': 5, 'ITA:Sicily': 9, 'ITA:Toscana': 10, 'ITA:Veneto': 7, 'ITA:Campania': 5,
    'ESP:Andalucía': 8, 'ESP:Cataluña': 4, 'ESP:Castilla y León': 9,
}


def region_geometry(collection, key):
    """Lös upp inre gränser före avrundning. Behåll öar och hål (#3760)."""
    import shapely
    from shapely.geometry import shape, mapping

    if key not in REGION_COUNTS:
        raise ValueError(f'Okontrollerad region: {key}')
    country, region = key.split(':', 1)
    members = [f for f in collection['features'] if f['properties'].get('adm0_a3') == country
               and f['properties'].get('region') == region]
    ids = {f['properties'].get('adm1_code') for f in members}
    if not all(ids) or len(ids) != len(members) or len(ids) != REGION_COUNTS[key]:
        raise ValueError(f'{key}: väntade {REGION_COUNTS[key]} unika enheter, fick {len(members)} ({len(ids)} unika)')
    polygons = []
    for f in members:
        geometry = shape(f['geometry'])
        if geometry.geom_type not in ('Polygon', 'MultiPolygon') or geometry.is_empty:
            raise ValueError(f"{key}: ogiltig yta för {f['properties']['adm1_code']}")
        polygons.append(shapely.make_valid(geometry).buffer(0))
    merged = shapely.set_precision(shapely.union_all(polygons), 0.001)
    if merged.is_empty or not merged.is_valid or merged.geom_type not in ('Polygon', 'MultiPolygon'):
        raise ValueError(f'{key}: sammanslagningen gav ingen giltig yta')
    if merged.geom_type == 'Polygon':
        merged = shapely.MultiPolygon([merged])
    return mapping(shapely.normalize(merged))


def region_members(collection, code):
    """adm1_code för enheterna i en sammanslagen region ('ITA:Lazio'), eller bara koden själv för en enskild enhet ('SWE-3429')."""
    if ':' not in code:
        return {code}
    country, region = code.split(':', 1)
    return {f['properties'].get('adm1_code') for f in collection['features']
            if f['properties'].get('adm0_a3') == country and f['properties'].get('region') == region}


def admin1_geometry(collection, code):
    if ':' in code:   # sammanslagen region (#3760, #4768): tupler blir listor, som i de andra gränserna
        return json.loads(json.dumps(region_geometry(collection, code)))
    f = next(f for f in collection['features'] if f['properties'].get('adm1_code') == code)
    g = f['geometry']
    polys = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    out = []
    for poly in polys:
        rings = [dedupe([[round(x, 3), round(y, 3)] for x, y in r]) for r in poly]
        rings = [r for r in rings if len(r) >= 4]
        if rings:
            out.append(rings)
    return {'type': 'MultiPolygon', 'coordinates': out}


def land_10m(window):
    """Landet i Natural Earth 1:10m (data/land-10m.json, en ekvirektangulär path i pixlar) inom rutan [väst, syd, öst, nord], i grader.
    Samma läsning som land_10m i tools/riken.py: ringarna läggs ihop med jämn-udda-regeln, som när kartan ritar pathen."""
    from shapely.geometry import Polygon, box
    import shapely
    doc = json.loads((FILE.parent / 'land-10m.json').read_text(encoding='utf-8'))
    w, h = doc['width'], doc['height']
    env, acc, ring = box(*window), Polygon(), []

    def close(r):
        nonlocal acc
        if len(r) > 2:
            p = Polygon(r)
            if box(*p.bounds).intersects(env):
                acc = acc.symmetric_difference(shapely.make_valid(p).buffer(0))
    for cmd, xs, ys in re.findall(r'([MLZ])(?:(-?[\d.]+),(-?[\d.]+))?', doc['path']):
        if cmd in 'MZ':
            close(ring)
            ring = []
        if cmd in 'ML':
            ring.append((float(xs) / w * 360 - 180, 90 - float(ys) / h * 180))
    close(ring)
    return acc.intersection(env)


def landskap_geometry(collection, name):
    """Landskapet name (egenskapen landskap) ur svenska-landskap.geo.json, klippt mot kusten i data/land-10m.json, förenklat
    och avrundat till tre decimaler. Ger en MultiPolygon, som admin1_geometry. Delar mindre än LANDSKAP_MIN_DEL grader² tas bort."""
    import shapely
    from shapely.geometry import MultiPolygon, shape
    from shapely.geometry.polygon import orient
    f = next(f for f in collection['features'] if f['properties'].get('landskap') == name)
    g = shapely.make_valid(shape(f['geometry'])).buffer(0)
    x0, y0, x1, y1 = g.bounds
    land = land_10m((x0 - 0.2, y0 - 0.2, x1 + 0.2, y1 + 0.2))
    # set_precision snappar till rutnätet 0,001 grader och ger en giltig geometri; avrundningen ensam kan göra att ringen skär sig själv
    clipped = shapely.set_precision(g.intersection(land).simplify(LANDSKAP_FORENKLA, preserve_topology=True), 0.001)
    parts = [p for p in (clipped.geoms if hasattr(clipped, 'geoms') else [clipped]) if p.geom_type == 'Polygon' and p.area >= LANDSKAP_MIN_DEL]
    out = []
    for p in sorted(parts, key=lambda p: -p.area):
        p = orient(p)
        rings = [dedupe([[round(x, 3), round(y, 3)] for x, y in r.coords]) for r in [p.exterior, *p.interiors]]
        rings = [r for r in rings if len(r) >= 4]
        if rings:
            out.append(rings)
    return {'type': 'MultiPolygon', 'coordinates': out}


def clip_rect(ring, x0, y0, x1, y1):
    """Klipper en sluten ring mot rutan [x0, x1] × [y0, y1] (Sutherland–Hodgman, fyra halvplan). Ger en sluten ring, eller None
    om inget blir kvar. För en konkav ring som skär rutan på flera ställen blir det en ring med oändligt smala förbindelser längs
    rutans kant; en punkt inne i rutan ger ändå rätt svar med jämn-udda-regeln, och bara sådana punkter prövas (rutan är
    större än marginalen). Skärningspunkterna ligger på rutans kant, där bara den andra koordinaten avrundas (två decimaler)."""
    pts = ring[:-1]
    for axis, bound, keep_above in ((0, x0, True), (0, x1, False), (1, y0, True), (1, y1, False)):
        if not pts:
            return None
        ok = (lambda p: p[axis] >= bound) if keep_above else (lambda p: p[axis] <= bound)
        out = []
        for i, a in enumerate(pts):
            b = pts[(i + 1) % len(pts)]
            ina, inb = ok(a), ok(b)
            if ina != inb:
                t = (bound - a[axis]) / (b[axis] - a[axis])
                o = 1 - axis
                cut = [0, 0]
                cut[axis] = bound
                cut[o] = round(a[o] + t * (b[o] - a[o]), 2)
                out.append(cut)
            if inb:
                out.append(b)
        pts = dedupe(out) if out else []
    if len(pts) < 3:
        return None
    res = pts + [pts[0]]
    return res if len(res) >= 4 and _area(res) > 1e-9 else None


def border_windows(geom, pad_km=None, chunk_deg=None):
    """Rutor [väst, syd, öst, nord] som tillsammans täcker allt som ligger inom pad_km från platsens gräns (alla ringar, också
    hål). Gränsen delas i bitar som är högst chunk_deg grader stora (långa kanter delas först), och varje bit får en ruta med pad_km
    marginal åt alla håll. Rutorna sträcker sig över ±180° när gränsen gör det."""
    pad_km = NEIGHBOUR_KM if pad_km is None else pad_km
    chunk_deg = CHUNK_DEG if chunk_deg is None else chunk_deg
    wins = []

    def emit(chunk):
        xs = [p[0] for p in chunk]
        ys = [p[1] for p in chunk]
        pad_y = pad_km / 111.2
        pad_x = pad_km / (111.2 * math.cos(math.radians(min(89.0, max(abs(min(ys)), abs(max(ys))) + pad_y))))
        wins.append((math.floor((min(xs) - pad_x) * 100) / 100, math.floor((min(ys) - pad_y) * 100) / 100,
                     math.ceil((max(xs) + pad_x) * 100) / 100, math.ceil((max(ys) + pad_y) * 100) / 100))

    for poly in geom['coordinates']:
        for ring_ in poly:
            chunk = [ring_[0]]
            for a, b in zip(ring_, ring_[1:]):
                steps = max(1, math.ceil(max(abs(b[0] - a[0]), abs(b[1] - a[1])) / chunk_deg))
                for s in range(1, steps + 1):
                    p = [a[0] + (b[0] - a[0]) * s / steps, a[1] + (b[1] - a[1]) * s / steps]
                    chunk.append(p)
                    if max(max(q[0] for q in chunk) - min(q[0] for q in chunk), max(q[1] for q in chunk) - min(q[1] for q in chunk)) >= chunk_deg:
                        emit(chunk)
                        chunk = [p]
            if len(chunk) > 1:
                emit(chunk)
    return wins


def country_rings(arcs, g):
    """Yttre ringarna för ett land i world-atlas (en post i topo['objects']['countries']), delade vid datumlinjen som platsernas
    egna (split_polygon). Hål lämnas bort."""
    polys = g['arcs'] if g['type'] == 'MultiPolygon' else [g['arcs']]
    out = []
    for poly in polys:
        rings = [dedupe(ring(arcs, r)) for r in poly]
        rings = [r for r in rings if len(r) >= 4]
        if rings:
            out.extend(p[0] for p in split_polygon(rings))
    return out


def load_countries(topo, arcs):
    """[(post, yttre ringar)] för alla länder i world-atlas, så att varje land delas vid datumlinjen en gång. Antarktis ring runt polen
    går inte att dela och varnar; varningen hör till platsens egen gräns och tystas här."""
    with contextlib.redirect_stderr(io.StringIO()):
        return [(g, country_rings(arcs, g)) for g in topo['objects']['countries']['geometries']]


def own_country(countries, place):
    """Landets post i world-atlas för platsen: landet med id boundary.ne, eller för ett län (boundary.admin1) det land som rymmer
    flest av gränsens punkter. Ger None om inget land rymmer en enda av dem."""
    if 'ne' in place['boundary']:
        return next((g for g, _ in countries if country_matches(g, place['boundary']['ne'])), None)   # None: landet saknas i 50m (Tuvalu)
    pts = [p for poly in place['boundary']['geometry']['coordinates'] for p in poly[0]]
    best, most = None, 0
    for g, rings in countries:
        n = sum(1 for p in pts if any(point_in_ring(r, p[0], p[1]) for r in rings))
        if n > most:
            best, most = g, n
    return best


def nearby_regions(collection, code):
    """Samma lands övriga admin 1-ytor, även när de ännu saknar kort (#3751).
    Klipps i clip_neighbours så att kustmarginalen inte tar punkter på andra sidan en landgräns.
    """
    own = region_members(collection, code)
    for feature in collection['features']:
        props = feature['properties']
        if props['adm0_a3'] != code[:3] or props['adm1_code'] in own:
            continue
        geometry = feature['geometry']
        polygons = geometry['coordinates'] if geometry['type'] == 'MultiPolygon' else [geometry['coordinates']]
        yield {'properties': {'name': props['name']}}, [poly[0] for poly in polygons]


def clip_neighbours(countries, place, pad_km=None, admin1=None):
    """Grannländerna (#1449): varje annat land i Natural Earth admin 0 (1:50m, world-atlas) som kommer inom pad_km från platsens
    gräns, med bara de delar av landets polygon som ligger inom pad_km (rutorna i border_windows; hål lämnas bort, eftersom ett
    hål i ett land är ett annat land, som är med här om det ligger nära). Platsens eget land är inte med: för ett län (Skåne) är det
    landet länet ligger i. Delarna ligger kvar i landets egna koordinater, så en granne på andra sidan om datumlinjen får
    längdgrader på andra sidan om 180°; rutorna som ligger över 180° prövas därför också flyttade ±360°. Ger en lista
    [{'name', 'ne' (ISO-numret; Kosovo saknar det och får KOS, se NE_UTAN_ID; saknas för andra länder utan id), 'geometry'}] i namnordning. placeEvents() i
    js/place-geo.js räknar en punkt inne i ett av dessa länder som utanför platsen, också inom kustmarginalen."""
    own = own_country(countries, place)
    wins = border_windows(place['boundary']['geometry'], pad_km)
    wins += [(w[0] - 360, w[1], w[2] - 360, w[3]) for w in wins if w[2] > 180] + [(w[0] + 360, w[1], w[2] + 360, w[3]) for w in wins if w[0] < -180]
    out = []
    neighbours = list(countries)
    if admin1 is not None and 'admin1' in place['boundary']:
        neighbours.extend(nearby_regions(admin1, place['boundary']['admin1']))
    for g, rings in neighbours:
        if g is own:
            continue
        pieces = []
        for r in rings:
            lo_x, hi_x = min(p[0] for p in r), max(p[0] for p in r)
            lo_y, hi_y = min(p[1] for p in r), max(p[1] for p in r)
            for w, y0, e, n in wins:
                if e < lo_x or w > hi_x or n < lo_y or y0 > hi_y:
                    continue
                c = clip_rect(r, w, y0, e, n)
                if c:
                    pieces.append(c)
        if pieces:
            entry = {'name': g['properties'].get('name', '?')}
            if g.get('id') is not None:
                entry['ne'] = g['id']
            elif entry['name'] in NE_UTAN_ID:
                entry['ne'] = NE_UTAN_ID[entry['name']]
            entry['geometry'] = {'type': 'MultiPolygon', 'coordinates': [[p] for p in pieces]}
            out.append(entry)
    return sorted(out, key=lambda n: n['name'])


def main():
    if len(sys.argv) > 1 and sys.argv[1].startswith('--region='):
        if len(sys.argv) != 3:
            sys.exit('Använd --region=LAND:region följt av den lokala admin 1-filen.')
        try:
            collection = json.loads(Path(sys.argv[2]).read_text(encoding='utf-8'))
            region = region_geometry(collection, sys.argv[1].split('=', 1)[1])
        except (ValueError, OSError) as exc:
            sys.exit(str(exc))
        print(json.dumps(region, separators=(',', ':')))
        return
    only, landskap_fil, rest = None, None, []
    for a in sys.argv[1:]:
        if a.startswith('--plats='):
            only = set(a.split('=', 1)[1].split(','))
        elif a.startswith('--landskap='):
            landskap_fil = a.split('=', 1)[1]
        else:
            rest.append(a)
    doc = json.loads(FILE.read_text(encoding='utf-8'))
    if only and not only <= {p['id'] for p in doc['places']}:
        sys.exit(f"--plats: okänd plats {', '.join(sorted(only - {p['id'] for p in doc['places']}))}")
    with urllib.request.urlopen(URL, timeout=60) as r:
        topo = json.load(r)
    krim_till_ukraina(topo)
    norra_cypern_till_cypern(topo)
    somaliland_till_somalia(topo)
    arcs = decode(topo)
    olivenza_grans(arcs)
    countries = load_countries(topo, arcs)
    admin1 = landskap = None
    for place in doc['places']:
        if only and place['id'] not in only:
            continue
        b = place['boundary']
        plats_arcs, grannar = arcs, countries
        if place['id'] in ('slovenien', 'kroatien'):
            plats_arcs = slovenien_kroatien(arcs)
        if place['id'] in ('serbien', 'kroatien'):
            plats_arcs = serbien_donau(plats_arcs)
        if plats_arcs is not arcs:
            grannar = load_countries(topo, plats_arcs)
        if 'landskap' in b:
            if landskap is None:
                if landskap_fil:
                    landskap = json.loads(Path(landskap_fil).read_text(encoding='utf-8'))
                else:
                    with urllib.request.urlopen(LANDSKAP_URL, timeout=120) as r:
                        landskap = json.load(r)
            b['geometry'] = landskap_geometry(landskap, b['landskap'])
        elif 'admin1' in b:
            if admin1 is None:
                if rest:
                    admin1 = json.loads(Path(rest[0]).read_text(encoding='utf-8'))
                else:
                    with urllib.request.urlopen(ADMIN1_URL, timeout=300) as r:
                        admin1 = json.load(r)
            b['geometry'] = admin1_geometry(admin1, b['admin1'])
        else:
            try:
                if b['ne'] in BARA_10M:
                    raise StopIteration
                b['geometry'] = geometry(topo, plats_arcs, b['ne'], b.get('exclude', []))
            except StopIteration:   # landet finns inte i 50m (Tuvalu) eller saknar öar där (BARA_10M): samma land ur 1:10m
                with urllib.request.urlopen(URL_10M, timeout=120) as r:
                    topo10 = json.load(r)
                b['geometry'] = geometry(topo10, decode(topo10), b['ne'], b.get('exclude', []))
                print(f"  (1:10m: {place['id']})")
        n = sum(len(p[0]) for p in b['geometry']['coordinates'])
        print(f"{place['id']}: {len(b['geometry']['coordinates'])} polygoner, {n} punkter")
        b['neighbourKm'] = NEIGHBOUR_KM
        b['neighbours'] = clip_neighbours(grannar, place, admin1=admin1)
        for nb in b['neighbours']:
            print(f"  granne {nb['name']}: {len(nb['geometry']['coordinates'])} delar, {sum(len(p[0]) for p in nb['geometry']['coordinates'])} punkter")
    FILE.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print('Kör nu python3 tools/dela_data.py, så att platslistan och gränsfilerna som sidan läser byggs om (#4255).')


if __name__ == '__main__':
    sys.exit(main())
