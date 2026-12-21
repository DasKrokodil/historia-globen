#!/usr/bin/env python3
"""Täckningsanalys för rikena (#556, fas 0).

Räknar för ett antal år hur stor del av Cliopatrias land (alla stater i filen det året) som täcks av de riken
vi har i tools/riken.py (GROUPS), och listar de Cliopatria-stater som saknas, rangordnade efter hur mycket
land de täcker som våra riken inte täcker (km² × år, summerat över provåren). Världsdelen är ungefärlig och
räknas ur statens mittpunkt.

Kör från projektets rot, med Cliopatria-filen (cliopatria_polities_only_v021.geojson, CC BY 4.0):
    python3 tools/tackning_riken.py <cliopatria.geojson> [rapport.md]

Läget --regioner (#4318) mäter i stället per region (Västafrika, Nordamerika, Östasien …) hur stor del av landytan som har
en gräns i Cliopatria och hur stor del som har ett område på vår karta (data/empires/, det appen visar), och delar glappet i
"källan ritar ingen gräns" och "källan har en gräns men vi visar den inte" (med de saknade Cliopatria-posterna):
    python3 tools/tackning_riken.py --regioner <cliopatria.geojson> [rapport.md]
Landytan är Natural Earth 1:50m (data/land.json) i ett nät på 1 grad, vägt efter latitud. Regionerna är rutor i
REGIONS nedan. Resultatet 2026-12-21: docs/granskningar/2026-12-21-faktabalans/riken-cliopatria.md.
Kräver shapely (pip install 'shapely>=2.1'). Skriptet ändrar inga datafiler; resultatet skrivs som Markdown (standard: till skärmen).

Så hämtar du filen (#2879): version 0.2.1 på Zenodo, https://zenodo.org/records/23128623 (doi:10.5281/zenodo.23128623, CC BY 4.0). Hämta
`Seshat-Global-History-Databank/cliopatria-v0.2.1.zip` (cirka 300 MB), packa upp `cliopatria.geojson.zip` ur den, och packa upp den i
sin tur: då finns `cliopatria_polities_only_v021.geojson` (cirka 170 MB). Lägg filen utanför repot (till exempel i /tmp) eller
under ett namn som .gitignore tar (cliopatria*.geojson); checka aldrig in den. Samma fil används av tools/riken.py och
tools/religioner.py. Körningen tar några minuter. Hela stegen med kommandon: docs/arkitektur.md, tabellen över verktyg.

Begränsningar: riken som tools/riken.py bygger ihop av andra poster (EXTEND, Tysk-romerska riket efter 1458)
räknas bara med sina egna poster, och relationsposter (Type = RELATION) räknas inte.
"""
import json
import sys
from collections import defaultdict
from pathlib import Path

from shapely.geometry import shape
from shapely.ops import unary_union

sys.path.insert(0, str(Path(__file__).resolve().parent))
from riken import GROUPS, km2  # noqa: E402
from cliopatria_ar import las_cliopatria  # noqa: E402  (#1989)

YEARS = list(range(-3399, 1, 100)) + list(range(100, 1500, 100)) + list(range(1500, 2025, 25)) + [2024]
STEP = {y: (100 if y < 1500 else 25) for y in YEARS}  # hur många år ett provår står för (-3399 = 3400 f.Kr.)
SIMPLIFY = 0.05


def our_names():
    """{Cliopatria-namn: [(från, till), ...]}: åren då vi använder posten. En del med `years` i GROUPS använder bara
    de åren (Etiopiska kejsardömet tar till exempel Ethiopia bara till och med 1974); utan `years` gäller alla år."""
    names = {}
    for _gid, (_sv, _en, members, *_o) in GROUPS.items():
        for cname, *rest in members:
            opts = rest[-1] if rest and isinstance(rest[-1], dict) else {}
            years = opts.get('years', (-99999, 99999))
            # join: poster som läggs till delen de år de finns (Osmanska riket med Tripolitanien, #1330)
            for n in (cname if isinstance(cname, list) else [cname]) + opts.get('join', []):
                if n:
                    names.setdefault(n, []).append(years)
            # plus: poster som tas med bara de år som anges (Almohad Caliphate 1260–1343 under Mariniderna)
            for n, a, b in opts.get('plus', []):
                names.setdefault(n, []).append((a, b))
    return names


def covered(ours, name, year):
    """Använder vi Cliopatria-posten `name` år `year`?"""
    return any(a <= year <= b for a, b in ours.get(name, ()))


def continent(lon, lat):
    """Ungefärlig världsdel ur en mittpunkt."""
    if lon < -30:
        return 'Amerika'
    if lat < -10 and lon > 110:
        return 'Oceanien'
    if lon > 140 or (lat < 0 and lon > 160):
        return 'Oceanien'
    if lat > 35 and lon < 40 and lon > -30:
        return 'Europa'
    if lat < 37 and -20 < lon < 52 and not (lat > 12 and lon > 34):
        return 'Afrika'
    return 'Asien'


# Regioner för --regioner (#4318): en eller flera rutor (västligaste och östligaste longitud, sydligaste och nordligaste latitud).
# Ungefärliga, inte samma som geografens nät i faktabalansgranskningen (G6); bara landytan inom rutan räknas.
REGIONS = [
    ('Västafrika', (-18, 10, 4, 18)),
    ('Centralafrika', (10, 31, -13, 10)),
    ('Östafrika', [(31, 42, -12, 18), (42, 52, -12, 12)]),  # utan Arabiska halvön
    ('Södra Afrika', (10, 51, -35, -13)),
    ('Nordamerika (norr om Mexiko)', (-170, -55, 24, 72)),
    ('Mexiko och Centralamerika', (-118, -77, 7, 24)),
    ('Sydamerika', (-82, -34, -56, 13)),
    ('Australien och Nya Zeeland', (112, 179, -48, -10)),
    ('Östasien (jämförelse)', (100, 146, 18, 54)),
]
REGION_YEARS = [1000, 1250, 1500, 1650, 1800, 1900]
GRID = 1.0  # grader


def land_grid(step=GRID):
    """Nätets mittpunkter på land (lon, lat), ur Natural Earth i data/land.json (en SVG-väg i pixlar 4096×2048, jämn-udda fyllning)."""
    import re
    import numpy as np
    import shapely
    from shapely.geometry import Polygon
    doc = json.loads((Path(__file__).resolve().parent.parent / 'data' / 'land.json').read_text())
    W, H = doc['width'], doc['height']
    rings = []
    for part in re.findall(r'M[^M]*', doc['path']):
        pts = [tuple(map(float, xy.split(','))) for xy in re.findall(r'-?[\d.]+,-?[\d.]+', part)]
        if len(pts) >= 3:
            rings.append(Polygon([(x / W * 360 - 180, 90 - y / H * 180) for x, y in pts]).buffer(0))
    land = None
    for r in rings:  # jämn-udda: en sjö i en ö blir ett hål
        land = r if land is None else land.symmetric_difference(r)
    lons = np.arange(-180 + step / 2, 180, step)
    lats = np.arange(-90 + step / 2, 90, step)
    X, Y = np.meshgrid(lons, lats)
    X, Y = X.ravel(), Y.ravel()
    on = shapely.contains_xy(land, X, Y)
    return X[on], Y[on]


def covered_mask(geoms, X, Y):
    """Vilka punkter som ligger i någon av geometrierna."""
    import numpy as np
    import shapely
    hit = np.zeros(len(X), dtype=bool)
    for g in geoms:
        x0, y0, x1, y1 = g.bounds
        box = (~hit) & (X >= x0) & (X <= x1) & (Y >= y0) & (Y <= y1)
        if box.any():
            idx = np.nonzero(box)[0]
            hit[idx[shapely.contains_xy(g, X[idx], Y[idx])]] = True
    return hit


def regions_main(clio_path, out_path=None):
    """--regioner (#4318): landytan per region som har gräns i Cliopatria och som har område på vår karta."""
    import numpy as np
    from shapely.geometry import Point
    X, Y = land_grid()
    Wt = np.cos(np.radians(Y))
    src = las_cliopatria(clio_path)
    lo, hi = min(REGION_YEARS), max(REGION_YEARS)
    clio = [(f['properties']['Name'], f['properties']['FromYear'], f['properties']['ToYear'], shape(f['geometry']).buffer(0))
            for f in src['features'] if f['properties']['Type'] == 'POLITY'
            and f['properties']['ToYear'] >= lo and f['properties']['FromYear'] <= hi]
    root = Path(__file__).resolve().parent.parent
    index = json.loads((root / 'data' / 'empires' / 'index.json').read_text())
    ours = []
    for g in index['groups']:
        if not g.get('file'):
            continue
        for pol in json.loads((root / g['file']).read_text())['polities']:
            for per in pol['periods']:
                ours.append((per['start'], per['end'], shape(per['geometry']).buffer(0)))
    points = [(g, Point(*g['capitalPoint']['point']['coordinates'])) for g in index['groups'] if g.get('capitalPoint')]
    names = our_names()
    rows, lost = [], {}
    for y in REGION_YEARS:
        c_alive = [(n, g) for n, a, b, g in clio if a <= y <= b]
        in_c = covered_mask([g for _n, g in c_alive], X, Y)
        in_o = covered_mask([g for a, b, g in ours if a <= y <= b], X, Y)
        for reg, boxes in REGIONS:
            boxes = boxes if isinstance(boxes, list) else [boxes]
            inbox = lambda x, y_: any(x0 <= x <= x1 and y0 <= y_ <= y1 for x0, x1, y0, y1 in boxes)
            r = np.zeros(len(X), dtype=bool)
            for x0, x1, y0, y1 in boxes:
                r |= (X >= x0) & (X <= x1) & (Y >= y0) & (Y <= y1)
            tot = Wt[r].sum()
            share = lambda m: 100 * Wt[r & m].sum() / tot
            pts = [t_(g) for g, pt in points if g['capitalPoint']['founded'] <= y <= g['capitalPoint']['dissolved'] and inbox(pt.x, pt.y)]
            rows.append((reg, y, share(in_c), share(in_o), share(~in_c & ~in_o), share(in_c & ~in_o), share(~in_c & in_o), pts))
            # Cliopatria-poster i regionen som vi inte visar (andel av regionens land), med om namnet finns i tools/riken.py
            miss = []
            for n, g in c_alive:
                m = r & covered_mask([g], X, Y) & ~in_o
                if m.any():
                    miss.append((100 * Wt[m].sum() / tot, n, n in names))
            lost[(reg, y)] = sorted(miss, reverse=True)
    out = ['# Riken per region mot Cliopatria (#4318)', '',
           'Andel av regionens landyta (Natural Earth 1:50m, nät på 1 grad, vägt efter latitud). '
           '**Cliopatria** = har en gräns i källan (alla POLITY-poster det året). **Karta** = har ett område på vår karta (data/empires/). '
           '**Ingen gräns i källan** = varken eller: glappet som beror på källan. **Bara i källan** = Cliopatria har en gräns men vi visar inget område: '
           'glappet som beror på vår import. **Bara på kartan** = vi har ett område som Cliopatria inte har det året (Natural Earth eller andra årtal). '
           '**Punkt** = stater som bara visas som romb (capitalPoint) i regionen.', '',
           '| Region | År | Cliopatria | Karta | Ingen gräns i källan | Bara i källan | Bara på kartan | Punkt |',
           '|---|---:|---:|---:|---:|---:|---:|---|']
    for reg, y, c, o, none, conly, oonly, pts in rows:
        out.append(f'| {reg} | {y} | {c:.0f} % | {o:.0f} % | {none:.0f} % | {conly:.0f} % | {oonly:.0f} % | {", ".join(pts) or "–"} |')
    out += ['', '## Cliopatria-poster som vi inte visar som område', '',
            'Per region och år: posterna i Cliopatria som täcker land där vår karta inte har något område (andel av regionens land). '
            '"Ja" = namnet finns i tools/riken.py (GROUPS) men inte det året eller inte där; "nej" = posten importeras inte alls. '
            'Bara poster med minst 0,5 %.', '']
    for (reg, y), miss in lost.items():
        big = [m for m in miss if m[0] >= 0.5]
        if big:
            out.append(f'- **{reg} {y}:** ' + '; '.join(f'{n} {f"{p:.1f}".replace(".", ",")} % ({"ja" if k else "nej"})' for p, n, k in big))
    text = '\n'.join(out) + '\n'
    if out_path:
        Path(out_path).write_text(text)
    else:
        print(text)


def t_(g):
    return g['name'].get('sv') or g['id']


def main():
    if len(sys.argv) > 1 and sys.argv[1] == '--regioner':
        if len(sys.argv) < 3 or not Path(sys.argv[2]).is_file():
            sys.exit(__doc__)
        return regions_main(sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
    if len(sys.argv) < 2 or not Path(sys.argv[1]).is_file():
        sys.exit(__doc__)  # Cliopatria-filen saknas: visa hjälptexten, som säger var den hämtas (#2879)
    src = las_cliopatria(sys.argv[1])  # astronomiska år som i GROUPS (#1989)
    feats = []
    for f in src['features']:
        p = f['properties']
        if p['Type'] != 'POLITY':
            continue
        g = shape(f['geometry']).buffer(0).simplify(SIMPLIFY, preserve_topology=True)
        if not g.is_empty:
            feats.append((p['Name'], p['FromYear'], p['ToYear'], g))
    ours = our_names()
    rows, missing = [], defaultdict(lambda: {'kmyears': 0.0, 'from': 9999, 'to': -9999, 'pt': None})
    for y in YEARS:
        alive = [(n, g) for n, a, b, g in feats if a <= y <= b]
        if not alive:
            continue
        allu = unary_union([g for _n, g in alive])
        mine = unary_union([g for n, g in alive if covered(ours, n, y)]) if any(covered(ours, n, y) for n, _g in alive) else None
        a_all = km2(allu)
        a_mine = km2(mine.intersection(allu)) if mine is not None else 0
        rows.append((y, a_all, a_mine))
        for n, g in alive:
            if covered(ours, n, y):
                continue
            rest = g.difference(mine) if mine is not None else g
            a = km2(rest) if not rest.is_empty else 0
            if a < 1000:
                continue
            m = missing[n]
            m['kmyears'] += a * STEP[y]
            m['from'], m['to'] = min(m['from'], y), max(m['to'], y)
            if m['pt'] is None:
                c = g.representative_point()
                m['pt'] = (c.x, c.y)
    out = ['# Täckningsanalys för rikena (#556, fas 0)', '',
           'Andel av Cliopatrias land (alla stater i filen det året) som våra riken täcker. Ytor i miljoner km².', '',
           '| År | Cliopatrias land | Våra riken | Andel |', '|---|---:|---:|---:|']
    for y, a_all, a_mine in rows:
        yr = f'{1 - y} f.Kr.' if y < 1 else str(y)
        out.append(f'| {yr} | {a_all / 1e6:.1f} | {a_mine / 1e6:.1f} | {100 * a_mine / a_all:.0f} % |')
    out += ['', '## Saknade stater per världsdel', '',
            'Rangordnade efter land som inte täcks av våra riken (miljoner km² × år, summerat över provåren). '
            'Världsdelen är ungefärlig, ur statens mittpunkt (Danmark hamnar till exempel i Amerika genom Grönland). '
            'Spannet är provåren då staten finns. Namn inom parentes, till exempel (Kingdom of France), är Cliopatrias '
            'sammanslagning av en stats alla delar och överlappar med delarna, som också står i listan.', '']
    per = defaultdict(list)
    for n, m in missing.items():
        per[continent(*m['pt'])].append((m['kmyears'], n, m['from'], m['to']))
    total = {k: sum(x[0] for x in v) for k, v in per.items()}
    for cont in sorted(per, key=lambda k: -total[k]):
        lst = sorted(per[cont], reverse=True)
        out += [f'### {cont} ({len(lst)} stater, {total[cont] / 1e9:.0f} miljarder km² × år)', '',
                '| Stat i Cliopatria | Provår | Mkm² × år |', '|---|---|---:|']
        for kmy, n, a, b in lst[:25]:
            fy = lambda v: f'{1 - v} f.Kr.' if v < 1 else str(v)
            out.append(f'| {n} | {fy(a)}–{fy(b)} | {kmy / 1e6:.0f} |')
        if len(lst) > 25:
            out.append(f'| … och {len(lst) - 25} till | | |')
        out.append('')
    text = '\n'.join(out) + '\n'
    if len(sys.argv) > 2:
        Path(sys.argv[2]).write_text(text)
    else:
        print(text)


if __name__ == '__main__':
    main()
