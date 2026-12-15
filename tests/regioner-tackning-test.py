#!/usr/bin/env python3
"""Prov för tools/regioner_tackning.py (#579): klasserna, vilka händelser som räknas, punkt i polygon med hål, kustmarginalen,
perioder och kategorier, kandidatregler, listan närmast fem och skyddet mot att skriva i data/.
Körs utan Natural Earth (små påhittade rutor som regioner). Kör: python3 -I tests/regioner-tackning-test.py"""
import json
import sys
import tempfile
from pathlib import Path

ROT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROT / 'tools'))
import regioner_tackning as rt  # noqa: E402


def ruta(adm1, land, namn, x0, y0, x1, y1, hal=None, adm0=None, iso='XX', **extra):
    ringar = [[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]]
    if hal:
        a, b, c, d = hal
        ringar.append([[a, b], [c, b], [c, d], [a, d], [a, b]])
    p = {'adm1_code': adm1, 'adm0_a3': adm0 or land[:3].upper(), 'iso_a2': iso, 'admin': land, 'name': namn, 'name_en': namn,
         'type_en': 'Province', 'iso_3166_2': None, 'latitude': (y0 + y1) / 2, 'longitude': (x0 + x1) / 2}
    p.update(extra)
    return {'type': 'Feature', 'properties': p, 'geometry': {'type': 'Polygon', 'coordinates': ringar}}


def h(id, lon, lat, start=1500, kat='krig'):
    return {'id': id, 'lon': lon, 'lat': lat, 'start': start, 'category': kat}


# Klasserna: 5+ / 3-4 / 1-2 / 0
assert [rt.klass(n) for n in (0, 1, 2, 3, 4, 5, 12)] == ['0', '1-2', '1-2', '3-4', '3-4', '5+', '5+']

# Händelser: draft, scope wide och händelser utan punkt räknas inte; scope place räknas (som placeEvents i js/place-geo.js)
with tempfile.TemporaryDirectory() as d:
    f = Path(d) / 'e.json'
    punkt = {'type': 'Point', 'coordinates': [10, 20]}
    f.write_text(json.dumps({'events': [
        {'id': 'a', 'category': 'krig', 'start': 1, 'location': punkt, 'review': 'source-checked'},
        {'id': 'b', 'category': 'krig', 'start': 1, 'location': punkt, 'review': 'draft'},
        {'id': 'c', 'category': 'krig', 'start': 1, 'location': punkt, 'review': 'two-sources', 'scope': 'wide'},
        {'id': 'd', 'category': 'krig', 'start': 1, 'location': None, 'review': 'source-checked'},
        {'id': 'e', 'category': 'krig', 'start': 1, 'location': punkt, 'review': 'source-checked', 'scope': 'place'},
        {'id': 'f', 'category': 'krig', 'start': 1, 'location': punkt, 'review': 'source-checked', 'scope': 'global'},
    ]}))
    ev, stopp = rt.las_handelser(f)
    assert [e['id'] for e in ev] == ['a', 'e', 'f'], ev   # scope global utan punkt faller bort i datan; med punkt räknas den som förut
    assert stopp == {'draft': 1, 'scope wide': 1, 'utan punkt': 1}, stopp

# De riktiga händelserna går att läsa, och inget som räknas är draft eller wide
ev, stopp = rt.las_handelser(ROT / 'data' / 'events.json')
assert len(ev) > 1000 and all(isinstance(e['lon'], (int, float)) for e in ev)

# Punkt i polygon, hål räknas som utanför
feat = [ruta('A-1', 'Alfa', 'Ett', 0, 0, 10, 10, hal=(4, 4, 6, 6)), ruta('A-2', 'Alfa', 'Tva', 10, 0, 20, 10)]
index, cell = rt.bygg_index(feat)
assert rt.hitta_region(index, cell, 1, 1)[:2] == (0, 'polygon')
assert rt.hitta_region(index, cell, 15, 5)[:2] == (1, 'polygon')
assert rt.hitta_region(index, cell, 5, 5)[0] is None, 'mitt i hålet är 111 km från kanten: utanför'
assert rt.hitta_region(index, cell, 4.1, 5)[:2] == (0, 'kust'), 'hålet räknas som utanför, men 11 km från kanten är inom marginalen'
assert 10 < rt.hitta_region(index, cell, 4.1, 5)[2] < 12, 'kantavstånd i km'

# Kustmarginalen: 0,1 grader (cirka 11 km) utanför räknas som kust, 0,3 grader (cirka 33 km) inte
assert rt.hitta_region(index, cell, 20.1, 5)[:2] == (1, 'kust')
assert rt.hitta_region(index, cell, 20.3, 5)[0] is None
# Utan marginal räknas bara polygonen
ev2 = [h('i', 4.1, 5), h('ute', 20.1, 5)]
reg, utanfor = rt.rakna(ev2, feat, kust=False)
assert [r['handelser'] for r in reg] == [0, 0] and utanfor == ['i', 'ute'], (reg, utanfor)
reg, utanfor = rt.rakna(ev2, feat, kust=True)
assert [r['handelser'] for r in reg] == [1, 1] and [r['kust'] for r in reg] == [1, 1] and utanfor == [], (reg, utanfor)

# Datumlinjen: segment där båda ändpunkterna ligger på ±180 är sömmen och räknas inte som kust
syd = ruta('F-1', 'Fiji', 'Ost', 170, -20, 180, -10, iso='FJ')
vast = ruta('F-2', 'Fiji', 'Vast', -180, -20, -170, -10, iso='FJ')
ix, c = rt.bygg_index([syd, vast])
assert rt.hitta_region(ix, c, 175, -15)[:2] == (0, 'polygon') and rt.hitta_region(ix, c, -175, -15)[:2] == (1, 'polygon')

# Räkning, kategorier, perioder och ensamma enheter
feat = [ruta('A-1', 'Alfa', 'Ett', 0, 0, 10, 10, adm0='ALF', iso='AL'), ruta('A-2', 'Alfa', 'Tva', 10, 0, 20, 10, adm0='ALF', iso='AL'),
        ruta('B-1', 'Beta', 'Ensam', 30, 0, 40, 10, adm0='BET', iso='BE')]
ev = [h('1', 1, 1, -3000, 'natur'), h('2', 2, 2, 100, 'kultur'), h('3', 3, 3, 1000, 'krig'), h('4', 4, 4, 1600, 'krig'),
      h('5', 5, 5, 1850, 'krig'), h('6', 12, 5, 1950, 'krig'), h('7', 35, 5, 2001, 'natur')]
reg, utanfor = rt.rakna(ev, feat)
assert [r['handelser'] for r in reg] == [5, 1, 1] and utanfor == []
assert reg[0]['kategori'] == {'natur': 1, 'kultur': 1, 'krig': 3}
assert set(reg[0]['period']) == {'forhistoria', 'antiken', 'medeltid', 'tidigmodern', '1800'}
assert [r['ensam'] for r in reg] == [False, False, True]
assert rt.kandidat(reg[0]) and not rt.kandidat(reg[2])
reg[0]['byggd'] = True
assert not rt.kandidat(reg[0]), 'en region i ett land som redan har landskap är inte kandidat'

# Närmast fem: flest först, ensamma och byggda hoppas över, högst n
feat = [ruta(f'C-{i}', 'Gamma', f'R{i}', i * 2, 0, i * 2 + 1, 1, adm0='GAM', iso='GA') for i in range(6)]
ev = []
for i, n in enumerate((4, 3, 2, 1, 0, 5)):
    ev += [h(f'e{i}{k}', i * 2 + 0.5, 0.5, 1500 + k * 100, ['krig', 'kultur'][k % 2]) for k in range(n)]
reg, _ = rt.rakna(ev, feat)
assert [r['handelser'] for r in reg] == [4, 3, 2, 1, 0, 5]
assert [r['namn'] for r in rt.narmast(reg, 2)] == ['R0', 'R1'], 'närmast fem: fyra först, sedan tre'
assert [r['namn'] for r in rt.narmast(reg, 50)] == ['R0', 'R1', 'R2', 'R3'], 'noll och fem och fler tas inte med'

# Sammanslagning till Natural Earths fält region (Frankrike, Italien): händelserna i enheterna läggs ihop
feat_f = [ruta('F-1', 'Fr', 'Dep1', 0, 0, 1, 1, adm0='FRX', iso='FR', region='Reg A'), ruta('F-2', 'Fr', 'Dep2', 1, 0, 2, 1, adm0='FRX', iso='FR', region='Reg A'),
        ruta('F-3', 'Fr', 'Dep3', 2, 0, 3, 1, adm0='FRX', iso='FR', region=None), ruta('G-1', 'Gx', 'Ett', 5, 0, 6, 1, adm0='GXX', iso='GX', region='R')]
reg_f, _ = rt.rakna([h('a', .5, .5, 1000, 'krig'), h('b', 1.5, .5, 1800, 'kultur'), h('c', 2.5, .5), h('d', 5.5, .5)], feat_f)
g = rt.slaa_ihop(reg_f, {'FRX'})
assert [(x['namn'], x['enheter'], x['handelser'], len(x['period'])) for x in g] == [('Reg A', 2, 2, 2)], 'bara FRX, bara enheter med region'

# Rapport och CSV
text = rt.rapport_md(reg, [], {'draft': 1}, 2, len(ev))
assert '| 5+ | 1 |' in text and '| 3-4 | 2 |' in text and '| 1-2 | 2 |' in text and '| 0 | 1 |' in text, text
assert 'R0 (C-0)' in text and 'Saknas' in text
rubrik, rader = rt.csv_rader(reg)
assert rubrik[:3] == ['adm1', 'adm0', 'iso_3166_2'] and len(rader) == 5, 'tomma regioner hoppas över'
assert all(len(r) == len(rubrik) for r in rader)
assert len(rt.csv_rader(reg, alla=True)[1]) == 6
assert [r[6] for r in rt.csv_rader(reg, minst=3)[1]] == ['R5', 'R0', 'R1'], 'minst tre: fem, fyra och tre händelser'

# Underlag: parning mot Wikidata-listan och huvudstad, artikelfil bredvid lander.json
with tempfile.TemporaryDirectory() as d:
    d = Path(d)
    (d / 'wikipedia__Ett.json').write_text('{}')
    land = {'qid': 'Q1', 'num': 4, 'iso': 'AL', 'namn': {'sv': 'Alfaland', 'en': 'Alfa'}, 'huvudstader': [
        {'namn': {'sv': 'Ettstad'}, 'perioder': [{'start': None, 'slut': None}], 'koord': 'Point(5 5)'},
        {'namn': {'sv': 'Gammalstad'}, 'perioder': [{'start': None, 'slut': '1900-01-01T00:00:00Z'}], 'koord': 'Point(15 5)'}],
        'regioner': [{'qid': 'Q11', 'P300': 'AL-A', 'P625': None, 'namn': {'sv': 'Ett', 'en': 'Ett'}, 'wikipediaFil': 'wikipedia__Ett.json'},
                     {'qid': 'Q12', 'P300': 'AL-B', 'P625': None, 'namn': {'en': 'Tva'}, 'wikipediaFil': 'wikipedia__Tva.json'}]}
    (d / 'lander.json').write_text(json.dumps({'lander': [land]}))
    feat = [ruta('A-1', 'Alfa', 'Ett', 0, 0, 10, 10, adm0='ALF', iso='AL', iso_3166_2='AL-A'),
            ruta('A-2', 'Alfa', 'Tva', 10, 0, 20, 10, adm0='ALF', iso='AL', iso_3166_2='AL-B')]
    reg, _ = rt.rakna([h('x', 1, 1)], feat)
    rt.underlag(reg, feat, [f'lander-9={d / "lander.json"}'])
    assert reg[0]['land_sv'] == 'Alfaland' and reg[0]['landniva'] == 'samma', reg[0]
    assert reg[0]['underlag']['artikel'] is True and reg[1]['underlag']['artikel'] is False
    assert reg[0]['underlag']['kalla'] == 'lander-9' and reg[0]['underlag']['metod'] == 'iso'
    assert reg[0]['huvudstad'] == 'Ettstad' and reg[1]['huvudstad'] == '', 'bara nuvarande huvudstad (period utan slut)'
    assert rt.namn_saknas(reg[0]) == ['de', 'es', 'fr'], 'sv och en finns (Wikidata och Natural Earth), resten saknas'

# En Wikidata-region utan etiketter (inget fält namn) får inte fälla körningen (kom upp i inkommande/lander-1)
with tempfile.TemporaryDirectory() as d:
    (Path(d) / 'lander.json').write_text(json.dumps({'lander': [
        {'qid': 'Q2', 'num': 5, 'iso': 'BE', 'namn': {'en': 'Beta'}, 'regioner': [{'qid': 'Q21', 'P300': None, 'P625': None}]}]}))
    feat = [ruta('B-1', 'Beta', 'Ett', 0, 0, 10, 10, adm0='BET', iso='BE'), ruta('B-2', 'Beta', 'Tva', 10, 0, 20, 10, adm0='BET', iso='BE')]
    reg, _ = rt.rakna([h('x', 1, 1)], feat)
    rt.underlag(reg, feat, [f'lander-9={Path(d) / "lander.json"}'])
    assert reg[0]['land_sv'] == 'Beta' and 'underlag' not in reg[0]

# Verktyget skriver aldrig i data/
try:
    rt.skyddad_utvag(str(ROT / 'data' / 'tabell.md'))
    raise AssertionError('en utväg i data/ ska vägras')
except SystemExit as e:
    assert 'data/' in str(e)
rt.skyddad_utvag(str(ROT / 'docs' / 'forstudier' / 'tabell.md'))
rt.skyddad_utvag('/tmp/tabell.md')

print('regioner-tackning-test: ok')
