#!/usr/bin/env python3
"""Läget --regioner i tools/tackning_riken.py (#4318): en påhittad Cliopatria-fil med ett enda, tydligt märkt testrike som
täcker hela Västafrikas ruta 1400–1600. Då har källan gräns på hela regionens land år 1500, vår karta bara på en del, och
testriket står bland posterna som vi inte visar (nej: det finns inte i tools/riken.py). Andra regioner har ingen gräns i
källan. Kräver shapely: python3 -m pip install 'shapely>=2.1' && python3 -I tests/tackning-riken-regioner-test.py
"""
import json
import re
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import tackning_riken as tr  # noqa: E402

fel = []
x0, x1, y0, y1 = dict(tr.REGIONS)['Västafrika']
fake = {'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'properties': {
    'Name': 'Testrike (påhittat, #4318)', 'Type': 'POLITY', 'FromYear': 1400, 'ToYear': 1600},
    'geometry': {'type': 'Polygon', 'coordinates': [[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]]}}]}
with tempfile.TemporaryDirectory() as d:
    src, out = Path(d) / 'clio.geojson', Path(d) / 'rapport.md'
    src.write_text(json.dumps(fake))
    tr.REGION_YEARS = [1500]
    tr.regions_main(str(src), str(out))
    text = out.read_text()

row = lambda reg: next((ln for ln in text.splitlines() if ln.startswith(f'| {reg} | 1500 |')), '')
cells = [c.strip() for c in row('Västafrika').split('|')[1:-1]]
if len(cells) != 8:
    fel.append(f'raden för Västafrika saknas eller har fel kolumner: {row("Västafrika")!r}')
else:
    pct = lambda c: int(c.rstrip(' %'))
    if pct(cells[2]) != 100:
        fel.append(f'Cliopatria ska täcka hela Västafrika, fick {cells[2]}')
    if pct(cells[4]) != 0:
        fel.append(f'Ingen gräns i källan ska vara 0 % i Västafrika, fick {cells[4]}')
    if pct(cells[3]) + pct(cells[5]) not in (99, 100, 101):
        fel.append(f'Karta + Bara i källan ska bli cirka 100 %, fick {cells[3]} + {cells[5]}')
    if 'Jolof' not in cells[7]:
        fel.append(f'romben Jolof (1350–1549) saknas bland punkterna i Västafrika 1500: {cells[7]!r}')
nam = [c.strip() for c in row('Nordamerika (norr om Mexiko)').split('|')[1:-1]]
if len(nam) != 8 or nam[2] != '0 %' or nam[4] != '100 %':
    fel.append(f'Nordamerika ska sakna gräns i den påhittade källan: {nam!r}')
if not re.search(r'\*\*Västafrika 1500:\*\* Testrike \(påhittat, #4318\) \d+,\d % \(nej\)', text):
    fel.append('testriket står inte bland Cliopatria-posterna som vi inte visar, med "nej"')

if fel:
    print('\n'.join(fel))
    sys.exit(1)
print('tackning_riken --regioner: källans gräns, kartans område, punkterna och de saknade posterna räknas rätt (#4318)')
