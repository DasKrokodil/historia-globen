#!/usr/bin/env python3
"""Prov för tools/jordens_arter_underlag.py. Inget nätverk: en liten mapp byggs i en tillfällig katalog med samma form som
grenen inkommande/jordens-historia-2 (teman.json, wikidata-teman-1.json, Wikipedia-fil, bild)."""
import importlib.util
import json
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('jau', ROOT / 'tools' / 'jordens_arter_underlag.py')
jau = importlib.util.module_from_spec(spec)
spec.loader.exec_module(jau)


def check(cond, msg):
    if not cond:
        print('FEL:', msg)
        sys.exit(1)


# Wikidata: bara år före vår tideräkning blir Ma; år efter vår tideräkning och tomt ger None
check(jau.wikidata_ma('-68000000-01-01T00:00:00Z') == 68.0, 'wikidata_ma -68000000')
check(jau.wikidata_ma('-125500000-01-01T00:00:00Z') == 125.5, 'wikidata_ma decimal')
check(jau.wikidata_ma('+1900-01-01T00:00:00Z') is None, 'wikidata_ma efter vår tideräkning')
check(jau.wikidata_ma(None) is None, 'wikidata_ma None')

# Wikipedia: bara två enkla positionella tal; etagenamn och namngivna parametrar tolkas inte
tal = jau.wikipedia_tal('{{Infobox\n| fossil_range = {{fossilrange|68|66}}\n| x = 1\n}}')
check(tal == {'aldst_ma': 68.0, 'yngst_ma': 66.0}, f'wikipedia_tal två tal: {tal}')
check(jau.wikipedia_tal('| fossil_range = {{Fossil range|125.5}}\n') == {'aldst_ma': 125.5, 'yngst_ma': None}, 'wikipedia_tal ett tal')
check(jau.wikipedia_tal('| fossil_range = {{fossil range|Late Jurassic}}\n') is None, 'wikipedia_tal etagenamn')
check(jau.wikipedia_tal('| fossil_range = {{fossilrange|earliest=70|latest=66}}\n') is None, 'wikipedia_tal namngivna')
check(jau.wikipedia_tal('ingen infobox') is None, 'wikipedia_tal utan rad')
check(jau.wikipedia_tal(None) is None, 'wikipedia_tal None')


def bind(q, eg, v, precision=None, rang=None):
    b = {'q': {'value': 'http://www.wikidata.org/entity/' + q}, 'egenskap': {'value': eg}, 'varde': {'value': v}}
    if precision:
        b['precision'] = {'value': str(precision)}
    if rang:
        b['rang'] = {'value': 'http://wikiba.se/ontology#' + rang}
    return b


svar = {'results': {'bindings': [
    bind('Q1', 'namn:sv', 'Tyrannosaurus'),
    bind('Q1', 'enwiki', 'https://en.wikipedia.org/wiki/Tyrannosaurus_rex'),
    bind('Q1', 'P580', '-68000000-01-01T00:00:00Z', 3, 'NormalRank'),
    bind('Q1', 'P582', '-66000000-01-01T00:00:00Z', 3, 'PreferredRank'),
    bind('Q1', 'P582', '-1000000-01-01T00:00:00Z', 3, 'DeprecatedRank'),
    bind('Q2', 'P580', '-120000000-01-01T00:00:00Z'),
]}}
p = jau.wikidata_poster(svar)
check(p['Q1']['enwiki'] == 'Tyrannosaurus rex', 'enwiki från adress')
check(p['Q1']['namn'] == {'sv': 'Tyrannosaurus'}, 'namn')
check([x['ma'] for x in p['Q1']['slut']] == [66.0], 'avvisat värde utesluts')
check(p['Q2']['start'][0]['precision'] is None, 'precision saknas')

# Hela bygget i en tillfällig mapp
with tempfile.TemporaryDirectory() as t:
    m = Path(t)
    (m / 'a.jpg').write_bytes(b'x' * 12)
    (m / 'wikipedia__A.json').write_text(json.dumps({'parse': {'wikitext': {'*': '| fossil_range = {{fossilrange|68|66}}\n'}}}), encoding='utf-8')
    (m / 'wikipedia__B.json').write_text(json.dumps({'parse': {'wikitext': {'*': '| fossil_range = {{fossil range|Late Jurassic}}\n'}}}), encoding='utf-8')
    (m / 'teman.json').write_text(json.dumps({'datum': '2026-12-15', 'teman': [{'poster': [
        {'post': 'A', 'qid': 'Q1', 'enwiki': 'A', 'wikipediaFil': 'wikipedia__A.json', 'bilder': [{'commons': 'File:a.jpg', 'fil': 'a.jpg'}]},
        {'post': 'B', 'qid': 'Q2', 'enwiki': 'B', 'wikipediaFil': 'wikipedia__B.json', 'bilder': []},
    ]}]}), encoding='utf-8')
    (m / 'wikidata-teman-1.json').write_text(json.dumps(svar), encoding='utf-8')
    urval = {'arter': [{'namn': 'A', 'alder_ma': {'aldst': 83.6, 'yngst': 66.0}, 'period': 'Kritaperioden'},
                       {'namn': 'B', 'alder_ma': {'aldst': 125.0, 'yngst': 120.0}}]}
    d = jau.bygg(m, urval, idag='2026-12-15')
    a, b = d['arter']
    check(d['review'] == 'draft', 'allt är draft')
    check(a['jamforelse_ma']['wikidata_minus_pbdb_aldst'] == -15.6 and a['jamforelse_ma']['skiljer'], 'A skiljer sig mer än 10 Ma från PBDB')
    check(a['jamforelse_ma']['wikipedia_minus_pbdb_yngst'] == 0.0, 'A Wikipedia yngst stämmer')
    check(a['filer']['bilder'][0]['bytes'] == 12 and a['filer']['bilder'][0]['licens'] is None, 'bildens storlek, licens okontrollerad')
    check(b['wikipedia_fossil_range'] == 'ej tolkad', 'B etagenamn är otolkat')
    check(b['wikidata']['slut'] == [] and b['jamforelse_ma']['wikidata_minus_pbdb_yngst'] is None, 'B saknar slut hos Wikidata')
    check(not b['jamforelse_ma']['skiljer'], 'B: 120 mot 125 skiljer inte, saknade värden räknas inte')
    check(d['skiljer'] == ['A'] and d['antal']['arter'] == 2 and d['antal']['bilder'] == 1, 'antal')
    # ingen text ur Wikipedia följer med
    check('Late Jurassic' not in json.dumps(d), 'ingen Wikipedia-text kopieras')

    # main skriver filen
    ut = m / 'ut.json'
    (m / 'urval.json').write_text(json.dumps(urval), encoding='utf-8')
    check(jau.main([str(m), '--urval', str(m / 'urval.json'), '--ut', str(ut)]) == 0 and ut.exists(), 'main skriver filen')
    check(jau.main([str(m / 'finns-inte'), '--urval', str(m / 'urval.json'), '--ut', str(ut)]) == 2, 'main ger 2 när mappen saknas')

print('ok')
