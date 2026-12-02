#!/usr/bin/env python3
"""Förstudie #249: georeferera Ortelius världskarta 1570 (Typus Orbis Terrarum) till ekvirektangulär projektion.

Inget i appen läser utdata. Allt hamnar i data/utkast/ortelius/ och rapporten i
docs/granskningar/2026-12-02-forstudie-ortelius-1570.md.

Bara standardbiblioteket, numpy och Pillow (inga nya beroenden, ingen GDAL eller scipy). Thin-plate spline och
polynom är skrivna här i numpy, och omsamplingen är bilinjär i numpy.

Delkommandon:
    kust    dagens koordinater för kustpunkterna ur data/land-10m.json (Natural Earth 1:10m, public domain)
    gradnat hittar gradnätets linjer i originalbilden och skriver kontrollpunkterna (korsningar) som CSV
    passa   anpassar thin-plate spline och polynom, mäter felet i km på reservprovet och på kustpunkterna
    warpa   gör ekvirektangulära webp-bilder (4096×2048 och 2048×1024) med alfa
    rita    ritar punkter på ett utsnitt av originalet, för att titta på dem

Originalbilden checkas inte in. Den hämtas till en egen katalog utanför repot (till exempel /tmp/ortelius-ra/), och
skriptet körs med python3 -I när det läser den:
    python3 -I tools/ortelius_georeferera.py passa --bild /tmp/ortelius-ra/OrteliusWorldMap1570.jpg
"""
import argparse
import csv
import json
import math
import os
import re
import sys

import numpy as np

ROT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UT = os.path.join(ROT, 'data', 'utkast', 'ortelius')
JORDRADIE_KM = 6371.0088  # medelradie (IUGG), för storcirkelavstånd

# ---------------------------------------------------------------- dagens kust (Natural Earth 1:10m)

# Varje kustpunkt: en ytterpunkt på en landmassa inom ett fönster. Ankaret är en punkt inne på landmassan som bara
# väljer rätt ring (polygon) i Natural Earth; koordinaten som skrivs är ringens ytterpunkt, inte ankaret. Afrika och
# Eurasien är samma ring i Natural Earth, så fönstren är snäva nog att inte nå den andra världsdelen (Tarifa: lat ≥ 35,95).
KUSTPUNKTER = [
    # id, namn, ankare (lon, lat), fönster (lon0, lon1, lat0, lat1), ytterpunkt
    ('afrika-syd', 'Afrikas sydspets (Kap Agulhas; Ortelius: C. de bona Speranza)', (20, 0), (15, 25, -40, -30), 'minlat'),
    ('afrika-vast', 'Afrikas västspets (Kap Verde-halvön)', (20, 0), (-20, -15, 10, 20), 'minlon'),
    ('afrika-ost', 'Afrikas horn, östspetsen (Ras Hafun)', (20, 0), (45, 52, 5, 12), 'maxlon'),
    ('iberien-syd', 'Europas sydspets vid Gibraltarsundet (Tarifa)', (60, 50), (-6.5, -4.5, 35.95, 37), 'minlat'),
    ('iberien-vast', 'Europas västspets (Cabo da Roca)', (60, 50), (-10, -8, 36, 44), 'minlon'),
    ('italien-syd', 'Italiens tå (Kalabriens sydspets)', (60, 50), (15.4, 16.6, 37.5, 38.5), 'minlat'),
    ('jylland-nord', 'Jyllands nordspets (Skagen)', (60, 50), (9.5, 10.9, 56.5, 57.9), 'maxlat'),
    ('arabien-ost', 'Arabiens östspets (Ras al-Hadd)', (60, 50), (55, 61, 20, 24), 'maxlon'),
    ('indien-syd', 'Indiens sydspets (Kanyakumari)', (60, 50), (76, 79, 6, 12), 'minlat'),
    ('malacka-syd', 'Malackahalvöns sydspets', (60, 50), (102.5, 104.5, 1, 3), 'minlat'),
    ('sri-lanka-syd', 'Sri Lankas sydspets', (80.7, 7.8), (79, 82.5, 5, 10), 'minlat'),
    ('madagaskar-syd', 'Madagaskars sydspets', (46.9, -19), (42, 51, -27, -11), 'minlat'),
    ('florida-syd', 'Floridahalvöns sydspets (fastlandet)', (-100, 45), (-82, -80, 24.5, 27), 'minlat'),
    ('baja-syd', 'Kaliforniska halvöns sydspets', (-100, 45), (-111, -109, 22, 24), 'minlat'),
    ('brasilien-ost', 'Sydamerikas östspets (Brasilien)', (-60, -15), (-40, -33, -10, -3), 'maxlon'),
    ('sydamerika-syd', 'Sydamerikas fastlands sydspets vid Magellans sund', (-60, -15), (-76, -66, -56, -50), 'minlat'),
    ('gronland-syd', 'Grönlands sydspets (huvudön)', (-40, 72), (-50, -40, 58, 62), 'minlat'),
]


def las_ringar(sokvag):
    """Ringarna i land-10m.json (SVG-path i pixelrymden 4096×2048) som listor av (lon, lat)."""
    d = json.load(open(sokvag, encoding='utf-8'))
    W, H = d['width'], d['height']
    ringar = []
    for bit in d['path'].split('M')[1:]:
        tal = np.array([float(x) for x in re.findall(r'-?\d+(?:\.\d+)?', bit)]).reshape(-1, 2)
        ringar.append(np.column_stack([tal[:, 0] / W * 360 - 180, 90 - tal[:, 1] / H * 180]))
    return ringar


def inuti(ring, lon, lat):
    """Jämn–udda-regeln: ligger punkten inne i ringen?"""
    x, y = ring[:, 0], ring[:, 1]
    x2, y2 = np.roll(x, -1), np.roll(y, -1)
    korsar = ((y > lat) != (y2 > lat)) & (lon < (x2 - x) * (lat - y) / np.where(y2 == y, 1e-12, y2 - y) + x)
    return bool(np.count_nonzero(korsar) % 2)


def kust(args):
    ringar = las_ringar(os.path.join(ROT, 'data', 'land-10m.json'))
    ut = []
    for pid, namn, (alon, alat), (lo0, lo1, la0, la1), typ in KUSTPUNKTER:
        kandidater = [r for r in ringar if r[:, 0].min() <= alon <= r[:, 0].max() and r[:, 1].min() <= alat <= r[:, 1].max()]
        ring = next((r for r in sorted(kandidater, key=len, reverse=True) if inuti(r, alon, alat)), None)
        if ring is None:
            sys.exit(f'{pid}: hittar ingen ring kring ankaret')
        f = ring[(ring[:, 0] >= lo0) & (ring[:, 0] <= lo1) & (ring[:, 1] >= la0) & (ring[:, 1] <= la1)]
        if not len(f):
            sys.exit(f'{pid}: inga kustpunkter i fönstret')
        i = {'minlat': f[:, 1].argmin(), 'maxlat': f[:, 1].argmax(), 'minlon': f[:, 0].argmin(), 'maxlon': f[:, 0].argmax()}[typ]
        ut.append({'id': pid, 'namn': namn, 'lon': round(float(f[i, 0]), 3), 'lat': round(float(f[i, 1]), 3), 'ytterpunkt': typ})
        print(f'{pid:16s} {f[i, 0]:9.3f} {f[i, 1]:8.3f}  {namn}')
    doc = {
        'om': 'Dagens koordinater för kustpunkterna, beräknade som ytterpunkter ur data/land-10m.json '
              '(Natural Earth 1:10m land via world-atlas 2.0.2, public domain; källpost natural-earth). '
              'Upplösningen i filen är 0,1 pixel av 4096, cirka 0,01 grad. Förstudie #249, läses inte av appen.',
        'punkter': ut,
    }
    os.makedirs(UT, exist_ok=True)
    with open(os.path.join(UT, 'kustpunkter-nutid.json'), 'w', encoding='utf-8') as fh:
        json.dump(doc, fh, ensure_ascii=False, indent=1)
        fh.write('\n')


# ---------------------------------------------------------------- modeller (thin-plate spline och polynom)

def _u(r2):
    """TPS-kärnan U(r) = r² log r, skriven med r²: ½ r² log r²."""
    with np.errstate(divide='ignore', invalid='ignore'):
        return np.where(r2 > 0, 0.5 * r2 * np.log(r2), 0.0)


class TPS:
    """Thin-plate spline från punkter src (n×2) till dst (n×2). lam > 0 utjämnar (ingen exakt passning)."""

    def __init__(self, src, dst, lam=0.0):
        src, dst = np.asarray(src, float), np.asarray(dst, float)
        self.mu, self.sd = src.mean(0), src.std()  # samma skala i båda leden, kärnan är radiell
        s = (src - self.mu) / self.sd
        n = len(s)
        K = _u(((s[:, None, :] - s[None, :, :]) ** 2).sum(-1)) + lam * np.eye(n)
        P = np.column_stack([np.ones(n), s])
        A = np.zeros((n + 3, n + 3))
        A[:n, :n], A[:n, n:], A[n:, :n] = K, P, P.T
        b = np.zeros((n + 3, 2))
        b[:n] = dst
        sol = np.linalg.solve(A, b)
        self.s, self.w, self.a = s, sol[:n], sol[n:]

    def __call__(self, p, bit=200_000):
        p = (np.asarray(p, float) - self.mu) / self.sd
        ut = np.empty((len(p), 2))
        for i in range(0, len(p), bit):
            q = p[i:i + bit]
            U = _u(((q[:, None, :] - self.s[None, :, :]) ** 2).sum(-1))
            ut[i:i + bit] = U @ self.w + self.a[0] + q @ self.a[1:]
        return ut


class Polynom:
    """Polynom av grad `grad` i båda koordinaterna, minsta kvadrat."""

    def __init__(self, src, dst, grad=3):
        src = np.asarray(src, float)
        self.mu, self.sd, self.grad = src.mean(0), src.std(0), grad
        self.c, *_ = np.linalg.lstsq(self._X(src), np.asarray(dst, float), rcond=None)

    def _X(self, p):
        s = (np.asarray(p, float) - self.mu) / self.sd
        return np.column_stack([s[:, 0] ** i * s[:, 1] ** j for i in range(self.grad + 1) for j in range(self.grad + 1 - i)])

    def __call__(self, p):
        return self._X(p) @ self.c


def km(lonlat_a, lonlat_b):
    """Storcirkelavstånd i km (haversine) mellan två listor av (lon, lat) i grader."""
    a, b = np.radians(np.asarray(lonlat_a, float)), np.radians(np.asarray(lonlat_b, float))
    dlon, dlat = b[:, 0] - a[:, 0], b[:, 1] - a[:, 1]
    h = np.sin(dlat / 2) ** 2 + np.cos(a[:, 1]) * np.cos(b[:, 1]) * np.sin(dlon / 2) ** 2
    return 2 * JORDRADIE_KM * np.arcsin(np.sqrt(np.clip(h, 0, 1)))


def statistik(d):
    d = np.asarray(d, float)
    return {'antal': int(len(d)), 'rms_km': round(float(np.sqrt((d ** 2).mean())), 1), 'median_km': round(float(np.median(d)), 1),
            'max_km': round(float(d.max()), 1)}


# ---------------------------------------------------------------- kontrollpunkter

def las_punkter(sokvag):
    """Kontrollpunkterna: id, x, y (pixel i originalet), kartans lon, lat, roll (anpassning/reserv)."""
    with open(sokvag, encoding='utf-8') as fh:
        rader = list(csv.DictReader(fh))
    for r in rader:
        for k in ('x', 'y', 'kartlon', 'lat'):
            r[k] = float(r[k])
    return rader


def oppna_bild(sokvag):
    from PIL import Image
    Image.MAX_IMAGE_PIXELS = 60_000_000  # originalet är cirka 23 miljoner pixlar
    return Image.open(sokvag).convert('RGB')


# ---------------------------------------------------------------- anpassning och felmått

def las_nollmeridian():
    """Den uppmätta förskjutningen: kartans längd = Greenwichlängd + forskjutning (data/utkast/ortelius/nollmeridian.json)."""
    return json.load(open(os.path.join(UT, 'nollmeridian.json'), encoding='utf-8'))


def modeller(pix, geo):
    return {
        'tps': TPS(pix, geo),
        'polynom2': Polynom(pix, geo, 2),
        'polynom3': Polynom(pix, geo, 3),
    }


def passa(args):
    nm = las_nollmeridian()
    off = nm['forskjutning_grader']
    pk = las_punkter(os.path.join(UT, 'kontrollpunkter.csv'))
    pix = np.array([[r['x'], r['y']] for r in pk])
    geo = np.array([[r['kartlon'], r['lat']] for r in pk])
    fit = np.array([r['roll'] == 'anpassning' for r in pk])
    ut = {'om': 'Felmått för förstudien #249. Inpassningsfel: gradnätets reservpunkter (inte med i anpassningen), '
                'storcirkelavstånd mellan kartans egna gradtal och modellens läge. Orteliusfel: kustpunkter på den '
                'georefererade kartan jämförda med dagens koordinater (Natural Earth 1:10m).',
          'forskjutning_grader': off, 'antal_anpassning': int(fit.sum()), 'antal_reserv': int((~fit).sum())}

    # 1. Inpassningsfelet: modellerna anpassas på anpassningspunkterna, felet mäts på reserven
    ut['inpassning_reserv'] = {}
    for namn, m in modeller(pix[fit], geo[fit]).items():
        d = km(m(pix[~fit]), geo[~fit])
        ut['inpassning_reserv'][namn] = statistik(d)
        if namn == 'tps':
            ut['reservpunkter_tps'] = [{'id': r['id'], 'fel_km': round(float(x), 1)} for r, x in zip([r for r, f in zip(pk, fit) if not f], d)]
    # Kontroll: lämna-en-utanför över alla punkter (TPS)
    loo = []
    for i in range(len(pk)):
        keep = np.arange(len(pk)) != i
        loo.append(km(TPS(pix[keep], geo[keep])(pix[i:i + 1]), geo[i:i + 1])[0])
    ut['inpassning_lamna_en_utanfor_tps'] = statistik(loo)

    # 2. Orteliusfelet: kustpunkterna genom TPS anpassad på alla gradnätspunkter
    tps_alla = TPS(pix, geo)
    nu = {p['id']: p for p in json.load(open(os.path.join(UT, 'kustpunkter-nutid.json'), encoding='utf-8'))['punkter']}
    kp = os.path.join(UT, 'kustpunkter-ortelius.csv')
    if os.path.exists(kp):
        with open(kp, encoding='utf-8') as fh:
            rader = list(csv.DictReader(fh))
        rad = []
        for r in rader:
            kl, la = tps_alla(np.array([[float(r['x']), float(r['y'])]]))[0]
            glon = (kl - off + 180) % 360 - 180
            n = nu[r['id']]
            d = km([[glon, la]], [[n['lon'], n['lat']]])[0]
            rad.append({'id': r['id'], 'namn': n['namn'], 'ortelius_lon': round(float(glon), 2), 'ortelius_lat': round(float(la), 2),
                        'nutid_lon': n['lon'], 'nutid_lat': n['lat'], 'dlon_grader': round(float((glon - n['lon'] + 180) % 360 - 180), 1),
                        'dlat_grader': round(float(la - n['lat']), 1), 'fel_km': round(float(d), 0)})
        ut['ortelius_kust'] = statistik([r['fel_km'] for r in rad])
        ut['kustpunkter'] = rad
    with open(os.path.join(UT, 'fel.json'), 'w', encoding='utf-8') as fh:
        json.dump(ut, fh, ensure_ascii=False, indent=1)
        fh.write('\n')
    print(json.dumps({k: v for k, v in ut.items() if k not in ('kustpunkter', 'reservpunkter_tps')}, ensure_ascii=False, indent=1))
    for r in ut.get('kustpunkter', []):
        print(f"{r['id']:16s} {r['fel_km']:6.0f} km  dlon {r['dlon_grader']:6.1f}  dlat {r['dlat_grader']:5.1f}")


# ---------------------------------------------------------------- omsampling till ekvirektangulär bild

def bilinjar(src, x, y):
    """Bilinjär omsampling av src (H×W×C, float) i punkterna x, y (pixel, mitten av pixel = heltal)."""
    H, W = src.shape[:2]
    x0 = np.clip(np.floor(x).astype(int), 0, W - 2)
    y0 = np.clip(np.floor(y).astype(int), 0, H - 2)
    fx, fy = np.clip(x - x0, 0, 1)[..., None], np.clip(y - y0, 0, 1)[..., None]
    return (src[y0, x0] * (1 - fx) * (1 - fy) + src[y0, x0 + 1] * fx * (1 - fy)
            + src[y0 + 1, x0] * (1 - fx) * fy + src[y0 + 1, x0 + 1] * fx * fy)


def warpa(args):
    from PIL import Image
    nm = las_nollmeridian()
    off, vast, latmax, kant = nm['forskjutning_grader'], nm['kartans_vastkant_kartlon'], args.latmax, args.kant
    pk = las_punkter(os.path.join(UT, 'kontrollpunkter.csv'))
    pix = np.array([[r['x'], r['y']] for r in pk])
    geo = np.array([[r['kartlon'], r['lat']] for r in pk])
    inv = TPS(geo, pix)  # kartans (lon, lat) → pixel i originalet, anpassad på alla gradnätspunkter
    src = np.asarray(oppna_bild(args.bild), dtype=np.float32)
    W, H = 4096, 2048
    lon = -180 + (np.arange(W) + 0.5) * 360 / W
    lat = 90 - (np.arange(H) + 0.5) * 180 / H
    LON, LAT = np.meshgrid(lon, lat)
    kl = (LON + off - vast) % 360 + vast  # kartans längd, inom kartans egna 360 grader
    alfa = ((np.abs(LAT) <= latmax) & (kl >= vast + kant) & (kl <= vast + 360 - kant)).astype(np.float32)
    # Mjuk kant på en halv grad, så att maskens gräns inte blir trappsteg
    mjuk = 0.5
    alfa *= np.clip((latmax - np.abs(LAT)) / mjuk, 0, 1) * np.clip((kl - vast - kant) / mjuk, 0, 1) * np.clip((vast + 360 - kant - kl) / mjuk, 0, 1)
    rgb = np.zeros((H, W, 3), np.float32)
    inne = alfa > 0
    xy = inv(np.column_stack([kl[inne], LAT[inne]]))
    rgb[inne] = bilinjar(src, xy[:, 0], xy[:, 1])
    rgba = np.dstack([rgb, alfa * 255]).clip(0, 255).astype(np.uint8)
    stor = Image.fromarray(rgba, 'RGBA')
    os.makedirs(args.ut, exist_ok=True)
    storlek = {'om': 'Filstorlekar för förstudien #249 (webp med alfa, Pillow, method 6).', 'filer': []}
    for w, h in ((4096, 2048), (2048, 1024)):
        bild = stor if w == W else stor.resize((w, h), Image.LANCZOS)
        for q in args.kvalitet:
            namn = os.path.join(args.ut, f'ortelius-1570-{w}x{h}-q{q}.webp')
            bild.save(namn, 'WEBP', quality=q, alpha_quality=80, method=6)
            kb = os.path.getsize(namn) / 1024
            storlek['filer'].append({'fil': os.path.basename(namn), 'bredd': w, 'hojd': h, 'kvalitet': q, 'kB': round(kb)})
            print(f'{os.path.basename(namn):36s} {kb:7.0f} kB')
    with open(os.path.join(args.ut, 'storlek.json'), 'w', encoding='utf-8') as fh:
        json.dump(storlek, fh, ensure_ascii=False, indent=1)
        fh.write('\n')


# ---------------------------------------------------------------- rita punkter på ett utsnitt

def rita(args):
    from PIL import ImageDraw
    bild = oppna_bild(args.bild)
    x0, y0, x1, y1 = args.ruta
    utsnitt = bild.crop((x0, y0, x1, y1))
    if args.skala != 1:
        utsnitt = utsnitt.resize((int((x1 - x0) * args.skala), int((y1 - y0) * args.skala)))
    dr = ImageDraw.Draw(utsnitt)
    for sokvag in args.punkter:
        with open(sokvag, encoding='utf-8') as fh:
            for r in csv.DictReader(fh):
                x, y = (float(r['x']) - x0) * args.skala, (float(r['y']) - y0) * args.skala
                farg = (255, 0, 0) if r.get('roll', 'anpassning') == 'anpassning' else (0, 160, 255)
                dr.ellipse((x - 5, y - 5, x + 5, y + 5), outline=farg, width=2)
                dr.text((x + 7, y - 7), r['id'], fill=farg)
    utsnitt.save(args.ut)


# ---------------------------------------------------------------- huvudprogram

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='kommando', required=True)
    sub.add_parser('kust')
    sub.add_parser('passa')
    w = sub.add_parser('warpa')
    w.add_argument('--bild', required=True)
    w.add_argument('--ut', default=UT)
    w.add_argument('--latmax', type=float, default=80, help='maska bort polerna norr och söder om denna latitud')
    w.add_argument('--kant', type=float, default=0.5, help='grader som maskas vid ovalens väst- och östkant')
    w.add_argument('--kvalitet', type=int, nargs='+', default=[60, 75, 85])
    r = sub.add_parser('rita')
    r.add_argument('--bild', required=True)
    r.add_argument('--ruta', type=int, nargs=4, required=True, metavar=('X0', 'Y0', 'X1', 'Y1'))
    r.add_argument('--punkter', nargs='*', default=[])
    r.add_argument('--skala', type=float, default=1)
    r.add_argument('--ut', required=True)
    args = ap.parse_args()
    {'kust': kust, 'passa': passa, 'warpa': warpa, 'rita': rita}[args.kommando](args)


if __name__ == '__main__':
    main()
