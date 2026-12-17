#!/usr/bin/env python3
"""Prov för tools/klimatzoner.py (#3801): klassbytet mot legend.txt, huvudgrupperna, bildens storlek och genomskinlighet.
Använder filerna i data/utkast/klimatzoner/ (Beck m.fl. 2023) och en liten egen bild; inget nätverk. Kräver Pillow och numpy."""
import importlib.util
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('klimatzoner', ROOT / 'tools' / 'klimatzoner.py')
kz = importlib.util.module_from_spec(spec)
spec.loader.exec_module(kz)

fel = []


def kolla(villkor, text):
    if not villkor:
        fel.append(text)


legend_text = (kz.IN_DIR / 'beck-2023-legend.txt').read_text(encoding='utf-8')
klasser = kz.las_legend(legend_text)
kolla(sorted(klasser) == list(range(1, 31)), f'legend.txt ska ha klasserna 1–30, fick {sorted(klasser)}')
kolla(klasser[1] == 'Af' and klasser[14] == 'Cfa' and klasser[29] == 'ET' and klasser[30] == 'EF', f'klasskoderna stämmer inte: {klasser}')

tabell = kz.huvudgrupper(klasser)
raknade = {g: sum(1 for k in klasser.values() if k[0] == g) for g in kz.GRUPPER}
kolla(raknade == {'A': 3, 'B': 4, 'C': 9, 'D': 12, 'E': 2}, f'klasser per huvudgrupp: {raknade}')
for varde, kod in klasser.items():
    kolla(kz.GRUPPER[tabell[varde] - 1] == kod[0], f'klass {varde} ({kod}) hamnade i fel huvudgrupp')
kolla(tabell[0] == 0, 'värdet 0 (ingen klass) ska bli 0')

# Egen liten bild: alla klasser, 0 och ett okänt värde (200)
prov = np.array([[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
                 [16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 200]], dtype=np.uint8)
g = kz.reklassa(prov, tabell)
väntat = [0] + [1] * 3 + [2] * 4 + [3] * 9 + [4] * 12 + [5] * 2 + [0]
kolla(list(g.flatten()) == väntat, f'reklassa gav {list(g.flatten())}')

# Fel i legenden ska stoppas
try:
    kz.huvudgrupper({1: 'Xx'})
    fel.append('en klass som inte börjar på A–E ska ge fel')
except ValueError:
    pass

# Bilden: palett, genomskinlig 0, samma storlek
bild = kz.bygg_bild(g)
kolla(bild.mode == 'P' and bild.size == (16, 2), f'bildens läge/storlek: {bild.mode} {bild.size}')
rgba = bild.convert('RGBA')
kolla(rgba.getpixel((0, 0))[3] == 0 and rgba.getpixel((15, 1))[3] == 0, 'klass 0 och okänt värde ska vara genomskinliga')
kolla(rgba.getpixel((1, 0))[:3] == kz.FARGER['A'] and rgba.getpixel((1, 0))[3] == kz.ALFA, 'grupp A ska ha sin färg och sitt alfa')
ljus = {x: sum(c * w for c, w in zip(f, (0.2126, 0.7152, 0.0722))) for x, f in kz.FARGER.items()}
kolla(ljus['A'] < ljus['D'] < ljus['B'] < ljus['C'] < ljus['E'], f'huvudgrupperna ska skilja sig i ljushet, A mörkast och E ljusast: {ljus}')

# De riktiga filerna: storlek, värden, orientering och att perioderna skiljer sig
varden = {}
with tempfile.TemporaryDirectory() as tmp:
    for period in kz.PERIODER:
        ut, andel = kz.gor_period(period, kz.IN_DIR, tmp, tabell)
        bild = Image.open(ut)
        kolla(bild.size == (3600, 1800) and bild.mode == 'P', f'{ut.name}: {bild.size} {bild.mode}')
        kolla(ut.stat().st_size < 400_000, f'{ut.name} är större än väntat: {ut.stat().st_size} byte')
        kolla(abs(sum(andel.values()) - 1) < 1e-9 and all(v > 0.02 for v in andel.values()), f'{period}: andelar {andel}')
        r = np.array(Image.open(kz.IN_DIR / f'koppen-{period}-0p1.tif'))
        kolla(r.max() <= 30, f'{period}: värden över 30 ({r.max()})')
        varden[period] = r
        # Orientering: rad 0 = 90° N, kolumn 0 = 180° V (0,1° per bildpunkt)
        def klass(lon, lat):
            return klasser.get(int(r[int((90 - lat) * 10), int((lon + 180) * 10)]), '')
        kolla(klass(10, 25).startswith('B'), f'{period}: Sahara (10° Ö, 25° N) ska vara torrt, fick "{klass(10, 25)}"')
        kolla(klass(-60, -3).startswith('A'), f'{period}: Amazonas (60° V, 3° S) ska vara tropiskt, fick "{klass(-60, -3)}"')
        kolla(klass(100, 62).startswith('D'), f'{period}: Sibirien (100° Ö, 62° N) ska vara kallt, fick "{klass(100, 62)}"')
        kolla(klass(0, -80).startswith('E'), f'{period}: Antarktis (0°, 80° S) ska vara polärt, fick "{klass(0, -80)}"')
        kolla(klass(2, 47).startswith('C'), f'{period}: Frankrike (2° Ö, 47° N) ska vara tempererat, fick "{klass(2, 47)}"')
kolla(not np.array_equal(varden['1901_1930'], varden['1991_2020']), 'första och sista perioden ska skilja sig åt')

# Fel storlek ska stoppas
with tempfile.TemporaryDirectory() as tmp:
    Image.fromarray(np.zeros((10, 20), dtype=np.uint8), 'L').save(Path(tmp) / 'koppen-1901_1930-0p1.tif')
    try:
        kz.gor_period('1901_1930', tmp, tmp, tabell)
        fel.append('en bild med fel storlek ska ge fel')
    except ValueError:
        pass

if fel:
    print('FEL:')
    for f in fel:
        print(' -', f)
    raise SystemExit(1)
print('klimatzoner-test: ok')
