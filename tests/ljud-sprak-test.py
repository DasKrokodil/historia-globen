#!/usr/bin/env python3
"""Prov för tools/ljud_sprak.py utan nät: Commons svaras av en låtsastransport."""
import json
import sys
import tempfile
import urllib.parse
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'tools'))
import hamta_lokalt  # noqa: E402
import ljud_sprak  # noqa: E402

TITEL = 'File:LL-Q9027 (swe)-Talare-hej.wav'
licens = ['CC BY-SA 4.0']


def transport(url, headers, timeout, max_bytes):
    q = dict(urllib.parse.parse_qsl(urllib.parse.urlparse(url).query))
    if q.get('list') == 'search':
        d = {'query': {'search': [{'title': TITEL}, {'title': 'File:LL-Q9027 (swe)-Talare-hejsan.wav'}]}}
    else:
        d = {'query': {'pages': [{'imageinfo': [{'url': 'https://upload.example/x.wav', 'descriptionurl': 'https://commons.wikimedia.org/wiki/x',
                                                 'extmetadata': {'LicenseShortName': {'value': licens[0]}}}]}]}}
    return 200, {}, json.dumps(d).encode()


with tempfile.TemporaryDirectory() as tmp:
    rot = Path(tmp)
    (rot / 'data/utkast/ljud').mkdir(parents=True)
    (rot / 'data/utkast/ljud/sprak-resa.json').write_text(json.dumps({'sprak': [{'lang': 'sv', 'qid': 'Q9027', 'iso3': 'swe', 'namn': 'svenska', 'ord': ['hej']}]}))
    (rot / 'data/resa-ljud.json').write_text(json.dumps({'klipp': []}))
    klient = hamta_lokalt.Hamtare(transport=transport, sleep=lambda s: None, logg=lambda s: None)
    doc = ljud_sprak.kor(rot, antal=3, torr=True, klient=klient, logg=lambda s: None, idag='2026-12-23')
    assert [(c['text'], c['speaker'], c['lang']) for c in doc['klipp']] == [('hej', 'Talare', 'sv')], doc
    licens[0] = 'CC BY-NC 4.0'
    doc = ljud_sprak.kor(rot, antal=3, torr=True, klient=klient, logg=lambda s: None, idag='2026-12-23')
    assert doc['klipp'] == [], 'en NC-licens får aldrig tas'
assert ljud_sprak.tolka_namn('File:LL-Q9027 (swe)-A-b.wav', 'Q9027', 'swe') == ('A', 'b')
assert ljud_sprak.tolka_namn('File:annat.wav', 'Q9027', 'swe') is None
print('ljud-sprak: ok')
