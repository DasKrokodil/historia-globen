"""PNG till WebP. python3 webp.py <pngmapp> <bildmapp> [film]: med film blir varje skiss bildserie en rörlig WebP (8 bilder i sekunden)."""
import sys, pathlib
from PIL import Image
fran, till = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
if 'film' in sys.argv:
    for namn in sorted({p.name.rsplit('-', 1)[0] for p in fran.glob('*-[0-9][0-9][0-9].png')}):
        b = [Image.open(p).convert('RGB') for p in sorted(fran.glob(f'{namn}-*.png'))]
        b[0].save(till / f'{namn}-rorlig.webp', save_all=True, append_images=b[1:], duration=[125] * (len(b) - 1) + [3000], loop=0, quality=60, method=3)
else:
    for p in fran.glob('*.png'): Image.open(p).convert('RGB').save(till / f'{p.stem}.webp', quality=80)
