"""Bakgrunderna från hamta.mjs till webp: python3 bakgrund.py <mapp med png> (kräver Pillow)"""
import pathlib, sys
from PIL import Image
for f in sorted(pathlib.Path(sys.argv[1]).glob('*.png')):
    Image.open(f).convert('RGB').save(pathlib.Path(__file__).parents[1] / ('bilder' if 'bakgrund-' not in f.name else 'gemensam') / (f.stem + '.webp'), quality=int(sys.argv[2]) if len(sys.argv) > 2 else 60, method=6)
