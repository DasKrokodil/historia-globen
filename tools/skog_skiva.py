#!/usr/bin/env python3
"""Skogsskivor för platsens karta: skogen (ESA WorldCover 2021, klassen träd) inbakad i terrängskivans relief (#3022, beslut "ja 3").

För varje terrängskiva (rad "terrang" i data/bildlager.json) hämtas bara de delar av ESA WorldCover-rutorna som behövs, med
HTTP-delhämtning (tools/skog_varlden.py), på den bildnivå som är lagom fin för skivans upplösning. Andelen träd per bildpunkt
räknas ut och bakas in i reliefen som grön ton, så att land, vatten och skuggning är som i terrängskivan. Skivan får samma
ram (bounds) som terrängskivan, högst 800 bildpunkter på längsta sidan och sparas som images/karta/skog-<plats>.webp.

Skogen är dagens (2021), inte skogen vid händelsens tid; märkningen står i raden "skog" i data/bildlager.json.
Kreditering (källans text, ordagrant): "© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021)
processed by ESA WorldCover consortium". Licens CC BY 4.0. Bearbetat här: nedskalad nivå, andel träd per bildpunkt, omfärgning.

Kräver numpy och Pillow (som tools/terrang.py). Kör från projektets rot:
    python3 tools/skog_skiva.py --kvar 5          gör fem saknade skivor, minst ram först
    python3 tools/skog_skiva.py --alla            gör alla återstående
    python3 tools/skog_skiva.py --plats skane     gör en eller flera namngivna skivor
    python3 tools/skog_skiva.py --plats sverige polen kenya --ut /tmp/skog    mät utan att ändra repot
"""
import argparse
import json
import math
import re
import sys
from functools import lru_cache
from pathlib import Path
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(Path(__file__).resolve().parent))
import skog_varlden as sv  # noqa: E402

GRON = np.array([66.0, 112.0, 44.0])   # skogens ton
STYRKA = 0.92                           # hur täckande skogen är där hela bildpunkten är skog
LANGSIDA, QUALITY, ALPHA_QUALITY = 800, 70, 90  # liten variant, #3659
SYD, NORD = -60, 82.5
KALLA = 'esa-worldcover-2021'


def rutor_for(bounds):
    """Namnen på de 3 × 3-gradersrutor som täcker [väst, syd, öst, nord]."""
    w, s, e, n = bounds
    s, n = max(SYD, s), min(NORD, n)
    if n <= s:
        return []
    namn = []
    for lat in range(math.floor(s / 3) * 3, math.ceil(n / 3) * 3, 3):
        for lon in range(math.floor(w / 3) * 3, math.ceil(e / 3) * 3, 3):
            namn.append(f"{'N' if lat >= 0 else 'S'}{abs(lat):02d}{'E' if lon >= 0 else 'W'}{abs(lon):03d}")
    return namn


def valj_niva(kataloger, ppd_ut, fin=False):
    """Index för den grövsta bildnivån som ändå har minst dubbelt så många bildpunkter per grad som skivan (annars den finaste)."""
    # GEBCO-reliefen i landskapen ska ha finare skog än landskartan även i stora ramar (#3660).
    start = len(kataloger) - (2 if fin else 1)
    for i in range(start, -1, -1):
        if kataloger[i]['bredd'] / 3 >= 2 * ppd_ut:
            return i
    return 0


def trad_andel(bounds, w, h, finns=None, hamta_fn=sv.hamta, fin=False):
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
        i = valj_niva(kat, ppd_ut, fin)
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
    # Översta ESA-rutan slutar vid 84° men täckningen slutar vid 82,5°.
    if north > NORD:
        mos[:math.ceil((lat1 - NORD) * ppd)] = 0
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


def hamta(url, start=None, slut=None):
    """Ett försök per begäran. En ofullständig läsning får aldrig tolkas som trädlös mark."""
    data = sv.hamta(url, start, slut, forsok=1)
    if start is not None and len(data) != slut - start + 1:
        raise sv.Fel(f'Fel längd på delhämtning från {url}')
    return data


def skapa(skiva, fil, finns, hamta_fn):
    """Baka en liten skiva. Skriv färdigt filen innan den kan hamna i registret."""
    with Image.open(ROOT / skiva['file']) as original:
        relief = original.convert('RGBA')
    relief.thumbnail((LANGSIDA, LANGSIDA), Image.Resampling.LANCZOS)
    w, h = relief.size
    ram = skiva['bounds']
    fin = 'gebco-2026' in skiva.get('sources', [])
    andel, lasta = trad_andel(ram, w, h, finns, hamta_fn, fin)
    if not andel.any():
        return None
    bild = Image.fromarray(baka(np.asarray(relief), andel))
    with TemporaryDirectory(dir=fil.parent) as mapp:
        tmp = Path(mapp) / fil.name
        bild.save(tmp, 'WEBP', quality=QUALITY, alpha_quality=ALPHA_QUALITY, method=6)
        tmp.replace(fil)
    print(f'{fil.stem}: {w} × {h}, {len(lasta)} rutor, nivå {sorted({x[1] for x in lasta})}, {fil.stat().st_size} byte', flush=True)
    post = {'id': fil.stem, 'format': 'raster', 'file': f'images/karta/{fil.name}', 'width': w, 'height': h,
            'from': skiva['from'], 'bounds': ram, 'sources': [KALLA], 'review': 'source-checked',
            'license': 'CC BY 4.0, bearbetad'}
    if ram[1] < SYD or ram[3] > NORD:
        post['title'] = {
            'sv': 'Skogsdata täcker bara en del av kartan',
            'en': 'Forest data cover only part of the map',
            'de': 'Walddaten liegen nur für einen Teil der Karte vor',
            'es': 'Los datos forestales solo cubren parte del mapa',
            'fr': 'Les données forestières ne couvrent qu’une partie de la carte',
        }
        print(f'{fil.stem}: delvis utanför ESA:s täckning (60° S–82,5° N)')
    return post


def ramstorlek(skiva):
    v, s, o, n = skiva['bounds']
    return max(o - v, n - s)


def skriv_text(fil, text):
    """Ersätt först när hela filen är skriven."""
    with TemporaryDirectory(dir=fil.parent) as mapp:
        tmp = Path(mapp) / fil.name
        tmp.write_text(text, encoding='utf-8')
        tmp.replace(fil)


def skriv_listor(lagerfil, testfil, skivor):
    """Ändra enbart skogens skivor och den förväntade id-listan i provet."""
    text = lagerfil.read_text(encoding='utf-8')
    rad = re.search(r'"id"\s*:\s*"skog"', text)
    start = text.index('[', text.index('"slices"', rad.end()))
    _, slut = json.JSONDecoder().raw_decode(text, start)
    rader = []
    for skiva in skivor:
        falt = [f'          "{k}": {json.dumps(v, ensure_ascii=False)}' for k, v in skiva.items()]
        rader.append('        {\n' + ',\n'.join(falt) + '\n        }')
    ny = text[:start] + '[\n' + ',\n'.join(rader) + '\n      ]' + text[slut:]

    prov = testfil.read_text(encoding='utf-8')
    i = prov.index('const SKOG = [') + len('const SKOG = [')
    j = prov.index('];', i)
    namn = [repr(sk['id']) for sk in skivor]
    lista = ''.join('  ' + ', '.join(namn[k:k + 5]) + ',\n' for k in range(0, len(namn), 5))
    nytt_prov = prov[:i] + '\n' + lista + prov[j:]
    if json.loads(text) != json.loads(ny):
        skriv_text(lagerfil, ny)
    if nytt_prov != prov:
        skriv_text(testfil, nytt_prov)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    val = ap.add_mutually_exclusive_group(required=True)
    val.add_argument('--plats', nargs='+', metavar='PLATS', help='plats-id, till exempel sverige polen kenya')
    val.add_argument('--kvar', type=int, metavar='N', help='gör N saknade skivor, minst ram först')
    val.add_argument('--alla', action='store_true', help='gör alla saknade skivor, minst ram först')
    ap.add_argument('--ut', type=Path, metavar='MAPP', help='mät i separat mapp utan att ändra bildlager eller prov')
    args = ap.parse_args(argv)
    if args.kvar is not None and args.kvar < 1:
        ap.error('--kvar behöver ett positivt antal')

    lagerfil = ROOT / 'data/bildlager.json'
    testfil = ROOT / 'tests/grund-skivor.test.mjs'
    doc = json.loads(lagerfil.read_text(encoding='utf-8'))
    lager = {r['id']: r['slices'] for r in doc['layers']}
    terrang = {s['id'][len('terrang-'):]: s for s in lager['terrang']}
    skog = {s['id'][len('skog-'):]: s for s in lager['skog']}
    ut = args.ut or ROOT / 'images/karta'
    if args.ut and ut.resolve() == (ROOT / 'images/karta').resolve():
        ap.error('--ut behöver en annan mapp än images/karta')
    if args.plats:
        platser = list(dict.fromkeys(args.plats))
        for pid in platser:
            if pid not in terrang:
                ap.error(f'terrang-{pid} finns inte i {lagerfil}')
    else:
        platser = sorted(terrang, key=lambda pid: (ramstorlek(terrang[pid]), pid))

    def spara():
        skriv_listor(lagerfil, testfil, [skog[pid] for pid in terrang if pid in skog])

    if not args.ut:
        if skog.keys() - terrang.keys():
            ap.error('Det finns skogsskivor utan motsvarande terrängskiva')
        # Återställ även provlistan om förra körningen avbröts mellan de två filbytena.
        spara()
    ut.mkdir(parents=True, exist_ok=True)
    # Grannplatser behöver ofta samma kataloger och bildblock.
    las = lru_cache(maxsize=256)(hamta)
    finns = None
    antal = summa = 0
    try:
        for pid in platser:
            fil = ut / f'skog-{pid}.webp'
            if args.ut and not args.plats and pid in skog:
                continue
            if fil.is_file() and (args.ut or pid in skog):
                if args.plats:
                    print(f'{pid}: redan klar ({fil.stat().st_size} byte)')
                continue
            skiva = terrang[pid]
            if not rutor_for(skiva['bounds']):
                print(f'{pid}: utanför ESA:s täckning (60° S–82,5° N), hoppas över')
                continue
            if finns is None:
                finns = sv.lista_rutor(las)
                if not finns:
                    raise sv.Fel('ESA:s rutlista är tom')
            print(f'{pid}: läser ESA WorldCover 2021 …', flush=True)
            post = skapa(skiva, fil, finns, las)
            if post is None:
                print(f'{pid}: inga träd i ramen på den lästa nivån, hoppas över')
                continue
            if not args.ut:
                skog[pid] = post
                spara()
            antal += 1
            summa += fil.stat().st_size
            if antal == args.kvar:
                break
    finally:
        print(f'Summa för nya skivor: {summa} byte (antal: {antal})')


if __name__ == '__main__':
    try:
        main()
    except (sv.Fel, OSError) as exc:
        sys.exit(f'Avbrutet: {exc}. Färdiga skivor är sparade.')
    except KeyboardInterrupt:
        sys.exit('Avbrutet. Färdiga skivor är sparade.')
