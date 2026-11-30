#!/usr/bin/env python3
"""Testar tools/faktakandidater.py (faktapipelinen, #2583) utan nätverk.

Anropen besvaras av en låtsasöppnare med påhittade, minimala svar i Wikidatas format; posterna är inga fakta och
hamnar aldrig i repot (utdata i en tillfällig mapp). Provet kontrollerar:
  - årtal före vår tideräkning räknas om ur Wikidatas JSON (-333 blir -332), och EDTF följer precisionen;
  - utdata är alltid review "draft", utan summary och utan category, och bara under data/utkast/ (sakra_utkastvag);
  - högst 25 % krig, kvot per världsdel, klasser som inte är händelser flaggas, och Wikidata-id som redan finns i events.json sorteras bort;
  - troliga dubbletter (år ±1 och inom 25 km) tas inte med i urvalet men listas.
Kör: python3 -I tests/faktakandidater-test.py
"""
import importlib.util
import json
import os
import sys
import tempfile
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('faktakandidater', ROOT / 'tools' / 'faktakandidater.py')
fk = importlib.util.module_from_spec(spec)
sys.path.insert(0, str(ROOT / 'tools'))
spec.loader.exec_module(fk)


def tid(t, precision=9):
    return {'mainsnak': {'snaktype': 'value', 'datavalue': {'value': {
        'time': t, 'precision': precision, 'calendarmodel': 'http://www.wikidata.org/entity/Q1985786'}}}, 'rank': 'normal'}


def item(q):
    return {'mainsnak': {'snaktype': 'value', 'datavalue': {'value': {'id': q}}}, 'rank': 'normal'}


def post(q, namn, t, lon, lat, klass='Q1', precision=9, land='Q900'):
    return {'id': q, 'labels': {'en': {'value': namn}},
            'claims': {'P585': [tid(t, precision)], 'P31': [item(klass)], 'P17': [item(land)],
                       'P625': [{'mainsnak': {'snaktype': 'value', 'datavalue': {'value': {
                           'latitude': lat, 'longitude': lon, 'globe': 'http://www.wikidata.org/entity/Q2'}}}, 'rank': 'normal'}]},
            'sitelinks': {'enwiki': {'url': f'https://en.wikipedia.org/wiki/{namn}'}}}


# Påhittade poster: Q101–Q108 i Asien, åtta "krig" (klass Q10) och fyra annat (klass Q20). Q199 finns redan.
POSTER = {f'Q{100 + i}': post(f'Q{100 + i}', f'Testkrig {i}', f'+1{600 + i}-00-00T00:00:00Z', 100 + i, 30, 'Q10')
          for i in range(1, 9)}
POSTER.update({f'Q{120 + i}': post(f'Q{120 + i}', f'Testhandelse {i}', f'+1{700 + i}-00-00T00:00:00Z', 80 + i, 25, 'Q20')
               for i in range(1, 5)})
POSTER['Q130'] = post('Q130', 'Testgrav', '-0333-00-00T00:00:00Z', 70, 30, 'Q20', precision=8)
POSTER['Q131'] = post('Q131', 'Testdubblett', '+1650-00-00T00:00:00Z', 50.0, 30.0, 'Q20')
POSTER['Q900'] = {'id': 'Q900', 'labels': {'sv': {'value': 'Testland'}, 'en': {'value': 'Testland'}}}


class Last:
    def __init__(self):
        self.urls = []

    def __call__(self, url):
        self.urls.append(url)
        q = urllib.parse.parse_qs(urllib.parse.urlparse(url).query)
        if 'sparql' in url:
            fraga = q['query'][0]
            if 'Q1190554' in fraga:  # vilka klasser som är händelser: bara Q10 (Q20 är "ingen händelse")
                return {'results': {'bindings': [{'k': {'value': 'http://www.wikidata.org/entity/Q10'}}]}}
            if 'P279*' in fraga:
                return {'results': {'bindings': [{'k': {'value': 'http://www.wikidata.org/entity/Q10'},
                                                  'rot': {'value': 'http://www.wikidata.org/entity/Q178561'}}]}}
            ids = [k for k in POSTER if k != 'Q900'] + ['Q199']
            return {'results': {'bindings': [{'item': {'value': f'http://www.wikidata.org/entity/{k}'},
                                              'n': {'value': '10'}} for k in ids]}}
        assert q['action'][0] == 'wbgetentities'
        return {'entities': {k: POSTER.get(k, {'id': k, 'missing': ''}) for k in q['ids'][0].split('|')}}


def main():
    # Årtal och EDTF
    assert fk.wikidata_ar('-0333-00-00T00:00:00Z') == -332
    assert fk.wikidata_ar('+0001-00-00T00:00:00Z') == 1
    assert fk.wikidata_ar('-0001-00-00T00:00:00Z') == 0
    assert fk.edtf(-332, -332, 9) == '-0332'
    assert fk.edtf(1960, 1960, 8) == '196X'
    assert fk.edtf(1500, 1510, 7) == '1500~/1510~'

    # Taket per föreslagen kategori: tio katastrofer och två okända ger högst fyra katastrofer av tio
    def k(i, kat):
        return {'id': f'wd-q{i}', 'start': i, 'kandidat': {'varldsdel': 'Asien', 'kategoriForslag': kat, 'dubbletter': [],
                                                           'arHandelse': True, 'sprakversioner': 100 - i}}
    v = fk.valj([k(i, 'katastrofer') for i in range(10)] + [k(20, None), k(21, None)], 10, ['Asien'])
    assert sum(1 for x in v if x['kandidat']['kategoriForslag'] == 'katastrofer') == 4 and len(v) == 6, v

    with tempfile.TemporaryDirectory() as t:
        tmp = Path(t)
        ev = tmp / 'events.json'
        ev.write_text(json.dumps({'events': [
            {'id': 'finns', 'wikidata': 'Q199', 'start': 1, 'end': 1, 'title': {'en': 'x'},
             'location': {'type': 'Point', 'coordinates': [0, 0]}},
            {'id': 'nara', 'start': 1650, 'end': 1650, 'title': {'sv': 'Något annat'},
             'location': {'type': 'Point', 'coordinates': [50.1, 30.0]}}]}), encoding='utf-8')
        orig = fk.befintliga
        fk.befintliga = lambda utom=None: orig(ev, tmp / 'fakta', utom)
        fk.region = lambda lat, lon: 'Asien'
        last = Last()
        klient = fk.Klient(opener=last, sleep=lambda s: None, log=lambda m: None)
        valda, dubb, rapport = fk.kor(klient, period='tidigmodern', regioner=['Asien'], antal=8, log=lambda m: None)
        fk.befintliga = orig

        assert rapport['finnsRedan'] == 1, rapport
        assert all(k['wikidata'] != 'Q199' for k in valda)
        assert rapport['krig'] <= 2 and rapport['krig'] == sum(1 for k in valda if k['kandidat']['kategoriForslag'] == 'krig'), rapport
        assert [d['wikidata'] for d in dubb] == ['Q131'], dubb
        assert all(k['wikidata'] != 'Q131' for k in valda)
        assert rapport['bortsorterade'].get('utanför perioden') == 1, rapport  # Q130 ligger i antiken
        assert len(valda) == 6, (len(valda), rapport)  # 2 krig (taket) och 4 annat
        for k in valda:
            assert k['review'] == 'draft' and 'summary' not in k and 'category' not in k
            assert k['sources'] == ['wikidata'] and k['id'] == 'wd-' + k['wikidata'].lower()
            assert k['place']['sv'] == 'Testland (i dag)'
            assert k['kandidat']['sprakversioner'] == 10
            assert k['kandidat']['arHandelse'] == (k['kandidat']['kategoriForslag'] == 'krig')
            if not k['kandidat']['arHandelse']:
                assert any('ingen händelse' in x for x in k['kandidat']['kontroll'])

        # Antiken: Q130 är -333 i JSON och ska bli -332
        valda2, _, _ = fk.kor(fk.Klient(opener=Last(), sleep=lambda s: None, log=lambda m: None),
                              period='antiken', regioner=['Asien'], antal=5, log=lambda m: None)
        g = next(k for k in valda2 if k['wikidata'] == 'Q130')
        assert g['start'] == -332 and g['edtf'] == '-0332', g
        assert any('grov datering' in x for x in g['kandidat']['kontroll'])

        # Utdata bara under data/utkast/ (eller provmappen)
        try:
            fk.skriv(tmp / 'fel.json', valda, dubb, rapport, {})
        except SystemExit:
            pass
        else:
            raise AssertionError('skriv() skrev utanför data/utkast/')
        os.environ['HISTORIA_GLOBEN_PROV_UT'] = str(tmp / 'ut')
        f = fk.skriv(tmp / 'ut' / 'prov.json', valda, dubb, rapport, {'period': 'tidigmodern'}, idag='2026-11-30')
        d = json.loads(f.read_text(encoding='utf-8'))
        assert d['schema'] == 'historia-globen/events@1' and len(d['events']) == 6
        assert all(e['review'] == 'draft' and 'summary' not in e for e in d['events'])

    print('faktakandidater-test: ok')
    return 0


if __name__ == '__main__':
    sys.exit(main())
