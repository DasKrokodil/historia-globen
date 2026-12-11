#!/usr/bin/env python3
"""Förstudie för issue #8: odlad mark och bete ur HYDE 3.2.1 (DANS 10.17026/DANS-25G-GEZ3).

Skriptet laddar INTE ner hela datamängden (5,3 GB zip, 77,8 GB uppackad). Det läser
zip-filernas centralkatalog med HTTP Range-anrop och hämtar bara de poster som behövs:
odlad mark (cropland), bete (grazing) och dess två delar (pasture, rangeland) för sju
grova tidssteg. Allt nedladdat hamnar i en arbetskatalog UTANFÖR repot (standard
/tmp/hyde-ra/). Bara standardbiblioteket, numpy och pillow används. Posterna är packade med
Deflate64; skriptet har en egen uppackare (CRC32-kontrollerad). Reserv om den krånglar: packa
upp enskilda filer ur en nedladdad zip med 7z eller bsdtar. Fil-id:n gäller DANS version 2.0.

Steg:
  python3 -I tools/hyde_forstudie.py lista   [--arbete /tmp/hyde-ra]
  python3 -I tools/hyde_forstudie.py hamta   [--arbete /tmp/hyde-ra]
  python3 -I tools/hyde_forstudie.py rakna   [--arbete /tmp/hyde-ra] [--ut data/utkast/hyde]
  python3 -I tools/hyde_forstudie.py alla    [--arbete /tmp/hyde-ra] [--ut data/utkast/hyde]

`alla` kör lista (om katalogen saknas), hamta och rakna i ett kommando. Med --kvar tar hamta och rakna bara de tidssteg i STEG
som ännu saknas i data/utkast/hyde/resultat.json (beslutet 2026-12-10, punkt 2: skriptet hittar själv vad som återstår), och
resultatet slås ihop med det som redan finns (rader, filhuvuden och storlekar), så att den tidigare räkningen inte räknas om.
Med --bara 1900AD,1950AD väljs stegen för hand. Arbetskatalogen i /tmp finns inte kvar mellan sessioner: hamta hämtar bara det
som saknas där, och rakna kräver att stegens filer finns. Stegen 1900 och 1950 lades till efter beslutet 2026-12-02 (punkt 5).

`rakna` läser de nedladdade .asc-filerna (5 bågminuter, km² per ruta enligt HYDE:s
readme och filhuvudet), summerar till 0,5° och 1°, räknar andel av rutans yta
(garea_cr.asc, km² per ruta) och klassar i grova klasser. Utdata: JSON med globala
summor, ett binärt klassrutnät per steg och förhandsbilder (webp/png).

Utdata ligger i data/utkast/ och läses inte av appen.
"""
import argparse
import io
import json
import os
import struct
import sys
import time
import urllib.request
import zlib
from pathlib import Path

DATAVERSE = "https://archaeology.datastations.nl"
FILER = {  # dataFile-id i DANS-posten (version 2.0), kontrollerat 2026-12-02 via API:t
    "baseline": 5490328,
    "general": 5490327,
}
# Tidssteg som issuet föreslår, med HYDE:s filnamn och HYDE:s egen årsangivelse
# (kolumnrubriken i baseline/txt/*_r.txt: -10000 ... -1000, 0, 100 ...). HYDE har ett
# steg "0AD"/0; det är närmaste steg till 1 e.Kr. (nästa steg är 100 AD). Om HYDE:s
# -8000 avser 8000 f.Kr. (astronomiskt -7999) eller astronomiskt -8000 framgår inte av
# filerna; skillnaden ett år saknar betydelse i 1000-årssteg.
STEG = [
    ("8000BC", -8000),
    ("4000BC", -4000),
    ("0AD", 0),
    ("1000AD", 1000),
    ("1500AD", 1500),
    ("1800AD", 1800),
    ("1900AD", 1900),   # tillagda efter beslutet 2026-12-02 (docs/beslut/2026-12-02-odlingsmark-hyde-bygg-smalare.md, punkt 5)
    ("1950AD", 1950),
    ("2000AD", 2000),
]
VARIABLER = ["cropland", "grazing", "pasture", "rangeland"]

TOTALT_HAMTAT = 0


def logg(*a):
    print(*a, file=sys.stderr, flush=True)


def steg_val(bara=None, kvar=False, ut=None):
    """Tidsstegen att hämta och räkna: alla i STEG, eller de i `bara` (lista med steg-namn), eller med kvar de som saknas i
    <ut>/resultat.json. ValueError för ett okänt steg."""
    alla = {n for n, _ in STEG}
    if bara:
        okanda = [b for b in bara if b not in alla]
        if okanda:
            raise ValueError(f"okänt steg: {', '.join(okanda)} (finns: {', '.join(n for n, _ in STEG)})")
        return [(n, ar) for n, ar in STEG if n in bara]
    if kvar:
        klara = set()
        f = Path(ut or "data/utkast/hyde") / "resultat.json"
        if f.exists():
            klara = {r["steg"] for r in json.loads(f.read_text())["steg"] if r.get("cropland_Mha") is not None}
        return [(n, ar) for n, ar in STEG if n not in klara]
    return list(STEG)


def sla_ihop(gamla, nya):
    """Resultatrader i STEG:s ordning: nya rader ersätter gamla med samma steg, övriga gamla behålls, rader för okända steg släpps."""
    per = {r["steg"]: r for r in gamla}
    per.update({r["steg"]: r for r in nya})
    return [per[n] for n, _ in STEG if n in per]


def signerad_url(fil_id):
    """Dataverse svarar 303 till en tidsbegränsad objektlagrings-URL."""
    req = urllib.request.Request(f"{DATAVERSE}/api/access/datafile/{fil_id}",
                                 headers={"Range": "bytes=0-0"})
    with urllib.request.urlopen(req, timeout=60) as r:
        r.read()
        return r.geturl()


class FjarrFil:
    def __init__(self, fil_id):
        self.fil_id = fil_id
        self.url = signerad_url(fil_id)
        self.tid = time.time()
        self.storlek = None

    def las(self, start, slut):
        """Läs byte start..slut (inklusive) med Range. Förnyar URL:en efter 50 min."""
        global TOTALT_HAMTAT
        for forsok in range(5):
            if time.time() - self.tid > 3000:
                self.url = signerad_url(self.fil_id)
                self.tid = time.time()
            try:
                req = urllib.request.Request(self.url, headers={"Range": f"bytes={start}-{slut}"})
                with urllib.request.urlopen(req, timeout=300) as r:
                    if r.status != 206:
                        raise IOError(f"väntade 206, fick {r.status}")
                    cr = r.headers.get("Content-Range", "")
                    if "/" in cr:
                        self.storlek = int(cr.split("/")[1])
                    data = r.read()
                if len(data) != slut - start + 1:
                    raise IOError(f"kort svar {len(data)} av {slut - start + 1}")
                TOTALT_HAMTAT += len(data)
                return data
            except Exception as e:  # nätfel: försök igen
                logg(f"  nytt försök ({forsok + 1}) efter fel: {e}")
                time.sleep(2 * (forsok + 1))
                self.url = signerad_url(self.fil_id)
                self.tid = time.time()
        raise IOError("gav upp efter 5 försök")


def centralkatalog(las, storlek):
    """Tolka zip:ens centralkatalog (med ZIP64). `las(start, slut)` ger byte."""
    svans_len = min(storlek, 65536 + 22)
    svans = las(storlek - svans_len, storlek - 1)
    i = svans.rfind(b"PK\x05\x06")
    if i < 0:
        raise ValueError("hittar ingen EOCD")
    (_, _, _, _, n, cd_storlek, cd_start, _) = struct.unpack("<IHHHHIIH", svans[i:i + 22])
    if cd_start == 0xFFFFFFFF or n == 0xFFFF or cd_storlek == 0xFFFFFFFF:
        j = svans.rfind(b"PK\x06\x07", 0, i)
        (_, _, eocd64, _) = struct.unpack("<IIQI", svans[j:j + 20])
        e = las(eocd64, eocd64 + 55)
        (sig, _, _, _, _, _, _, n, cd_storlek, cd_start) = struct.unpack("<IQHHIIQQQQ", e)
        assert sig == 0x06064B50
    cd = las(cd_start, cd_start + cd_storlek - 1)
    poster = []
    p = 0
    while p < len(cd):
        (sig, _, _, _, metod, _, _, crc, csize, usize, nlen, xlen, klen, _, _, _,
         lh) = struct.unpack("<IHHHHHHIIIHHHHHII", cd[p:p + 46])
        assert sig == 0x02014B50, "fel i centralkatalogen"
        namn = cd[p + 46:p + 46 + nlen].decode("cp437")
        extra = cd[p + 46 + nlen:p + 46 + nlen + xlen]
        # ZIP64-fält i extra (id 1): usize, csize, lh i den ordningen, bara de som är 0xFFFFFFFF
        q = 0
        while q + 4 <= len(extra):
            hid, hlen = struct.unpack("<HH", extra[q:q + 4])
            if hid == 1:
                vals = extra[q + 4:q + 4 + hlen]
                k = 0
                if usize == 0xFFFFFFFF:
                    usize = struct.unpack("<Q", vals[k:k + 8])[0]; k += 8
                if csize == 0xFFFFFFFF:
                    csize = struct.unpack("<Q", vals[k:k + 8])[0]; k += 8
                if lh == 0xFFFFFFFF:
                    lh = struct.unpack("<Q", vals[k:k + 8])[0]; k += 8
            q += 4 + hlen
        poster.append({"namn": namn, "metod": metod, "csize": csize, "usize": usize,
                       "lh": lh, "crc": crc})
        p += 46 + nlen + xlen + klen
    return poster


# ------------------------------------------------- Deflate64 (zip-metod 9)
# HYDE:s baseline.zip är packad med Deflate64, som zlib inte kan. Deflate64 är samma
# format som Deflate (RFC 1951) med tre skillnader: 64 KB fönster, längdkod 285 betyder
# bas 3 + 16 extrabitar, och avståndskoderna 30 och 31 (bas 32769 och 49153, 14 extrabitar).
_LBAS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59,
         67, 83, 99, 115, 131, 163, 195, 227, 3]
_LEXT = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4,
         5, 5, 5, 5, 16]
_DBAS = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769,
         1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577, 32769, 49153]
_DEXT = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10,
         11, 11, 12, 12, 13, 13, 14, 14]


def _tabell(langder):
    """Uppslagstabell: index = nästa maxbitar bitar (LSB först) -> (symbol, längd)."""
    maxb = max(langder) if any(langder) else 1
    antal = [0] * 16
    for l in langder:
        if l:
            antal[l] += 1
    kod, nasta = 0, [0] * 16
    for b in range(1, 16):
        kod = (kod + antal[b - 1]) << 1
        nasta[b] = kod
    tab = [None] * (1 << maxb)
    for sym, l in enumerate(langder):
        if not l:
            continue
        c = nasta[l]; nasta[l] += 1
        r = int(format(c, f"0{l}b")[::-1], 2)  # bitomvänd kod
        for fyll in range(r, 1 << maxb, 1 << l):
            tab[fyll] = (sym, l)
    return tab, maxb


def inflate64(data):
    pos = 0          # bitposition
    n = len(data)
    ut = bytearray()
    W = 2048  # läs bitar ur ett litet fönster (stora heltal är långsamma att skifta)
    fonster = {"start": -(1 << 40), "v": 0}

    def titta(k):
        bs = pos >> 3
        if not (fonster["start"] <= bs and bs + 8 <= fonster["start"] + W):
            fonster["start"] = bs
            fonster["v"] = int.from_bytes(data[bs:bs + W + 8], "little")
        return (fonster["v"] >> (pos - (fonster["start"] << 3))) & ((1 << k) - 1)

    def las(k):
        nonlocal pos
        v = titta(k)
        pos += k
        return v

    def avkoda(tab, maxb):
        nonlocal pos
        sym, l = tab[titta(maxb)]
        pos += l
        return sym

    fast_l = _tabell([8] * 144 + [9] * 112 + [7] * 24 + [8] * 8)
    fast_d = _tabell([5] * 32)
    ordning = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]
    sista = 0
    while not sista:
        sista = las(1)
        typ = las(2)
        if typ == 0:
            pos = (pos + 7) & ~7
            bs = pos >> 3
            ln = data[bs] | (data[bs + 1] << 8)
            ut += data[bs + 4:bs + 4 + ln]
            pos += (4 + ln) * 8
            continue
        if typ == 1:
            lt, dt = fast_l, fast_d
        elif typ == 2:
            hlit, hdist, hclen = las(5) + 257, las(5) + 1, las(4) + 4
            cl = [0] * 19
            for i in range(hclen):
                cl[ordning[i]] = las(3)
            ct = _tabell(cl)
            ll = []
            while len(ll) < hlit + hdist:
                s = avkoda(*ct)
                if s < 16:
                    ll.append(s)
                elif s == 16:
                    ll += [ll[-1]] * (3 + las(2))
                elif s == 17:
                    ll += [0] * (3 + las(3))
                else:
                    ll += [0] * (11 + las(7))
            lt, dt = _tabell(ll[:hlit]), _tabell(ll[hlit:])
        else:
            raise ValueError("ogiltig blocktyp")
        ltab, lmax = lt
        dtab, dmax = dt
        while True:
            s = avkoda(ltab, lmax)
            if s < 256:
                ut.append(s)
            elif s == 256:
                break
            else:
                i = s - 257
                L = _LBAS[i] + (las(_LEXT[i]) if _LEXT[i] else 0)
                d = avkoda(dtab, dmax)
                D = _DBAS[d] + (las(_DEXT[d]) if _DEXT[d] else 0)
                if D >= L:
                    st = len(ut) - D
                    ut += ut[st:st + L]
                else:
                    bit = ut[-D:]
                    ut += (bit * (L // D + 1))[:L]
    return bytes(ut)


def postdata(las, post):
    """Hämta en posts komprimerade data (lokal header + data) och packa upp."""
    h = las(post["lh"], post["lh"] + 29)
    (sig, _, _, metod, _, _, _, _, _, nlen, xlen) = struct.unpack("<IHHHHHIIIHH", h)
    assert sig == 0x04034B50
    start = post["lh"] + 30 + nlen + xlen
    data = las(start, start + post["csize"] - 1) if post["csize"] else b""
    if metod == 0:
        ut = data
    elif metod == 8:
        ut = zlib.decompress(data, -15)
    elif metod == 9:
        ut = inflate64(data)
    else:
        raise ValueError(f"okänd komprimering {metod} i {post['namn']}")
    if zlib.crc32(ut) & 0xFFFFFFFF != post["crc"]:
        raise ValueError(f"CRC stämmer inte för {post['namn']}")
    return ut


def cmd_lista(arbete):
    arbete.mkdir(parents=True, exist_ok=True)
    resultat = {}
    for namn, fid in FILER.items():
        f = FjarrFil(fid)
        f.las(0, 0)
        poster = centralkatalog(f.las, f.storlek)
        resultat[namn] = {"storlek": f.storlek, "poster": poster}
        logg(f"{namn}: {f.storlek} byte, {len(poster)} poster")
    (arbete / "katalog.json").write_text(json.dumps(resultat, indent=1))
    logg(f"Hämtat hittills: {TOTALT_HAMTAT} byte")


def cmd_hamta(arbete, steg=None):
    steg = STEG if steg is None else steg
    katalog = json.loads((arbete / "katalog.json").read_text())
    ut = arbete / "asc"
    ut.mkdir(parents=True, exist_ok=True)
    # 1) Allmänna filer: garea_cr.asc (rutans yta i km²) och maxln_cr.asc (max landyta)
    g = FjarrFil(FILER["general"])
    for post in katalog["general"]["poster"]:
        bas = post["namn"].rsplit("/", 1)[-1]
        if bas in ("garea_cr.asc", "maxln_cr.asc") and not (ut / bas).exists():
            logg(f"hämtar {post['namn']} ({post['csize']} byte komprimerat)")
            (ut / bas).write_bytes(postdata(g.las, post))
    # 2) Markanvändning per steg och HYDE:s egna regionsummor (txt) för kontroll.
    #    Posterna ligger direkt i baseline.zip: baseline/asc/<steg>_lu/<variabel><steg>.asc
    b = FjarrFil(FILER["baseline"])
    onskade = {f"baseline/asc/{s}_lu/{v}{s}.asc" for s, _ in steg for v in VARIABLER}
    onskade |= {f"baseline/txt/{v}_r.txt" for v in VARIABLER}
    for post in katalog["baseline"]["poster"]:
        if post["namn"] in onskade:
            fn = post["namn"].rsplit("/", 1)[-1]
            if (ut / fn).exists():
                continue
            logg(f"hämtar {post['namn']} ({post['csize']} byte komprimerat)")
            (ut / fn).write_bytes(postdata(b.las, post))
    logg(f"Hämtat i det här steget: {TOTALT_HAMTAT} byte")
    (arbete / f"hamtat-{int(time.time())}.txt").write_text(str(TOTALT_HAMTAT))


# ---------------------------------------------------------------- beräkning

def las_asc(sokvag):
    import numpy as np
    with open(sokvag, "rb") as fh:
        huvud = {}
        for _ in range(6):
            k, v = fh.readline().split()
            huvud[k.decode().lower()] = float(v)
        data = np.array(fh.read().split(), dtype=np.float64)
    nr, nc = int(huvud["nrows"]), int(huvud["ncols"])
    data = data.reshape(nr, nc)
    data[data == huvud["nodata_value"]] = np.nan
    return huvud, data


def summera(a, f):
    """Summera block f×f (nan räknas som 0)."""
    import numpy as np
    a = np.nan_to_num(a, nan=0.0)
    nr, nc = a.shape
    return a.reshape(nr // f, f, nc // f, f).sum(axis=(1, 3))


# Grova klasser för andel av rutans yta (0,5°). Klass 0 = ingen eller försumbar.
KLASSGRANSER = [0.01, 0.05, 0.20, 0.50]  # 1 %, 5 %, 20 %, 50 %
# Färger (förslag, sRGB): odling = mörk rödbrun (#7a3a12), bete = mörk blågrön (#2f5d50),
# bete dessutom skrafferat. Alfa stiger med klass. Ljusare färger (ockra, grågrön) gav under
# 2:1 i kontrast mot landfärgen --land (#c8b48a) och valdes bort.
FARG_ODLING = (0x7a, 0x3a, 0x12)
FARG_BETE = (0x2f, 0x5d, 0x50)
ALFA = [0, 90, 140, 190, 235]
# Grova rutor för slagsidekontrollen (väst, öst, syd, nord). Överlappar delvis; bara en indikation.
OMRADEN = {
    "Amerika": (-170, -30, -60, 75),
    "Afrika söder om Sahara": (-20, 52, -36, 15),
    "Europa": (-12, 40, 35, 72),
    "Östasien (Kina)": (100, 135, 18, 45),
    "Sydasien": (66, 92, 6, 36),
    "Mellanöstern och Nordafrika": (-17, 62, 15, 40),
    "Nya Guinea och Oceanien": (110, 180, -50, 0),
}


def klassa(andel):
    import numpy as np
    k = np.zeros(andel.shape, dtype=np.uint8)
    for i, g in enumerate(KLASSGRANSER):
        k[andel >= g] = i + 1
    return k


def bild(klass, farg, skraffera=False):
    import numpy as np
    from PIL import Image
    h, w = klass.shape
    rgba = np.zeros((h, w, 4), dtype=np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = farg
    rgba[..., 3] = np.array(ALFA, dtype=np.uint8)[klass]
    if skraffera:
        yy, xx = np.mgrid[0:h, 0:w]
        rgba[..., 3][((xx + yy) % 4) >= 2] //= 3
    return Image.fromarray(rgba, "RGBA")


def cmd_rakna(arbete, ut, steg=None):
    steg_lista = STEG if steg is None else steg
    import numpy as np
    from PIL import Image
    asc = arbete / "asc"
    ut.mkdir(parents=True, exist_ok=True)
    stora = arbete / "stora"
    stora.mkdir(exist_ok=True)
    gh, garea = las_asc(asc / "garea_cr.asc")
    _, maxln = las_asc(asc / "maxln_cr.asc")
    huvuden = {"garea_cr.asc": gh}
    yta05 = summera(garea, 6)
    yta1 = summera(garea, 12)
    land05 = summera(maxln, 6)
    resultat = {"kalla": "HYDE 3.2.1 baseline, Klein Goldewijk m.fl. 2017, DANS 10.17026/DANS-25G-GEZ3",
                "enhet_indata": "km2 per ruta (5 bågminuter), enligt readme_release_HYDE3.2.1.txt",
                "andel": "summa km2 i 0,5°-rutan / rutans totala yta (garea_cr.asc)",
                "klassgranser_andel": KLASSGRANSER,
                "global_yta_km2_garea": float(np.nansum(garea)),
                "global_max_landyta_km2": float(np.nansum(maxln)),
                "steg": []}
    storlekar = {}
    nya_rader = []
    for steg, ar in steg_lista:
        rad = {"steg": steg, "hyde_ar": ar}
        klasser = {}
        for v in VARIABLER:
            p = asc / f"{v}{steg}.asc"
            if not p.exists():
                rad[v + "_Mha"] = None
                continue
            h, a = las_asc(p)
            huvuden[p.name] = h
            rad[v + "_Mha"] = round(float(np.nansum(a)) / 1e4, 1)  # 1 Mha = 10 000 km²
            if v in ("cropland", "grazing"):
                s05 = summera(a, 6)
                andel = np.divide(s05, yta05, out=np.zeros_like(s05), where=yta05 > 0)
                k = klassa(andel)
                klasser[v] = k
                rad[v + "_rutor_per_klass_05"] = [int((k == i).sum()) for i in range(len(KLASSGRANSER) + 1)]
                rad[v + "_max_andel_05"] = round(float(andel.max()), 3)
                lon = np.arange(720) * 0.5 - 179.75
                lat = 89.75 - np.arange(360) * 0.5
                omr = {}
                for namn_o, (x0, x1, y0, y1) in OMRADEN.items():
                    m = (lon[None, :] >= x0) & (lon[None, :] < x1) & (lat[:, None] >= y0) & (lat[:, None] < y1)
                    omr[namn_o] = {"Mha": round(float(s05[m].sum()) / 1e4, 2),
                                   "max_andel": round(float(andel[m].max()), 3),
                                   "rutor_over_0": int((s05[m] > 0).sum()),
                                   "rutor_minst_1_procent": int((andel[m] >= 0.01).sum())}
                rad[v + "_omraden_05"] = omr
                s1 = summera(a, 12)
                andel1 = np.divide(s1, yta1, out=np.zeros_like(s1), where=yta1 > 0)
                k1 = klassa(andel1)
                # binärt klassrutnät 720×360 (en byte per ruta, rad 0 = 90°N)
                (stora / f"{v}_{steg}_05.bin").write_bytes(k.tobytes())
                (stora / f"{v}_{steg}_1.bin").write_bytes(k1.tobytes())
                namn = "odling" if v == "cropland" else "bete"
                img = bild(k, FARG_ODLING if v == "cropland" else FARG_BETE, skraffera=(v == "grazing"))
                for fmt in ("webp", "png"):
                    q = stora / f"{namn}_{steg}_720.{fmt}"
                    img.save(q, lossless=True) if fmt == "webp" else img.save(q, optimize=True)
                    storlekar[q.name] = q.stat().st_size
                # den lilla förlustfria webp:en (klasser, 720×360) checkas in som utkast
                (ut / "raster").mkdir(exist_ok=True)
                img.save(ut / "raster" / f"{namn}_{steg}_720.webp", lossless=True)
                stor = img.resize((4096, 2048), Image.NEAREST)
                for fmt in ("webp", "png"):
                    q = stora / f"{namn}_{steg}_4096.{fmt}"
                    stor.save(q, lossless=True) if fmt == "webp" else stor.save(q, optimize=True)
                    storlekar[q.name] = q.stat().st_size
                for q in (stora / f"{v}_{steg}_05.bin", stora / f"{v}_{steg}_1.bin"):
                    storlekar[q.name] = q.stat().st_size
        # Liten förhandsbild per steg: hav, land (pergament), bete skrafferat, odling överst
        if klasser:
            hav = np.zeros((360, 720, 4), dtype=np.uint8)
            hav[...] = (0x13, 0x32, 0x4a, 255)  # --ocean i css
            land = land05 > 0
            hav[land] = (0xc8, 0xb4, 0x8a, 255)  # --land i css
            bas = Image.fromarray(hav, "RGBA")
            if "grazing" in klasser:
                bas = Image.alpha_composite(bas, bild(klasser["grazing"], FARG_BETE, True))
            if "cropland" in klasser:
                bas = Image.alpha_composite(bas, bild(klasser["cropland"], FARG_ODLING))
            # Lagret som bildlagret skulle läsa: bete och odling i en genomskinlig bild
            lag = Image.new("RGBA", (720, 360))
            if "grazing" in klasser:
                lag = Image.alpha_composite(lag, bild(klasser["grazing"], FARG_BETE, True))
            if "cropland" in klasser:
                lag = Image.alpha_composite(lag, bild(klasser["cropland"], FARG_ODLING))
            q = ut / "raster" / f"lager_{steg}_720.webp"
            lag.save(q, lossless=True)
            storlekar[q.name] = q.stat().st_size
            q = stora / f"lager_{steg}_4096.webp"
            lag.resize((4096, 2048), Image.NEAREST).save(q, lossless=True)
            storlekar[q.name] = q.stat().st_size
            q = ut / f"forhandsbild_{steg}.webp"
            bas.convert("RGB").save(q, quality=80)
            storlekar[q.name] = q.stat().st_size
        for v in VARIABLER:
            t = asc / f"{v}_r.txt"
            if t.exists():
                rader = [r.split() for r in t.read_text().splitlines() if r.strip()]
                kol = rader[0].index(str(ar))
                total = [r for r in rader[1:] if r[0] == "Total"]
                rad[v + "_Mha_hyde_txt_total"] = round(float(total[0][kol]) / 1e4, 1) if total else None
        nya_rader.append(rad)
        logg(rad)
    # Kompakt klass-JSON för alla steg (0,5°): en sträng per rad, en siffra per ruta,
    # odling och bete i en byte: odling*5 + bete -> base36-tecken
    kompakt = {"bredd": 720, "hojd": 360, "kodning": "tecken = base36(odling_klass*5 + bete_klass), rad 0 = 90N", "steg": {}}
    for steg, _ in STEG:
        po, pb = stora / f"cropland_{steg}_05.bin", stora / f"grazing_{steg}_05.bin"
        if po.exists() and pb.exists():
            o = np.frombuffer(po.read_bytes(), dtype=np.uint8).reshape(360, 720)
            b = np.frombuffer(pb.read_bytes(), dtype=np.uint8).reshape(360, 720)
            kod = o.astype(np.int32) * 5 + b
            tecken = np.array(list("0123456789abcdefghijklmnopqrstuvwxyz"))
            kompakt["steg"][steg] = ["".join(tecken[r]) for r in kod]
    q = stora / "klasser_05_alla_steg.json"
    q.write_text(json.dumps(kompakt, separators=(",", ":")))
    storlekar[q.name] = q.stat().st_size
    import gzip
    storlekar[q.name + ".gz"] = len(gzip.compress(q.read_bytes(), 9))
    resultat["steg"] = nya_rader
    resultat["filhuvuden"] = huvuden
    resultat["storlekar_byte"] = storlekar
    f = ut / "resultat.json"
    if f.exists():  # slå ihop med tidigare körningar: bara de räknade stegen ersätts
        gammal = json.loads(f.read_text())
        resultat["steg"] = sla_ihop(gammal["steg"], nya_rader)
        resultat["filhuvuden"] = {**gammal.get("filhuvuden", {}), **huvuden}
        resultat["storlekar_byte"] = {**gammal.get("storlekar_byte", {}), **storlekar}
    f.write_text(json.dumps(resultat, indent=1, ensure_ascii=False))
    logg("klart")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("steg", choices=["lista", "hamta", "rakna", "alla"])
    ap.add_argument("--kvar", action="store_true", help="bara de tidssteg som saknas i resultat.json (hamta, rakna, alla)")
    ap.add_argument("--bara", help="bara dessa tidssteg, kommaseparerade, till exempel 1900AD,1950AD (hamta, rakna, alla)")
    ap.add_argument("--arbete", default="/tmp/hyde-ra", help="arbetskatalog utanför repot")
    ap.add_argument("--ut", default="data/utkast/hyde", help="katalog för små utdata")
    a = ap.parse_args()
    arbete = Path(a.arbete)
    try:
        steg = steg_val([x.strip() for x in a.bara.split(",") if x.strip()] if a.bara else None, a.kvar, Path(a.ut))
    except ValueError as e:
        ap.error(str(e))
    if a.steg in ("hamta", "rakna", "alla") and not steg:
        logg("Inget kvar: alla tidssteg finns redan i resultat.json.")
        return
    if a.steg == "lista":
        cmd_lista(arbete)
    elif a.steg == "hamta":
        cmd_hamta(arbete, steg)
    elif a.steg == "rakna":
        cmd_rakna(arbete, Path(a.ut), steg)
    else:
        if not (arbete / "katalog.json").exists():
            cmd_lista(arbete)
        cmd_hamta(arbete, steg)
        cmd_rakna(arbete, Path(a.ut), steg)


if __name__ == "__main__":
    main()
