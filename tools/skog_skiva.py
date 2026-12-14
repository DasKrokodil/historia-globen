#!/usr/bin/env python3
"""Skogsskivor för platsens karta: skogen (ESA WorldCover 2021, klassen träd) inbakad i terrängskivans relief (#3022, beslut "ja 3").

För varje terrängskiva (rad "terrang" i data/bildlager.json) hämtas bara de delar av ESA WorldCover-rutorna som behövs, med
HTTP-delhämtning (tools/skog_varlden.py), på den bildnivå som är lagom fin för skivans upplösning. Andelen träd per bildpunkt
räknas ut och bakas in i reliefen som grön ton, så att land, vatten och skuggning är som i terrängskivan. Skivan får samma
ram (bounds) och storlek som terrängskivan och sparas som images/karta/skog-<plats>.webp.

Skogen är dagens (2021), inte skogen vid händelsens tid; märkningen står i raden "skog" i data/bildlager.json.
Kreditering (källans text, ordagrant): "© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021)
processed by ESA WorldCover consortium". Licens CC BY 4.0. Bearbetat här: nedskalad nivå, andel träd per bildpunkt, omfärgning.

Kräver numpy och Pillow (som tools/terrang.py). Kör från projektets rot:
    python3 tools/skog_skiva.py --plats oland                      skriver images/karta/skog-oland.webp och skriver ut raden för bildlager.json
    python3 tools/skog_skiva.py --plats oland --ut /tmp/skog       skriver skivan på annan plats (till exempel för en skärmbild)
"""
import argparse
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
import skog_varlden as sv  # noqa: E402

GRON = np.array([66.0, 112.0, 44.0])   # skogens ton
STYRKA = 0.92                           # hur täckande skogen är där hela bildpunkten är skog
QUALITY, ALPHA_QUALITY = 82, 90         # som tools/terrang.py
KALLA = 'esa-worldcover-2021'


def rutor_for(bounds):
    """Namnen på de 3 × 3-gradersrutor som täcker [väst, syd, öst, nord]."""
    w, s, e, n = bounds
    namn = []
    for lat in range(math.floor(s / 3) * 3, math.ceil(n / 3) * 3, 3):
        for lon in range(math.floor(w / 3) * 3, math.ceil(e / 3) * 3, 3):
            namn.append(f"{'N' if lat >= 0 else 'S'}{abs(lat):02d}{'E' if lon >= 0 else 'W'}{abs(lon):03d}")
    return namn


def valj_niva(kataloger, ppd_ut):
    """Index för den grövsta bildnivån som ändå har minst dubbelt så många bildpunkter per grad som skivan (annars den finaste)."""
    for i in range(len(kataloger) - 1, -1, -1):
        if kataloger[i]['bredd'] / 3 >= 2 * ppd_ut:
            return i
    return 0


def trad_andel(bounds, w, h, finns=None, hamta_fn=sv.hamta):
    """Andelen träd (0–1) per bildpunkt för en skiva om w × h bildpunkter med ramen bounds, och vilka rutor och nivå som lästes."""
    west, south, east, north = bounds
    ppd_ut = w / (east - west)
    namn = rutor_for(bounds)
    finns = finns if finns is not None else sv.lista_rutor(hamta_fn)
    # Mosaik av hela rutor, norr överst; saknad ruta (hav) räknas som inga träd
    lon0, lat1 = math.floor(west / 3) * 3, math.ceil(north / 3) * 3
    nx, ny = (math.ceil(east / 3) * 3 - lon0) // 3, (lat1 - math.floor(south / 3) * 3) // 3
    mos, px, lasta = None, None, []
    for n_ in namn:
        if n_ not in finns:
            continue
        url = sv.ruta_url(n_)
        kat = sv.las_kataloger(hamta_fn(url, 0, sv.HUVUD - 1), lambda s, e: hamta_fn(url, s, e))
        i = valj_niva(kat, ppd_ut)
        bild, (b, hh) = sv.lasa_niva(kat[i], lambda s, e: hamta_fn(url, s, e))
        if mos is None:
            px = b
            mos = np.zeros((ny * px, nx * px), np.uint8)
        a = np.frombuffer(bild, np.uint8).reshape(hh, b)
        g = sv.ruta_grans(n_)
        x0, y0 = int((g[0] - lon0) // 3) * px, int((lat1 - g[3]) // 3) * px
        mos[y0:y0 + hh, x0:x0 + b] = a == 10
        lasta.append((n_, i, b))
    if mos is None:
        return np.zeros((h, w), np.float32), lasta
    ppd = px / 3
    box = ((west - lon0) * ppd, (lat1 - north) * ppd, (east - lon0) * ppd, (lat1 - south) * ppd)
    img = Image.fromarray((mos * 255).astype(np.uint8), 'L').resize((w, h), Image.BOX, box=box)
    return np.asarray(img, np.float32) / 255.0, lasta


def baka(relief_rgba, andel):
    """Reliefen (h × w × 4, uint8) med skogen under: terrängskivan är en halvgenomskinlig skuggning ovanpå kartans land, så skogen läggs
    som en grön yta (alfa efter andelen träd) *under* skuggningen. Skuggningen ligger kvar ovanpå, så berg och dalar syns genom skogen."""
    sh = relief_rgba.astype(np.float32)
    a = sh[..., 3:4] / 255.0
    g = (STYRKA * andel)[..., None]
    ut_a = a + g * (1 - a)
    rgb = (sh[..., :3] * a + GRON[None, None, :] * g * (1 - a)) / np.maximum(ut_a, 1e-6)
    res = np.zeros_like(relief_rgba)
    res[..., :3] = np.clip(rgb + 0.5, 0, 255).astype(np.uint8)
    res[..., 3] = np.clip(ut_a[..., 0] * 255 + 0.5, 0, 255).astype(np.uint8)
    return res


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--plats', nargs='+', required=True, metavar='PLATS', help='platsens id som i terrängskivan terrang-<plats> (till exempel oland)')
    ap.add_argument('--ut', metavar='MAPP', help='skriv skivorna hit i stället för images/karta/')
    args = ap.parse_args(argv)
    doc = json.loads((ROOT / 'data' / 'bildlager.json').read_text(encoding='utf-8'))
    terr = next(r for r in doc['layers'] if r.get('id') == 'terrang')
    finns = sv.lista_rutor()
    ut = Path(args.ut) if args.ut else ROOT / 'images' / 'karta'
    ut.mkdir(parents=True, exist_ok=True)
    for plats in args.plats:
        sk = next((x for x in terr['slices'] if x['id'] == f'terrang-{plats}'), None)
        if not sk:
            sys.exit(f'terrang-{plats} finns inte i data/bildlager.json')
        w, h = sk['width'], sk['height']
        relief = np.asarray(Image.open(ROOT / sk['file']).convert('RGBA'))
        andel, lasta = trad_andel(sk['bounds'], w, h, finns)
        res = baka(relief, andel)
        fil = ut / f'skog-{plats}.webp'
        Image.fromarray(res, 'RGBA').save(fil, 'WEBP', quality=QUALITY, alpha_quality=ALPHA_QUALITY, method=6)
        print(f'{plats}: {w} x {h}, rutor {[x[0] for x in lasta]} (nivå {[x[1] for x in lasta]}), träd {andel.mean():.1%} av skivans yta, {fil.stat().st_size / 1024:.0f} kB')
        print(json.dumps({'id': f'skog-{plats}', 'format': 'raster', 'file': f'images/karta/skog-{plats}.webp', 'width': w, 'height': h,
                          'from': -99999, 'bounds': sk['bounds'], 'sources': [KALLA], 'review': 'source-checked',
                          'license': 'CC BY 4.0, bearbetad'}, ensure_ascii=False))


if __name__ == '__main__':
    main()
