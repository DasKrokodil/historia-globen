#!/usr/bin/env python3
"""Vegetation för 6 000 år sedan ur pollen (BIOME 6000) som prickar på en bild (#3803, del av #3667 och #55).

Underlag: BIOME 6000 DB classified plotfile version 1 (Harrison 2017, University of Reading, doi:10.17864/1947.99, CC BY 4.0; källpost
biome6000), filen data/utkast/biome6000/biome6000-6ka-21ka.csv (krympt ur originalets Mac Roman; hämtad 2026-12-17 till grenen
inkommande/naturdata-1). Kolumner: Target age (ka), Site Name, Latitude, Longitude, Biome 6000 Consolidated Name, MegaBiomes (Scheme 2).
Raderna är provplatser; var och en har ett biom ur pollen, och ett av åtta megabiom.

Verktyget ritar de 1 819 platserna för 6 ka som en prick var, färg per megabiom, på en genomskinlig ekvirektangulär bild (hela jorden,
2048 x 1024, en bildpunkt = 0,176 grader, förlustfri WebP) med en tunn mörk kant runt varje prick. Ingenting fylls i mellan prickarna: platser utan prov är
tomma, och det betyder inte att där saknades växter (beslutet i docs/beslut/2026-12-18-biome6000-6ka-3803.md). Färgerna är Okabe-Itos
färgblindsäkra palett (utom grått för tundra) och samma som --bio-1..8 i css/style.css och teckenförklaringen i data/bildlager.json
(prov: tests/biome6000.test.mjs). 21 ka ritas inte (beslutet).

Kräver Pillow (som tools/terrang.py). Samma indata ger samma bild. Körs från projektets rot:
    python3 tools/biome_bild.py
    python3 tools/biome_bild.py --in <csv> --ut <webp>
"""
import argparse
import csv
import sys
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
IN_CSV = ROOT / 'data' / 'utkast' / 'biome6000' / 'biome6000-6ka-21ka.csv'
UT_PNG = ROOT / 'images' / 'lager' / 'biome6000-6ka.webp'
BREDD, HOJD = 2048, 1024
SS = 4                 # överupplösning för mjuka kanter
RADIE = 5.0            # prickens radie i bildpunkter (cirka 0,9 grader)
KANT = (30, 24, 18)    # den mörka kanten (samma mörkbruna som övriga lager)
KANTBREDD = 1.2
# Megabiom (kolumnen "MegaBiomes (Scheme 2)") i ritordning och teckenförklaringens ordning, med färg (--bio-N i css/style.css)
MEGABIOM = [
    ('tropical forest', '#009e73'),
    ('warm-temperate forest', '#56b4e9'),
    ('temperate forest', '#0072b2'),
    ('boreal forest', '#cc79a7'),
    ('savanna and dry woodland', '#e69f00'),
    ('grassland and dry shrubland', '#f0e442'),
    ('desert', '#d55e00'),
    ('tundra', '#bbbbbb'),
]
FARG = dict(MEGABIOM)


def hex_rgb(h):
    return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))


def las(csv_sokvag, ka='6'):
    """[(lat, lon, megabiom)] för målåldern ka, i filens ordning. Okänt megabiom stoppar körningen."""
    ut = []
    with open(csv_sokvag, encoding='utf-8', newline='') as f:
        for r in csv.DictReader(f):
            if r['Target age (ka)'].strip() != ka:
                continue
            mb = r['MegaBiomes (Scheme 2)'].strip()
            if mb not in FARG:
                sys.exit(f'Okänt megabiom {mb!r} i {r["Site Name"]!r}')
            ut.append((float(r['Latitude']), float(r['Longitude']), mb))
    return ut


def xy(lat, lon, skala=1):
    return ((lon + 180) / 360 * BREDD * skala, (90 - lat) / 180 * HOJD * skala)


def rita(platser):
    """RGBA-bild med en prick per plats. Megabiomen ritas i listans ordning, så att samma indata ger samma bild."""
    bild = Image.new('RGBA', (BREDD * SS, HOJD * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(bild)
    for namn, hexf in MEGABIOM:
        for lat, lon, mb in sorted(p for p in platser if p[2] == namn):
            x, y = xy(lat, lon, SS)
            r = (RADIE + KANTBREDD) * SS
            d.ellipse([x - r, y - r, x + r, y + r], fill=KANT + (255,))
            r = RADIE * SS
            d.ellipse([x - r, y - r, x + r, y + r], fill=hex_rgb(hexf) + (255,))
    return bild.resize((BREDD, HOJD), Image.LANCZOS)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--in', dest='ind', default=str(IN_CSV))
    ap.add_argument('--ut', default=str(UT_PNG))
    a = ap.parse_args()
    platser = las(a.ind)
    bild = rita(platser)
    Path(a.ut).parent.mkdir(parents=True, exist_ok=True)
    bild.save(a.ut, 'WEBP', lossless=True, method=6)
    antal = {n: sum(1 for p in platser if p[2] == n) for n, _ in MEGABIOM}
    print(f'{len(platser)} platser för 6 ka: ' + ', '.join(f'{n} {c}' for n, c in antal.items()))
    print(f'{a.ut}: {BREDD} x {HOJD}, {Path(a.ut).stat().st_size / 1024:.0f} kB')


if __name__ == '__main__':
    main()
