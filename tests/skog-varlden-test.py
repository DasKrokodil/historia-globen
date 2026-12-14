#!/usr/bin/env python3
"""Prov för tools/skog_varlden.py (#3022): läsning av en tiff med flera bildnivåer med delhämtning, PNG-skrivning, rutnamn och S3-listan.
Inget nätverk: en liten tiff byggs i minnet och serveras som en falsk hamta-funktion med Range."""
import importlib.util
import struct
import sys
import xml.etree.ElementTree  # noqa: F401
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('skog', ROOT / 'tools' / 'skog_varlden.py')
s = importlib.util.module_from_spec(spec)
spec.loader.exec_module(s)


def check(cond, msg):
    if not cond:
        print('FEL:', msg)
        sys.exit(1)


def bygg_tiff(nivaer, rutstorlek=32):
    """Ett klassiskt little-endian TIFF med rutindelade, deflate-komprimerade 8-bitsnivåer. nivaer är [(bredd, höjd, bytes)]; kataloger först, data sist."""
    kat_storlek = 2 + 12 * 8 + 4
    # taggarna 324/325 har en post per ruta; med en ruta ryms värdet i taggen, annars ligger det efter katalogerna
    rutor = []
    for b, h, data in nivaer:
        per_rad, rader = -(-b // rutstorlek), -(-h // rutstorlek)
        lista = []
        for ry in range(rader):
            for rx in range(per_rad):
                blad = bytearray(rutstorlek * rutstorlek)
                for y in range(rutstorlek):
                    yy = ry * rutstorlek + y
                    if yy >= h:
                        break
                    rad = data[yy * b + rx * rutstorlek: yy * b + min(b, (rx + 1) * rutstorlek)]
                    blad[y * rutstorlek:y * rutstorlek + len(rad)] = rad
                lista.append(zlib.compress(bytes(blad)))
        rutor.append(lista)
    start_extra = 8 + kat_storlek * len(nivaer)
    extra, data_bit = bytearray(), []
    # arrayer för offsets och antal läggs i extra (efter katalogerna), själva rutorna sist
    arrays = []
    for lista in rutor:
        o = start_extra + len(extra)
        extra += b'\x00' * (4 * len(lista) * 2)
        arrays.append((o, len(lista)))
    rutstart = start_extra + len(extra)
    pos = rutstart
    offs_per_niva = []
    for lista in rutor:
        offs = []
        for z in lista:
            offs.append(pos)
            data_bit.append(z)
            pos += len(z)
        offs_per_niva.append(offs)
    for (o, n), lista, offs in zip(arrays, rutor, offs_per_niva):
        packed = struct.pack('<' + 'I' * n, *offs) + struct.pack('<' + 'I' * n, *[len(z) for z in lista])
        extra[o - start_extra:o - start_extra + len(packed)] = packed
    ut = bytearray(b'II*\x00' + struct.pack('<I', 8))
    for i, ((b, h, _), (o, n)) in enumerate(zip(nivaer, arrays)):
        def post(tag, typ, antal, v):
            return struct.pack('<HHII', tag, typ, antal, v)
        if n == 1:  # med en ruta ligger värdet i själva taggen (som i ESA:s filer för den minsta nivån)
            v_off, v_cnt = offs_per_niva[i][0], len(rutor[i][0])
        else:
            v_off, v_cnt = o, o + 4 * n
        poster = [post(256, 4, 1, b), post(257, 4, 1, h), post(258, 3, 1, 8), post(259, 3, 1, 8), post(322, 4, 1, rutstorlek),
                  post(323, 4, 1, rutstorlek), post(324, 4, n, v_off), post(325, 4, n, v_cnt)]
        nasta = 8 + kat_storlek * (i + 1) if i + 1 < len(nivaer) else 0
        ut += struct.pack('<H', 8) + b''.join(poster) + struct.pack('<I', nasta)
    ut += extra + b''.join(data_bit)
    return bytes(ut)


def main():
    # Tre nivåer: 70 x 40 (flera rutor), 35 x 20, 18 x 10 (en ruta)
    def bild(b, h):
        return bytes((x * 7 + y * 3) % 90 + 10 if (x + y) % 5 else 80 for y in range(h) for x in range(b))
    niv = [(70, 40, bild(70, 40)), (35, 20, bild(35, 20)), (18, 10, bild(18, 10))]
    tiff = bygg_tiff(niv)

    def falsk(url, start=None, slut=None, **kw):
        return tiff if start is None else tiff[start:slut + 1]

    kat = s.las_kataloger(tiff[:s.HUVUD], lambda a, b: tiff[a:b + 1])
    check([(k['bredd'], k['hojd']) for k in kat] == [(70, 40), (35, 20), (18, 10)], f'kataloger: {[(k["bredd"], k["hojd"]) for k in kat]}')
    check(len(kat[0]['offsets']) == 6 and len(kat[2]['offsets']) == 1, 'antal rutor per nivå')
    # Läsningen av en nivå med flera rutor ger exakt de ursprungliga bildpunkterna (också i kanterna, där rutorna är avklippta)
    for i, (b, h, data) in enumerate(niv):
        ut, (bb, hh) = s.lasa_niva(kat[i], lambda a, e: tiff[a:e + 1])
        check((bb, hh) == (b, h) and ut == data, f'nivå {i} läses exakt')
    # En katalog längre in än huvudet hämtas med hamta_mer
    litet = tiff[:60]
    kat2 = s.las_kataloger(litet, lambda a, b: tiff[a:b + 1])
    check(len(kat2) == 3, 'kataloger som ligger utanför huvudet hämtas med delhämtning')
    # PNG: signatur, mått och att datat går att packa upp igen
    p = s.png(bytes(range(12)), 4, 3)
    check(p[:8] == b'\x89PNG\r\n\x1a\n' and struct.unpack('>II', p[16:24]) == (4, 3), 'png: mått')
    idat = p[p.index(b'IDAT') + 4:p.index(b'IEND') - 8]
    check(zlib.decompress(idat) == b'\x00\x00\x01\x02\x03\x00\x04\x05\x06\x07\x00\x08\x09\x0a\x0b', 'png: rader med filter 0')
    # Grov nivå är filens minsta bild, fin den näst minsta (hamta_ruta_niva)
    s.ruta_url = lambda namn: 'falsk://' + namn
    b, w, h, i = s.hamta_ruta_niva('N00E000', False, falsk)
    check((w, h, i, b) == (18, 10, 2, niv[2][2]), 'grov nivå är den minsta')
    b, w, h, i = s.hamta_ruta_niva('N00E000', True, falsk)
    check((w, h, i, b) == (35, 20, 1, niv[1][2]), 'fin nivå är den näst minsta')
    # Rutnamn och gränser
    check(s.ruta_grans('N54E015') == [15, 54, 18, 57] and s.ruta_grans('S06W081') == [-81, -6, -78, -3], 'ruta_grans')
    try:
        s.ruta_grans('X1')
        check(False, 'ruta_grans: ogiltigt namn')
    except ValueError:
        pass
    # S3-listan: två sidor, bara rutfiler räknas
    sida1 = ('<ListBucketResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><IsTruncated>true</IsTruncated><NextContinuationToken>T</NextContinuationToken>'
             '<Contents><Key>v200/2021/map/ESA_WorldCover_10m_2021_v200_N00E006_Map.tif</Key><Size>10</Size></Contents>'
             '<Contents><Key>v200/2021/map/annat.txt</Key><Size>1</Size></Contents></ListBucketResult>')
    sida2 = ('<ListBucketResult xmlns="http://s3.amazonaws.com/doc/2006-03-01/"><IsTruncated>false</IsTruncated>'
             '<Contents><Key>v200/2021/map/ESA_WorldCover_10m_2021_v200_S06W081_Map.tif</Key><Size>20</Size></Contents></ListBucketResult>')
    anrop = []

    def lista(url, *a, **k):
        anrop.append(url)
        return (sida2 if 'continuation-token=T' in url else sida1).encode()
    check(s.lista_rutor(lista) == {'N00E006': 10, 'S06W081': 20} and len(anrop) == 2, 's3-listan: sidor och filter')
    ans, tr = s.sammanfatta(bytes([10, 10, 80, 0]))
    check(ans == {0: 0.25, 10: 0.5, 80: 0.25} and tr == 0.5, 'sammanfatta: klassandelar och träd')
    print('skog-varlden-test: ok')


if __name__ == '__main__':
    main()
