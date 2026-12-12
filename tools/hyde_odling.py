#!/usr/bin/env python3
"""Odlad mark ur HYDE 3.2.1 som grova rutnät per tidssteg (#3451, del av #8, beslut 2026-12-02 "bygg smalare").

Hämtar bara det som behövs ur DANS-zippen (HYDE 3.2.1, DANS 10.17026/DANS-25G-GEZ3, Range-anrop; hämtningen och den egna
Deflate64-uppackaren kommer ur tools/hyde_forstudie.py) och räknar fram ett rutnät på 0,5° (720 × 360 rutor) med fyra
grova klasser för varje steg. Bara Pythons standardbibliotek: inga numpy, ingen Pillow (förstudiens verktyg använder dem).

Vad som räknas (beslutet 2026-12-02 och issuet #3451):
  - bara odlad mark (`cropland`), inget bete och inget steg för 8000 f.Kr.;
  - stegen 4000 f.Kr. (HYDE:s -4000, astronomiskt år -3999; skivan börjar -4499), 1 e.Kr. (HYDE:s "0AD"), 1000, 1500, 1800,
    1900, 1950 och 2000;
  - andel = summa km² odlat i 0,5°-rutan / rutans hela yta (garea_cr.asc), som i förstudien;
  - klasserna: 0 = under 5 % (ingen färg), 1 = 5-20 %, 2 = 20-50 %, 3 = minst 50 %. Klassen 1-5 % är struken (UX och
    tillgänglighet, WCAG 1.4.11): rutorna räknas som klass 0, och hur många de är står i summor-filen.

Utdata (data/hyde/, läses inte av appen och publiceras inte av scripts/build-site.sh):
  odling-<steg>.json   ett rutnät per steg: 360 rader, varje rad längdkodad ("0*115 2*2 0*11 ..." = klass*antal rutor i följd, 720
                       rutor per rad; avkodar_rader() ger siffror igen), rad 0 = 89,75° N, kolumn 0 = -179,75° V
  odling-summor.json   globala summor per steg mot HYDE:s egna regionsummor och artikelns tabeller, klassfördelning,
                       filstorlekar och hur mycket som hämtades

Steg:
  python3 -I tools/hyde_odling.py alla      [--kvar] [--bara 4000BC,2000AD] [--arbete /tmp/hyde-odling] [--ut data/hyde]
  python3 -I tools/hyde_odling.py hamta     (bara hämtningen)
  python3 -I tools/hyde_odling.py rakna     (bara beräkningen; kräver att hamta har körts)
  python3 -I tools/hyde_odling.py kontrollera   (läser de incheckade filerna: summorna mot artikelns tabeller, utan nätverk)
  python3 -I tools/hyde_odling.py bilder    (ritar bilderna till bildlagret ur de incheckade rutnäten, utan nätverk; #3452)

`alla` är standard. Med --kvar tas bara de steg som saknar odling-<steg>.json i --ut (beslutet 2026-12-10: skriptet hittar själv
vad som återstår, så att ett och samma kommando räcker och kan köras om efter ett avbrott). Arbetskatalogen (standard
/tmp/hyde-odling, utanför repot) finns inte kvar mellan sessioner. Hämtningen gick i molnet (2026-12-12, 47,5 MB, cirka en
minut) och beräkningen tar cirka tio sekunder; stoppas hämtningen en annan gång (429, spärrad adress) behövs bara Python 3 och
nätverk hemifrån, och samma kommando ger samma filer (docs/hamta-lokalt.md, avsnittet om HYDE).

Källpolicyn: skriptet hämtar och räknar, det väljer ingen uppgift. Summorna jämförs med artikelns tabeller (Klein Goldewijk m.fl.
2017, ESSD 9:927-953, tabell 2 och 6); stämmer de inte står det öppet i odling-summor.json ("stammer": false), och talen räknas
inte om till rätt.
"""
import argparse
import gzip
import importlib.util
import itertools
import json
import math
import struct
import sys
import time
import zlib
from pathlib import Path

HAR = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location("hyde_forstudie", HAR / "hyde_forstudie.py")
hf = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(hf)

KALLA_ID = "hyde-3-2-1"  # id i data/sources.json
# (HYDE:s filnamn, HYDE:s kolumnrubrik, astronomiskt år). HYDE:s "0AD" är steget närmast 1 e.Kr. (nästa steg är 100 e.Kr.) och
# artikelns tabeller kallar samma värden "1 CE". HYDE:s -4000 tolkas som 4000 f.Kr., alltså astronomiskt år -3999 (CLAUDE.md:
# N f.Kr. -> 1 - N); om HYDE avser astronomiskt -4000 framgår inte av filerna, och ett år saknar betydelse i så grova steg.
STEG = [
    ("4000BC", -4000, -3999),
    ("0AD", 0, 1),
    ("1000AD", 1000, 1000),
    ("1500AD", 1500, 1500),
    ("1800AD", 1800, 1800),
    ("1900AD", 1900, 1900),
    ("1950AD", 1950, 1950),
    ("2000AD", 2000, 2000),
]
# Artikelns globala summor för odlad mark (Mha), avlästa i artikelns PDF 2026-12-12: tabell 2 (rad "World") för 4000 f.Kr., 1 e.Kr.,
# 1800, 1900, 1950 och 2000; tabell 6 (rad "Cropland") för 1 e.Kr., 1000 och 1500. Tabell 2 har ingen kolumn för 1000 och 1500.
# Tabell 2 har två uppenbart felaktiga värden i raden "World" (1850: 20, 1920: 51); inget av dem är ett av våra steg.
ARTIKEL_MHA = {
    "4000BC": (21, "tabell 2"),
    "0AD": (145, "tabell 2 och 6"),
    "1000AD": (162, "tabell 6"),
    "1500AD": (256, "tabell 6"),
    "1800AD": (429, "tabell 2"),
    "1900AD": (840, "tabell 2"),
    "1950AD": (1223, "tabell 2"),
    "2000AD": (1531, "tabell 2"),
}
# Artikelns värden är avrundade till hela Mha; summan från rutnätet ska avrundas till samma tal (marginal 0,05 Mha för att inte
# stoppa ett värde som ligger exakt på avrundningsgränsen).
TOLERANS_MHA = 0.55

KLASSGRANSER = [0.05, 0.20, 0.50]  # andel av rutans yta; under 0,05 är klass 0 (klassen 1-5 % är struken)
KLASSER = [
    {"klass": 0, "fran_andel": 0.0, "till_andel": 0.05, "ord": "under 5 % av rutan (ingen färg)"},
    {"klass": 1, "fran_andel": 0.05, "till_andel": 0.20, "ord": "5-20 % av rutan"},
    {"klass": 2, "fran_andel": 0.20, "till_andel": 0.50, "ord": "20-50 % av rutan"},
    {"klass": 3, "fran_andel": 0.50, "till_andel": 1.0, "ord": "minst 50 % av rutan"},
]
STRUKEN_FRAN = 0.01  # den struken klassen 1-5 %: rutor med andel 0,01-0,05 räknas som klass 0, men antalet redovisas
BLOCK = 6            # 5 bågminuter x 6 = 0,5°
BREDD, HOJD = 720, 360
# HYDE:s filer: baseline/asc/<steg>_lu/cropland<steg>.asc, och regionsummorna baseline/txt/cropland_r.txt
SUMMOR = "odling-summor.json"

# Bilderna till bildlagret (#3452): en PNG per steg, 3 x 3 bildpunkter per 0,5°-ruta (2160 x 1080), så att rutorna förblir skarpa
# när lagerbilden skalas (4096 x 2048 på dator, 2048 x 1024 på mobil) och filerna blir små. Klass 0 är genomskinlig. Färgerna är
# samma som --odling-1..3 i css/style.css (teckenförklaringen) och är valda mot kartans land (--land, #c8b48a): 3,2 / 4,4 / 6,5 : 1.
BILD_FAKTOR = 3
BILD_FARGER = {1: (0x52, 0x66, 0x0F), 2: (0x2F, 0x53, 0x16), 3: (0x0F, 0x37, 0x1A)}
BILD_MAPP = "images/lager"
BILD_PREFIX = "odlad-mark-"


def logg(*a):
    print(*a, file=sys.stderr, flush=True)


def namn_pa(steg):
    return f"odling-{steg}.json"


def steg_val(bara=None, kvar=False, ut=None):
    """Stegen att hämta och räkna: alla, de i `bara` (lista med steg-namn) eller med kvar de som saknar odling-<steg>.json i <ut>.
    ValueError för ett okänt steg."""
    alla = [n for n, _, _ in STEG]
    if bara:
        okanda = [b for b in bara if b not in alla]
        if okanda:
            raise ValueError(f"okänt steg: {', '.join(okanda)} (finns: {', '.join(alla)})")
        return [s for s in STEG if s[0] in bara]
    if kvar:
        mapp = Path(ut or "data/hyde")
        return [s for s in STEG if not (mapp / namn_pa(s[0])).is_file()]
    return list(STEG)


# ---------------------------------------------------------------- hämtning

def hamta(arbete, steg):
    """Hämtar det som behövs till <arbete>/asc: garea_cr.asc, cropland_r.txt och cropland<steg>.asc för varje steg.
    Filer som redan finns hoppas över. Ger {fil: komprimerad storlek i zip-filen} för det som fanns att hämta."""
    if not (arbete / "katalog.json").exists():
        hf.cmd_lista(arbete)
    katalog = json.loads((arbete / "katalog.json").read_text())
    ut = arbete / "asc"
    ut.mkdir(parents=True, exist_ok=True)
    storlekar = {}
    g = hf.FjarrFil(hf.FILER["general"])
    for post in katalog["general"]["poster"]:
        bas = post["namn"].rsplit("/", 1)[-1]
        if bas == "garea_cr.asc":
            storlekar[bas] = post["csize"]
            if not (ut / bas).exists():
                logg(f"hämtar {post['namn']} ({post['csize']} byte komprimerat)")
                (ut / bas).write_bytes(hf.postdata(g.las, post))
    b = hf.FjarrFil(hf.FILER["baseline"])
    onskade = {f"baseline/asc/{s}_lu/cropland{s}.asc" for s, _, _ in steg}
    onskade.add("baseline/txt/cropland_r.txt")
    hittade = set()
    for post in katalog["baseline"]["poster"]:
        if post["namn"] in onskade:
            hittade.add(post["namn"])
            fn = post["namn"].rsplit("/", 1)[-1]
            storlekar[fn] = post["csize"]
            if (ut / fn).exists():
                continue
            logg(f"hämtar {post['namn']} ({post['csize']} byte komprimerat)")
            (ut / fn).write_bytes(hf.postdata(b.las, post))
    saknas = onskade - hittade
    if saknas:
        raise SystemExit(f"posterna finns inte i zip-katalogen: {', '.join(sorted(saknas))}")
    logg(f"Hämtat i den här körningen: {hf.TOTALT_HAMTAT} byte")
    return storlekar


# ---------------------------------------------------------------- beräkning

def las_asc_block(rader, f=BLOCK):
    """Läser ett ESRI ASCII grid (en iterator av rader som bytes, huvudet först) och summerar f x f rutor.
    Ger (huvud, totalsumma, block) där block är en lista med rader av summor. NODATA räknas som 0 (som i förstudien).
    Samma beräkning som numpy-varianten i hyde_forstudie.py, men i ren Python och radvis, så att hela rutnätet (9,3 miljoner
    värden) aldrig ligger i minnet på en gång."""
    it = iter(rader)
    huvud = {}
    for _ in range(6):
        k, v = next(it).split()
        huvud[k.decode().lower()] = float(v)
    nc, nr = int(huvud["ncols"]), int(huvud["nrows"])
    if nc % f or nr % f:
        raise ValueError(f"{nc} x {nr} går inte att dela i block om {f}")
    nodata = huvud.get("nodata_value")
    radsummor = []
    block = []
    grupp = []
    n = 0
    for rad in it:
        if not rad.strip():
            continue
        v = list(map(float, rad.split()))
        if len(v) != nc:
            raise ValueError(f"rad {n + 1}: {len(v)} värden, väntade {nc}")
        if min(v) < 0:
            v = [0.0 if x == nodata else x for x in v]
            if min(v) < 0:
                raise ValueError(f"rad {n + 1}: negativt värde som inte är NODATA")
        radsummor.append(math.fsum(v))
        grupp.append(v)
        n += 1
        if len(grupp) == f:
            kol = list(map(sum, zip(*grupp)))
            block.append([sum(kol[i:i + f]) for i in range(0, nc, f)])
            grupp = []
    if n != nr or grupp:
        raise ValueError(f"{n} rader, väntade {nr}")
    return huvud, math.fsum(radsummor), block


def las_asc_fil(sokvag, f=BLOCK):
    with open(sokvag, "rb") as fh:
        return las_asc_block(fh, f)


def klass_for(andel):
    """Klass 0-3 för en andel av rutans yta. Under 5 % är klass 0 (klassen 1-5 % är struken)."""
    k = 0
    for g in KLASSGRANSER:
        if andel >= g:
            k += 1
    return k


def klassa(block, yta):
    """Klassrader (listor av heltal 0-3) ur summorna (km² odlat per ruta) och rutornas yta (km²). Ger (rader, strukna) där
    strukna är antalet rutor med 1-5 % odlat, som räknas som klass 0."""
    rader, strukna = [], 0
    for br, yr in zip(block, yta):
        rad = []
        for s, a in zip(br, yr):
            andel = s / a if a > 0 else 0.0
            if STRUKEN_FRAN <= andel < KLASSGRANSER[0]:
                strukna += 1
            rad.append(klass_for(andel))
        rader.append(rad)
    return rader, strukna


def kodar_rader(klasser):
    """Längdkodning, en sträng per rad: "klass*antal" för varje följd av lika klasser, åtskilda av mellanslag. Ett
    rutnät i klartext (720 tecken per rad) blev 262 KB per steg; längdkodat blir det 5-51 KB."""
    return [" ".join(f"{k}*{len(list(g))}" for k, g in itertools.groupby(rad)) for rad in klasser]


def avkodar_rader(rader, bredd=BREDD):
    """Motsatsen till kodar_rader: listor av heltal. ValueError om en rad inte har exakt `bredd` rutor eller har en klass utanför 0-3."""
    ut = []
    for i, r in enumerate(rader):
        rad = []
        for tok in r.split():
            k, _, n = tok.partition("*")
            if not (k.isdigit() and n.isdigit() and int(k) < len(KLASSER) and int(n) > 0):
                raise ValueError(f"rad {i}: ogiltig följd {tok!r}")
            rad.extend([int(k)] * int(n))
        if len(rad) != bredd:
            raise ValueError(f"rad {i}: {len(rad)} rutor, väntade {bredd}")
        ut.append(rad)
    return ut


def rutor_per_klass(klasser):
    antal = [0] * len(KLASSER)
    for rad in klasser:
        for k in rad:
            antal[k] += 1
    return antal


def bildnamn(steg):
    """Filnamnet för ett steg i images/lager/: odlad-mark-4000bc.png, odlad-mark-0ad.png, ..."""
    return f"{BILD_PREFIX}{steg.lower()}.png"


def _png_chunk(typ, data):
    return struct.pack(">I", len(data)) + typ + data + struct.pack(">I", zlib.crc32(typ + data) & 0xFFFFFFFF)


def rita_png(klasser, faktor=BILD_FAKTOR):
    """Ett rutnät (listor av klass 0-3) som en palett-PNG, varje ruta faktor x faktor bildpunkter. Klass 0 är genomskinlig.
    Bara standardbiblioteket, och samma indata ger samma bytes (ingen tid och inga slumptal i filen)."""
    h, b = len(klasser), len(klasser[0])
    pal = bytes(sum(([0, 0, 0] if k == 0 else list(BILD_FARGER[k]) for k in range(len(KLASSER))), []))
    rader = bytearray()
    for rad in klasser:
        rutrad = bytes(0) + bytes(k for k in rad for _ in range(faktor))
        rader += (b"\x00" + rutrad) * faktor
    ihdr = struct.pack(">IIBBBBB", b * faktor, h * faktor, 8, 3, 0, 0, 0)
    return (b"\x89PNG\r\n\x1a\n" + _png_chunk(b"IHDR", ihdr) + _png_chunk(b"PLTE", pal)
            + _png_chunk(b"tRNS", bytes([0, 255, 255, 255])) + _png_chunk(b"IDAT", zlib.compress(bytes(rader), 9))
            + _png_chunk(b"IEND", b""))


def las_png(data):
    """Motsatsen till rita_png för provet: (bredd, höjd, palett, alfa, klassindex per bildpunkt som listor) ur våra egna PNG-filer."""
    assert data[:8] == b"\x89PNG\r\n\x1a\n"
    pos, delar, idat = 8, {}, b""
    while pos < len(data):
        n = struct.unpack(">I", data[pos:pos + 4])[0]
        typ, kropp = data[pos + 4:pos + 8], data[pos + 8:pos + 8 + n]
        if zlib.crc32(typ + kropp) & 0xFFFFFFFF != struct.unpack(">I", data[pos + 8 + n:pos + 12 + n])[0]:
            raise ValueError(f"PNG: fel kontrollsumma i {typ!r}")
        if typ == b"IDAT":
            idat += kropp
        else:
            delar[typ] = kropp
        pos += 12 + n
    b, h = struct.unpack(">II", delar[b"IHDR"][:8])
    raw = zlib.decompress(idat)
    rader = []
    for y in range(h):
        rad = raw[y * (b + 1):(y + 1) * (b + 1)]
        if rad[0] != 0:
            raise ValueError("PNG: bara filter 0 stöds")
        rader.append(list(rad[1:]))
    pal = [tuple(delar[b"PLTE"][i:i + 3]) for i in range(0, len(delar[b"PLTE"]), 3)]
    return b, h, pal, list(delar[b"tRNS"]), rader


def bilder(ut, bildmapp, steg):
    """Ritar bilden för varje steg ur den incheckade rutnätsfilen. Rutnätet avkodas och kontrolleras (måtten) innan något skrivs."""
    bildmapp.mkdir(parents=True, exist_ok=True)
    for namn, _, _ in steg:
        fil = ut / namn_pa(namn)
        if not fil.is_file():
            raise SystemExit(f"{fil} saknas: kör först hela skriptet (alla) för steget {namn}")
        d = json.loads(fil.read_text(encoding="utf-8"))
        klasser = avkodar_rader(d["rader"], d["bredd"])
        if len(klasser) != d["hojd"]:
            raise SystemExit(f"{fil}: {len(klasser)} rader, väntade {d['hojd']}")
        png = rita_png(klasser)
        (bildmapp / bildnamn(namn)).write_bytes(png)
        logg(f"{namn:7} {bildnamn(namn)}  {len(png) / 1024:.1f} KB")


def regionsumma_total(txt, hyde_ar):
    """HYDE:s egen globala summa (raden Total) ur cropland_r.txt för ett år, i Mha (filen är i km²)."""
    rader = [r.split() for r in txt.splitlines() if r.strip()]
    kol = rader[0].index(str(hyde_ar))
    total = [r for r in rader[1:] if r[0] == "Total"]
    return round(float(total[0][kol]) / 1e4, 1) if total else None


def jamfor_med_artikel(steg, summa_mha):
    """(artikelns värde, tabell, avvikelse i Mha, stämmer) för ett steg."""
    a, tabell = ARTIKEL_MHA[steg]
    avv = round(summa_mha - a, 2)
    return a, tabell, avv, abs(summa_mha - a) <= TOLERANS_MHA


def rakna(arbete, ut, steg, hamtat=None):
    """Räknar rutnäten för `steg` ur <arbete>/asc och skriver odling-<steg>.json och odling-summor.json i <ut>."""
    asc = arbete / "asc"
    ut.mkdir(parents=True, exist_ok=True)
    logg("läser garea_cr.asc ...")
    gh, gtot, garea = las_asc_fil(asc / "garea_cr.asc")
    txt = (asc / "cropland_r.txt").read_text()
    rader_ut = []
    for namn, hyde_ar, ar in steg:
        t0 = time.time()
        logg(f"räknar {namn} ...")
        h, total_km2, block = las_asc_block(open(asc / f"cropland{namn}.asc", "rb"))
        if (h["ncols"], h["nrows"]) != (gh["ncols"], gh["nrows"]):
            raise ValueError(f"{namn}: rutnätet har inte samma mått som garea_cr.asc")
        klasser, strukna = klassa(block, garea)
        per_klass = rutor_per_klass(klasser)
        summa = total_km2 / 1e4  # 1 Mha = 10 000 km²
        fil = {
            "schema": "historia-globen/hyde-odling@1",
            "kalla": KALLA_ID,
            "steg": namn,
            "hyde_ar": hyde_ar,
            "ar": ar,
            "variabel": "cropland",
            "enhet": "klass 0-3, andel av rutans hela yta (km² odlat / km² ruta, hav och land)",
            "kodning": "rader[i] är rad i längdkodad: 'klass*antal' för varje följd av lika klasser, åtskilda av mellanslag; 720 rutor per rad",
            "bredd": BREDD,
            "hojd": HOJD,
            "cell_grad": 0.5,
            "ursprung": "rad 0 = 89,75° N, kolumn 0 = -179,75° V; rad i ligger på 89,75° − 0,5·i, kolumn j på -179,75° + 0,5·j",
            "klasser": KLASSER,
            "strukna_rutor_1_5_procent": strukna,
            "rutor_per_klass": per_klass,
            "summa_Mha": round(summa, 1),
            "rader": kodar_rader(klasser),
        }
        assert len(fil["rader"]) == HOJD and avkodar_rader(fil["rader"]) == klasser
        sokv = ut / namn_pa(namn)
        sokv.write_text(json.dumps(fil, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
        hyde_total = regionsumma_total(txt, hyde_ar)
        art, tabell, avv, stammer = jamfor_med_artikel(namn, summa)
        rad = {
            "steg": namn, "hyde_ar": hyde_ar, "ar": ar,
            "summa_Mha": round(summa, 1),
            "hyde_regionsumma_total_Mha": hyde_total,
            "artikel_Mha": art, "artikel_tabell": tabell, "avvikelse_mot_artikel_Mha": avv, "stammer": stammer,
            "rutor_per_klass": per_klass, "strukna_rutor_1_5_procent": strukna,
            "andel_rutor_med_farg": round(sum(per_klass[1:]) / (BREDD * HOJD), 4),
            "storlek_byte": sokv.stat().st_size,
            "storlek_gzip_byte": len(gzip.compress(sokv.read_bytes(), 9)),
        }
        if hamtat and f"cropland{namn}.asc" in hamtat:
            rad["hamtat_komprimerat_byte"] = hamtat[f"cropland{namn}.asc"]
        rader_ut.append(rad)
        logg(f"  {namn}: {rad['summa_Mha']} Mha (HYDE {hyde_total}, artikeln {art}), {per_klass}, {rad['storlek_byte']} byte, {time.time() - t0:.0f} s")
    skriv_summor(ut, rader_ut, gtot, gh, hamtat)


def sla_ihop(gamla, nya):
    """Rader i STEG:s ordning: nya ersätter gamla med samma steg, övriga gamla behålls, okända steg släpps."""
    per = {r["steg"]: r for r in gamla}
    per.update({r["steg"]: r for r in nya})
    return [per[n] for n, _, _ in STEG if n in per]


def skriv_summor(ut, nya_rader, garea_total_km2, garea_huvud, hamtat):
    f = ut / SUMMOR
    gammal = json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}
    rader = sla_ihop(gammal.get("steg", []), nya_rader)
    doc = {
        "schema": "historia-globen/hyde-odling-summor@1",
        "kalla": KALLA_ID,
        "beskrivning": "HYDE 3.2.1 baseline, odlad mark (cropland), Klein Goldewijk, Beusen, Doelman och Stehfest (2017), "
                       "DANS 10.17026/DANS-25G-GEZ3. Summerad till 0,5° och grova klasser av tools/hyde_odling.py.",
        "enhet_indata": "km² per ruta, 5 bågminuter (4320 x 2160), ESRI ASCII grid, enligt readme_release_HYDE3.2.1.txt och filhuvudet",
        "andel": "summa km² odlat i 0,5°-rutan / rutans hela yta (garea_cr.asc)",
        "klasser": KLASSER,
        "klassen_1_5_procent": "struken (rutor med 1-5 % räknas som klass 0); antalet står per steg i strukna_rutor_1_5_procent",
        "global_yta_km2_garea": round(garea_total_km2),
        "artikel": "Klein Goldewijk m.fl. (2017), ESSD 9:927-953, doi:10.5194/essd-9-927-2017, tabell 2 och 6 (summor i Mha, avrundade till heltal)",
        "tolerans_Mha": TOLERANS_MHA,
        "filhuvud_garea_cr": garea_huvud,
        "steg": rader,
        "totalt_storlek_byte": sum(r["storlek_byte"] for r in rader),
        "totalt_storlek_gzip_byte": sum(r["storlek_gzip_byte"] for r in rader),
    }
    f.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


# ---------------------------------------------------------------- kontroll av de incheckade filerna

def kontrollera(mapp):
    """Läser de incheckade filerna och ger (fel, rader för utskrift). Inget nätverk, ingen HYDE-data."""
    fel, ut = [], []
    sf = Path(mapp) / SUMMOR
    if not sf.is_file():
        return [f"{sf} saknas"], ut
    summor = json.loads(sf.read_text(encoding="utf-8"))
    per = {r["steg"]: r for r in summor["steg"]}
    for namn, hyde_ar, ar in STEG:
        r = per.get(namn)
        p = Path(mapp) / namn_pa(namn)
        if r is None or not p.is_file():
            fel.append(f"{namn}: saknas ({'summor' if r is None else 'rutnät'})")
            continue
        d = json.loads(p.read_text(encoding="utf-8"))
        try:
            if len(d["rader"]) != HOJD:
                raise ValueError(f"{len(d['rader'])} rader, väntade {HOJD}")
            klasser = avkodar_rader(d["rader"])
        except ValueError as e:
            fel.append(f"{namn}: rutnätet är inte {BREDD} x {HOJD} klasser 0-3: {e}")
            continue
        if (d["hyde_ar"], d["ar"]) != (hyde_ar, ar):
            fel.append(f"{namn}: år {d['hyde_ar']}/{d['ar']} i rutnätet, väntade {hyde_ar}/{ar}")
        antal = rutor_per_klass(klasser)
        if antal != d["rutor_per_klass"] or antal != r["rutor_per_klass"]:
            fel.append(f"{namn}: rutor_per_klass stämmer inte med rutnätet ({antal})")
        art, tabell, avv, stammer = jamfor_med_artikel(namn, d["summa_Mha"])
        if r["summa_Mha"] != d["summa_Mha"] or r["artikel_Mha"] != art:
            fel.append(f"{namn}: summor-filen och rutnätet eller artikelvärdet är inte samma tal")
        if not stammer:
            fel.append(f"{namn}: summan {d['summa_Mha']} Mha avviker {avv} Mha från artikelns {art} ({tabell})")
        if r.get("hyde_regionsumma_total_Mha") is not None and abs(r["hyde_regionsumma_total_Mha"] - d["summa_Mha"]) > 0.05:
            fel.append(f"{namn}: summan {d['summa_Mha']} Mha stämmer inte med HYDE:s egen regionsumma {r['hyde_regionsumma_total_Mha']}")
        ut.append(f"{namn:7} {d['summa_Mha']:8.1f} Mha  HYDE {r.get('hyde_regionsumma_total_Mha')}  artikel {art} ({tabell})  "
                  f"{'stämmer' if stammer else 'STÄMMER INTE'}  {r['storlek_byte']} byte")
    return fel, ut


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("steg", nargs="?", default="alla", choices=["alla", "hamta", "rakna", "kontrollera", "bilder"])
    ap.add_argument("--kvar", action="store_true", help="bara de tidssteg som saknar odling-<steg>.json")
    ap.add_argument("--bara", help="bara dessa tidssteg, kommaseparerade, till exempel 4000BC,2000AD")
    ap.add_argument("--arbete", default="/tmp/hyde-odling", help="arbetskatalog utanför repot")
    ap.add_argument("--ut", default="data/hyde", help="katalog för rutnät och summor")
    ap.add_argument("--bilder", default=BILD_MAPP, help="katalog för bilderna till bildlagret (steget bilder)")
    a = ap.parse_args(argv)
    ut = Path(a.ut)
    if a.steg == "kontrollera":
        fel, rader = kontrollera(ut)
        print("\n".join(rader))
        for f in fel:
            print("FEL:", f)
        return 1 if fel else 0
    if a.steg == "bilder":
        try:
            bilder(ut, Path(a.bilder), steg_val([x.strip() for x in a.bara.split(",") if x.strip()] if a.bara else None, False, ut))
        except ValueError as e:
            ap.error(str(e))
        return 0
    try:
        steg = steg_val([x.strip() for x in a.bara.split(",") if x.strip()] if a.bara else None, a.kvar, ut)
    except ValueError as e:
        ap.error(str(e))
    if not steg:
        logg("Inget kvar: alla steg finns redan.")
        return 0
    arbete = Path(a.arbete)
    hamtat = None
    if a.steg in ("alla", "hamta"):
        hamtat = hamta(arbete, steg)
    if a.steg in ("alla", "rakna"):
        rakna(arbete, ut, steg, hamtat)
    return 0


if __name__ == "__main__":
    sys.exit(main())
