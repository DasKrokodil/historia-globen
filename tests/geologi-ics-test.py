#!/usr/bin/env python3
"""Prov för tools/geologi_ics.py och data/geologi.json (#1514). Ingen nätverksåtkomst.

Kör: python3 -I tests/geologi-ics-test.py
"""
import copy
import importlib.util
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('geologi_ics', ROOT / 'tools' / 'geologi_ics.py')
g = importlib.util.module_from_spec(spec)
spec.loader.exec_module(g)


def block(iri, rank, broader, oldest, youngest, namn, order=1, margin=None, osaker=False):
    """Ett block som i ICS:s chart.ttl (bara det verktyget läser)."""
    lab = ' ,\n'.join(f'        "{t}"@{s}' for s, t in namn.items())
    uncertain = '            skos:note "uncertain" ;\n' if osaker else ''
    marg = f'            schema:marginOfError {margin} ;\n' if margin else ''
    return (f'gtsd:{iri}\n    a skos:Concept ;\n    gts:rank rank:{rank} ;\n'
            + (f'    skos:broader gtsd:{broader} ;\n' if broader else '')
            + f'    skos:prefLabel\n{lab} ;\n'
            f'    time:hasBeginning\n        [\n{uncertain}{marg}            gtsd:inMYA {oldest} ;\n        ] ;\n'
            f'    time:hasEnd\n        [\n            gtsd:inMYA {youngest} ;\n        ] ;\n'
            f'    sh:order {order} ;\n    schema:color "#7FA056"^^gtsd:RGBHex ;\n.\n')


N = {'en': 'X', 'de': 'X', 'es': 'X', 'fr': 'X'}
TTL = '\n'.join([
    'PREFIX gtsd: <https://data.stratigraphy.org/data/gts/>\n',
    block('Phanerozoic', 'Eon', 'Precambrian', '538.8', '0', N, margin='0.6'),
    block('Cenozoic', 'Era', 'Phanerozoic', '66.00', '0', N),
    block('Quaternary', 'Period', 'Cenozoic', '2.58', '0', N),
    block('Neogene', 'Period', 'Cenozoic', '23.04', '2.58', N),
    block('Holocene', 'Epoch', 'Quaternary', '0.0117', '0', N),  # epoker läses inte
    block('Ediacaran', 'Period', 'Neoproterozoic', '635', '538.8', N, osaker=True),
])


# ---- läsningen av ICS-filen
e = g.las_ttl(TTL)
assert sorted(e) == ['cenozoic', 'ediacaran', 'neogene', 'phanerozoic', 'quaternary'], sorted(e)
assert e['phanerozoic']['level'] == 'eon' and e['phanerozoic']['parent'] is None, 'Prekambrium är inget steg'
assert e['cenozoic']['oldest'] == {'ra': '66.00', 'margin_ra': None, 'osaker': False}, e['cenozoic']['oldest']
assert e['phanerozoic']['oldest']['margin_ra'] == '0.6'
assert e['ediacaran']['oldest']['osaker'] is True and e['ediacaran']['youngest']['osaker'] is False
assert g.tal('66.00') == 66 and isinstance(g.tal('66.00'), int) and g.tal('538.8') == 538.8

# ---- kontrollen mot PDF-tabellen
pdf = 'v 2026/06\n538.8 ±0.6\n538.8\n66.00\n2.58\n23.04\n~ 635\n'
assert g.kontrollera_mot_pdf(e, pdf) == []
saknas = g.kontrollera_mot_pdf(e, pdf.replace('538.8 ±0.6', '538.8 ±0.5'))
assert len(saknas) == 1 and 'phanerozoic (oldest)' in saknas[0], saknas
assert any('635' in s for s in g.kontrollera_mot_pdf(e, pdf.replace('~ 635', '635'))), 'tecknet ~ ska följa med'
assert g.pdf_poster('4031 ± 3\n~ 205.7\nPeriod\n')  == {('4031', '3', False), ('205.7', None, True)}

# ---- kontrollen mot Macrostrat
makro = [{'name': 'Cenozoic', 't_age': 0, 'b_age': 66}, {'name': 'Quaternary', 't_age': 0, 'b_age': 2.58},
         {'name': 'Neogene', 't_age': 2.58, 'b_age': 23.04}, {'name': 'Phanerozoic', 't_age': 0, 'b_age': 538.8}]
fel, antal, saknas = g.kontrollera_mot_macrostrat(e, makro)
assert fel == [] and antal == 8 and saknas == ['ediacaran'], (fel, antal, saknas)
makro[0]['b_age'] = 65
fel, _, _ = g.kontrollera_mot_macrostrat(e, makro)
assert len(fel) == 1 and 'cenozoic (oldest)' in fel[0], fel

# ---- avvikelse mellan tabellen och datafilen: tabellen följs och enheten märks
ee = {'ordovician': {'id': 'ordovician', 'youngest': {'ra': '443.1', 'margin_ra': '1.0'}},
      'silurian': {'id': 'silurian', 'oldest': {'ra': '443.1', 'margin_ra': '1.0'}}}
assert len(g.avvikelser(ee)) == 2
assert ee['ordovician']['youngest']['margin_ra'] == '0.9' and ee['silurian']['avviker'] is True
try:
    g.avvikelser(ee)  # datafilen har inte längre 1.0 (nu 0.9): listan ska ses över i stället för att tyst gälla
    raise AssertionError('väntade Fel när datafilens värde inte är det avvikelsen väntar sig')
except g.Fel:
    pass

# ---- svenska namn mot den svenska sidan
sida = ' '.join(g.SV.values()).replace('Fanerozoikum', 'Fanero-\nzoikum').replace('Neoproterozoikum', 'Neo-proterozoikum')
assert g.kontrollera_svenska(sida) == []
assert len(g.kontrollera_svenska(sida.replace('Krita', 'Kritaperioden-x'))) == 0  # ordet finns kvar som del av ett annat
assert len(g.kontrollera_svenska(sida.replace('Krita', ''))) == 1
assert len(g.SV) == 36

# ---- strukturen
doc = json.loads((ROOT / 'data' / 'geologi.json').read_text(encoding='utf-8'))
assert g.kontrollera_skala(doc) == [], g.kontrollera_skala(doc)
units = {u['id']: u for u in doc['units']}
assert len(units) == 36
assert [sum(1 for u in units.values() if u['level'] == k) for k in ('eon', 'era', 'period')] == [4, 10, 22]
assert units['cambrian']['oldest'] == {'ma': 538.8, 'margin': 0.6} and units['cambrian']['youngest'] == {'ma': 486.85, 'margin': 1.5}
assert units['cryogenian']['oldest'] == {'ma': 720, 'approx': True}, 'ICS "~" ska följa med'
assert units['ordovician']['youngest']['margin'] == 0.9 and 'note' in units['ordovician'] and 'note' in units['silurian']
assert units['proterozoic']['name']['fr'] == 'Protérozoïque'
assert all(u['review'] == 'source-checked' and u['name']['sv'] for u in units.values()), 'inget ur minnet och inget över source-checked'
assert not any('color' in json.dumps(u) for u in units.values()), 'ICS färger kopieras inte (#1510)'
sources = {s['id'] for s in json.loads((ROOT / 'data' / 'sources.json').read_text(encoding='utf-8'))['sources']}
assert all(s in sources for u in units.values() for s in u['sources'])


def fel_med(andra):
    d = copy.deepcopy(doc)
    andra(d)
    return g.kontrollera_skala(d)


def pick(d, uid):
    return next(u for u in d['units'] if u['id'] == uid)


assert any('finns två gånger' in f for f in fel_med(lambda d: d['units'].append(copy.deepcopy(d['units'][0]))))
assert any('föräldern' in f for f in fel_med(lambda d: pick(d, 'cambrian').update(parent='finns-inte')))
assert any('hör inte under' in f for f in fel_med(lambda d: pick(d, 'cambrian').update(parent='phanerozoic')))
assert any('äldre än' in f for f in fel_med(lambda d: pick(d, 'cambrian')['oldest'].update(ma=100)))
assert any('gränsen mellan dem' in f for f in fel_med(lambda d: pick(d, 'permian')['oldest'].update(ma=299)))
assert any('täcker inte' in f for f in fel_med(lambda d: [d['units'].remove(pick(d, 'quaternary'))]))
assert any('bara en eon' in f for f in fel_med(lambda d: pick(d, 'cambrian').update(parent=None)))

print('ok')
sys.exit(0)
