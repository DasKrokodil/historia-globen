#!/usr/bin/env python3
"""Läser in musikutdragen till provläget Musik (#4723) efter arbetsflödet Hämta musik.

  python3 tools/musik_in.py <mapp med index.json>

data/musik.json säger vilka stycken som finns: Commons-filen (ref), var utdraget börjar (start) och hur långt det är (seconds).
Varje fil klipps, tonas ut och kodas om till mono-mp3 som audio/musik/<id>.mp3 (klippning och omkodning tillåts av public domain,
CC0, CC BY och CC BY-SA). Licens och utövare kontrolleras av en människa eller agent på filsidan innan stycket läggs i data/musik.json;
verktyget väljer ingenting själv. Kräver ffmpeg med libmp3lame.
"""
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
FADE = 3  # sekunder uttoning


def kommando(inn, ut, start, sekunder):
    return ['ffmpeg', '-y', '-loglevel', 'error', '-ss', str(start), '-i', str(inn), '-t', str(sekunder),
            '-af', f'afade=t=in:d=0.2,afade=t=out:st={sekunder - FADE}:d={FADE}', '-map', '0:a:0', '-map_metadata', '-1',
            '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '64k', str(ut)]


def las_in(mapp, rot=ROOT, kor=subprocess.run):
    filer = {f['ref']: f['fil'] for f in json.loads((mapp / 'index.json').read_text(encoding='utf-8'))['filer'] if f.get('status') == 'ok'}
    klara = []
    for p in json.loads((rot / 'data/musik.json').read_text(encoding='utf-8'))['pieces']:
        if not p.get('file'):
            continue  # stycke som bara har text
        if p['ref'] not in filer:
            print(f"{p['id']}: {p['ref']} finns inte i mappen, hoppas över")
            continue
        ut = rot / p['file']
        ut.parent.mkdir(parents=True, exist_ok=True)
        kor(kommando(mapp / filer[p['ref']], ut, p['start'], p['seconds']), check=True)
        klara.append(p['id'])
    return klara


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    print('Inlästa:', ', '.join(las_in(Path(sys.argv[1]))) or 'inga')
