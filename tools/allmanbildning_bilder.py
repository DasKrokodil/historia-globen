#!/usr/bin/env python3
"""Gör webp-bilderna till allmänbildningsquizet (#1126) ur en mapp som tools/hamta_lokalt.py --allmanbildning har fyllt.

    python3 tools/allmanbildning_bilder.py inkommande/allmanbildning-konst

För varje fråga i data/allmanbildning/*.json vars bildfil (image.file) saknas söks <fråge-id>.<jpg|png|webp|tif> i mappen.
Bilden krymps så att längsta sidan är högst 800 bildpunkter och sparas som webp, helst under 150 kB. Inget beskärs (det är
konstverk: hela bilden ska synas). Verktyget ändrar ingen data och kontrollerar ingen licens; licens och kreditering står i datan.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAX_SIDA = 800
MAX_BYTES = 150_000
ANDELSER = ('jpg', 'jpeg', 'png', 'webp', 'tif')


def saknade(rot=ROOT):
    """[(fråge-id, bildfil)] för frågorna vars bildfil saknas."""
    ut = []
    for fil in sorted((rot / 'data' / 'allmanbildning').glob('*.json')):
        for q in json.loads(fil.read_text(encoding='utf-8')).get('questions', []):
            mal = (q.get('image') or {}).get('file')
            if mal and not (rot / mal).is_file():
                ut.append((q['id'], mal))
    return ut


def konvertera(kalla, mal):
    """kalla → webp i mal. Returnerar filens storlek i byte."""
    from PIL import Image
    mal.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(kalla) as im:
        bild = im.convert('RGB')
        bild.thumbnail((MAX_SIDA, MAX_SIDA), Image.LANCZOS)
        for kvalitet in (82, 74, 66, 58, 50):
            bild.save(mal, 'WEBP', quality=kvalitet, method=6)
            if mal.stat().st_size <= MAX_BYTES:
                break
    return mal.stat().st_size


def main(argv=None, rot=ROOT):
    argv = sys.argv[1:] if argv is None else argv
    if len(argv) != 1 or not Path(argv[0]).is_dir():
        print(__doc__)
        return 2
    mapp, kvar = Path(argv[0]), []
    for qid, mal in saknade(rot):
        kalla = next((mapp / f'{qid}.{a}' for a in ANDELSER if (mapp / f'{qid}.{a}').is_file()), None)
        if not kalla:
            kvar.append(qid)
            continue
        print(f'{mal}: {konvertera(kalla, rot / mal) // 1000} kB')
    if kvar:
        print('Saknas i mappen: ' + ', '.join(kvar))
    return 1 if kvar else 0


if __name__ == '__main__':
    sys.exit(main())
