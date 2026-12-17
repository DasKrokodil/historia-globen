#!/usr/bin/env python3
"""Skogen på globen: ett bildlager över hela världen ur ESA WorldCover 2021 (#3666, beslut "ja" i #3022).

Läser de små kartorna per ruta om 3 × 3 grader som tools/skog_varlden.py hämtar (en PNG per ruta, värdet är WorldCover-klassen, grov nivå
cirka 590 m; mappen ligger på grenen inkommande/skog-varlden) och räknar ut andelen träd (klass 10) per bildpunkt i en ekvirektangulär
bild över hela jorden, 32 bildpunkter per ruta, alltså 3840 × 1920. Skogen målas som en grön yta vars täckning följer andelen träd;
allt annat är genomskinligt, så globens land, hav och gränser syns som vanligt. ESA:s täckning slutar vid 82,5° N och 60° S; utanför är
bilden genomskinlig. Skogen är dagens (2021), inte skogen vid händelsens tid.

Kreditering (källans text, ordagrant): "© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021)
processed by ESA WorldCover consortium". Licens CC BY 4.0. Bearbetat här: nedskalad nivå, andel träd per bildpunkt, omfärgning.

Kräver numpy och Pillow. Kör från projektets rot:
    git fetch origin inkommande/skog-varlden
    git archive FETCH_HEAD inkommande/skog-varlden | tar -x -C /tmp/skog       (hämtar bara mappen med rutorna)
    python3 tools/skog_globen.py --rutor /tmp/skog/inkommande/skog-varlden
Skriver images/lager/skog-2021.webp (ändra med --ut) och skriver ut storlek och täckning.
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
GRON = (66, 112, 44)         # samma skogston som i platsens karta (tools/skog_skiva.py)
STYRKA = 0.92                # täckningen där hela bildpunkten är skog
PX = 32                      # bildpunkter per ruta om 3 grader
NORD = 82.5                  # ESA:s täckning slutar här
QUALITY, ALPHA_QUALITY = 70, 90


def trad_i_ruta(png, norr):
    """Andelen träd (0-1) per bildpunkt i en ruta, PX x PX. Rader norr om ESA:s täckning (82,5 grader) räknas som inga träd."""
    with Image.open(png) as im:
        a = np.asarray(im.convert('L'))
    trad = (a == 10).astype(np.uint8) * 255
    if norr > NORD:
        trad[:round((norr - NORD) / 3 * trad.shape[0])] = 0
    liten = Image.fromarray(trad, 'L').resize((PX, PX), Image.BOX)
    return np.asarray(liten, np.float32) / 255.0


def bygg(mapp):
    index = json.loads((mapp / 'index.json').read_text(encoding='utf-8'))
    b, h = 360 // 3 * PX, 180 // 3 * PX
    andel = np.zeros((h, b), np.float32)
    n = 0
    for r in index['rutor']:
        v, s, o, nn = r['bounds']
        x0 = int((v + 180) // 3) * PX
        y0 = int((90 - nn) // 3) * PX
        andel[y0:y0 + PX, x0:x0 + PX] = trad_i_ruta(mapp / r['file'], nn)
        n += 1
    return andel, n


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--rutor', type=Path, required=True, metavar='MAPP', help='mappen med skog-*.png och index.json (inkommande/skog-varlden)')
    ap.add_argument('--ut', type=Path, default=ROOT / 'images/lager/skog-2021.webp', metavar='FIL')
    args = ap.parse_args(argv)
    andel, n = bygg(args.rutor)
    rgba = np.zeros(andel.shape + (4,), np.uint8)
    rgba[..., :3] = GRON
    rgba[..., 3] = np.clip(andel * STYRKA * 255 + 0.5, 0, 255).astype(np.uint8)
    bild = Image.fromarray(rgba, 'RGBA')
    args.ut.parent.mkdir(parents=True, exist_ok=True)
    bild.save(args.ut, 'WEBP', quality=QUALITY, alpha_quality=ALPHA_QUALITY, method=6)
    print(f'{args.ut.name}: {bild.width} x {bild.height}, {n} rutor, {args.ut.stat().st_size} byte, '
          f'{(andel > 0.5).mean() * 100:.1f} % av bilden har mer än hälften träd')
    return 0


if __name__ == '__main__':
    sys.exit(main())
