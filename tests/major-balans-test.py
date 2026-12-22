#!/usr/bin/env python3
"""Prov för tools/major_balans.py (#4310): andelen `major`/`top` och krig bland dem räknas per världsdel,
utkast och händelser utan plats räknas inte, och --fore väljer bara händelser före ett år.

  python3 tests/major-balans-test.py
"""
import importlib.util
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('major_balans', ROOT / 'tools' / 'major_balans.py')
mb = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mb)


def ev(id, lon, lat, start=1000, category='kultur', **extra):
    return {'id': id, 'start': start, 'category': category, 'review': 'source-checked',
            'location': {'type': 'Point', 'coordinates': [lon, lat]}, **extra}


PARIS, LIMA = (2.35, 48.85), (-77.04, -12.05)
events = [
    ev('a', *PARIS, major=True),
    ev('b', *PARIS, category='krig', major=True, top=True),
    ev('c', *PARIS),
    ev('d', *PARIS, review='draft', major=True),         # utkast räknas inte
    {'id': 'e', 'start': 1000, 'category': 'krig', 'major': True, 'review': 'source-checked'},  # utan plats
    ev('f', *LIMA, start=1200, major=True),
    ev('g', *LIMA, start=1600, category='krig', major=True),
]

rows = mb.count(events)
assert set(rows) == set(mb.REGIONS), rows
eu, am = rows['Europa'], rows['Amerika']
assert (eu['events'], eu['major'], eu['top'], eu['marked'], eu['marked_war']) == (3, 2, 1, 2, 1), eu
assert (am['events'], am['major'], am['marked'], am['marked_war']) == (2, 2, 2, 1), am
assert rows['Afrika']['events'] == 0 and mb.pct(0, 0) == '–'

fore = mb.count(events, before=1492)['Amerika']
assert (fore['events'], fore['major'], fore['marked_war']) == (1, 1, 0), fore

table = mb.table(rows)
assert '| Europa | 3 | 2 | 67 % | 1 | 33 % | 50 % (1 av 2) |' in table, table

# Den riktiga datan går att läsa och varje världsdel har händelser
real = mb.count(mb.load_events())
assert all(real[r]['events'] > 0 for r in mb.REGIONS), real
print('major_balans: alla prov gick igenom')
