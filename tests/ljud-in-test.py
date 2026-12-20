#!/usr/bin/env python3
"""Prov för tools/ljud_in.py (#2628). Inget nätverk: en tillfällig kopia av det som behövs och en ton gjord med ffmpeg."""
import importlib.util
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('ljud_in', ROOT / 'tools' / 'ljud_in.py')
li = importlib.util.module_from_spec(spec)
spec.loader.exec_module(li)

fel = []


def check(villkor, text):
    if not villkor:
        fel.append(text)


post = {'handelse': 'prov', 'ref': 'File:Prov.ogg',
        'kalla': {'id': 'k', 'title': 't', 'url': 'https://example.org/k', 'license': 'CC BY-SA 3.0', 'checked': '2026-12-19'},
        'extra_kallor': [{'id': 'x', 'title': 'X', 'url': 'https://example.org/x', 'license': 'CC BY-SA 4.0', 'checked': '2026-12-20'}],
        'audio': {'speaker': 'A', 'lang': 'xx', 'text': 'x', 'translation': {'sv': 'y'}, 'reconstructed': False,
                  'about': {'text': {'sv': 'Fakta.'}, 'sources': ['x']}}}
check(li.kontrollera_post(post) == [], 'ett giltigt urval ska godkännas')
saknas = json.loads(json.dumps(post)); saknas['extra_kallor'] = []
check(any('about.sources' in f for f in li.kontrollera_post(saknas)), 'about utan källpost i extra_kallor ska avvisas')
nc = json.loads(json.dumps(post)); nc['kalla']['license'] = 'CC BY-NC 4.0'
check(any('inte tillåten' in f for f in li.kontrollera_post(nc)), 'NC ska avvisas')
rek = json.loads(json.dumps(post)); rek['audio']['reconstructed'] = True
check(any('rekonstruerat' in f for f in li.kontrollera_post(rek)), 'ett rekonstruerat klipp kräver en källa')
check(li.kontrollera_post({**post, 'kalla': {**post['kalla'], 'license': 'All rights reserved'}}) != [], 'alla rättigheter förbehållna ska avvisas')

# Verkliga urvalet ska vara giltigt
for p in li.las_urval(ROOT):
    check(li.kontrollera_post(p) == [], f"urvalet {p['handelse']}: {li.kontrollera_post(p)}")

if shutil.which('ffmpeg'):
    with tempfile.TemporaryDirectory() as tmp:
        rot = Path(tmp) / 'rot'
        (rot / 'data/utkast/ljud').mkdir(parents=True)
        (rot / 'data/handelser').mkdir(parents=True)
        (rot / 'data/sources.json').write_text('{\n  "schema": "historia-globen/sources@1",\n  "sources": [\n    {"id": "a", "title": "A", "url": "https://x.org/", "license": "CC0", "checked": "2026-01-01"}\n  ]\n}\n', encoding='utf-8')
        (rot / 'data/handelser/p.json').write_text('{\n  "events": [\n    {"id": "andra", "start": 1},\n    {"id": "prov", "start": 2, "title": {"sv": "Prov"}},\n    {"id": "tredje", "start": 3}\n  ]\n}\n', encoding='utf-8')
        (rot / 'data/utkast/ljud/urval.json').write_text(json.dumps({'klipp': [post]}), encoding='utf-8')
        mapp = rot / 'inkommande/ljud'
        mapp.mkdir(parents=True)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=2', str(mapp / 'prov-1__Prov.ogg')], check=True)
        (mapp / 'index.json').write_text(json.dumps({'filer': [{'ref': 'File:Prov.ogg', 'status': 'ok', 'fil': 'prov-1__Prov.ogg'}]}), encoding='utf-8')
        logg = []
        check(li.las_in(mapp, rot, torr=True, logg=logg.append) == 0 and not (rot / 'audio').exists(), 'torrkörning ska inte skriva något')
        check(li.las_in(mapp, rot, logg=logg.append) == 1, f'ett klipp ska läsas in: {logg}')
        mp3 = rot / 'audio/prov-1.mp3'
        check(mp3.is_file() and 0 < mp3.stat().st_size <= li.MAX_BYTES, 'mp3-filen ska finnas och vara under gränsen')
        check(mp3.read_bytes()[:3] == b'ID3' or mp3.read_bytes()[0] == 0xFF, 'filen ska vara en riktig mp3')
        srcs = json.loads((rot / 'data/sources.json').read_text(encoding='utf-8'))['sources']
        check([s['id'] for s in srcs] == ['a', 'k', 'x'], 'källposten ska läggas sist, en gång')
        ev = {e['id']: e for e in json.loads((rot / 'data/handelser/p.json').read_text(encoding='utf-8'))['events']}
        check(ev['prov']['audio'][0]['file'] == 'audio/prov-1.mp3' and ev['prov']['audio'][0]['source'] == 'k', 'audio ska ligga på rätt händelse')
        check(ev['prov']['sources'] == ['x'], f"about-källan ska läggas i händelsens sources: {ev['prov'].get('sources')}")
        check('audio' not in ev['andra'] and 'audio' not in ev['tredje'], 'andra händelser ska vara orörda')
        check(li.las_in(mapp, rot, logg=logg.append) == 1 and len(json.loads((rot / 'data/handelser/p.json').read_text(encoding='utf-8'))['events'][1]['audio']) == 1
              and [s['id'] for s in json.loads((rot / 'data/sources.json').read_text(encoding='utf-8'))['sources']] == ['a', 'k', 'x'], 'en andra körning ska inte dubblera')
else:
    print('ljud-in-test: ffmpeg saknas, omkodningen provas inte')

if fel:
    sys.exit('ljud-in-test: ' + '; '.join(fel))
print('ljud-in-test: ok')
