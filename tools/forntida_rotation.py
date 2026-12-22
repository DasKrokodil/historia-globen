#!/usr/bin/env python3
"""Roterar punkter till en forntida tidpunkt med PaleoMAP-modellen (#1515, del av #397).

Samma rotationsfil som kartskivorna hör till: "v19o_r1c" ur PaleoMAP PaleoCoastlines v7.3 (Kocsis & Scotese,
CC BY 4.0, https://zenodo.org/records/7994000, filen paleomap_global_plate_model_v19o_r1c.zip). Den innehåller
rotationsfilen (m06c9h_3id_forPgeog_19o_r1c.rot, GPlates-format) och plattpolygonerna
(PALEOMAP_PlatePolygons__forPgeog_v19o.gpml). Ingen programvara och inga beroenden: bara Pythons standardbibliotek.
GPlates körs inte; rotationen räknas här med samma regler som GPlates och pygplates använder för en total
rekonstruktionsrotation:

  1. varje rad i .rot-filen är en plattas rotation (Eulerpol och vinkel) mot en fast platta vid en ålder i Ma;
  2. mellan två rader i samma följd (samma platta, samma fasta platta) interpoleras rotationen sfäriskt
     (kvaternioner, kortaste vägen);
  3. plattans rotation mot jorden som helhet (platta 000) är rotationen mot den fasta plattan sammansatt med den
     fasta plattans egen rotation, och så vidare uppåt;
  4. en punkt i dag får platta av den plattpolygon som den ligger i (polygonerna som gäller i dag), och roteras
     med plattans rotation vid åldern.

Användning som modul:

    modell = las_modell('mapp/med/rot-och-gpml')          # eller las_modell(rot_sokvag, gpml_sokvag)
    lng, lat = rotera(modell, lng_i_dag, lat_i_dag, 300)   # platta ur polygonerna
    lng, lat = rotera(modell, lng_i_dag, lat_i_dag, 300, platta=101)  # eller med känd platta (till exempel PBDB:s gpl)

Från kommandoraden (för att prova en punkt):

    python3 tools/forntida_rotation.py MAPP --punkt 18.07 59.33 --ma 300

Batchläge (#3780, beslut 2026-12-17 punkt 5): en roterad plats per kartsteg som ett släkte levde i, för alla släkten i en fil.

    python3 tools/forntida_rotation.py MAPP --slakten data/utkast/jordens-historia/urval-arter.json \
        --steg-fran SKIVMAPP --ut data/utkast/jordens-historia/forntida-plats.json

Indata är antingen dataformatet (`schemas/jordens-historia.schema.json`, `kind: genera`, fälten `span` och `findSites`) eller
utkastet `urval-arter.json` (fälten `alder_ma` och `exempelfynd[].plats_nu`). Kartstegen är källans egna: `--steg-fran` läser
dem ur filnamnen i en mapp med PaleoCoastlines kustskivor (`NMa_CS_v7.shp`, eller `NMa.json` från tools/forntida_kust.mjs),
`--steg 0,5,10` anger dem för hand. Ett släkte får de kartsteg som ligger inom spannet (yngsta <= steg <= äldsta). Ett steg
där en plats saknar rotation (utanför plattpolygonerna, eller plattan har ingen rotation vid åldern) ger **fel**, inte ett
påhittat värde: batchen stannar med exitkod 1 och skriver ingen fil, om inte `--tillat-luckor` anges; då står varje lucka
med skäl i utdata (`luckor`) och platsen saknas på det steget. PBDB:s egna forntida koordinater (`pln`, `pla`) används aldrig.
"""
import argparse
import json
import math
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROT_RAD = re.compile(r'^\s*(\d+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(\d+)')
GML = '{http://www.opengis.net/gml}'
GPML = '{http://www.gplates.org/gplates}'
ROT_FIL = 'm06c9h_3id_forPgeog_19o_r1c.rot'
GPML_FIL = 'PALEOMAP_PlatePolygons__forPgeog_v19o.gpml'


class Fel(Exception):
    pass


# ---------------------------------------------------------------- kvaternioner (w, x, y, z)
def euler_till_kvaternion(lat, lon, vinkel):
    """Rotation av vinkel grader (moturs sett utifrån polen) kring polen (lat, lon)."""
    la, lo, a = math.radians(lat), math.radians(lon), math.radians(vinkel) / 2
    s = math.sin(a)
    return (math.cos(a), s * math.cos(la) * math.cos(lo), s * math.cos(la) * math.sin(lo), s * math.sin(la))


def gange(p, q):
    w1, x1, y1, z1 = p
    w2, x2, y2, z2 = q
    return (w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2, w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2,
            w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2, w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2)


def slerp(p, q, t):
    """Sfärisk interpolation mellan två rotationer längs kortaste vägen."""
    dot = sum(a * b for a, b in zip(p, q))
    if dot < 0:
        q, dot = tuple(-a for a in q), -dot
    if dot > 0.999999:  # nästan lika: linjär interpolation räcker och undviker division med noll
        r = tuple(a + t * (b - a) for a, b in zip(p, q))
    else:
        th = math.acos(dot)
        s = math.sin(th)
        r = tuple((math.sin((1 - t) * th) * a + math.sin(t * th) * b) / s for a, b in zip(p, q))
    n = math.sqrt(sum(a * a for a in r))
    return tuple(a / n for a in r)


def rotera_vektor(q, v):
    w, x, y, z = q
    qv = (0.0, *v)
    inv = (w, -x, -y, -z)
    _, a, b, c = gange(gange(q, qv), inv)
    return (a, b, c)


def till_vektor(lng, lat):
    lo, la = math.radians(lng), math.radians(lat)
    return (math.cos(la) * math.cos(lo), math.cos(la) * math.sin(lo), math.sin(la))


def fran_vektor(v):
    x, y, z = v
    return (math.degrees(math.atan2(y, x)), math.degrees(math.asin(max(-1.0, min(1.0, z / math.sqrt(x * x + y * y + z * z))))))


# ---------------------------------------------------------------- rotationsfilen
def las_rot(text):
    """{platta: [följd]}; en följd är en lista med (ålder, kvaternion) för en och samma fasta platta, i åldersordning."""
    foljder = {}
    for rad in text.splitlines():
        m = ROT_RAD.match(rad)
        if not m:
            continue
        platta, alder = int(m.group(1)), float(m.group(2))
        lat, lon, vinkel = float(m.group(3)), float(m.group(4)), float(m.group(5))
        fast = int(m.group(6))
        lista = foljder.setdefault(platta, [])
        q = euler_till_kvaternion(lat, lon, vinkel)
        if lista and lista[-1]['fast'] == fast:
            lista[-1]['rader'].append((alder, q))
        else:
            lista.append({'fast': fast, 'rader': [(alder, q)]})
    for lista in foljder.values():
        for f in lista:
            f['rader'].sort(key=lambda r: r[0])
    return foljder


def relativ_rotation(foljder, platta, alder):
    """(fast platta, kvaternion) för plattan vid åldern, interpolerad mellan två rader i samma följd."""
    if platta not in foljder:
        raise Fel(f'platta {platta} finns inte i rotationsfilen')
    for f in foljder[platta]:
        rader = f['rader']
        if rader[0][0] <= alder <= rader[-1][0]:
            for (a0, q0), (a1, q1) in zip(rader, rader[1:]):
                if a0 <= alder <= a1:
                    t = 0.0 if a1 == a0 else (alder - a0) / (a1 - a0)
                    return f['fast'], slerp(q0, q1, t)
            return f['fast'], rader[0][1]  # en följd med en enda rad
    raise Fel(f'platta {platta} har ingen rotation vid {alder} Ma')


def total_rotation(foljder, platta, alder):
    """Kvaternionen som flyttar en punkt på plattan från i dag till sin plats vid åldern (mot platta 000)."""
    q = (1.0, 0.0, 0.0, 0.0)
    gar = 0
    while platta != 0:
        gar += 1
        if gar > 50:
            raise Fel(f'plattkedjan för {platta} har en slinga')
        fast, rel = relativ_rotation(foljder, platta, alder)
        q = gange(rel, q)  # först plattans rotation mot den fasta, sedan den fasta plattans
        platta = fast
    return q


# ---------------------------------------------------------------- plattpolygonerna
def las_polygoner(gpml_text):
    """[(platta, [(lng, lat)], (äldst, yngst))] för varje polygon med yttre ring. validTime är åldrarna i Ma då
    polygonen gäller (äldst, yngst; yngst är negativ för "i framtiden", tom tid för alltid)."""
    rot = ET.fromstring(gpml_text)
    ut = []
    for feat in rot.iter(GML + 'featureMember'):
        plats = None
        for e in feat.iter(GPML + 'reconstructionPlateId'):
            v = e.find('.//' + GPML + 'value')
            plats = int(v.text) if v is not None else None
        ringar = []
        for pol in feat.iter(GML + 'Polygon'):
            pos = pol.find(GML + 'exterior/' + GML + 'LinearRing/' + GML + 'posList')
            if pos is None or not pos.text:
                continue
            tal = [float(x) for x in pos.text.split()]
            ringar.append([(tal[i + 1], tal[i]) for i in range(0, len(tal) - 1, 2)])  # GPML skriver "lat lon"
        if plats is None or not ringar:
            continue
        tid = feat.find(GML + 'validTime/' + GML + 'TimePeriod')
        spann = None
        if tid is not None:
            b = tid.find(GML + 'begin/' + GML + 'TimeInstant/' + GML + 'timePosition')
            s = tid.find(GML + 'end/' + GML + 'TimeInstant/' + GML + 'timePosition')

            def alder(e, standard):
                t = (e.text or '').strip() if e is not None else ''
                if not t or 'Infinity' in t or 'inf' in t.lower():
                    return standard
                return float(t)
            spann = (alder(b, math.inf), alder(s, -math.inf))
        for r in ringar:
            ut.append((plats, r, spann))
    return ut


def i_ring(lng, lat, ring):
    """Punkt i polygon (ray casting i längd/bredd; plattpolygonerna är små nog att behandla som plana)."""
    inne = False
    j = len(ring) - 1
    for i in range(len(ring)):
        xi, yi = ring[i]
        xj, yj = ring[j]
        if (yi > lat) != (yj > lat) and lng < (xj - xi) * (lat - yi) / (yj - yi) + xi:
            inne = not inne
        j = i
    return inne


def hitta_platta(polygoner, lng, lat):
    """Plattan för en punkt i dag: den av polygonerna som gäller i dag (0 Ma) och innehåller punkten. Ligger punkten i
    flera väljs den med det lägsta plattnumret (samma val varje gång); ingen träff ger None."""
    traffar = []
    for platta, ring, spann in polygoner:
        if spann is not None and not (spann[0] >= 0 >= spann[1]):
            continue
        if i_ring(lng, lat, ring):
            traffar.append(platta)
    return min(traffar) if traffar else None


# ---------------------------------------------------------------- gränssnittet
def las_modell(rot, gpml=None):
    """Läser modellen. rot är en mapp som innehåller båda filerna, eller sökvägen till .rot-filen (då behövs gpml)."""
    p = Path(rot)
    if p.is_dir():
        rot, gpml = p / ROT_FIL, p / GPML_FIL
    foljder = las_rot(Path(rot).read_text(encoding='utf-8', errors='replace'))
    polygoner = las_polygoner(Path(gpml).read_text(encoding='utf-8')) if gpml else []
    return {'foljder': foljder, 'polygoner': polygoner}


def rotera(modell, lng, lat, ma, platta=None):
    """(lng, lat) vid ma miljoner år sedan för en punkt som ligger på (lng, lat) i dag. Plattan hämtas ur polygonerna
    om den inte anges. Kastar Fel om punkten inte ligger i någon polygon (till exempel öppet hav) eller om plattan
    saknar rotation vid åldern; gissar aldrig."""
    if platta is None:
        platta = hitta_platta(modell['polygoner'], lng, lat)
        if platta is None:
            raise Fel(f'punkten ({lng}, {lat}) ligger inte i någon plattpolygon')
    q = total_rotation(modell['foljder'], platta, ma)
    return fran_vektor(rotera_vektor(q, till_vektor(lng, lat)))


# ---------------------------------------------------------------- batchläge (#3780)
STEG_FIL = re.compile(r'^(\d+(?:\.\d+)?)Ma(?:_[A-Za-z]+_v\d+)?\.(?:shp|json)$')
UTSKRIFT_SCHEMA = 'historia-globen/jordens-forntida-plats@1'
MODELL_NAMN = 'PaleoMAP PaleoCoastlines v7.3, plattmodell v19o_r1c (Kocsis & Scotese, CC BY 4.0, källpost paleocoastlines-v7-3)'


def steg_ur_mapp(mapp):
    """Kartstegen (Ma, stigande) ur filnamnen i en mapp med kustskivor: `NMa_CS_v7.shp` (källans) eller `NMa.json` (tools/forntida_kust.mjs).
    Kastar Fel om mappen inte finns eller inget namn passar; gissar aldrig några steg."""
    p = Path(mapp)
    if not p.is_dir():
        raise Fel(f'{mapp} är ingen mapp med kustskivor')
    steg = sorted({float(m.group(1)) for f in p.iterdir() if (m := STEG_FIL.match(f.name))})
    if not steg:
        raise Fel(f'inga kartsteg i {mapp} (väntade filnamn som 65Ma_CS_v7.shp eller 65Ma.json)')
    return [int(x) if x == int(x) else x for x in steg]


def steg_i_spann(steg, aldst, yngst):
    """Kartstegen som ligger inom spannet (yngst <= steg <= aldst), stigande. Ett spann utan kartsteg ger en tom lista (inget närmaste steg väljs)."""
    if aldst < yngst:
        raise Fel(f'spannet är omvänt: äldst {aldst} < yngst {yngst}')
    return [x for x in steg if yngst <= x <= aldst]


def las_slakten(doc):
    """[{id, aldst, yngst, platser: [(lng, lat)]}] ur dataformatet (`kind: genera`, `span`, `findSites`) eller ur utkastet urval-arter.json
    (`arter`, `alder_ma`, `exempelfynd[].plats_nu`). PBDB:s forntida platser (`plats_forntida`) läses aldrig."""
    ut = []
    if isinstance(doc, dict) and isinstance(doc.get('items'), list):
        for it in doc['items']:
            ut.append({'id': it['id'], 'aldst': it['span']['oldest'], 'yngst': it['span']['youngest'],
                       'platser': [(float(a), float(b)) for a, b in it.get('findSites', [])]})
    elif isinstance(doc, dict) and isinstance(doc.get('arter'), list):
        for a in doc['arter']:
            sid = re.sub(r'[^a-z0-9]+', '-', a['namn'].lower()).strip('-')
            platser = []
            for f in a.get('exempelfynd', []):
                n = f.get('plats_nu') or {}
                if n.get('lng') is not None and n.get('lat') is not None:
                    platser.append((float(n['lng']), float(n['lat'])))
            ut.append({'id': sid, 'aldst': a['alder_ma']['aldst'], 'yngst': a['alder_ma']['yngst'], 'platser': platser})
    else:
        raise Fel('okänt format: väntade `items` (dataformatet) eller `arter` (urval-arter.json)')
    ids = [x['id'] for x in ut]
    if len(ids) != len(set(ids)):
        raise Fel('två släkten har samma id')
    return ut


def rotera_slakten(modell, slakten, steg):
    """(resultat, luckor). resultat[id] = {'span': {...}, 'steg': {str(ma): [[lng, lat] | None per plats i ordning]}}; en plats som inte
    kunde roteras är None på det steget och har en rad i luckor: {id, plats, ma, skal}. Inget värde hittas på."""
    resultat, luckor = {}, []
    for s in slakten:
        per_steg = {}
        for ma in steg_i_spann(steg, s['aldst'], s['yngst']):
            rad = []
            for n, (lng, lat) in enumerate(s['platser']):
                try:
                    x, y = rotera(modell, lng, lat, ma)
                    rad.append([round(x, 2), round(y, 2)])
                except Fel as e:
                    rad.append(None)
                    luckor.append({'id': s['id'], 'plats': n, 'plats_nu': [lng, lat], 'ma': ma, 'skal': str(e)})
            per_steg[str(ma)] = rad
        resultat[s['id']] = {'span': {'oldest': s['aldst'], 'youngest': s['yngst']}, 'steg': per_steg,
                             **({'inget_kartsteg': True} if not per_steg else {})}  # spannet ligger mellan två kartsteg: inget närmaste steg väljs
    return resultat, luckor


def skriv_batch(modell, doc, steg, tillat_luckor=False):
    """Batchen som ett dokument (UTSKRIFT_SCHEMA). Kastar Fel vid en lucka om inte tillat_luckor."""
    slakten = las_slakten(doc)
    resultat, luckor = rotera_slakten(modell, slakten, steg)
    if luckor and not tillat_luckor:
        rader = '; '.join(f"{l['id']} plats {l['plats']} vid {l['ma']} Ma: {l['skal']}" for l in luckor[:5])
        raise Fel(f'{len(luckor)} luckor utan rotation (ingen fil skrivs; --tillat-luckor listar dem): {rader}')
    antal = sum(1 for r in resultat.values() for v in r['steg'].values() for p in v if p is not None)
    return {'schema': UTSKRIFT_SCHEMA,
            'status': 'utkast: byggs av tools/forntida_rotation.py, skrivs aldrig för hand och läses inte av appen (#3780)',
            'modell': MODELL_NAMN, 'kartsteg': steg, 'antal_platser': antal, 'luckor': luckor, 'items': resultat}


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    p.add_argument('mapp', help='mappen med rotationsfilen och plattpolygonerna (zip-filen urpackad)')
    p.add_argument('--punkt', nargs=2, type=float, metavar=('LNG', 'LAT'))
    p.add_argument('--ma', type=float, help='ålder i miljoner år före nutid')
    p.add_argument('--platta', type=int, help='plattnummer (annars ur polygonerna)')
    p.add_argument('--slakten', metavar='FIL', help='batchläge: fil med släkten (dataformatet eller urval-arter.json)')
    p.add_argument('--steg-fran', metavar='MAPP', help='batchläge: mapp med kustskivor, kartstegen ur filnamnen')
    p.add_argument('--steg', help='batchläge: kartstegen för hand, kommaseparerade (Ma)')
    p.add_argument('--ut', metavar='FIL', help='batchläge: utdatafil (JSON)')
    p.add_argument('--kartsteg-ut', metavar='FIL', help='skriv bara kartstegen (--steg-fran) som data/forntida-kartsteg.json (#3778) och sluta')
    p.add_argument('--tillat-luckor', action='store_true', help='batchläge: skriv filen även när en plats saknar rotation (luckorna listas)')
    a = p.parse_args(argv)
    if a.kartsteg_ut:
        try:
            if not a.steg_fran:
                raise Fel('--kartsteg-ut kräver --steg-fran (mappen med kustskivor)')
            steg = steg_ur_mapp(a.steg_fran)
        except Fel as e:
            print(f'fel: {e}', file=sys.stderr)
            return 1
        doc = {'schema': 'historia-globen/forntida-kartsteg@1',
               'note': 'Kartstegen (miljoner år före nutid) i PaleoMAP PaleoCoastlines v7.3, källans egna steg utan mellanliggande (#3778). Byggd av tools/forntida_rotation.py --kartsteg-ut ur filnamnen på kustskivorna, skrivs aldrig för hand.',
               'source': 'paleocoastlines-v7-3', 'unit': 'Ma', 'steps': steg}
        Path(a.kartsteg_ut).write_text(json.dumps(doc, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
        print(f'{len(steg)} kartsteg ({steg[0]}–{steg[-1]} Ma) -> {a.kartsteg_ut}')
        return 0
    if a.slakten:
        try:
            if bool(a.steg_fran) == bool(a.steg):
                raise Fel('ange exakt ett av --steg-fran och --steg')
            steg = steg_ur_mapp(a.steg_fran) if a.steg_fran else sorted(float(x) for x in a.steg.split(','))
            steg = [int(x) if x == int(x) else x for x in steg]
            doc = skriv_batch(las_modell(a.mapp), json.loads(Path(a.slakten).read_text(encoding='utf-8')), steg, a.tillat_luckor)
        except (Fel, ValueError, OSError) as e:
            print(f'fel: {e}', file=sys.stderr)
            return 1
        text = json.dumps(doc, ensure_ascii=False, indent=1) + '\n'
        if a.ut:
            Path(a.ut).write_text(text, encoding='utf-8')
            print(f"{len(doc['items'])} släkten, {doc['antal_platser']} roterade platser, {len(doc['luckor'])} luckor -> {a.ut}")
        else:
            sys.stdout.write(text)
        return 0
    if not a.punkt or a.ma is None:
        p.error('ange --punkt och --ma, eller --slakten för batchläge')
    try:
        m = las_modell(a.mapp)
        platta = a.platta if a.platta is not None else hitta_platta(m['polygoner'], *a.punkt)
        lng, lat = rotera(m, *a.punkt, a.ma, platta=platta)
    except Fel as e:
        print(f'fel: {e}', file=sys.stderr)
        return 1
    print(f'platta {platta}: ({a.punkt[0]}, {a.punkt[1]}) i dag -> ({lng:.2f}, {lat:.2f}) för {a.ma} Ma sedan')
    return 0


if __name__ == '__main__':
    sys.exit(main())
