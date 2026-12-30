#!/usr/bin/env python3
"""Läser in ljudklipp efter en hämtning hemifrån (#2407, #2628; beslut 2026-12-19, punkt 7).

Underlaget är data/utkast/ljud/urval.json: per klipp händelsen, Commons-filen (`ref`), filsidans källpost (licensen och talaren är
kontrollerade på filsidan av en agent) och det som visas (`audio` utan `file`). Filerna hämtas hemifrån med
    python3 tools/hamta_lokalt.py --namn ljud --original --lista data/utkast/ljud/hamta.txt --push
och läses sedan in här:
    python3 tools/ljud_in.py inkommande/ljud [--torr]

Verktyget kodar om varje fil till mono-mp3 (högst 15 sekunder, högst cirka 100 kB, spelas i alla webbläsare; omkodningen är en
bearbetning som CC BY och CC BY-SA tillåter), sparar den som audio/<händelse-id>-<n>.mp3, lägger filsidans källpost sist i
data/sources.json (och `extra_kallor` för faktarutan om språket, `about`) och fältet `audio` på händelsens rad i data/handelser/<period>.json. Det väljer ingenting själv: ett klipp som
inte står i urval.json, eller som saknar källpost, läses aldrig in. Kör efteråt python3 tools/dela_data.py.
Kräver ffmpeg med libmp3lame.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAX_SEK = 15
MAX_BYTES = 100 * 1024
TILLATEN = re.compile(r'^(CC0|CC BY(?:-SA)? \d(?:\.\d)?(?: [A-Za-z]{2,3})?|Public domain|PD)\b', re.I)


def las_urval(rot=ROOT):
    doc = json.loads((rot / 'data/utkast/ljud/urval.json').read_text(encoding='utf-8'))
    return doc['klipp']


def kontrollera_post(post):
    """Fel i urvalet: licens som inte är tillåten, saknad källpost eller saknade fält. Tom lista om allt är i ordning."""
    fel = []
    k = post.get('kalla') or {}
    lic = str(k.get('license', ''))
    if not TILLATEN.match(lic) or re.search(r'\bNC\b|\bND\b|-NC|-ND|rights reserved', lic, re.I):
        fel.append(f"licensen {lic!r} är inte tillåten för ljud (PD, CC0, CC BY, CC BY-SA)")
    for f in ('id', 'title', 'url', 'checked'):
        if not k.get(f):
            fel.append(f'källposten saknar {f}')
    for f in ('speaker', 'lang', 'text', 'translation', 'reconstructed'):
        if f not in (post.get('audio') or {}):
            fel.append(f'audio saknar {f}')
    for k2 in post.get('extra_kallor') or []:
        for f in ('id', 'title', 'url', 'license', 'checked'):
            if not k2.get(f):
                fel.append(f'extra_kallor: källposten {k2.get("id", "?")} saknar {f}')
    about = (post.get('audio') or {}).get('about')
    if about:
        ids = {k['id'] for k in post.get('extra_kallor') or [] if k.get('id')}
        for s in about.get('sources') or []:
            if s not in ids:
                fel.append(f'about.sources: {s} saknas i extra_kallor (och finns kanske inte i sources.json)')
    if (post.get('audio') or {}).get('reconstructed') and not (post['audio'].get('reconstruction') or {}).get('source'):
        fel.append('ett rekonstruerat klipp kräver reconstruction med källa')
    return fel


def kod_om(inn, ut, fore=()):
    """Mono-mp3, 24 kHz, 48 kbit/s, högst MAX_SEK sekunder (bildspåret i en video tas bort). `fore` är ffmpeg-val före -i,
    till exempel -user_agent när inn är en adress. Returnerar fel som text, annars None."""
    ut.parent.mkdir(parents=True, exist_ok=True)
    r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *fore, '-i', str(inn), '-t', str(MAX_SEK), '-vn', '-ac', '1', '-ar', '24000',
                        '-c:a', 'libmp3lame', '-b:a', '48k', str(ut)], capture_output=True, text=True)
    if r.returncode != 0 or not ut.is_file():
        return f'ffmpeg misslyckades: {r.stderr.strip()[:200]}'
    if ut.stat().st_size > MAX_BYTES:
        ut.unlink()
        return f'klippet blir över {MAX_BYTES // 1024} kB'
    return None


def lagg_kalla(rot, kalla):
    """Lägger källposten sist i data/sources.json om id:t inte finns. True om den lades till."""
    sp = rot / 'data/sources.json'
    text = sp.read_text(encoding='utf-8')
    if f'"id": {json.dumps(kalla["id"], ensure_ascii=False)}' in text:
        return False
    rad = '    ' + json.dumps({k: kalla[k] for k in ('id', 'title', 'url', 'license', 'checked')}, ensure_ascii=False, separators=(', ', ': '))
    slut = text.rindex('\n  ]')
    sp.write_text(text[:slut] + ',\n' + rad + text[slut:], encoding='utf-8')
    return True


def lagg_audio(rot, handelse, klipp):
    """Lägger klippet sist i `audio` på händelsens rad i data/handelser/*.json. Returnerar sökvägen till periodfilen, eller None."""
    for fil in sorted((rot / 'data/handelser').glob('*.json')):
        rader = fil.read_text(encoding='utf-8').split('\n')
        for i, rad in enumerate(rader):
            if f'{{"id": "{handelse}",' not in rad:
                continue
            komma = rad.rstrip().endswith(',')
            e = json.loads(rad.strip().rstrip(','))
            lista = e.get('audio', [])
            if any(c['file'] == klipp['file'] for c in lista):
                return fil
            e['audio'] = lista + [klipp]
            for s in (klipp.get('about') or {}).get('sources', []):  # källan ska också räknas under Om uppgifterna
                if s not in e.get('sources', []):
                    e['sources'] = e.get('sources', []) + [s]
            indent = rad[:len(rad) - len(rad.lstrip())]
            rader[i] = indent + json.dumps(e, ensure_ascii=False, separators=(', ', ': ')) + (',' if komma else '')
            fil.write_text('\n'.join(rader), encoding='utf-8')
            return fil
    return None


def las_in(mapp, rot=ROOT, torr=False, logg=print):
    mapp = Path(mapp)
    index = json.loads((mapp / 'index.json').read_text(encoding='utf-8'))
    fran_ref = {p['ref']: p for p in index.get('filer', []) if p.get('status') == 'ok'}
    antal = 0
    for n, post in enumerate(las_urval(rot), 1):
        namn = f"{post['handelse']}-{post.get('nr', 1)}"
        fel = kontrollera_post(post)
        if fel:
            logg(f'{namn}: hoppas över, {"; ".join(fel)}')
            continue
        h = fran_ref.get(post['ref'])
        if not h:
            logg(f'{namn}: ej hämtad ({post["ref"]}), hoppas över')
            continue
        rel = f'audio/{namn}.mp3'
        if torr:
            logg(f'{namn}: skulle läsas in från {h["fil"]} som {rel}')
            continue
        f = kod_om(mapp / h['fil'], rot / rel)
        if f:
            logg(f'{namn}: {f}')
            continue
        lagg_kalla(rot, post['kalla'])
        for extra in post.get('extra_kallor') or []:
            lagg_kalla(rot, extra)
        klipp = {'file': rel, 'source': post['kalla']['id'], **post['audio']}
        fil = lagg_audio(rot, post['handelse'], klipp)
        if fil is None:
            logg(f'{namn}: händelsen {post["handelse"]} finns inte i data/handelser/')
            (rot / rel).unlink()
            continue
        logg(f'{namn}: ok, {rel} ({(rot / rel).stat().st_size // 1024} kB), {fil.name}')
        antal += 1
    return antal


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if len(args) != 1:
        sys.exit(__doc__)
    n = las_in(args[0], torr='--torr' in sys.argv)
    print(f'{n} klipp inlästa. Kör nu python3 tools/dela_data.py och bash scripts/build-site.sh.')
