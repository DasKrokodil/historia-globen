#!/usr/bin/env python3
"""Prov för tools/kalla_hamta.py (#2631): cache, batch, år utan år 0 och jämförelse. Inget nätverk."""
import importlib.util
import json
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('kalla_hamta', ROOT / 'tools' / 'kalla_hamta.py')
kh = importlib.util.module_from_spec(spec)
spec.loader.exec_module(kh)


def tid(t):
    return [{'mainsnak': {'datavalue': {'value': {'time': t}}}}]


def post(label, start=None, slut=None, lon=None, lat=None):
    cl = {}
    if start:
        cl['P580'] = tid(start)
    if slut:
        cl['P582'] = tid(slut)
    if lon is not None:
        cl['P625'] = [{'mainsnak': {'datavalue': {'value': {'longitude': lon, 'latitude': lat}}}}]
    return {'labels': {'sv': {'value': label}}, 'claims': cl}


assert kh.wd_ar('+1066-00-00T00:00:00Z') == 1066
assert kh.wd_ar('-0490-00-00T00:00:00Z') == -489  # 490 f.Kr. = -489
assert kh.wd_ar('-0001-00-00T00:00:00Z') == 0     # 1 f.Kr. = 0

anrop = []
poster = {'Q1': post('A', '+1066-00-00T00:00:00Z', None, 0.5, 51.0), 'Q2': post('B', '-0490-00-00T00:00:00Z'), 'Q3': {'missing': ''}}


def transport(url, headers, timeout):
    anrop.append(url)
    ids = url.split('ids=')[1].split('&')[0].replace('%7C', '|').split('|')
    return json.dumps({'entities': {q: poster[q] for q in ids if q in poster}}).encode()


with tempfile.TemporaryDirectory() as tmp:
    h = kh.Hamtare(tmp, transport=transport)
    k = kh.hamta_wikidata(h, ['Q1', 'Q2', 'Q3', 'Q1'])
    assert len(anrop) == 1 and h.nat_anrop == 1, 'tre poster ska hämtas i ett anrop'
    assert k['Q1'] == {'etikett': 'A', 'start': 1066, 'slut': None, 'lon': 0.5, 'lat': 51.0}, k['Q1']
    assert k['Q2']['start'] == -489 and k['Q3'] is None
    kh.hamta_wikidata(h, ['Q1', 'Q2', 'Q3'])
    assert h.nat_anrop == 1, 'andra hämtningen ska komma ur cachen'
    h2 = kh.Hamtare(tmp, ny=True, transport=transport)
    kh.hamta_wikidata(h2, ['Q1', 'Q2', 'Q3'])
    assert h2.nat_anrop == 1, '--ny ska hämta om'
    gammal = kh.Hamtare(tmp, transport=transport, klocka=lambda: 10 ** 12)
    kh.hamta_wikidata(gammal, ['Q1', 'Q2', 'Q3'])
    assert gammal.nat_anrop == 1, 'gammal cache ska hämtas om'
    try:
        h.hamta('http://exempel.se/')
        raise SystemExit('http ska nekas')
    except ValueError:
        pass
    antal = len(anrop)
    big = ['Q%d' % i for i in range(100, 211)]
    kh.hamta_wikidata(h, big)
    assert len(anrop) - antal == 3, '111 poster ska bli tre anrop'

utkast = [{'id': 'a', 'qid': 'Q1', 'start': 1066, 'lon': 0.4, 'lat': 51.0},
          {'id': 'b', 'qid': 'Q2', 'start': -490},
          {'id': 'c', 'qid': 'Q3', 'start': 5},
          {'id': 'd', 'qid': 'Q1', 'start': 1067, 'end': 1070}]
av = kh.jamfor(utkast, k)
assert ('b', 'start', -490, -489) in av and ('c', 'post', 'Q3', None) in av
assert ('d', 'start', 1067, 1066) in av and ('d', 'end', 1070, None) in av
assert not any(x[0] == 'a' for x in av), 'liten koordinatskillnad ska vara inom toleransen'
print('kalla-hamta-test: ok')
