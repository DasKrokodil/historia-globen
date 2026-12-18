#!/usr/bin/env python3
"""Prov för tools/biome_bild.py (#3803): läsning av CSV:n, en prick per plats i megabiomets färg med mörk kant, genomskinligt mellan prickarna,
och samma bild för samma indata. Inget nätverk."""
import importlib.util
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('biome', ROOT / 'tools' / 'biome_bild.py')
b = importlib.util.module_from_spec(spec)
spec.loader.exec_module(b)


def check(cond, msg):
    if not cond:
        print('FEL:', msg)
        sys.exit(1)


with tempfile.TemporaryDirectory() as d:
    f = Path(d) / 'p.csv'
    f.write_text('Target age (ka),Site Name,Latitude,Longitude,Biome 6000 Consolidated Name,MegaBiomes (Scheme 2)\n'
                 '6,Ett,0,0,x,tropical forest\n6,Två,60,-100,x,boreal forest\n21,Tre,10,10,x,desert\n', encoding='utf-8')
    platser = b.las(f)
    check(platser == [(0.0, 0.0, 'tropical forest'), (60.0, -100.0, 'boreal forest')], f'bara 6 ka läses: {platser}')
    bild = b.rita(platser)
    check(bild.size == (b.BREDD, b.HOJD) and bild.mode == 'RGBA', 'bildens storlek och läge')
    x, y = b.xy(0, 0)
    check(bild.getpixel((int(x), int(y)))[:3] == b.hex_rgb('#009e73') and bild.getpixel((int(x), int(y)))[3] == 255, 'pricken i mitten har megabiomets färg')
    check(bild.getpixel((10, 10))[3] == 0, 'mellan prickarna är bilden genomskinlig')
    x2, y2 = b.xy(10, 10)
    check(bild.getpixel((int(x2), int(y2)))[3] == 0, '21 ka ritas inte')
    check(bild.tobytes() == b.rita(platser).tobytes(), 'samma indata ger samma bild')
    kant = bild.getpixel((int(x + b.RADIE + 0.5), int(y)))
    check(kant[3] > 0 and sum(kant[:3]) < 3 * 128, f'prickens kant är mörk: {kant}')
    bad = Path(d) / 'q.csv'
    bad.write_text('Target age (ka),Site Name,Latitude,Longitude,Biome 6000 Consolidated Name,MegaBiomes (Scheme 2)\n6,Fel,0,0,x,okänt\n', encoding='utf-8')
    try:
        b.las(bad)
        check(False, 'okänt megabiom ska stoppa körningen')
    except SystemExit:
        pass
real = b.las(b.IN_CSV)
check(len(real) == 1819, f'1 819 platser för 6 ka: {len(real)}')
print('ok: tools/biome_bild.py')
