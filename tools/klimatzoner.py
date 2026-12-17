#!/usr/bin/env python3
"""Klimatzoner: Köppen–Geiger i fem huvudgrupper, en bild per 30-årsperiod (#3801, del av #55).

Läser de fyra GeoTIFF-filerna i data/utkast/klimatzoner/ (Beck m.fl. 2023, Scientific Data 10:724, CC BY 4.0;
LZW-komprimerade, med palett, 3600 × 1800 i 0,1°, WGS 84, värde 0 = ingen klass, 1–30 = klasserna i beck-2023-legend.txt),
slår ihop de 30 klasserna till fem huvudgrupper efter första bokstaven i legend.txt och skriver en ekvirektangulär bild över hela världen
per period till images/lager/klimatzoner-<period>.png:

    A tropiskt   B torrt   C tempererat   D kallt   E polärt

Bilden är en palettbild med genomskinlighet (hav och punkter utan klass är genomskinliga), så globens egen karta syns under.
Perioderna är 1901–1930, 1931–1960, 1961–1990 och 1991–2020. Framtidsscenarierna (till 2099) används inte.

Kräver numpy och Pillow (används bara av verktygen, inte av appen). Körs från projektets rot:
    python3 tools/klimatzoner.py                       (alla fyra perioder)
    python3 tools/klimatzoner.py --period 1991_2020    (en period)
    python3 tools/klimatzoner.py --in <mapp> --ut <mapp>

Färgerna är verktygets förslag och skiljer sig tydligt i ljushet (mörkast A, ljusast E), så att de går att skilja även utan färgsyn;
den slutliga utformningen med teckenförklaring och mönster hör till bildlagret (#3802).
"""
import argparse
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
IN_DIR = ROOT / 'data' / 'utkast' / 'klimatzoner'
UT_DIR = ROOT / 'images' / 'lager'
PERIODER = ['1901_1930', '1931_1960', '1961_1990', '1991_2020']
GRUPPER = 'ABCDE'
GRUPPNAMN = {'A': 'tropiskt', 'B': 'torrt', 'C': 'tempererat', 'D': 'kallt', 'E': 'polärt'}
# RGB per huvudgrupp (index 1–5 i bildens palett; 0 = genomskinlig)
FARGER = {'A': (0, 96, 80), 'B': (214, 168, 74), 'C': (150, 200, 110), 'D': (74, 110, 184), 'E': (228, 232, 242)}
ALFA = 204  # 0,8 av 255
BREDD, HOJD = 3600, 1800

RAD = re.compile(r'^\s*(\d+):\s+([A-Z][A-Za-z]*)\s')


def las_legend(text):
    """{klassvärde: kod} ur beck-2023-legend.txt, till exempel {1: 'Af', 29: 'ET'}."""
    klasser = {}
    for rad in text.splitlines():
        m = RAD.match(rad)
        if m:
            klasser[int(m.group(1))] = m.group(2)
    return klasser


def huvudgrupper(klasser):
    """Uppslagstabell (numpy, längd max+1): klassvärde → 0 (ingen) eller 1–5 (A–E), efter kodens första bokstav."""
    tabell = np.zeros(max(klasser) + 1, dtype=np.uint8)
    for varde, kod in klasser.items():
        if kod[0] not in GRUPPER:
            raise ValueError(f'klass {varde} ({kod}) börjar inte på A–E')
        tabell[varde] = GRUPPER.index(kod[0]) + 1
    return tabell


def reklassa(varden, tabell):
    """Klassvärden (2D, uint8) → huvudgrupp 0–5. Värden över tabellens slut (okända klasser) blir 0."""
    ut = np.zeros(varden.shape, dtype=np.uint8)
    giltig = varden < len(tabell)
    ut[giltig] = tabell[varden[giltig]]
    return ut


def bygg_bild(grupper):
    """Huvudgrupper 0–5 → palettbild (P) med genomskinlig 0, i samma storlek."""
    bild = Image.fromarray(grupper, 'P')
    palett = [0, 0, 0]
    for g in GRUPPER:
        palett += list(FARGER[g])
    bild.putpalette(palett + [0] * (768 - len(palett)))
    bild.info['transparency'] = bytes([0] + [ALFA] * 5)
    return bild


def gor_period(period, in_dir, ut_dir, tabell):
    tif = Path(in_dir) / f'koppen-{period}-0p1.tif'
    if not tif.exists():
        raise FileNotFoundError(tif)
    varden = np.array(Image.open(tif))
    if varden.shape != (HOJD, BREDD):
        raise ValueError(f'{tif.name}: väntade {BREDD} × {HOJD}, fick {varden.shape[1]} × {varden.shape[0]}')
    grupper = reklassa(varden, tabell)
    bild = bygg_bild(grupper)
    ut = Path(ut_dir) / f'klimatzoner-{period.replace("_", "-")}.png'
    bild.save(ut, optimize=True, transparency=bild.info['transparency'])
    andel = {g: float((grupper == i + 1).sum()) / max(1, int((grupper > 0).sum())) for i, g in enumerate(GRUPPER)}
    return ut, andel


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--period', choices=PERIODER, help='bara en period (standard: alla fyra)')
    ap.add_argument('--in', dest='in_dir', default=str(IN_DIR), help='mapp med koppen-<period>-0p1.tif och beck-2023-legend.txt')
    ap.add_argument('--ut', default=str(UT_DIR), help='mapp för bilderna')
    a = ap.parse_args(argv)
    legend = Path(a.in_dir) / 'beck-2023-legend.txt'
    tabell = huvudgrupper(las_legend(legend.read_text(encoding='utf-8')))
    Path(a.ut).mkdir(parents=True, exist_ok=True)
    for period in ([a.period] if a.period else PERIODER):
        ut, andel = gor_period(period, a.in_dir, a.ut, tabell)
        delar = ', '.join(f'{g} {andel[g] * 100:.0f} %' for g in GRUPPER)
        print(f'{ut.relative_to(ROOT) if ut.is_relative_to(ROOT) else ut}: {ut.stat().st_size} byte; andel av landet: {delar}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
