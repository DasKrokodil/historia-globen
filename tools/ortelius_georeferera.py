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

    def __call__(self, p, bit=20_000):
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


# ---------------------------------------------------------------- gradnätet i originalbilden

def _toppar(prof, avstand, troskel):
    """Lokala maxima i en profil, minst `avstand` isär och över `troskel`."""
    return [i for i in range(avstand, len(prof) - avstand)
            if prof[i] == prof[i - avstand:i + avstand + 1].max() and prof[i] > troskel]


def _parabel(prof, i):
    """Toppens läge med delpixel (parabel genom tre punkter)."""
    if 0 < i < len(prof) - 1:
        a, b, c = prof[i - 1], prof[i], prof[i + 1]
        den = a - 2 * b + c
        if den < 0:
            return i + 0.5 * (a - c) / den
    return float(i)


def _prov(mork, xs, ys):
    """Bilinjärt prov av mörkerbilden i (xs, ys)."""
    return bilinjar(mork[..., None], xs, ys)[..., 0]


# Kantpunkter avlästa för hand i förstorade utsnitt (bandets mitt där parallellen korsar gradskalan), ±8 px
KANT_MANUELL = [
    (-180, -50, 163.0, 1852.8),
    (-180, -60, 243.5, 1959.0),
    (-180, -70, 352.0, 2064.5),
    (-180, -80, 516.0, 2172.4),
]


def gradnat(args):
    """Hittar parallellerna (raka, vågräta) och meridianerna (kurvor) och deras korsningar.

    1. Parallellerna: medianprofil av mörkret över ett band i mitten. Topparna ligger cirka 107 px isär (10 grader).
       Ekvatorn är en dubbellinje med gradskala och används inte som kontrollpunkt (tvetydig).
    2. Meridianerna: startläge nära ekvatorn ur medelprofilen av raderna mellan 10° N och 10° S (där meridianerna är
       nästan lodräta). Mittmeridianen (kartans 360/0) är den närmast bildens mitt.
    3. Varje meridian följs parallell för parallell: mellan två paralleller söks den raka sträcka (korda) som har störst
       kontrast mot sträckor 5 px åt sidan. Kordans ändpunkt på parallellen är korsningen.
    4. Parallellens exakta y vid korsningen mäts lokalt (mörkaste raden i en remsa bredvid meridianen).
    Skriver data/utkast/ortelius/gradnat-alla.csv med alla korsningar och deras kontrast (kvalitet).
    """
    from PIL import ImageFilter
    bild = oppna_bild(args.bild).convert('L').filter(ImageFilter.GaussianBlur(1.2))
    mork = 255 - np.asarray(bild, dtype=np.float32)
    H, W = mork.shape
    # 1. Parallellerna
    prof = np.median(mork[:, int(W * 0.40):int(W * 0.60)], axis=1)
    hp = prof - (np.roll(prof, 6) + np.roll(prof, -6)) / 2
    toppar = [_parabel(hp, i) for i in _toppar(hp, 8, 30)]
    yeq = args.ekvator_y
    par = {}
    for lat in range(80, -90, -10):
        if lat == 0:
            continue
        pred = yeq - lat / 10 * args.steg_y
        nara = [t for t in toppar if abs(t - pred) < args.steg_y * 0.2]
        if nara:
            par[lat] = min(nara, key=lambda t: abs(t - pred))
    print('paralleller (y i mitten):', {k: round(v, 1) for k, v in par.items()})
    # 2. Startlägen för meridianerna nära ekvatorn
    y1, y2 = par[10], par[-10]
    rader = np.r_[int(y1) + 12:int(yeq) - 14, int(yeq) + 14:int(y2) - 12]
    mp = np.median(mork[rader], axis=0)
    mhp = mp - (np.roll(mp, 5) + np.roll(mp, -5)) / 2
    mt = [(_parabel(mhp, i), mhp[i]) for i in _toppar(mhp, 6, 25)]
    # Mittmeridianen: den starkaste linjen inom 60 px från bildens mitt
    xc = max((t for t in mt if abs(t[0] - W / 2) < 60), key=lambda t: t[1])[0]
    start = {0: xc}
    # Ovalens inre kantlinje är kartans ±180 (gradskalan ligger utanför den). Den är svagare i medelprofilen, så den
    # söks med lägre tröskel (k = 18).
    mt_svag = [(_parabel(mhp, i), mhp[i]) for i in _toppar(mhp, 4, 6)]
    for riktning in (1, -1):
        x = xc
        for k in range(1, 19):
            pred = x + riktning * args.steg_x
            nara = [t[0] for t in (mt if k < 18 else mt_svag) if abs(t[0] - pred) < 16]
            if nara:
                x = min(nara, key=lambda t: abs(t - pred))
                start[riktning * k * 10] = x
            else:
                x = pred  # linjen syns inte här (land eller text): hoppa över, fortsätt med förutsägelsen
    print('meridianer vid ekvatorn:', len(start), 'mittmeridian x =', round(xc, 1))

    def kontrast(xa, ya, xb, yb):
        n = max(int(abs(yb - ya)) - 16, 4)
        t = np.linspace(0, 1, n)
        ys = ya + np.sign(yb - ya) * 8 + t * (yb - ya - np.sign(yb - ya) * 16)
        xs = xa + (ys - ya) / (yb - ya) * (xb - xa)
        mitt = _prov(mork, xs, ys).mean()
        sidor = (_prov(mork, xs - 5, ys).mean() + _prov(mork, xs + 5, ys).mean()) / 2
        return mitt - sidor

    def lokal_y(x, ynom):
        cols = np.r_[int(x) - 45:int(x) - 8, int(x) + 9:int(x) + 46]
        cols = cols[(cols >= 0) & (cols < W)]
        rr = np.arange(int(ynom) - 9, int(ynom) + 10)
        p = mork[np.ix_(rr, cols)].mean(1)
        i = int(p.argmax())
        return rr[0] + _parabel(p, i)

    # 3. Följ varje meridian mot polerna
    alla = []
    for lon, x0 in sorted(start.items()):
        for riktning in (1, -1):  # 1 = norrut
            # Första kordan går från ekvatorns nominella y till 10° N/S. Förutsägelsen för nästa korsning är en andragradskurva
            # genom de tre senaste punkterna (meridianerna böjer av mot polen).
            spar = [(yeq, x0)]
            for lat in range(10, 90, 10):
                L = lat * riktning
                if L not in par:
                    break
                xa, ya = spar[-1][1], spar[-1][0]
                yb = par[L]
                if len(spar) >= 3:
                    yy, xx = zip(*spar[-3:])
                    pred = float(np.polyval(np.polyfit(yy, xx, 2), yb))
                elif len(spar) == 2:
                    pred = xa + (xa - spar[0][1]) * (yb - ya) / (ya - spar[0][0])
                else:
                    pred = xa
                sok = args.sok * 1.5 if lat <= 40 else args.sok  # nära ekvatorn är förutsägelsen sämre men linjerna glesare
                kand = np.arange(pred - sok, pred + sok + 0.01, 0.5)
                k = np.array([kontrast(xa, ya, xb, yb) for xb in kand])
                xb = kand[int(k.argmax())]
                yb_lok = lokal_y(xb, yb)
                # en gång till med den lokala parallellen
                k2 = np.array([kontrast(xa, ya, x, yb_lok) for x in kand])
                xb, kv = kand[int(k2.argmax())], float(k2.max())
                if kv < args.min_kontrast or abs(xb - pred) > sok - 1:
                    break  # linjen tappades (land, text eller kanten): sluta följa meridianen här i stället för att gissa
                alla.append({'kartlon': lon, 'lat': L, 'x': round(float(xb), 2), 'y': round(float(yb_lok), 2), 'kontrast': round(kv, 1)})
                spar.append((yb_lok, xb))
    # 4b. Ovalens kant (kartans ±180) följs som en vanlig meridian. Kanten är en gradskala, ett band mellan två linjer
    #     6–9 px isär, och spårningen hamnar ibland på den yttre, ibland på den inre linjen (osäkerhet ±5 px). Där
    #     spårningen tappar kanten (sydväst om 40° S) läggs kantpunkter som lästs av för hand (KANT_MANUELL).
    for lon, L, x, y in KANT_MANUELL:
        if not any(a['kartlon'] == lon and a['lat'] == L for a in alla):
            alla.append({'kartlon': lon, 'lat': L, 'x': x, 'y': y, 'kontrast': 99.0, 'metod': 'manuell'})
    # 5. Kontroll per parallell: x som jämn funktion av längden (polynom av grad 5, robust). En punkt som avviker mer än
    #    10 px har troligen hoppat till en annan linje eller en kustlinje och markeras (inte rättad).
    for r in alla:
        r.setdefault('avvikelse_px', 0.0)
        r.setdefault('metod', 'spårning')
    for L in sorted({r['lat'] for r in alla}):
        rr = [r for r in alla if r['lat'] == L and abs(r['kartlon']) < 180]
        lam = np.array([r['kartlon'] for r in rr], float) / 180
        xs = np.array([r['x'] for r in rr])
        ok = np.ones(len(rr), bool)
        for _ in range(3):
            if ok.sum() < 8:
                break
            c = np.polyfit(lam[ok], xs[ok], 5)
            res = xs - np.polyval(c, lam)
            ok = np.abs(res) < 10
        for r, x in zip(rr, res if len(rr) >= 8 else np.zeros(len(rr))):
            r['avvikelse_px'] = round(float(x), 1)
    os.makedirs(UT, exist_ok=True)
    with open(os.path.join(UT, 'gradnat-alla.csv'), 'w', encoding='utf-8', newline='') as fh:
        w = csv.DictWriter(fh, fieldnames=['kartlon', 'lat', 'x', 'y', 'kontrast', 'avvikelse_px', 'metod'])
        w.writeheader()
        w.writerows(alla)
    print('korsningar:', len(alla))


def valj(args):
    """Väljer kontrollpunkterna ur gradnat-alla.csv: ett glest, jämnt spritt rutnät (var 20:e latitud, var 50:e längd,
    förskjutet varannan rad), bara punkter med god kontrast och utan avvikelse. Var tredje punkt blir reserv.
    Saknas en punkt tas grannmeridianen (±10°) om den är godkänd."""
    rader = list(csv.DictReader(open(os.path.join(UT, 'gradnat-alla.csv'), encoding='utf-8')))
    godkand = {(int(r['kartlon']), int(r['lat'])): r for r in rader
               if float(r['kontrast']) >= args.min_kontrast and abs(float(r['avvikelse_px'])) < 10}
    uteslut = {tuple(map(int, u.split(':'))) for u in args.uteslut}
    valda = []
    for i, lat in enumerate((70, 50, 30, 10, -10, -30, -50, -70)):
        lons = (-150, -100, -50, 0, 50, 100, 150) if i % 2 == 0 else (-170, -120, -70, -20, 30, 80, 130)
        for lon in lons:
            for alt in (lon, lon + 10, lon - 10, lon + 20, lon - 20):
                if (alt, lat) in godkand and (alt, lat) not in uteslut and -170 <= alt <= 170:
                    valda.append(godkand[(alt, lat)])
                    break
            else:
                print('ingen godkänd punkt nära', lon, lat)
    ut = []
    for j, r in enumerate(valda):
        ut.append({'id': f"g{int(r['lat']):+03d}{int(r['kartlon']):+04d}".replace('+', 'p').replace('-', 'm'),
                   'x': r['x'], 'y': r['y'], 'kartlon': r['kartlon'], 'lat': r['lat'],
                   'roll': 'reserv' if j % 3 == 1 else 'anpassning', 'kontrast': r['kontrast']})
    with open(os.path.join(UT, 'kontrollpunkter.csv'), 'w', encoding='utf-8', newline='') as fh:
        w = csv.DictWriter(fh, fieldnames=['id', 'x', 'y', 'kartlon', 'lat', 'roll', 'kontrast'])
        w.writeheader()
        w.writerows(ut)
    print(len(ut), 'punkter,', sum(r['roll'] == 'reserv' for r in ut), 'reserv')
    # Tät variant: alla godkända korsningar, en slumpad tredjedel (fast frö) som reserv
    alla = sorted(godkand.values(), key=lambda r: (-int(r['lat']), int(r['kartlon'])))
    alla = [r for r in alla if (int(r['kartlon']), int(r['lat'])) not in uteslut]
    reserv = set(np.random.default_rng(249).permutation(len(alla))[:len(alla) // 3].tolist())
    with open(os.path.join(UT, 'kontrollpunkter-tata.csv'), 'w', encoding='utf-8', newline='') as fh:
        w = csv.DictWriter(fh, fieldnames=['id', 'x', 'y', 'kartlon', 'lat', 'roll', 'kontrast'])
        w.writeheader()
        for j, r in enumerate(alla):
            w.writerow({'id': f"g{int(r['lat']):+03d}{int(r['kartlon']):+04d}".replace('+', 'p').replace('-', 'm'),
                        'x': r['x'], 'y': r['y'], 'kartlon': r['kartlon'], 'lat': r['lat'],
                        'roll': 'reserv' if j in reserv else 'anpassning', 'kontrast': r['kontrast']})
    print(len(alla), 'punkter i den täta varianten,', len(reserv), 'reserv')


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
    pk = las_punkter(os.path.join(UT, args.punkter))
    pix = np.array([[r['x'], r['y']] for r in pk])
    geo = np.array([[r['kartlon'], r['lat']] for r in pk])
    fit = np.array([r['roll'] == 'anpassning' for r in pk])
    ut = {'om': 'Felmått för förstudien #249. Inpassningsfel: gradnätets reservpunkter (inte med i anpassningen), '
                'storcirkelavstånd mellan kartans egna gradtal och modellens läge. Orteliusfel: kustpunkter på den '
                'georefererade kartan jämförda med dagens koordinater (Natural Earth 1:10m).',
          'punkter': args.punkter, 'forskjutning_grader': off, 'antal_anpassning': int(fit.sum()), 'antal_reserv': int((~fit).sum())}

    # 1. Inpassningsfelet: modellerna anpassas på anpassningspunkterna, felet mäts på reserven
    ut['inpassning_reserv'] = {}
    for namn, m in modeller(pix[fit], geo[fit]).items():
        d = km(m(pix[~fit]), geo[~fit])
        ut['inpassning_reserv'][namn] = statistik(d)
        if namn == 'tps':
            pred = m(pix[~fit])
            # Fel i pixlar på den platta 4096-bilden (4096/360 px per grad i både längd och latitud, utan cos-skalning)
            dl = (pred[:, 0] - geo[~fit][:, 0] + 180) % 360 - 180
            px = np.hypot(dl, pred[:, 1] - geo[~fit][:, 1]) * 4096 / 360
            res = [r for r, f in zip(pk, fit) if not f]
            ut['reservpunkter_tps'] = [{'id': r['id'], 'lat': r['lat'], 'kartlon': r['kartlon'], 'fel_km': round(float(x), 1),
                                        'fel_px_4096': round(float(q), 1)} for r, x, q in zip(res, d, px)]
            lat = np.abs(geo[~fit][:, 1])
            band = {}
            for lo, hi in ((0, 30), (30, 60), (60, 80)):
                v = (lat > lo) & (lat <= hi) if lo else (lat <= hi)
                if v.any():
                    band[f'{lo}-{hi}'] = dict(statistik(d[v]), rms_px_4096=round(float(np.sqrt((px[v] ** 2).mean())), 1),
                                              max_px_4096=round(float(px[v].max()), 1))
            kant = np.abs(geo[~fit][:, 0]) >= 170
            if kant.any():
                band['kanten_170-180'] = dict(statistik(d[kant]), rms_px_4096=round(float(np.sqrt((px[kant] ** 2).mean())), 1),
                                              max_px_4096=round(float(px[kant].max()), 1))
            ut['inpassning_reserv_tps_per_band'] = band
            ut['inpassning_reserv_tps_px_4096'] = {'rms': round(float(np.sqrt((px ** 2).mean())), 1), 'max': round(float(px.max()), 1)}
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
    with open(os.path.join(UT, args.ut), 'w', encoding='utf-8') as fh:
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
    off, vast, latmax = nm['forskjutning_grader'], nm['kartans_vastkant_kartlon'], args.latmax
    pk = las_punkter(os.path.join(UT, args.punkter))
    pix = np.array([[r['x'], r['y']] for r in pk])
    geo = np.array([[r['kartlon'], r['lat']] for r in pk])
    inv = TPS(geo, pix)  # kartans (lon, lat) → pixel i originalet, anpassad på alla gradnätspunkter
    src = np.asarray(oppna_bild(args.bild), dtype=np.float32)
    W, H = 4096, 2048
    lon = -180 + (np.arange(W) + 0.5) * 360 / W
    lat = 90 - (np.arange(H) + 0.5) * 180 / H
    LON, LAT = np.meshgrid(lon, lat)
    kl = (LON + off - vast) % 360 + vast  # kartans längd, inom kartans egna 360 grader
    # Kantmasken växer med latituden: args.kant grader upp till args.kant_fran, sedan linjärt till args.kant_hog vid
    # latmax. Där står kontrollpunkterna glest och inpassningen är sämst (geografens granskning 2026-12-02).
    K = args.kant + np.clip((np.abs(LAT) - args.kant_fran) / (latmax - args.kant_fran), 0, 1) * (args.kant_hog - args.kant)
    mjuk = 0.5  # mjuk kant på en halv grad, så att maskens gräns inte blir trappsteg
    alfa = (np.clip((latmax - np.abs(LAT)) / mjuk, 0, 1) * np.clip((kl - vast - K) / mjuk, 0, 1)
            * np.clip((vast + 360 - K - kl) / mjuk, 0, 1)).astype(np.float32)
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


def forhandsbild(args):
    """Förhandsbild: den georefererade kartan på mörkblå botten med dagens kust (Natural Earth 1:10m) som tunn linje,
    gradnät var 30:e grad och kustpunkterna (vit: i dag, röd: Ortelius). Bara för rapporten."""
    from PIL import Image, ImageDraw
    W, H = 1600, 800
    bas = Image.new('RGBA', (W, H), (16, 28, 52, 255))
    karta = Image.open(args.webp).convert('RGBA').resize((W, H), Image.LANCZOS)
    bas.alpha_composite(karta)
    d = ImageDraw.Draw(bas)
    px = lambda lon, lat: ((lon + 180) / 360 * W, (90 - lat) / 180 * H)
    for lon in range(-180, 181, 30):
        d.line([px(lon, 90), px(lon, -90)], fill=(214, 176, 106, 90), width=1)
    for lat in range(-60, 61, 30):
        d.line([px(-180, lat), px(180, lat)], fill=(214, 176, 106, 90), width=1)
    for ring in las_ringar(os.path.join(ROT, 'data', 'land-10m.json')):
        if len(ring) < 20:
            continue
        pts = [px(lo, la) for lo, la in ring[::3]]
        d.line(pts + [pts[0]], fill=(255, 255, 255, 200), width=1)
    fel = json.load(open(os.path.join(UT, args.fel), encoding='utf-8'))
    for r in fel.get('kustpunkter', []):
        a, b = px(r['nutid_lon'], r['nutid_lat']), px(r['ortelius_lon'], r['ortelius_lat'])
        d.line([a, b], fill=(255, 80, 80, 255), width=2)
        d.ellipse((a[0] - 3, a[1] - 3, a[0] + 3, a[1] + 3), fill=(255, 255, 255, 255))
        d.ellipse((b[0] - 3, b[1] - 3, b[0] + 3, b[1] + 3), fill=(255, 80, 80, 255))
    bas.convert('RGB').save(args.ut, 'WEBP', quality=80, method=6)
    print(args.ut, round(os.path.getsize(args.ut) / 1024), 'kB')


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
    pa = sub.add_parser('passa')
    pa.add_argument('--punkter', default='kontrollpunkter.csv')
    pa.add_argument('--ut', default='fel.json')
    v = sub.add_parser('valj')
    v.add_argument('--min-kontrast', type=float, default=8)
    v.add_argument('--uteslut', nargs='*', default=[], help='kartlon:lat som underkänts vid den visuella kontrollen')
    g = sub.add_parser('gradnat')
    g.add_argument('--bild', required=True)
    g.add_argument('--ekvator-y', type=float, default=1310, help='ekvatorns ungefärliga y (dubbellinjen), bara som start')
    g.add_argument('--steg-y', type=float, default=107.2, help='ungefärligt avstånd mellan parallellerna i pixel (10 grader)')
    g.add_argument('--steg-x', type=float, default=106, help='ungefärligt avstånd mellan meridianerna vid ekvatorn')
    g.add_argument('--sok', type=float, default=16, help='sökbredd i pixel kring förutsagt läge')
    g.add_argument('--min-kontrast', type=float, default=6, help='lägsta kontrast för att fortsätta följa en meridian')
    w = sub.add_parser('warpa')
    w.add_argument('--bild', required=True)
    w.add_argument('--ut', default=UT)
    w.add_argument('--punkter', default='kontrollpunkter-tata.csv')
    w.add_argument('--latmax', type=float, default=80, help='maska bort polerna norr och söder om denna latitud')
    w.add_argument('--kant', type=float, default=2.5, help='grader som maskas vid ovalens väst- och östkant')
    w.add_argument('--kant-fran', type=float, default=50, help='latitud där kantmasken börjar växa')
    w.add_argument('--kant-hog', type=float, default=8, help='kantmaskens bredd i grader vid latmax')
    w.add_argument('--kvalitet', type=int, nargs='+', default=[50, 65, 80])
    f = sub.add_parser('forhandsbild')
    f.add_argument('--webp', required=True, help='en av de georefererade bilderna')
    f.add_argument('--fel', default='fel-tata.json')
    f.add_argument('--ut', default=os.path.join(UT, 'forhandsbild.webp'))
    r = sub.add_parser('rita')
    r.add_argument('--bild', required=True)
    r.add_argument('--ruta', type=int, nargs=4, required=True, metavar=('X0', 'Y0', 'X1', 'Y1'))
    r.add_argument('--punkter', nargs='*', default=[])
    r.add_argument('--skala', type=float, default=1)
    r.add_argument('--ut', required=True)
    args = ap.parse_args()
    {'kust': kust, 'gradnat': gradnat, 'valj': valj, 'passa': passa, 'warpa': warpa, 'forhandsbild': forhandsbild,
     'rita': rita}[args.kommando](args)


if __name__ == '__main__':
    main()
