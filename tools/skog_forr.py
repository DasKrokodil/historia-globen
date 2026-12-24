#!/usr/bin/env python3
"""Skog förr: pollenskogen i Europa och Nordamerika som en liten bild per tidsfönster (#3797, #3799, del av #3667).

Underlag: LandClimII REVEALS för Europa (Fyfe, Githumbi m.fl. 2021, PANGAEA doi:10.1594/PANGAEA.937075, CC BY 4.0; källpost
landclim2-reveals-europa) i data/utkast/skog-forr/, hämtad med tools/hamta_lokalt.py --naturdata (#3796). Per tidsfönster (25 st, från
0-100 till 11 200-11 700 år före 1950) finns andelen vintergröna träd (ET), sommargröna träd (ST) och öppen mark (OL) i procent per ruta om 1°
(landclim2-twNN-andel.csv), medelfel per värde (-medelfel.csv) och rutans kvalitet per fönster (landclim2-kvalitet.xlsx, blad GC_quality_by_TW:
1 = minst en stor sjö eller minst två platser, 2 = bara en liten sjö eller en myr, "nodata" = ingen pollen).

Verktyget gör så här per fönster:
  * andel träd = ET + ST (procent),
  * fyra klasser: under 20 %, 20-40 %, 40-60 %, minst 60 %,
  * rutor utan pollen (ET + ST + OL = 0, eller kvalitet "nodata") är genomskinliga, inte "ingen skog",
  * osäkra rutor är randiga: kvalitet 2, eller medelfelet (medelfelet för ET plus det för ST, ett övre mått på felet i summan) är
    större än noll och minst lika stort som andelen träd,
  * rutor utan koordinater i underlaget (#N/A, saknas också i kvalitetsbladet) kan inte placeras och utelämnas; antalet skrivs ut,
  * en palett-PNG per fönster i images/lager/skog-forr-NN.png över rutan [-165, 10, 60, 80] (väst, syd, öst, nord; 225 x 70 rutor; Europa
    ligger inom 25° V-60° Ö, 30-75° N: artikeln anger 50° Ö som östgräns, men fyra rutor i underlaget ligger vid 54-57° Ö),
    varje ruta faktor x faktor bildpunkter (standard 12, alltså 2700 x 840), och data/utkast/skog-forr/fonster.json med fönstrens år.

Nordamerika (#3799): LegacyVegetation (Herzschuh, Ewald, Schild m.fl. 2025, PANGAEA doi:10.1594/PANGAEA.963612, CC BY 4.0; källpost
legacyvegetation-nordamerika). Filen (182 MB) har ett prov per rad med andelen träd ("forest", REVEALS) och spridningen. Den ligger inte i
repot; "--na-ur <fil>" gör sammandraget data/utkast/skog-forr/legacyvegetation-nordamerika.csv, och det är det som bilderna ritas ur:
  * varje prov hör till det tidsfönster där provets medelålder ligger (samma 25 fönster som i Europa),
  * först medelvärdet per plats och fönster, sedan medelvärdet av platserna i varje ruta om 1° (som artikeln råder för små sjöar och myrar),
  * samma fyra klasser; en ruta är osäker (randig) om den har en enda plats som inte är en stor sjö (valid_as_site, minst 50 hektar), eller om
    spridningen är minst lika stor som värdet. Prov utan värde för träd hoppas över.

Åren: fönstret "äldre-yngre år före 1950" ger from = 1950 - äldre och to = 1950 - yngre - 1 (astronomisk årsräkning, 0 = 1 f.Kr.); första
fönstret (0-100) slutar alltså 1949, därefter gäller "Skog i dag (2021)". Bilden gäller hela fönstret, inte ett enskilt år.

Bara Pythons standardbibliotek (som tools/hyde_odling.py), och samma indata ger samma bytes. Körs från projektets rot:
    python3 tools/skog_forr.py                   (alla 25 fönster)
    python3 tools/skog_forr.py --fonster 14      (ett fönster)
    python3 tools/skog_forr.py --in <mapp> --ut <mapp>
    python3 tools/skog_forr.py --na-ur <fil>     (gör om sammandraget för Nordamerika ur PANGAEA-filen, sedan alla fönster)
"""
import argparse
import csv
import json
import math
import re
import struct
import sys
import zipfile
import zlib
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
IN_DIR = ROOT / 'data' / 'utkast' / 'skog-forr'
UT_DIR = ROOT / 'images' / 'lager'

# väst, syd, öst, nord, grader: Nordamerikas platser (162° V-50° V, 14-78° N) och Europas rutor (25° V-57° Ö, 30-75° N) i samma bild
RUTA = (-165, 10, 60, 80)
BRED = RUTA[2] - RUTA[0]  # 225 rutor
HOG = RUTA[3] - RUTA[1]  # 70 rutor
NA_FIL = 'legacyvegetation-nordamerika.csv'
NA_KOLUMNER = ['fonster', 'lon', 'lat', 'trad', 'spridning', 'platser', 'storaSjoar']
FAKTOR = 12
# Fönstrens gränser i år före 1950, (yngre, äldre) som kolumnrubrikerna i kvalitetsbladet ("0-100"), TW1 först
GRANSER = [(0, 100), (100, 350), (350, 700), (700, 1200), (1200, 1700)] + [(a, a + 500) for a in range(1700, 11700, 500)]
KLASSGRANSER = (20, 40, 60)  # under 20, 20-40, 40-60, minst 60 (procent träd)
KLASSNAMN = ['under 20 %', '20–40 %', '40–60 %', 'minst 60 %']
# Palettens färger för klass 1-4 (ljust till mörkt blågrönt, så att de skiljer sig från Odlad mark); samma som --skog-1..4 i css/style.css (#3798); 0 = genomskinlig
FARGER = [(212, 236, 208), (140, 202, 160), (60, 150, 120), (0, 100, 76)]
RUTAS_KOD = {'klass': 1, 'rand': 5}  # solid klass k = k (1-4), randig klass k = 4 + k (5-8)
NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'


def fonster_ar(nr):
    """(from, to) i år för tidsfönster nr (1-25): from = 1950 - äldre gräns, to = 1950 - yngre gräns - 1. TW1 (0-100) ger (1850, 1949)."""
    yngre, aldre = GRANSER[nr - 1]
    return 1950 - aldre, 1950 - yngre - 1


def klass_for(andel_trad):
    """Klass 1-4 för andel träd i procent."""
    k = 1
    for g in KLASSGRANSER:
        if andel_trad >= g:
            k += 1
    return k


def tal(text):
    """Tal ur en CSV-cell, eller None för tomt och #N/A."""
    text = (text or '').strip()
    if text in ('', '#N/A'):
        return None
    return float(text)


def las_andelar(sokvag):
    """{id: (lon, lat, et, st, ol)} ur landclim2-twNN-andel.csv; koordinater None där de saknas, tomma procentvärden som 0."""
    ut = {}
    with open(sokvag, encoding='utf-8', newline='') as f:
        for r in csv.DictReader(f):
            ut[r['LCGRID_ID']] = (tal(r['lonDD']), tal(r['latDD']), tal(r['ET']) or 0.0, tal(r['ST']) or 0.0, tal(r['OL']) or 0.0)
    return ut


def las_medelfel(sokvag):
    """{id: (et, st)} medelfel ur landclim2-twNN-medelfel.csv."""
    ut = {}
    with open(sokvag, encoding='utf-8', newline='') as f:
        for r in csv.DictReader(f):
            ut[r['LCGRID_ID']] = (tal(r['ET']) or 0.0, tal(r['ST']) or 0.0)
    return ut


def las_kvalitet(sokvag):
    """{id: (lon, lat, [kvalitet per fönster 1-25])} ur bladet GC_quality_by_TW; kvalitet 1, 2 eller None (nodata)."""
    z = zipfile.ZipFile(sokvag)
    namn = ET.fromstring(z.read('xl/workbook.xml'))
    blad = [s.get('name') for s in namn.iter(NS + 'sheet')]
    rel = ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
    mal = {r.get('Id'): r.get('Target') for r in rel}
    rid = [s.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id') for s in namn.iter(NS + 'sheet')]
    sokv = mal[rid[blad.index('GC_quality_by_TW')]]
    sokv = sokv.lstrip('/') if sokv.startswith('/') else 'xl/' + sokv
    strangar = [''.join(t.text or '' for t in si.iter(NS + 't')) for si in ET.fromstring(z.read('xl/sharedStrings.xml')).iter(NS + 'si')]
    ut = {}
    rubrik = True
    for rad in ET.fromstring(z.read(sokv)).iter(NS + 'row'):
        celler = {}
        for c in rad.findall(NS + 'c'):
            v = c.find(NS + 'v')
            if v is None:
                continue
            kol = re.match(r'[A-Z]+', c.get('r')).group(0)
            celler[kol] = strangar[int(v.text)] if c.get('t') == 's' else v.text
        if rubrik:
            rubrik = False
            if celler.get('A') != 'LCGRID_ID':
                raise ValueError('kvalitetsbladet börjar inte med rubriken LCGRID_ID')
            if [celler.get(k) for k in ('D', 'E')] != ['0-100', '100-350']:
                raise ValueError(f'oväntade tidsfönster i kvalitetsbladet: {celler}')
            continue
        kv = []
        for i in range(len(GRANSER)):
            kol = _kolumn(3 + i)
            v = celler.get(kol)
            kv.append(int(float(v)) if v is not None and v.replace('.', '', 1).isdigit() else None)
        ut[celler['A']] = (tal(celler.get('B')), tal(celler.get('C')), kv)
    return ut


def _kolumn(i):
    """Kolumnbokstäver för 0-baserat index (0 = A)."""
    s = ''
    i += 1
    while i:
        i, r = divmod(i - 1, 26)
        s = chr(65 + r) + s
    return s


def ruta_kod(et, st, ol, se_et, se_st, kvalitet):
    """Rutans kod: 0 genomskinlig, 1-4 klass, 5-8 randig klass (osäker)."""
    if kvalitet is None or et + st + ol <= 0:
        return 0
    trad = et + st
    k = klass_for(trad)
    fel = se_et + se_st
    osaker = kvalitet == 2 or (fel > 0 and fel >= trad)
    return k + 4 if osaker else k


def rakna_fonster(nr, andelar, medelfel, kvalitet):
    """(rutnät HOG x BRED av koder, antal utan koordinater, antal rutor med data, antal randiga) för fönster nr (1-25)."""
    grid = [[0] * BRED for _ in range(HOG)]
    utan, med_data, randiga = 0, 0, 0
    for id_, (lon, lat, et, st, ol) in andelar.items():
        kv = kvalitet.get(id_)
        if lon is None or lat is None:
            lon, lat = (kv[0], kv[1]) if kv else (None, None)
        if lon is None or lat is None:
            utan += 1
            continue
        kol = int((lon - RUTA[0]) // 1)
        rad = int((RUTA[3] - lat) // 1)
        if not (0 <= kol < BRED and 0 <= rad < HOG):
            raise ValueError(f'ruta {id_} ({lon}, {lat}) ligger utanför {RUTA}')
        k = kv[2][nr - 1] if kv else None
        se = medelfel.get(id_, (0.0, 0.0))
        kod = ruta_kod(et, st, ol, se[0], se[1], k)
        grid[rad][kol] = kod
        if kod:
            med_data += 1
            randiga += kod > 4
    return grid, utan, med_data, randiga


def sammandrag_nordamerika(rader):
    """[(fönster, lon, lat, andel träd, spridning, antal platser, antal stora sjöar)] per ruta om 1° (lon och lat är rutans mitt) ur PANGAEA-filens
    rader (dict). Medelvärde per plats först, sedan av platserna, så att en tätt provtagen sjö inte väger mer än de andra."""
    prov = {}
    for r in rader:
        trad, alder = tal(r['forest [mean of cover in %]'].replace('NA', '')), tal(r['Age_mean [yrs BP]'].replace('NA', ''))
        if trad is None or alder is None:
            continue
        nr = next((i + 1 for i, (yngre, aldre) in enumerate(GRANSER) if yngre <= alder < aldre), None)
        if nr is None:
            continue
        plats = (float(r['Longitude']), float(r['Latitude']))
        p = prov.setdefault((nr, plats), [[], [], False])
        p[0].append(trad)
        p[1].append(tal(r['forest [sd of cover in %]'].replace('NA', '')) or 0.0)
        p[2] = p[2] or r['valid_as_site'] == 'TRUE'
    rutor = {}
    for (nr, (lon, lat)), (trad, spr, stor) in prov.items():
        rutor.setdefault((nr, math.floor(lon) + 0.5, math.floor(lat) + 0.5), []).append((sum(trad) / len(trad), sum(spr) / len(spr), stor))
    return [(nr, lon, lat, round(sum(p[0] for p in pl) / len(pl), 2), round(sum(p[1] for p in pl) / len(pl), 2), len(pl), sum(p[2] for p in pl))
            for (nr, lon, lat), pl in sorted(rutor.items())]


def las_nordamerika(sokvag):
    """{fönster: [(lon, lat, trad, spridning, platser, storaSjoar)]} ur sammandraget."""
    ut = {}
    with open(sokvag, encoding='utf-8', newline='') as f:
        for r in csv.DictReader(f):
            ut.setdefault(int(r['fonster']), []).append((float(r['lon']), float(r['lat']), float(r['trad']), float(r['spridning']),
                                                         int(r['platser']), int(r['storaSjoar'])))
    return ut


def lagg_in_nordamerika(grid, rutor):
    """Ritar in Nordamerikas rutor i rutnätet; (antal rutor med data, antal randiga). En ruta som redan har ett värde är ett fel."""
    randiga = 0
    for lon, lat, trad, spridning, platser, stora in rutor:
        kol, rad = int((lon - RUTA[0]) // 1), int((RUTA[3] - lat) // 1)
        if not (0 <= kol < BRED and 0 <= rad < HOG) or grid[rad][kol]:
            raise ValueError(f'rutan ({lon}, {lat}) ligger utanför {RUTA} eller är upptagen')
        grid[rad][kol] = ruta_kod(trad, 0, 100 - trad, spridning, 0, 1 if stora or platser > 1 else 2)
        randiga += grid[rad][kol] > 4
    return len(rutor), randiga


def _png_chunk(typ, data):
    return struct.pack('>I', len(data)) + typ + data + struct.pack('>I', zlib.crc32(typ + data) & 0xFFFFFFFF)


def rita_png(grid, faktor=FAKTOR):
    """Rutnätet som palett-PNG, varje ruta faktor x faktor bildpunkter. Palett: 0 genomskinlig, 1-4 klasserna, 5-8 samma färger som
    ränder (diagonala ränder om 3 bildpunkter med genomskinligt emellan). Bara standardbiblioteket; samma indata ger samma bytes."""
    h, b = len(grid), len(grid[0])
    pal = bytes([0, 0, 0] + [c for f in FARGER for c in f] + [c for f in FARGER for c in f])
    trns = bytes([0] + [255] * 8)
    rader = bytearray()
    for r in range(h * faktor):
        rad = bytearray(b'\x00')
        for x in range(b * faktor):
            kod = grid[r // faktor][x // faktor]
            if kod > 4 and (x + r) % 6 >= 3:
                kod = 0
            rad.append(kod)
        rader += rad
    ihdr = struct.pack('>IIBBBBB', b * faktor, h * faktor, 8, 3, 0, 0, 0)
    return (b'\x89PNG\r\n\x1a\n' + _png_chunk(b'IHDR', ihdr) + _png_chunk(b'PLTE', pal) + _png_chunk(b'tRNS', trns)
            + _png_chunk(b'IDAT', zlib.compress(bytes(rader), 9)) + _png_chunk(b'IEND', b''))


def las_png(data):
    """(bredd, höjd, paletter, rader) ur en palett-PNG utan filter (som rita_png skriver); för prov."""
    if data[:8] != b'\x89PNG\r\n\x1a\n':
        raise ValueError('inte en PNG')
    pos, idat, ihdr = 8, b'', None
    while pos < len(data):
        n, typ = struct.unpack('>I4s', data[pos:pos + 8])
        kropp = data[pos + 8:pos + 8 + n]
        if zlib.crc32(typ + kropp) & 0xFFFFFFFF != struct.unpack('>I', data[pos + 8 + n:pos + 12 + n])[0]:
            raise ValueError(f'fel kontrollsumma i {typ}')
        if typ == b'IHDR':
            ihdr = struct.unpack('>IIBBBBB', kropp)
        elif typ == b'IDAT':
            idat += kropp
        pos += 12 + n
    b, h = ihdr[0], ihdr[1]
    raw = zlib.decompress(idat)
    return b, h, [list(raw[i * (b + 1) + 1:(i + 1) * (b + 1)]) for i in range(h)]


def bildnamn(nr):
    return f'skog-forr-{nr:02d}.png'


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--fonster', type=int, choices=range(1, len(GRANSER) + 1), metavar='1-25', help='bara ett tidsfönster (standard: alla)')
    ap.add_argument('--in', dest='in_dir', default=str(IN_DIR), help='mapp med landclim2-*-filerna')
    ap.add_argument('--ut', default=str(UT_DIR), help='mapp för bilderna (fonster.json hamnar i --in)')
    ap.add_argument('--faktor', type=int, default=FAKTOR, help=f'bildpunkter per ruta (standard {FAKTOR})')
    ap.add_argument('--na-ur', metavar='FIL', help='PANGAEA.963612 som text: gör om sammandraget för Nordamerika i --in först')
    a = ap.parse_args(argv)
    mapp = Path(a.in_dir)
    if a.na_ur:
        with open(a.na_ur, encoding='utf-8', newline='') as f:
            na = sammandrag_nordamerika(csv.DictReader(f))
        with open(mapp / NA_FIL, 'w', encoding='utf-8', newline='') as f:
            w = csv.writer(f, lineterminator='\n')
            w.writerow(NA_KOLUMNER)
            w.writerows(na)
        print(f'{NA_FIL}: {len(na)} rader')
    nordamerika = las_nordamerika(mapp / NA_FIL)
    kvalitet = las_kvalitet(mapp / 'landclim2-kvalitet.xlsx')
    Path(a.ut).mkdir(parents=True, exist_ok=True)
    rader = []
    for nr in ([a.fonster] if a.fonster else range(1, len(GRANSER) + 1)):
        andelar = las_andelar(mapp / f'landclim2-tw{nr:02d}-andel.csv')
        medelfel = las_medelfel(mapp / f'landclim2-tw{nr:02d}-medelfel.csv')
        grid, utan, med_data, randiga = rakna_fonster(nr, andelar, medelfel, kvalitet)
        na_data, na_randiga = lagg_in_nordamerika(grid, nordamerika.get(nr, []))
        png = rita_png(grid, a.faktor)
        (Path(a.ut) / bildnamn(nr)).write_bytes(png)
        fr, to = fonster_ar(nr)
        yngre, aldre = GRANSER[nr - 1]
        rader.append({'fonster': nr, 'arForeNutid': [yngre, aldre], 'from': fr, 'to': to, 'bild': bildnamn(nr),
                      'rutorMedData': med_data, 'varavRandiga': randiga, 'utanKoordinater': utan,
                      'nordamerikaRutor': na_data, 'nordamerikaRandiga': na_randiga})
        print(f'TW{nr:02d} {fr}..{to}: {med_data} rutor med data, {randiga} randiga, {utan} utan koordinater; Nordamerika {na_data} rutor, {na_randiga} randiga; {bildnamn(nr)} {len(png)} byte')
    if not a.fonster:
        (mapp / 'fonster.json').write_text(json.dumps({'ruta': list(RUTA), 'faktor': a.faktor, 'klasser': KLASSNAMN, 'fonster': rader},
                                                      ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    return 0


if __name__ == '__main__':
    sys.exit(main())
