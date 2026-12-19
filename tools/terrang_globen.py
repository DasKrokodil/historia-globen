#!/usr/bin/env python3
"""Terräng på globen: ett bildlager över hela världen ur Natural Earths skuggade relief (#3020, beslut "ja" 2026-12-08).

Samma källa, samma sepiaton och samma landmask som skivorna i platsens karta (tools/terrang.py), men för hela jorden i en enda
ekvirektangulär bild: 4096 × 2048 bildpunkter (cirka 11 bildpunkter per grad, 32 MiB avkodad) och en mindre på 2048 × 1024 för
smal skärm (8 MiB). Skuggorna är sepia, ljuspartierna pergamenton, jämn mark och hav genomskinliga, så att globens kust, gränser och
hav syns som vanligt. Bilden är dagens relief, inte landskapet vid händelsens tid, och märks så i data/bildlager.json.

Källa: Natural Earth Shaded Relief 1:10m (SR_HR, public domain, härledd ur SRTM Plus) och ne_10m_land (public domain); se
data/sources.json (natural-earth-relief) och README. Kräver numpy och Pillow, som tools/terrang.py. Kör från projektets rot:
    python3 tools/terrang_globen.py [--relief SR_HR.tif] [--land ne_10m_land.geojson] [--ut images/lager]
Skriver terrang-2026.webp och terrang-2026-2048.webp och skriver ut storlekar och minne; raden i data/bildlager.json görs för hand.
"""
import argparse
import importlib.util
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
_spec = importlib.util.spec_from_file_location('terrang', Path(__file__).resolve().parent / 'terrang.py')
t = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(t)

W, H = 4096, 2048              # som grundkartans canvas (arkitekturens punkt 4)
W_SMALL, H_SMALL = 2048, 1024  # för smal skärm
VARLD = [-180.0, -90.0, 180.0, 90.0]


def bygg(relief, polys, w=W, h=H):
    """RGBA-bilden (h × w × 4, uint8) för hela jorden. relief är källans gråtonsbild (L, SRC_W × SRC_H) eller en gråtonsmatris."""
    gray = relief if isinstance(relief, np.ndarray) else np.asarray(relief.resize((w, h), Image.BICUBIC))
    mask = t.land_mask(polys, VARLD, w, h)
    return t.tone(gray, mask)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--relief', help='SR_HR.tif (annars hämtas SR_HR.zip)')
    ap.add_argument('--land', help='ne_10m_land.geojson (annars hämtas den)')
    ap.add_argument('--ut', type=Path, default=ROOT / 'images' / 'lager', help='mapp för bilderna (standard images/lager)')
    args = ap.parse_args(argv)
    relief = t.open_relief(args.relief)
    polys = t.land_polygons(args.land)
    args.ut.mkdir(parents=True, exist_ok=True)
    rgba = bygg(relief, polys)
    for namn, (w, h), q in (('terrang-2026.webp', (W, H), t.QUALITY), ('terrang-2026-2048.webp', (W_SMALL, H_SMALL), t.QUALITY)):
        sokvag = args.ut / namn
        t.save(rgba, sokvag, w, h, quality=q)
        print(f'{sokvag}: {w} × {h}, {sokvag.stat().st_size / 1024:.0f} kB, {w * h * 4 / 2**20:.0f} MiB avkodad')
    synlig = float((rgba[..., 3] > 8).mean())
    print(f'Synlig relief på {synlig:.0%} av bilden (land utan relief och hav är genomskinliga)')


if __name__ == '__main__':
    main()
