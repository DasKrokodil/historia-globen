#!/usr/bin/env python3
"""Terrängskivor för platsens karta (#2703, del av #2556): en förberäknad, ekvirektangulär bild per plats som kartbotten
(kind "grund" i data/bildlager.json, #2702). Körs för hand, aldrig i webbläsaren (arkitekturens punkt 1).

Källan är Natural Earths gråskalade reliefskuggning "Shaded Relief" i 1:10m, SR_HR (version 2.0.0, 21 600 x 10 800 bildpunkter,
en bågminut per bildpunkt, cirka 1,85 km vid ekvatorn). Den är public domain enligt Natural Earths användarvillkor
(https://www.naturalearthdata.com/about/terms-of-use/), härledd ur SRTM Plus-höjddata och klippt mot Natural Earths 1:10m-kust.
Vatten är en jämn grå ton. Landet inom bilden maskas därför mot Natural Earths 1:10m-landpolygoner (ne_10m_land, samma kust som
grundkartan och data/vatten.json ritar), inte mot gråtonen: en slätt är lika grå som vatten.

Vad verktyget gör för varje plats i PLATSER:
  1. Ramen runt platsen: ortnamn.frame(plats, PLATSER[plats]) [väst, syd, öst, nord], samma beräkning som ortnamn och vatten. Ramen klipps vid ±180°
     (en ö nära datumlinjen får en kant där) och Australien räknas ur en egen ruta, RUTA (#4015).
  2. Beskär reliefbilden till ramen och räknar om den till bildpunkter per grad (PPD) som ger högst LONG_SIDE bildpunkter på längsta
     sidan och högst MAX_UPSCALE gånger källans upplösning. Bilden är ekvirektangulär: en grad i öst–väst och en grad i nord–syd är
     lika många bildpunkter, och platsens karta sträcker den med cos(mittbredden) som resten av kartan.
  3. Gör skuggorna till en sepiaton och ljuspartierna till en ljus pergamenton med alfakanal, så att bilden läggs ovanpå grundkartans
     pergament utan att täcka det: en jämn yta blir genomskinlig och bara relief syns. Havet och allt utanför landmasken blir
     genomskinligt.
  4. Sparar WebP med alfa i images/karta/terrang-<id>.webp och, om bilden är större än SMALL_FROM bildpunkter på längsta sidan, en
     mindre bild terrang-<id>-small.webp för smal skärm (#2694, #1421).
Skivorna i data/bildlager.json (raden "terrang") skrivs för hand efter körningen; verktyget skriver ut bounds, storlekar och filstorlek.

Höjdläge (#3019): med --hojd görs skivan i stället ur GEBCO_2026 (15 bågsekunder, 240 bildpunkter per grad, fyra gånger Natural Earths
upplösning), för landskap och andra små platser där Natural Earth blir en uppskalad sudd. GEBCO är public domain (användarvillkor:
https://www.gebco.net/data-products/gridded-bathymetry/terms-of-use, källan ska anges); marken ovanför 60° N och söder om 60° S har
andra källor, inom 60° S–60° N är landets höjder SRTM15+ V2.8. Utsnittet hämtas som OPeNDAP-delmängd ur CEDA (några MB, inte hela
rutnätet; en stor ram som remsor av rader), skuggas av verktyget själv (hillshade från nordväst, höjdlägesfaktor HOJD_Z) och går sedan samma väg som Natural Earth-bilden:
samma sepiaton, samma landmask (ne_10m_land), samma WebP-bilder. Marginalen och rutan är oförändrade, så skivans bounds är desamma.

Kör från projektets rot:
    python3 tools/terrang.py --hojd --plats skane blekinge       landskapen ur GEBCO i stället för Natural Earth (#3019)
    python3 tools/terrang.py [--relief SR_HR.tif] [--land ne_10m_land.geojson] [--plats oland polen egypten]
    python3 tools/terrang.py --kvar [N] [--typ country]   de N (standard 5) minsta platserna som får platsens karta (landet högst 15 grader) och har ram på 5–45 grader utan terräng (#3018, #3356)
    python3 tools/terrang.py --kvar 5 --min-grader 0 --hojd    även små ramar, med finare relief ur GEBCO (#3668)
    python3 tools/terrang.py --registrera [--hojd] [--plats id …]   skriver raderna i data/bildlager.json och provlistan för nya skivor i images/karta/ (#3668); --hojd för skivor ur GEBCO, --plats begränsar till vissa (en körning per källa)
    python3 tools/terrang.py --visa-kvar     bara listan över dem som återstår, utan nedladdning
    python3 tools/terrang.py --kvar 99 --typ country --push terrang-1   hemifrån: alla länder som återstår, bilderna i inkommande/terrang-1/
                                             och uppladdade på grenen inkommande/terrang-1 (#3018, beslutet att hämta hemifrån)
--kvar hittar själv vad som återstår (platserna i data/platser.json utan images/karta/terrang-<id>.webp), minst ram först, så att
samma kommando räcker omgång efter omgång och kan köras om efter ett avbrott (beslutet 2026-12-10, punkt 2). Innan bilderna görs
varnar verktyget för skivor vars rutor är identiska med varandra eller med de som redan står i data/bildlager.json:
scripts/validate-site.py underkänner det, men tillåter nästlade och delvis överlappande rutor (beslutet 2026-12-11, #3018).
Saknas --relief hämtas SR_HR.zip (44 MB) från naciscdn.org och packas upp i en temporär mapp som tas bort direkt; saknas --land hämtas
ne_10m_land.geojson ur natural-earth-vector v5.1.2. Indata behandlas som data, inte som kod. Kräver numpy och Pillow, som
tools/istidens_kust.py: inga nya beroenden.
"""
import argparse
import importlib.util
import io
import json
import math
import re
import sys
import shutil
import tempfile
import time
import urllib.request
import zipfile
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
import ortnamn  # noqa: E402  (ramen runt en plats; importen hämtar ingenting)

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'images' / 'karta'
RELIEF_URL = 'https://naciscdn.org/naturalearth/10m/raster/SR_HR.zip'
LAND_URL = ortnamn.BASE + 'ne_10m_land.geojson'
SRC_PPD = 60.0                 # källans bildpunkter per grad: 21 600 / 360
SRC_W, SRC_H = 21600, 10800
# Marginal runt platsens ruta, andel av längsta sidan (ortnamn.frame), per plats. Rutor får ligga inom varandra (Ölands ruta inom Polens; Ölands marginal är 0,45 så att dess norrkant ligger söder om Polens,
# beslutet 2026-12-07, punkt 5): groundSliceFor väljer mest täckning och sedan den vars mitt ligger närmast platsens mitt (#3342). Delvis överlappande rutor tillåts sedan
# beslutet 2026-12-11 (#3018); identiska rutor underkänns av scripts/validate-site.py.
PLATSER = {'oland': 0.45, 'polen': 0.5, 'egypten': 0.5, 'island': 0.5, 'kenya': 0.5, 'taiwan': 0.5, 'cypern': 0.5}
MARGINAL = 0.5                 # marginal för platser som inte står i PLATSER (andel av längsta sidan); samma som pilotens 0,5: med 0,3 syns skivans kant i datorfönstret (#3018)
KVAR_MIN, KVAR_MAX, KVAR_ANTAL = 5.0, 45.0, 5   # --kvar: ramens längsta sida i grader och antal per omgång (#3018, #3356: 45 så att de större länderna med ram över 15 grader kommer med)
LONG_SIDE = 1200               # högst så många bildpunkter på längsta sidan (källan har bara 60 per grad); 1600 före beslutet 2026-12-11 (halverar minnet)
MAX_UPSCALE = 3                # högst så många gånger källans upplösning: mer ger bara en suddigare bild
SMALL_SIDE = 800               # längsta sidan på bilden för smal skärm
SMALL_FROM = 1100              # en mindre bild görs bara när den stora är större än så
FLAT = 206                     # källans jämna grå ton: vatten och plan mark
SHADOW, LIGHT = (70, 50, 32), (255, 248, 226)   # sepia i skuggorna, ljus pergamenton på ljuspartierna
SHADOW_ALPHA, LIGHT_ALPHA = 0.62, 0.42          # högsta täckning
SHADOW_RANGE, LIGHT_RANGE = 120.0, 40.0         # gråtonsavstånd från FLAT som ger full täckning
GAMMA = 0.75                   # under 1 lyfter svag relief (Polens slätt) utan att Alperna mättas
SUPERSAMPLE = 3                # landmasken ritas i denna storlek och räknas ned, så att kusten blir mjuk
QUALITY = 60                   # WebP: reliefens brus är dyrt att lagra, så kvaliteten är låg
ALPHA_QUALITY = 70

# Höjdläge (#3019): GEBCO_2026 via OPeNDAP hos CEDA. Rutnätet är pixelcentrerat, 15 bågsekunder: cell i täcker -90 + i/240 till -90 + (i+1)/240
# i latitud (söder till norr) och -180 + j/240 till -180 + (j+1)/240 i longitud.
GEBCO_URL = 'https://dap.ceda.ac.uk/thredds/dodsC/bodc/gebco/global/gebco_2026/ice_surface_elevation/netcdf/GEBCO_2026.nc'
GEBCO_PPD = 240.0
GEBCO_ROWS, GEBCO_COLS = 43200, 86400
GEBCO_BAND_CELLS = 1_500_000   # högst så många celler per OPeNDAP-förfrågan (ungefär 7 MB text): en stor ram hämtas som flera remsor av rader
GEBCO_MAX_CELLS = 20_000_000   # högst så många celler per ram (hela Lappland är cirka 13 miljoner): större ramar hör till Natural Earth
HOJD_Z = 8.0                   # höjdlägesfaktor (vertikal överdrift) i skuggningen: lågland som Skåne blir annars en platt grå yta (4 ger knappt synlig relief, 10 ger brus i norr); berg kräver lägre, --hojd-z
HOJD_ALT, HOJD_AZ = 45.0, 315.0   # ljuset från nordväst, 45 grader över horisonten, som Natural Earths skuggning
HOJD_GAIN = 170.0              # gråtonssteg per enhet skuggning: den starkaste skuggan når tone():s fulla täckning (SHADOW_RANGE)


def gebco_index(fr):
    """Celler [rad0, rad1, kol0, kol1] (halvöppna, med en cells marginal) som täcker ramen fr = [väst, syd, öst, nord]."""
    c0 = max(0, math.floor((fr[0] + 180) * GEBCO_PPD) - 1)
    c1 = min(GEBCO_COLS, math.ceil((fr[2] + 180) * GEBCO_PPD) + 1)
    r0 = max(0, math.floor((fr[1] + 90) * GEBCO_PPD) - 1)
    r1 = min(GEBCO_ROWS, math.ceil((fr[3] + 90) * GEBCO_PPD) + 1)
    return r0, r1, c0, c1


def gebco_parse(text, rows, cols):
    """Höjderna ur ett OPeNDAP-svar i .ascii-form: rader som '[3], 12, 15, ...' under 'elevation.elevation'. Södra raden först."""
    z = np.empty((rows, cols), np.int16)
    n = 0
    in_arr = False
    for line in text.splitlines():
        if line.startswith('elevation.elevation'):
            in_arr = True
            continue
        if in_arr and line.startswith('['):
            head, _, rest = line.partition(',')
            vals = [int(v) for v in rest.split(',')]
            if len(vals) != cols:
                sys.exit(f'Oväntad rad i GEBCO-svaret: {len(vals)} värden, väntade {cols}')
            z[int(head.strip('[]'))] = vals
            n += 1
        elif in_arr and line.strip() == '':
            break
    if n != rows:
        sys.exit(f'GEBCO-svaret hade {n} rader, väntade {rows}')
    return z


def gebco_remsor(rows, cols, max_celler=GEBCO_BAND_CELLS):
    """Delar rader 0..rows i remsor [(rad0, rad1), ...] (halvöppna) med högst max_celler celler vardera, minst en rad."""
    per = max(1, max_celler // max(1, cols))
    return [(r, min(rows, r + per)) for r in range(0, rows, per)]


def gebco_hamta(fr):
    """(höjder, [väst, syd, öst, nord] för cellernas kanter) för ramen fr, norr uppåt, ur GEBCO_2026. En stor ram hämtas som flera
    remsor av rader (gebco_remsor) som sätts ihop."""
    r0, r1, c0, c1 = gebco_index(fr)
    rows, cols = r1 - r0, c1 - c0
    if rows * cols > GEBCO_MAX_CELLS:
        sys.exit(f'Ramen {fr} är för stor för GEBCO-läget ({rows * cols} celler, högst {GEBCO_MAX_CELLS}): använd Natural Earth')
    z = np.empty((rows, cols), np.int16)
    for a, b in gebco_remsor(rows, cols):
        url = f'{GEBCO_URL}.ascii?elevation[{r0 + a}:1:{r0 + b - 1}][{c0}:1:{c1 - 1}]'
        z[a:b] = gebco_parse(fetch(url).decode('ascii'), b - a, cols)
    return z[::-1], [-180 + c0 / GEBCO_PPD, -90 + r0 / GEBCO_PPD, -180 + c1 / GEBCO_PPD, -90 + r1 / GEBCO_PPD]  # norr uppåt


def hillshade(z, lat0, zfaktor=None):
    """Skuggning 0–1 för höjder z (meter, norr uppåt, en cell är 1/240 grad). Marken under havsytan klipps till 0, så att kusten inte får
    en brant kant mot havsbotten. Platt mark ger sin(HOJD_ALT)."""
    zfaktor = HOJD_Z if zfaktor is None else zfaktor
    h = np.maximum(z.astype(np.float32), 0.0)
    dy = 111320.0 / GEBCO_PPD
    dx = dy * math.cos(math.radians(lat0))
    dz_dr, dz_dc = np.gradient(h)
    east = zfaktor * dz_dc / dx          # stigning åt öster
    north = -zfaktor * dz_dr / dy        # raderna går söderut: stigning åt norr är minus radens
    alt, az = math.radians(HOJD_ALT), math.radians(HOJD_AZ)
    lx, ly, lz = math.sin(az) * math.cos(alt), math.cos(az) * math.cos(alt), math.sin(alt)
    return np.clip((-east * lx - north * ly + lz) / np.sqrt(east ** 2 + north ** 2 + 1.0), 0.0, 1.0)


def hojd_gray(fr, zfaktor=None):
    """Reliefbilden för ramen fr som gråtonsbild i ramens storlek (som crop() för Natural Earth), ur GEBCO."""
    z, ext = gebco_hamta(fr)
    shade = hillshade(z, (fr[1] + fr[3]) / 2, HOJD_Z if zfaktor is None else zfaktor)
    gray = np.clip(FLAT + (shade - math.sin(math.radians(HOJD_ALT))) * HOJD_GAIN, 0, 255).astype(np.float32)
    ppd = GEBCO_PPD
    box = ((fr[0] - ext[0]) * ppd, (ext[3] - fr[3]) * ppd, (fr[2] - ext[0]) * ppd, (ext[3] - fr[1]) * ppd)
    w, h = size_for(fr, GEBCO_PPD)[1:]
    im = Image.fromarray(gray, 'F').resize((w, h), Image.BICUBIC, box=box)
    return np.clip(np.asarray(im), 0, 255).astype(np.uint8)


def fetch(url):
    with urllib.request.urlopen(url, timeout=600) as r:
        return r.read()


def open_relief(path):
    """Reliefbilden som PIL-bild (L). Utan path hämtas zip-filen och tif-filen packas upp i en temporär mapp."""
    Image.MAX_IMAGE_PIXELS = SRC_W * SRC_H + 1  # bildens kända storlek, 233 miljoner bildpunkter: bombskyddet står kvar för allt större
    if path:
        im = Image.open(path)
    else:
        tmp = Path(tempfile.mkdtemp(prefix='terrang-'))
        try:
            with zipfile.ZipFile(io.BytesIO(fetch(RELIEF_URL))) as z:
                member = next(n for n in z.namelist() if n.endswith('.tif') and '/' not in n)
                z.extract(member, tmp)
            im = Image.open(tmp / member)
            im.load()  # hela bilden i minnet (233 MB), så att den tillfälliga mappen kan tas bort direkt (också i Windows)
        finally:
            shutil.rmtree(tmp, ignore_errors=True)
    if im.size != (SRC_W, SRC_H) or im.mode != 'L':
        sys.exit(f'Oväntad reliefbild: {im.size} {im.mode}, väntade {SRC_W} x {SRC_H} L')
    return im


def land_polygons(path):
    """Landpolygonerna som listor av ringar [[(lon, lat), ...], ...] (första ringen yttre, resten hål)."""
    doc = json.loads(Path(path).read_text(encoding='utf-8')) if path else json.loads(fetch(LAND_URL))
    polys = []
    for f in doc['features']:
        g = f['geometry']
        polys += g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
    return polys


def land_mask(polys, fr, w, h):
    """Landmask 0–1 för ramen fr = [väst, syd, öst, nord] i w x h bildpunkter, mjuk kust. Yttre ringar fylls, hål töms."""
    sw, sh = w * SUPERSAMPLE, h * SUPERSAMPLE
    sx, sy = sw / (fr[2] - fr[0]), sh / (fr[3] - fr[1])
    im = Image.new('L', (sw, sh), 0)
    d = ImageDraw.Draw(im)
    for rings in polys:
        xs = [p[0] for p in rings[0]]
        ys = [p[1] for p in rings[0]]
        if max(xs) < fr[0] or min(xs) > fr[2] or max(ys) < fr[1] or min(ys) > fr[3]:
            continue
        for i, ring in enumerate(rings):
            d.polygon([((x - fr[0]) * sx, (fr[3] - y) * sy) for x, y in ring], fill=255 if i == 0 else 0)
    return np.asarray(im.resize((w, h), Image.LANCZOS), dtype=np.float32) / 255.0


def tone(gray, mask):
    """RGBA ur gråtonerna: skuggor i sepia, ljus i pergamenton, jämn mark och vatten genomskinligt, allt klippt mot landmasken."""
    g = gray.astype(np.float32)
    dark = np.clip((FLAT - g) / SHADOW_RANGE, 0, 1) ** GAMMA
    light = np.clip((g - FLAT) / LIGHT_RANGE, 0, 1) ** GAMMA
    use_dark = dark >= light
    alpha = np.where(use_dark, dark * SHADOW_ALPHA, light * LIGHT_ALPHA) * mask
    rgb = np.where(use_dark[..., None], np.array(SHADOW, np.float32), np.array(LIGHT, np.float32))
    out = np.empty(g.shape + (4,), np.uint8)
    out[..., :3] = rgb.astype(np.uint8)
    out[..., 3] = np.round(np.clip(alpha, 0, 1) * 255).astype(np.uint8)
    return out


def size_for(fr, src_ppd=SRC_PPD):
    """Bildens mått för ramen: bildpunkter per grad (lika i båda led) och w, h. src_ppd är källans bildpunkter per grad: Natural Earth
    60 (bilden får vara högst MAX_UPSCALE gånger så skarp), GEBCO 240 (högst källans egen upplösning)."""
    span = max(fr[2] - fr[0], fr[3] - fr[1])
    ppd = min(src_ppd * (MAX_UPSCALE if src_ppd == SRC_PPD else 1), LONG_SIDE / span)
    return ppd, max(1, round((fr[2] - fr[0]) * ppd)), max(1, round((fr[3] - fr[1]) * ppd))


def crop(relief, fr):
    """Relieffönstret för ramen som gråtonsbild, med en bildpunkts marginal så att omräkningen får grannvärden."""
    x0, x1 = (fr[0] + 180) * SRC_PPD, (fr[2] + 180) * SRC_PPD
    y0, y1 = (90 - fr[3]) * SRC_PPD, (90 - fr[1]) * SRC_PPD
    if x0 < 0 or x1 > SRC_W or y0 < 0 or y1 > SRC_H:
        sys.exit(f'Ramen {fr} ligger utanför reliefbilden (en ram över datumlinjen delas i två skivor, inte byggt)')
    # box i PIL kan ha bråktal: reducing_gap-fri omräkning direkt ur källan med exakt fönster
    return relief.resize(round_size(fr), Image.BICUBIC, box=(x0, y0, x1, y1))


def round_size(fr):
    return size_for(fr)[1:]


def save(rgba, path, w, h, quality=QUALITY):
    Image.fromarray(rgba, 'RGBA').resize((w, h), Image.LANCZOS).save(path, 'WEBP', quality=quality, alpha_quality=ALPHA_QUALITY, method=6)


# Platser vars ram räknas ur en egen ruta [väst, syd, öst, nord] i stället för hela gränsen (#4015). Australiens gräns har med
# Macquarieön (54,7° S) och Torres sund, vilket gjorde ramen 94° × 89° med 13 px/grad; rutan är fastlandet och Tasmanien.
# Marginalen står i PLATSER som för andra: 0,08 ger cirka 25 px/grad. Ramen är en ruta för skivan, inte platsens gräns.
RUTA = {'australien': [112.9, -43.7, 153.7, -10.0]}
RUTA_PLATSER = {'australien': 0.08}


def ram(place, pid):
    """Ramen [väst, syd, öst, nord] avrundad som den skrivs i data/bildlager.json. Ligger platsens egen ruta inom ±180° men ramen
    sticker ut över datumlinjen klipps ramen vid ±180° (#4015; reliefbilden går bara till 180). En plats som själv korsar datumlinjen
    (Aotearoa) ger en ram över 180 som före, och hoppas över (over_datumlinjen)."""
    if pid in RUTA:
        w, s, e, n = RUTA[pid]
        egen = {'boundary': {'geometry': {'coordinates': [[[[w, s], [e, s], [e, n], [w, n], [w, s]]]]}}}
        fr, ruta, _ = ortnamn.frame(egen, RUTA_PLATSER.get(pid, MARGINAL))
    else:
        fr, ruta, _ = ortnamn.frame(place, PLATSER.get(pid, MARGINAL))
    if -180 <= ruta[0] and ruta[2] <= 180:
        fr = [max(-180.0, fr[0]), fr[1], min(180.0, fr[2]), fr[3]]
    return [round(v, 3) for v in fr]


def langsta_sida(fr):
    return max(fr[2] - fr[0], fr[3] - fr[1])


REGION_MAX_DEG = 15.0          # som js/region-frame.js: större platser (landets ruta på marken) får globflyget och ingen skiva


def markstorlek(plats):
    """Platsens storlek på marken i grader: största av bredd · cos(mittbredd) och höjd, som regionSize i js/region-frame.js. Rutan tas
    ur gränsens koordinater utan datumlinjefix: en plats som korsar ±180 (Aotearoa, USA) får ett enormt värde och räknas som stor,
    vilket den också är."""
    xs, ys = [], []

    def gå(c):
        if isinstance(c[0], (int, float)):
            xs.append(c[0]); ys.append(c[1])
        else:
            for d in c:
                gå(d)
    gå(ortnamn.frame_geometry(plats)['coordinates'])
    lat0 = (min(ys) + max(ys)) / 2
    return max((max(xs) - min(xs)) * math.cos(math.radians(lat0)), max(ys) - min(ys))


def over_datumlinjen(fr):
    """Ligger ramen [väst, syd, öst, nord] utanför reliefbilden i längd (över datumlinjen)? Det gäller bara platser som själva korsar
    datumlinjen; andra ramar klipps vid ±180° i ram() (#4015). Sådana ramar delas i två skivor, vilket inte är byggt."""
    return fr[0] < -180 or fr[2] > 180


def kvar_platser(places, finns, antal=KVAR_ANTAL, min_grader=KVAR_MIN, max_grader=KVAR_MAX, typ=None):
    """[(id, längsta sida i grader)] för platserna vars ram har längsta sidan min_grader–max_grader och som saknar terräng (id inte i
    finns), minsta ram först och sedan id. antal=None tar alla. typ begränsar till en platstyp (country, landskap …). places är
    {id: plats} ur data/platser.json."""
    kand = []
    for pid, plats in places.items():
        if pid in finns or not plats.get('boundary') or (typ and plats.get('type') != typ):
            continue
        if markstorlek(plats) > REGION_MAX_DEG:
            continue  # får globflyget i stället för platsens karta (js/region-frame.js): en skiva skulle aldrig visas
        fr = ram(plats, pid)
        if over_datumlinjen(fr):
            continue  # en ram över datumlinjen går inte att bygga än (Tuvalu); står i skippade_datumlinje
        span = langsta_sida(fr)
        if min_grader <= span <= max_grader:
            kand.append((pid, span))
    kand.sort(key=lambda x: (x[1], x[0]))
    return kand if antal is None else kand[:antal]


def skippade_datumlinje(places, finns, typ=None, min_grader=KVAR_MIN, max_grader=KVAR_MAX):
    """Id för platser som annars hade kommit med i --kvar men har en ram över datumlinjen."""
    ut = []
    for pid, plats in places.items():
        if pid in finns or not plats.get('boundary') or (typ and plats.get('type') != typ) or markstorlek(plats) > REGION_MAX_DEG:
            continue
        fr = ram(plats, pid)
        if over_datumlinjen(fr) and min_grader <= langsta_sida(fr) <= max_grader:
            ut.append(pid)
    return sorted(ut)


def har_terrang(out=OUT):
    """Id för platserna som redan har en terrängskiva i images/karta/."""
    return {f.name[len('terrang-'):-len('.webp')] for f in Path(out).glob('terrang-*.webp') if not f.name.endswith('-small.webp')}


def delvis(a, b):
    """Är rutorna [väst, syd, öst, nord] identiska? Delvis överlapp är tillåtet sedan beslutet 2026-12-11 (#3018), men
    scripts/validate-site.py underkänner fortfarande identiska rutor. Namnet kvar för att tidigare anrop ska fungera."""
    return a == b


def overlappar(nya, befintliga):
    """Par (id, id) av skivor vars rutor är identiska: nya mot varandra och nya mot befintliga.
    nya och befintliga är {id: ruta}."""
    par = []
    ids = sorted(nya)
    for i, a in enumerate(ids):
        for b in ids[i + 1:]:
            if delvis(nya[a], nya[b]):
                par.append((a, b))
        for b in sorted(befintliga):
            if b not in nya and delvis(nya[a], befintliga[b]):
                par.append((a, b))
    return par


def befintliga_rutor(path=ROOT / 'data' / 'bildlager.json'):
    """{plats-id: ruta} för skivorna i raden "terrang" i data/bildlager.json (skivans id är terrang-<plats>)."""
    d = json.loads(Path(path).read_text(encoding='utf-8'))
    rad = next((x for x in d['layers'] if x['id'] == 'terrang'), {'slices': []})
    return {x['id'][len('terrang-'):]: x['bounds'] for x in rad['slices'] if x.get('bounds')}


def skivfil(path, w, h):
    """Filens uppgifter i terrang.json."""
    return {'file': Path(path).name, 'width': w, 'height': h, 'bytes': Path(path).stat().st_size}


def skriv_manifest(mapp, poster, idag=None, kalla='natural-earth-relief'):
    """terrang.json: för varje skiva plats-id, bounds, filer, storlekar och synlig yta, så att agenten kan skriva raderna i
    data/bildlager.json utan att köra om verktyget. poster är [{id, bounds, synlig, file, width, height, bytes, small?: {file, width, height, bytes}}]."""
    from datetime import date
    d = {'schema': 'historia-globen/terrang-inkommande@1', 'datum': idag or date.today().isoformat(),
         'kalla': kalla, 'skivor': poster}
    Path(mapp).mkdir(parents=True, exist_ok=True)
    (Path(mapp) / 'terrang.json').write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    return d


def hamta_lokalt_modul():
    """tools/hamta_lokalt.py som modul: git-delen (identitet och push till inkommande/<namn>) delas med den."""
    spec = importlib.util.spec_from_file_location('hamta_lokalt', Path(__file__).resolve().parent / 'hamta_lokalt.py')
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def rad_text(post):
    """En rad i raden "terrang" i data/bildlager.json, i filens stil (bounds och small på en rad)."""
    falt = [('id', post['id']), ('format', 'raster'), ('file', post['file']), ('width', post['width']), ('height', post['height'])]
    if post.get('small'):
        falt.append(('small', post['small']))
    falt += [('from', -99999), ('bounds', post['bounds']), ('sources', post['sources']), ('review', 'source-checked'),
             ('license', 'Public domain, bearbetad')]
    rader = []
    for k, v in falt:
        if k == 'small':
            v = '{ "file": %s, "width": %d, "height": %d }' % (json.dumps(v['file']), v['width'], v['height'])
        else:
            v = json.dumps(v, ensure_ascii=False)
        rader.append(f'          "{k}": {v}')
    return '        {\n' + ',\n'.join(rader) + '\n        }'


def registrera(places, hojd, lagerfil=None, testfil=None, out=OUT, ids=None):
    """Skriver raderna i data/bildlager.json för de terrängskivor i out som saknar rad (#3668): id, mått, ram och källa. Ramen räknas
    ur platsen som verktyget gör den (ram()), så den blir densamma som när bilden gjordes. Lägger även id:na sist i TERRANG_SMA i
    tests/grund-skivor.test.mjs och höjer provets lägsta antal. ids begränsar till vissa platser (när skivorna har olika källa: en körning
    per källa). Ändrar ingenting om allt redan har rad. Returnerar de nya id:na."""
    lagerfil = Path(lagerfil or ROOT / 'data' / 'bildlager.json')
    testfil = Path(testfil or ROOT / 'tests' / 'grund-skivor.test.mjs')
    text = lagerfil.read_text(encoding='utf-8')
    doc = json.loads(text)
    rad = next(x for x in doc['layers'] if x['id'] == 'terrang')
    finns = {x['id'][len('terrang-'):] for x in rad['slices']}
    nya = []
    for f in sorted(Path(out).glob('terrang-*.webp')):
        if f.name.endswith('-small.webp'):
            continue
        pid = f.name[len('terrang-'):-len('.webp')]
        if pid in finns or (ids and pid not in ids):
            continue
        if pid not in places:
            sys.exit(f'{f.name}: platsen {pid} finns inte i data/platser.json')
        fr = ram(places[pid], pid)
        with Image.open(f) as im:
            w, h = im.size
        post = {'id': f'terrang-{pid}', 'file': f'images/karta/{f.name}', 'width': w, 'height': h, 'bounds': fr,
                'sources': ['gebco-2026' if hojd else 'natural-earth-relief']}
        kf = f.with_name(f'terrang-{pid}-small.webp')
        if kf.is_file():
            with Image.open(kf) as im:
                post['small'] = {'file': f'images/karta/{kf.name}', 'width': im.size[0], 'height': im.size[1]}
        nya.append(post)
    if not nya:
        return []
    start = text.index('[', text.index('"slices"', re.search(r'"id"\s*:\s*"terrang"', text).end()))
    _, slut = json.JSONDecoder().raw_decode(text, start)
    ny = text[:slut - 1].rstrip() + ',\n' + ',\n'.join(rad_text(p) for p in nya) + '\n      ' + text[slut - 1:]
    json.loads(ny)
    prov = testfil.read_text(encoding='utf-8')
    i = prov.index('const TERRANG_SMA = [')
    j = prov.index('];', i)
    namn = [repr(p['id']) for p in nya]
    rader = ''.join('  ' + ', '.join(namn[k:k + 5]) + ',\n' for k in range(0, len(namn), 5))
    prov2 = prov[:j].rstrip() + '\n' + rader + prov[j:]
    prov2 = re.sub(r'(slices\.length >= )\d+', lambda m: m.group(1) + str(len(finns) + len(nya)), prov2, count=1)
    lagerfil.write_text(ny, encoding='utf-8')
    testfil.write_text(prov2, encoding='utf-8')
    return [p['id'] for p in nya]


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--relief', help='SR_HR.tif (annars hämtas SR_HR.zip)')
    ap.add_argument('--land', help='ne_10m_land.geojson (annars hämtas den)')
    ap.add_argument('--hojd-z', type=float, metavar='Z', help=f'med --hojd: höjdlägesfaktor (standard {HOJD_Z:g}; lägre för berg)')
    ap.add_argument('--hojd', action='store_true', help='skivan ur GEBCO_2026 (höjddata, 240 px/grad) i stället för Natural Earth, för landskap och små platser (#3019); kräver --plats eller --kvar')
    ap.add_argument('--plats', nargs='+', help='id i data/platser.json; marginalen står i PLATSER (standard: de som står där)')
    ap.add_argument('--kvar', nargs='?', type=int, const=KVAR_ANTAL, metavar='N',
                    help=f'de N (standard {KVAR_ANTAL}) minsta platserna med ram på {KVAR_MIN:g}–{KVAR_MAX:g} grader som saknar terräng')
    ap.add_argument('--min-grader', type=float, metavar='GRADER',
                    help=f'undre gräns för ramens längsta sida med --kvar och --visa-kvar (standard {KVAR_MIN:g})')
    ap.add_argument('--typ', help='med --kvar och --visa-kvar: bara en platstyp i data/platser.json (till exempel country)')
    ap.add_argument('--push', metavar='NAMN', help='lägg skivorna i inkommande/NAMN/ i stället för images/karta/ och pusha dem på grenen inkommande/NAMN '
                    '(för körning hemifrån, när adressen är spärrad i molnet)')
    ap.add_argument('--registrera', action='store_true', help='skriv raderna i data/bildlager.json och provlistan för skivor i images/karta/ som saknar rad (#3668); med --hojd om de gjordes ur GEBCO')
    ap.add_argument('--visa-kvar', action='store_true', help='skriv bara ut vilka som återstår och avsluta (ingen nedladdning)')
    args = ap.parse_args()
    places = {p['id']: p for p in json.loads((ROOT / 'data' / 'platser.json').read_text(encoding='utf-8'))['places']}
    if args.registrera:
        nya = registrera(places, args.hojd, ids=set(args.plats or []))
        print(f'Skrev {len(nya)} rader i data/bildlager.json: {", ".join(nya)}' if nya else 'Inget att registrera: alla skivor har redan rad.')
        return
    if args.kvar is not None and args.plats:
        ap.error('--kvar och --plats går inte att kombinera')
    urval = args.kvar is not None or args.visa_kvar
    if args.min_grader is not None and (not urval or not 0 <= args.min_grader <= KVAR_MAX):
        ap.error(f'--min-grader kräver --kvar eller --visa-kvar och ett tal mellan 0 och {KVAR_MAX:g}')
    if args.hojd and (not (args.plats or urval) or args.relief):
        ap.error('--hojd kräver --plats, --kvar eller --visa-kvar och kan inte användas med --relief')
    if urval:
        minimum = KVAR_MIN if args.min_grader is None else args.min_grader
        finns = har_terrang()
        omgang = kvar_platser(places, finns, antal=None if args.visa_kvar else args.kvar,
                              min_grader=minimum, typ=args.typ)
        skippade = skippade_datumlinje(places, finns, typ=args.typ, min_grader=minimum)
        if skippade and (args.min_grader is not None or (omgang and not args.visa_kvar)):
            print(f'Hoppar över {", ".join(skippade)}: ramen går över datumlinjen och behöver delas i två skivor.')
        if args.visa_kvar:
            print(f'{len(omgang)} platser med ram på {minimum:g}–{KVAR_MAX:g} grader saknar terräng, minst ram först:')
            for pid, span in omgang:
                print(f'  {pid}\t{span:.1f} grader')
            if omgang:
                kommando = f'python3 tools/terrang.py --kvar {KVAR_ANTAL}'
                if args.min_grader is not None:
                    kommando += f' --min-grader {minimum:g}'
                if args.typ:
                    kommando += f' --typ {args.typ}'
                if args.hojd:
                    kommando += ' --hojd'
                print(f'Nästa omgång: {kommando}')
            return
        if not omgang:
            print(f'Inget kvar: inga byggbara ramar på {minimum:g}–{KVAR_MAX:g} grader saknar terräng.')
            return
        ids = [pid for pid, _ in omgang]
        print(f'Omgång om {len(ids)} platser: {", ".join(f"{pid} ({span:.1f}°)" for pid, span in omgang)}')
        nya = {pid: ram(places[pid], pid) for pid in ids}
        for a, b in overlappar(nya, befintliga_rutor()):
            print(f'OBS: rutorna för {a} och {b} är identiska; scripts/validate-site.py underkänner det (delvis överlapp är tillåtet).')
    else:
        ids = args.plats or list(PLATSER)
    out = OUT
    hl = None
    if args.push:
        if not re.fullmatch(r'[\w\-]+', args.push):
            ap.error('--push NAMN får bara ha bokstäver, siffror, understreck och bindestreck')
        hl = hamta_lokalt_modul()
        try:
            hl.kontrollera_git_identitet(Path.cwd())  # före nedladdningen, så att ingen väntar i onödan
        except RuntimeError as e:
            sys.exit(f'Kan inte använda --push än: {e}')
        out = ROOT / 'inkommande' / args.push
    relief = None if args.hojd else open_relief(args.relief)
    polys = land_polygons(args.land)
    out.mkdir(parents=True, exist_ok=True)
    manifest = []
    if args.push and (out / 'terrang.json').exists():
        # återuppta efter ett avbrott: skivor som redan står i manifestet (och finns som fil) görs inte om
        try:
            gamla = json.loads((out / 'terrang.json').read_text(encoding='utf-8')).get('skivor', [])
        except ValueError:
            gamla = []
        manifest = [x for x in gamla if (out / x['file']).is_file()]
        klara = {x['id'] for x in manifest}
        if klara:
            print(f'Återupptar: {len(klara)} skivor är redan gjorda i {out.name}/ och görs inte om.')
        ids = [pid for pid in ids if pid not in klara]
    total = 0
    avkodat = 0.0
    for nr, pid in enumerate(ids):
        if pid not in places:
            sys.exit(f'Okänd plats: {pid}')
        fr = ram(places[pid], pid)
        if over_datumlinjen(fr):
            print(f'{pid}: hoppas över, ramen {fr} ligger över datumlinjen (delas i två skivor, inte byggt)')
            continue
        ppd, w, h = size_for(fr, GEBCO_PPD) if args.hojd else size_for(fr)
        if args.hojd and args.kvar is not None and nr:
            # Sprid ut små OPeNDAP-uttag. Ingen automatisk omhämtning vid HTTP 429 (#3668).
            time.sleep(10)
        gray = hojd_gray(fr, args.hojd_z) if args.hojd else np.asarray(crop(relief, fr))
        rgba = tone(gray, land_mask(polys, fr, w, h))
        files = {}
        path = out / f'terrang-{pid}.webp'
        liten = args.kvar is not None and langsta_sida(fr) < KVAR_MIN
        if liten:
            # Små ramar (#3668) får en enda bild, utan att förstora källans minsta utsnitt.
            if not (rgba[..., 3] > 8).any():
                print(f'{pid}: hoppas över, ingen synlig relief på land i ramen')
                continue
            skala = min(1.0, SMALL_SIDE / max(w, h))
            w, h = max(1, round(w * skala)), max(1, round(h * skala))
            ppd *= skala
        save(rgba, path, w, h, quality=70 if liten else QUALITY)
        files['file'] = (path, w, h)
        if max(w, h) > SMALL_FROM:
            k = SMALL_SIDE / max(w, h)
            sw, sh = max(1, round(w * k)), max(1, round(h * k))
            spath = out / f'terrang-{pid}-small.webp'
            save(rgba, spath, sw, sh)
            files['small'] = (spath, sw, sh)
        print(f'  bounds för data/bildlager.json (skiva terrang-{pid}): {json.dumps(fr)}')
        covered = float((rgba[..., 3] > 8).mean())
        print(f'{pid}: bounds {fr}, {w} x {h} ({ppd:.0f} px/grad, källan {GEBCO_PPD if args.hojd else SRC_PPD:.0f}), synlig yta {covered:.0%}')
        for k, (p, fw, fh) in files.items():
            size = p.stat().st_size
            total += size
            avkodat += fw * fh * 4 / 2**20
            print(f'  {k}: {p.relative_to(ROOT)} {fw} x {fh}, {size / 1024:.0f} kB, {fw * fh * 4 / 2**20:.1f} MiB avkodad')
        post = {'id': pid, 'bounds': fr, 'synlig': round(covered, 3), **skivfil(*files['file'])}
        if 'small' in files:
            post['small'] = skivfil(*files['small'])
        manifest.append(post)
        if args.push:
            skriv_manifest(out, manifest, kalla='gebco-2026' if args.hojd else 'natural-earth-relief')  # löpande, så att ett avbrott kan återupptas
    print(f'Summa {total / 1024:.0f} kB, {avkodat:.1f} MiB avkodat (följ summan i #3021: minnestaket på mobil)')
    if args.push:
        skriv_manifest(out, manifest, kalla='gebco-2026' if args.hojd else 'natural-earth-relief')
        try:
            hl.push(out, args.push)
        except RuntimeError as e:
            sys.exit(f'Kunde inte pusha automatiskt: {e}\nSkivorna ligger kvar i {out.resolve()}. Ladda upp mappen på GitHub (Add file, Upload files, ny gren).')


if __name__ == '__main__':
    main()
