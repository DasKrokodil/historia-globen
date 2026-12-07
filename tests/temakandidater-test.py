#!/usr/bin/env python3
"""Prov för tools/temakandidater.py (#2584): bara kandidater, ingen text, rätt år och världsdel, inget utanför data/utkast/.

Inget nätverk: SPARQL-svar är påhittade provsvar i SPARQL-formatet.
Kör: python3 -I tests/temakandidater-test.py
"""
import json
import os
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools'))
import temakandidater as t  # noqa: E402
import bildkandidater  # noqa: E402

fel = []


def kolla(villkor, text):
    if not villkor:
        fel.append(text)


def rad(item, d, prec, sl, c1=None, c2=None, kon=None, k=None):
    r = {'item': {'value': 'http://www.wikidata.org/entity/' + item}, 'd': {'value': d}, 'prec': {'value': str(prec)},
         'sl': {'value': str(sl)}}
    if c1:
        r['c1'] = {'value': f'Point({c1[0]} {c1[1]})'}
    if c2:
        r['c2'] = {'value': f'Point({c2[0]} {c2[1]})'}
    if kon:
        r['kon'] = {'value': 'http://www.wikidata.org/entity/' + kon}
    if k:
        r['k'] = {'value': 'http://www.wikidata.org/entity/' + k}
    return r


# 1. År: SPARQL har år 0 = 1 f.Kr., alltså redan astronomiskt år
kolla(t.astronomiskt_ar('-0099-07-12T00:00:00Z') == -99, 'år -0099 ska bli -99 (100 f.Kr.)')
kolla(t.astronomiskt_ar('0000-01-01T00:00:00Z') == 0, 'år 0000 ska bli 0 (1 f.Kr.)')
kolla(t.astronomiskt_ar('1564-02-26T00:00:00Z') == 1564, 'år 1564 ska bli 1564')

# 2. Tolkning: plats, världsdel, dubbletter slås ihop, plats ur land när egen saknas
region = bildkandidater.region_funktion()
svar = {'results': {'bindings': [
    rad('Q1', '1564-01-01T00:00:00Z', 11, 90, c1=(-0.1, 51.5), kon='Q6581097'),
    rad('Q2', '-0099-01-01T00:00:00Z', 9, 120, c2=(35.0, 31.0)),
    rad('Q3', '1900-01-01T00:00:00Z', 9, 30),
    rad('Q4', '1700-01-01T00:00:00Z', 7, 50, c1=(139.7, 35.7), k='Q3918'),
    rad('Q4', '1700-01-01T00:00:00Z', 9, 50, c1=(139.7, 35.7), k='Q7075'),
]}}
d = dict(id='x', klasser=['Q3918', 'Q7075'], datum=['P571'], plats='egen_land', min_sl=8)
p = t.tolka(svar, d, region)
kolla(len(p) == 4, 'fyra olika poster')
kolla(p['Q1']['region'] == 'Europa' and p['Q1']['platsKalla'] == 'egen', 'Q1 ska vara Europa med egen plats')
kolla(p['Q2']['platsKalla'] == 'land' and p['Q2']['region'] == 'Asien', 'Q2 ska få plats ur landet')
kolla('region' not in p['Q3'], 'Q3 har ingen plats')
kolla(p['Q4']['precision'] == 9 and p['Q4']['klass'] == ['Q3918', 'Q7075'], 'Q4: bästa precision och båda klasserna')
kolla('Q' in str(p['Q1']['kon']), 'kön sparas som Q-id')

# 3. Utdata: ingen text, bara tillåtna fält, och bara under data/utkast/
tillatna = {'qid', 'year', 'precision', 'sitelinks', 'lon', 'lat', 'region', 'platsKalla', 'kon', 'klass', 'del'}
for q, post in p.items():
    post['del'] = 'x'
    extra = set(post) - tillatna - {'x'}
    kolla(not extra, f'{q} har otillåtna fält: {extra}')
per, utan = t.tabell(list(p.values()))
kolla(per[('tidigmodern', 'Asien')] == 1 and utan['1900'] == 1, 'tabellen räknar per period och världsdel och poster utan plats')
try:
    t.sakra_utkastvag(ROOT / 'data' / 'events.json')
    kolla(False, 'sakra_utkastvag ska stoppa en väg utanför data/utkast/')
except SystemExit:
    pass

# 4. Frågan: sitelinks-filter, datumegenskaper och klasser kommer med; personer går direkt på P31
f = t.bygg_fraga(t.TEMAN['personer']['delar'][0])
kolla('wd:Q5' in f and '?item wdt:P31 ?k' in f and 'psv:P569' in f and 'wdt:P19' in f and 'FILTER(?sl >= 50)' in f, 'personfrågan')
f = t.bygg_fraga(t.TEMAN['politik']['delar'][0])
kolla('?item wdt:P31 ?k' in f and 'P279' not in f and all(x in f for x in ('wd:Q7755', 'psv:P585', 'psv:P580')), 'politikfrågan')
kolla(all(k in t.KLASSER for tema in t.TEMAN.values() for dl in tema['delar'] for k in dl['klasser']),
      'varje klass i TEMAN ska ha en kontrollerad etikett i KLASSER')

# 5. Rapporten kan skrivas utan nätverk
rap = t.rapport({'personer': list(p.values())}, {})
kolla('| Europas andel |' in rap and '## Personer' in rap, 'rapporten har tabell och rubrik')

# 6. Byggnadsverk: från 1901 en fråga per klass (frågan med alla klasser gav 504), tidigare skivor oförändrade
anrop = []
t.sparql = lambda klient, fraga, log: (anrop.append(fraga), {'results': {'bindings': []}})[1]
t.kor_tema(None, 'byggnadsverk', region, lambda m: None)
kolla(len(anrop) == 5 + 2 * 7 + 1, f'byggnadsverk ska ge 20 frågor, gav {len(anrop)}')
sena = [q for q in anrop if 'YEAR(?d) >= 1901' in q or 'YEAR(?d) >= 1951' in q]
kolla(len(sena) == 14 and all(q.count('wd:Q') == 1 for q in sena), 'efter 1900 ska varje fråga ha en klass')

if fel:
    print('FEL i temakandidater:\n  ' + '\n  '.join(fel))
    sys.exit(1)
print('temakandidater: ok')
