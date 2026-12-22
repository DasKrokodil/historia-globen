#!/usr/bin/env python3
"""Marktäcke (bland annat skog) för hela världen ur ESA WorldCover 2021 v200, som små kartor: en per ruta om 3 × 3 grader (#3022).

ESA WorldCover (CC BY 4.0, källkontroll: docs/granskningar/2026-12-11-skogsdata-kallkontroll.md) består av 2 651 rutor som är
Cloud Optimized GeoTIFF: varje fil har först den fina bilden (10 m, 36 000 x 36 000 bildpunkter) och sedan sju nedskalade nivåer.
Hela världen är cirka 117 GB. Det här verktyget hämtar INTE rutorna. Det läser bara filhuvudet (de första 64 kB) och den minsta
nedskalade nivån med HTTP-delhämtning (Range), vilket är cirka 20 kB per ruta i den grova nivån (562 x 562 bildpunkter,
cirka 0,0053 grader, 590 m) eller cirka 150 kB i den fina (1125 x 1125, cirka 0,0027 grader, 300 m). Hela världen blir cirka
55 MB respektive 400 MB nedladdning. Varje ruta sparas som en liten PNG (gråskala, värdet är WorldCover-klassen: 10 träd,
20 buskmark, 30 gräsmark, 40 odlad mark, 50 bebyggt, 60 bar mark, 70 snö och is, 80 vatten, 90 våtmark, 95 mangrove, 100 mossa
och lav, 0 utanför kartan) och sammanfattas i index.json. Inget tolkas: verktyget väljer inget land och ingen skog.

Skogen är dagens (2021), inte skogen vid händelsens tid. Märkningen ska säga det när den används (CLAUDE.md, källkontrollen).
Kreditering (källans text, ska stå ordagrant): "© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021)
processed by ESA WorldCover consortium". Zanaga m.fl., 2022, https://doi.org/10.5281/zenodo.7254221.

Bara standardbiblioteket och git för --push. Kör från projektets rot:
    python3 tools/skog_varlden.py --namn skog-varlden --push             hela världen, grov nivå, uppladdad på grenen inkommande/skog-varlden
    python3 tools/skog_varlden.py --namn skog-test --ruta N54E015 N57E015   bara några rutor (prov, ingen uppladdning)
    python3 tools/skog_varlden.py --namn skog-varlden --fin --push       den finare nivån (cirka 400 MB, 150 kB per ruta)
Samma kommando kan köras om efter ett avbrott: rutor som redan är hämtade hoppas över (beslutet 2026-12-10, punkt 2).
"""
import argparse
import concurrent.futures
import importlib.util
import json
import re
import struct
import sys
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
import zlib
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BUCKET = 'https://esa-worldcover.s3.eu-central-1.amazonaws.com'
PREFIX = 'v200/2021/map/'
FILNAMN = re.compile(r'ESA_WorldCover_10m_2021_v200_([NS]\d{2}[EW]\d{3})_Map\.tif$')
HUVUD = 65536                  # de första byten: filhuvud och alla bildnivåernas kataloger (IFD)
USER_AGENT = 'Historia-globen (https://github.com/DasKrokodil/historia-globen)'
KREDIT = '© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium'
LICENS = 'CC BY 4.0'
KLASSER = {0: 'utanför kartan', 10: 'träd', 20: 'buskmark', 30: 'gräsmark', 40: 'odlad mark', 50: 'bebyggt', 60: 'bar mark',
           70: 'snö och is', 80: 'vatten', 90: 'våtmark', 95: 'mangrove', 100: 'mossa och lav'}


class Fel(Exception):
    pass


# ---------------------------------------------------------------- nätet
def hamta(url, start=None, slut=None, forsok=5, timeout=60, sleep=time.sleep):
    """Bytes ur url (hela, eller byten start..slut inklusive med Range). Försöker om vid 5xx, 429 och nätfel."""
    headers = {'User-Agent': USER_AGENT, 'Accept-Encoding': 'identity'}
    if start is not None:
        headers['Range'] = f'bytes={start}-{slut}'
    fel = 'inget svar'
    for n in range(1, forsok + 1):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=timeout) as r:
                data = r.read()
                if r.status in (200, 206):
                    return data
                fel = f'HTTP {r.status}'
        except urllib.error.HTTPError as e:
            fel = f'HTTP {e.code}'
            if e.code not in (429, 500, 502, 503, 504):
                raise Fel(f'{url}: {fel}')
        except (OSError, TimeoutError) as e:
            fel = f'nätfel ({type(e).__name__})'
        if n < forsok:
            sleep(2 ** n)
    raise Fel(f'{url}: {fel} efter {forsok} försök')


def lista_rutor(hamta_fn=hamta):
    """{rutnamn: filstorlek} för alla rutor i ESA:s bukett (S3 ListObjectsV2, 1000 per sida)."""
    rutor, token = {}, None
    while True:
        q = {'list-type': '2', 'prefix': PREFIX, 'max-keys': '1000'}
        if token:
            q['continuation-token'] = token
        xml = hamta_fn(f'{BUCKET}/?{urllib.parse.urlencode(q)}')
        ns = '{http://s3.amazonaws.com/doc/2006-03-01/}'
        rot = ET.fromstring(xml)
        for c in rot.findall(f'{ns}Contents'):
            m = FILNAMN.search(c.find(f'{ns}Key').text)
            if m:
                rutor[m.group(1)] = int(c.find(f'{ns}Size').text)
        if (rot.findtext(f'{ns}IsTruncated') or '').lower() != 'true':
            return rutor
        token = rot.findtext(f'{ns}NextContinuationToken')


def ruta_url(namn):
    return f'{BUCKET}/{PREFIX}ESA_WorldCover_10m_2021_v200_{namn}_Map.tif'


def ruta_grans(namn):
    """[väst, syd, öst, nord] i grader för en ruta om 3 × 3 grader; namnet anger sydvästra hörnet (N54E015 = 54 N, 15 E)."""
    m = re.fullmatch(r'([NS])(\d{2})([EW])(\d{3})', namn)
    if not m:
        raise ValueError(f'okänt rutnamn: {namn}')
    lat = int(m.group(2)) * (1 if m.group(1) == 'N' else -1)
    lon = int(m.group(4)) * (1 if m.group(3) == 'E' else -1)
    return [lon, lat, lon + 3, lat + 3]


# ---------------------------------------------------------------- TIFF
TYPSTORLEK = {1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8}
TYPFORMAT = {1: 'B', 2: 'B', 3: 'H', 4: 'I', 6: 'b', 7: 'B', 8: 'h', 9: 'i', 11: 'f', 12: 'd'}


def las_kataloger(huvud, hamta_mer=None):
    """Bildnivåernas kataloger ur ett klassiskt little-endian TIFF: [{'bredd', 'hojd', 'rutbredd', 'rutaho', 'komp', 'prediktor',
    'offsets', 'antal'}] i filens ordning (fina bilden först). huvud är filens första byte; hamta_mer(start, slut) hämtar fler byten
    när en tagg pekar längre in i filen än huvud."""
    if huvud[:4] != b'II*\x00':
        raise Fel('filen är inte ett klassiskt little-endian TIFF')

    def bytes_at(off, n):
        if off + n <= len(huvud):
            return huvud[off:off + n]
        if hamta_mer is None:
            raise Fel('en tagg pekar utanför filhuvudet')
        return hamta_mer(off, off + n - 1)

    nivaer, off = [], struct.unpack('<I', huvud[4:8])[0]
    while off:
        n = struct.unpack('<H', bytes_at(off, 2))[0]
        poster = bytes_at(off + 2, 12 * n + 4)
        tagg = {}
        for i in range(n):
            tag, typ, antal = struct.unpack('<HHI', poster[12 * i:12 * i + 8])
            storlek = TYPSTORLEK.get(typ, 1) * antal
            v = poster[12 * i + 8:12 * i + 12]
            data = v[:storlek] if storlek <= 4 else bytes_at(struct.unpack('<I', v)[0], storlek)
            if typ in TYPFORMAT:
                tagg[tag] = struct.unpack('<' + TYPFORMAT[typ] * antal, data)
        off = struct.unpack('<I', poster[12 * n:12 * n + 4])[0]
        if 322 not in tagg:
            raise Fel('bilden är inte rutindelad (tile)')
        nivaer.append({'bredd': tagg[256][0], 'hojd': tagg[257][0], 'rutbredd': tagg[322][0], 'rutaho': tagg[323][0],
                       'komp': tagg[259][0], 'prediktor': tagg.get(317, (1,))[0], 'bitar': tagg[258][0],
                       'offsets': tagg[324], 'antal': tagg[325]})
    return nivaer


def lasa_niva(niva, hamta_ruta):
    """Bilden för en nivå som bytes (en byte per bildpunkt, rad för rad) och (bredd, höjd). hamta_ruta(start, slut) hämtar byten ur filen."""
    if niva['komp'] not in (8, 32946):
        raise Fel(f'komprimeringen {niva["komp"]} stöds inte (väntade deflate)')
    if niva['prediktor'] != 1 or niva['bitar'] != 8:
        raise Fel('prediktor eller bitdjup som inte stöds (väntade 8 bitar utan prediktor)')
    b, h, rb, rh = niva['bredd'], niva['hojd'], niva['rutbredd'], niva['rutaho']
    per_rad = -(-b // rb)
    bild = bytearray(b * h)
    for i, (off, antal) in enumerate(zip(niva['offsets'], niva['antal'])):
        data = zlib.decompress(hamta_ruta(off, off + antal - 1))
        rx, ry = (i % per_rad) * rb, (i // per_rad) * rh
        for y in range(min(rh, h - ry)):
            rad = data[y * rb:y * rb + min(rb, b - rx)]
            bild[(ry + y) * b + rx:(ry + y) * b + rx + len(rad)] = rad
    return bytes(bild), (b, h)


def png(bytes_, b, h):
    """En gråskale-PNG (8 bitar) ur rad för rad-bytes, med bara standardbiblioteket."""
    def chunk(typ, data):
        return struct.pack('>I', len(data)) + typ + data + struct.pack('>I', zlib.crc32(typ + data) & 0xffffffff)
    rader = b''.join(b'\x00' + bytes_[y * b:(y + 1) * b] for y in range(h))
    return (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', b, h, 8, 0, 0, 0, 0))
            + chunk(b'IDAT', zlib.compress(rader, 9)) + chunk(b'IEND', b''))


# ---------------------------------------------------------------- en ruta
def hamta_ruta_niva(namn, fin=False, hamta_fn=hamta):
    """(bytes, bredd, höjd, nivåns index i filen) för en ruta. Grov nivå är filens minsta bild, fin den näst minsta."""
    url = ruta_url(namn)
    huvud = hamta_fn(url, 0, HUVUD - 1)
    kataloger = las_kataloger(huvud, lambda s, e: hamta_fn(url, s, e))
    if len(kataloger) < 3:
        raise Fel(f'{namn}: filen har bara {len(kataloger)} bildnivåer (väntade sju)')
    i = len(kataloger) - (2 if fin else 1)
    bild, (b, h) = lasa_niva(kataloger[i], lambda s, e: hamta_fn(url, s, e))
    return bild, b, h, i


def sammanfatta(bild):
    """({klass: andel av bildpunkterna}, trädandel) avrundat till tre decimaler."""
    n = len(bild)
    antal = {}
    for k in set(bild):
        antal[k] = bild.count(bytes([k]))
    andel = {int(k): round(v / n, 3) for k, v in sorted(antal.items())}
    return andel, andel.get(10, 0.0)


def gor_ruta(namn, mapp, fin=False, hamta_fn=hamta):
    bild, b, h, i = hamta_ruta_niva(namn, fin, hamta_fn)
    data = png(bild, b, h)
    fil = f'skog-{namn}.png'
    (Path(mapp) / fil).write_bytes(data)
    klasser, trad = sammanfatta(bild)
    return {'ruta': namn, 'bounds': ruta_grans(namn), 'file': fil, 'width': b, 'height': h, 'bytes': len(data), 'trad': trad,
            'klasser': klasser}


def hamta_lokalt_modul():
    spec = importlib.util.spec_from_file_location('hamta_lokalt', Path(__file__).resolve().parent / 'hamta_lokalt.py')
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def skriv_index(mapp, poster, fin, antal_totalt, idag=None):
    d = {'schema': 'historia-globen/skog-varlden-inkommande@1', 'datum': idag or date.today().isoformat(),
         'kalla': 'ESA WorldCover 2021 v200 (https://doi.org/10.5281/zenodo.7254221)', 'licens': LICENS, 'kreditering': KREDIT,
         'niva': 'fin (näst minsta bildnivån, cirka 300 m)' if fin else 'grov (minsta bildnivån, cirka 590 m)',
         'klasser': {str(k): v for k, v in KLASSER.items()},
         'anmarkning': 'Skogen är dagens (2021), inte skogen vid händelsens tid. Värdet i varje PNG är WorldCover-klassen.',
         'rutor_totalt': antal_totalt, 'rutor': sorted(poster, key=lambda x: x['ruta'])}
    tmp = Path(mapp) / 'index.tmp'
    tmp.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    tmp.replace(Path(mapp) / 'index.json')


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--namn', required=True, help='namn på omgången: filerna hamnar i inkommande/<namn>/')
    ap.add_argument('--ruta', nargs='+', metavar='N54E015', help='bara dessa rutor (annars alla 2 651)')
    ap.add_argument('--fin', action='store_true', help='den finare nivån (cirka 300 m, 150 kB per ruta) i stället för den grova (590 m, 20 kB)')
    ap.add_argument('--trad', type=int, default=6, help='antal parallella hämtningar (standard 6)')
    ap.add_argument('--ut', default='inkommande', help='föräldermapp (standard inkommande)')
    ap.add_argument('--push', action='store_true', help='lägg mappen på grenen inkommande/<namn> och pusha den')
    a = ap.parse_args(argv)
    if not re.fullmatch(r'[\w\-]+', a.namn):
        ap.error('--namn får bara ha bokstäver, siffror, understreck och bindestreck')
    hl = None
    if a.push:
        hl = hamta_lokalt_modul()
        try:
            hl.kontrollera_git_identitet(Path.cwd())
        except RuntimeError as e:
            sys.exit(f'Kan inte använda --push än: {e}')
    mapp = Path(a.ut) / a.namn
    mapp.mkdir(parents=True, exist_ok=True)
    print('Hämtar listan över rutor …')
    alla = lista_rutor()
    valda = sorted(alla)
    if a.ruta:
        okanda = [r for r in a.ruta if r not in alla]
        if okanda:
            sys.exit('Okända rutor (de finns inte i ESA:s lista): ' + ', '.join(okanda))
        valda = sorted(a.ruta)
    gamla = {}
    if (mapp / 'index.json').exists():
        try:
            gamla = {x['ruta']: x for x in json.loads((mapp / 'index.json').read_text(encoding='utf-8')).get('rutor', [])}
        except ValueError:
            gamla = {}
    poster = {k: v for k, v in gamla.items() if (mapp / v['file']).is_file() and k in valda}
    kvar = [r for r in valda if r not in poster]
    print(f'{len(valda)} rutor ({len(alla)} finns hos ESA); {len(poster)} är redan hämtade, {len(kvar)} återstår.')
    fel = []
    klara = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, a.trad)) as ex:
        framtid = {ex.submit(gor_ruta, r, mapp, a.fin): r for r in kvar}
        try:
            for f in concurrent.futures.as_completed(framtid):
                r = framtid[f]
                try:
                    poster[r] = f.result()
                except Fel as e:
                    fel.append(r)
                    print(f'  FEL {r}: {e}')
                    continue
                klara += 1
                if klara % 50 == 0 or klara == len(kvar):
                    print(f'  {klara}/{len(kvar)} rutor klara (senast {r}, träd {poster[r]["trad"]:.0%})')
                    skriv_index(mapp, list(poster.values()), a.fin, len(alla))
        except KeyboardInterrupt:
            for f in framtid:
                f.cancel()
            print('\nAvbrutet. Det som redan är hämtat är sparat; kör samma kommando igen för att fortsätta.')
            skriv_index(mapp, list(poster.values()), a.fin, len(alla))
            return 130
    skriv_index(mapp, list(poster.values()), a.fin, len(alla))
    summa = sum(x['bytes'] for x in poster.values())
    print(f'Klart: {len(poster)} rutor, {summa / 1e6:.1f} MB. Mapp: {mapp.resolve()}' + (f'. {len(fel)} rutor misslyckades (kör om kommandot): {", ".join(fel)}' if fel else ''))
    if a.push and not fel:
        try:
            hl.push(mapp, a.namn)
        except RuntimeError as e:
            sys.exit(f'Kunde inte pusha automatiskt: {e}\nRutorna ligger kvar i {mapp.resolve()}.')
    elif a.push:
        print('Ingen uppladdning gjordes eftersom några rutor misslyckades; kör samma kommando igen.')
    return 0 if not fel else 1


if __name__ == '__main__':
    sys.exit(main())
