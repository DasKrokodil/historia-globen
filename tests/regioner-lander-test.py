#!/usr/bin/env python3
"""Prov för tools/regioner_lander.py (#3674): parningen (ISO, namn, punkt i polygon), kommunskyddet, nivåbedömningen
och de färdiga listorna i data/utkast/regioner/. Kör: python3 tests/regioner-lander-test.py"""
import json
import sys
from pathlib import Path

ROT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROT / 'tools'))
import regioner_lander as rl  # noqa: E402


def ne(adm1, iso, namn, typ, ruta, **extra):
    x0, y0, x1, y1 = ruta
    p = {'adm1_code': adm1, 'iso_3166_2': iso, 'name': namn, 'type_en': typ, 'iso_a2': 'XX'}
    p.update(extra)
    return {'properties': p, 'geometry': {'type': 'Polygon', 'coordinates': [[[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]]}}


def wd(qid, iso, en, punkt=None):
    return {'qid': qid, 'P300': iso, 'namn': {'en': en, 'sv': en}, 'P625': punkt}


# Namn utan accenter, versaler och ord som region och county
assert rl.norm('Ústí nad Labem Region') == 'usti nad labem', rl.norm('Ústí nad Labem Region')
assert rl.norm('County Cork') == 'cork'

# Punkt i polygon, också med hål och över flera polygoner
kvadrat = {'type': 'Polygon', 'coordinates': [[[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]], [[4, 4], [6, 4], [6, 6], [4, 6], [4, 4]]]}
assert rl.i_polygon(1, 1, kvadrat) and not rl.i_polygon(5, 5, kvadrat) and not rl.i_polygon(11, 5, kvadrat)
assert rl.punkt('Point(17.74 45.311)') == (17.74, 45.311) and rl.punkt(None) is None and rl.punkt('x') is None

# Parning: ISO först, sedan namn, sist punkt; aldrig två på samma enhet
enheter = [ne('A-1', 'XX-A', 'Alfa', 'County', (0, 0, 10, 10)), ne('A-2', 'XX-B', 'Beta', 'County', (10, 0, 20, 10)),
           ne('A-3', 'XX-C', 'Gamma', 'County', (20, 0, 30, 10)), ne('A-4', None, 'Delta', 'County', (30, 0, 40, 10))]
lista = [wd('Q1', 'XX-A', 'Alfa Region'), wd('Q2', 'XX-99', 'Beta County'), wd('Q3', 'XX-98', 'Okänt', 'Point(25 5)'),
         wd('Q4', None, 'Alfa Region 2', 'Point(5 5)')]
par = rl.para(lista, enheter)
assert par[0] == (0, 'iso') and par[1] == (1, 'namn') and par[2] == (2, 'punkt'), par
assert 3 not in par, 'enheten Alfa är redan tagen, en andra region får inte dela den'

# Punkt i polygon används bara när listorna är ungefär lika långa
assert rl.para([wd('Q9', None, 'Stor', 'Point(5 5)')], enheter) == {}, 'en region mot fyra enheter: ingen gissning'

# Kommunskyddet: en kommun i Wikidata paras inte med ett län
assert rl.kommun_mot_region('Alytus City Municipality', 'County')
assert not rl.kommun_mot_region('Veles Municipality', 'Municipality') and not rl.kommun_mot_region('Skåne County', 'County')
lan = [ne('L-1', 'XX-L', 'Alytus', 'County', (0, 0, 10, 10))]
assert rl.para([wd('Q5', None, 'Alytus City Municipality')], lan) == {}, 'kommunen paras inte med länet av samma namn'

# Alternativnamn används inte (de pekar ibland på andra enheter)
assert 'federation of bosnia and herzegovina' not in rl.ne_namn({'name': 'Zenica-Doboj', 'name_alt': 'Federation of Bosnia and Herzegovina'})

# Nivån
assert rl.niva(10, 10, 10) == 'samma' and rl.niva(10, 3, 3) == 'wd-finare' and rl.niva(3, 18, 3) == 'ne-finare'
assert rl.niva(16, 12, 10) == 'delvis' and rl.niva(20, 52, 10) == 'olika' and rl.niva(0, 5, 0) == 'olika'

# Ett land utan koppling (olika nivåer) skriver ingen koppling och listar allt öppet
land = {'iso': 'XX', 'qid': 'Q0', 'namn': {'sv': 'Xland'}, 'regioner': [wd('Q%d' % i, None, 'R%d' % i) for i in range(5)]}
ut = rl.bygg(land, enheter)
assert ut['niva'] == 'olika' and ut['regioner'] == [] and len(ut['barWikidata']) == 5 and len(ut['barNaturalEarth']) == 4 and ut['anmarkning']

# De färdiga listorna: 53 länder, unika enheter, bara kända nivåer och metoder, minst ett namn
mapp = ROT / 'data' / 'utkast' / 'regioner'
filer = sorted(mapp.glob('*.json'))
assert len(filer) == 53, len(filer)
nivaer = {'samma', 'ne-finare', 'wd-finare', 'delvis', 'olika'}
tot = 0
for f in filer:
    d = json.loads(f.read_text(encoding='utf-8'))
    assert d['land'] == f.stem and d['schema'] == 'historia-globen/regioner-utkast@1', f
    assert d['niva'] in nivaer, (f, d['niva'])
    ids = [r['adm1'] for r in d['regioner']]
    assert len(ids) == len(set(ids)), f'{f.name}: samma Natural Earth-enhet två gånger'
    assert len(ids) == d['antalParade'] or d['niva'] == 'olika', f
    assert len(d['barWikidata']) + len(d['regioner']) == d['antalWikidata'], f.name
    assert d['niva'] != 'olika' or d['regioner'] == [], f'{f.name}: ingen koppling när nivåerna skiljer sig'
    for r in d['regioner']:
        tot += 1
        assert r['metod'] in ('iso', 'namn', 'punkt-osaker'), r
        assert any(r['namn'].values()), f'{f.name}: {r["qid"]} saknar namn på alla språk'
        assert r['koord'] is None or r['koord'].startswith('Point('), r
assert tot > 1000, tot
print('ok: regioner_lander, %d länder, %d parade regioner' % (len(filer), tot))
