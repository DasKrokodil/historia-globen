#!/usr/bin/env python3
"""Prov för läget --naturdata i tools/hamta_lokalt.py (skogens historia #3667 och klimatzoner #55). Inget nätverk: transporten
är falsk och svarar på HTTP Range som en riktig server, så att delhämtningen ur zip-arkiv, bantningen av CSV-filerna,
kontrollen mot felsidor, omkörningen (bara det som saknas hämtas) och manifestet med licenserna går att prova."""
import contextlib
import importlib.util
import io
import json
import random
import re
import sys
import tempfile
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('hamta_lokalt', ROOT / 'tools' / 'hamta_lokalt.py')
hl = importlib.util.module_from_spec(spec)
spec.loader.exec_module(hl)

TIF = b'II*\x00' + b'\x00' * 400
_SLUMP = random.Random(1)
BRUS = bytes(_SLUMP.getrandbits(8) for _ in range(20000))  # komprimeras inte: arkivet blir stort nog att se delhämtningen
LEGEND = 'Legend linking the numeric values in the maps to the Köppen-Geiger classes.\n    1:  Af   Tropical, rainforest\n'.encode('utf-8')
LC_HUVUD = '"LCGRID_ID","lonDD","latDD","Abies.alba","Betula","ET","ST","OL"\n'


def check(cond, msg):
    if not cond:
        print('FEL:', msg)
        sys.exit(1)


def zipdata(filer):
    b = io.BytesIO()
    with zipfile.ZipFile(b, 'w', zipfile.ZIP_DEFLATED) as z:
        for namn, data in filer.items():
            z.writestr(namn, data)
    return b.getvalue()


def beck_zip(utan=()):
    filer = {'legend.txt': LEGEND, '2071_2099/ssp585/koppen_geiger_0p5.tif': TIF + BRUS}
    for p in hl.BECK_PERIODER:
        for upp in ('0p1', '0p5'):
            filer[f'{p}/koppen_geiger_{upp}.tif'] = TIF + p.encode() * 2000
    return zipdata({k: v for k, v in filer.items() if k not in utan})


def landclim_zip():
    filer = {}
    for tw in range(1, 26):
        rad = f'8,"-7.5","40.5",0.01,0.2,{tw},10,{90 - tw}\n9,"-6.5","40.5",0,0,0,0,0\n'
        filer[f'LANDCLIMII.RV.means.JUN2021/TW{tw}.RV.estimates.jun21.csv'] = (LC_HUVUD + rad).encode()
        filer[f'LANDCLIMII.RV.standarderrors.JUN2021/TW{tw}.RV.standarderrors.jun21.csv'] = (LC_HUVUD + rad).encode()
    return zipdata(filer)


# BIOME 6000 är kodad i Mac Roman: 0x81 = Å, 0x9A = ö
BIOME = ('Target age (ka),Site Name,Latitude,Longitude,Biome 6000 Consolidated Name,Biome 6000 biome code,MegaBiomes (Scheme 2)\r'
         '0,Nutid,1,2,tundra,1,tundra\r').encode('mac_roman') + \
        b'6,\x81kerhultag\x9al [Tomtabaken],57.48,14.47,cold deciduous forest,8,boreal forest\r' + \
        b'21,Istid,10,20,steppe,3,grassland and dry shrubland\r'


class Server:
    """Falsk transport med samma signatur som urllib_transport. Range ger 206 och Content-Range, som en riktig server."""

    def __init__(self, filer):
        self.filer, self.anrop = filer, []

    def __call__(self, url, headers, timeout, max_bytes):
        self.anrop.append((url, headers.get('Range')))
        data = self.filer.get(url)
        if data is None:
            return 404, {}, b''
        if isinstance(data, int):
            return data, {}, b''
        r = headers.get('Range')
        if r:
            a, b = map(int, re.fullmatch(r'bytes=(\d+)-(\d+)', r).groups())
            return 206, {'content-range': f'bytes {a}-{min(b, len(data) - 1)}/{len(data)}'}, data[a:b + 1]
        return 200, {}, data


def standardfiler():
    return {hl.BECK_ZIP: beck_zip(), hl.LANDCLIM_ZIP: landclim_zip(), hl.LANDCLIM + 'GC_quality_by_TW.xlsx': zipdata({'x.xml': b'<x/>'}),
            hl.REVEALS_NA: 403, hl.BIOME6000: BIOME}


def kor(mapp, filer, poster=None, block=1024):
    server = Server(filer)
    h = hl.Hamtare(transport=server, sleep=lambda s: None, logg=lambda *_: None, forsok=1)
    oppna = (lambda url: zipfile.ZipFile(hl.RangeFil(url, h, block=block)))
    index = hl.naturdata_kor(poster or hl.naturdata_poster(), mapp, h, paus=0, sleep=lambda s: None, logg=lambda *_: None,
                             idag='2026-12-15', oppna_zip=oppna)
    return index, server


def main():
    # 1. Listan: alla tre grupper, unika ref, inga framtidsscenarier
    alla = hl.naturdata_poster()
    check(len(alla) == 1 + 8 + 50 + 2 + 1, f'fel antal filer: {len(alla)}')
    check(len({p['ref'] for p in alla}) == len(alla), 'ref är inte unika')
    check(not any('ssp' in (p['del'] or '') for p in alla), 'framtidsscenarierna ska inte hämtas')
    check({p['id'] for p in hl.naturdata_poster(('klimat',))} == {'beck-2023-koppen'}, 'grupp klimat ger fel källor')
    check(all(p['filnamn'].split('/')[0] in hl.NATURDATA_GRUPPER for p in alla), 'filerna ska ligga i en mapp per grupp')

    with tempfile.TemporaryDirectory() as tmp:
        mapp = Path(tmp) / 'naturdata'
        index, server = kor(mapp, standardfiler())
        ok = {f['fil']: f for f in index['filer'] if f['status'] == 'ok'}
        ej = [f for f in index['filer'] if f['status'] != 'ok']

        # 2. Allt utom Dryad (403) hämtas; 403 står som ej hämtad med skäl
        check(len(ok) == len(alla) - 1, f'fel antal hämtade: {len(ok)}')
        check(len(ej) == 1 and ej[0]['id'] == 'reveals-nordamerika' and 'HTTP 403' in ej[0]['skal'], f'Dryad ska stå som ej hämtad: {ej}')

        # 3. Delhämtning: bara delar av Becks arkiv läses, aldrig hela (inga anrop utan Range mot arkivet)
        beck = [r for u, r in server.anrop if u == hl.BECK_ZIP]
        check(all(r for r in beck), 'Becks arkiv ska bara läsas med Range')
        storlek = len(beck_zip())
        lasta = sum(int(r.split('-')[1]) - int(r.split('=')[1].split('-')[0]) + 1 for r in beck if r != 'bytes=0-0')
        check(lasta < storlek, f'hela arkivet lästes ({lasta} av {storlek} byte); framtidsfilen ska hoppas över')
        tif = (mapp / 'klimat' / 'koppen-1991_2020-0p1.tif').read_bytes()
        check(tif == TIF + b'1991_2020' * 2000, 'tif-filen ur arkivet stämmer inte')
        check((mapp / 'klimat' / 'beck-2023-legend.txt').read_bytes() == LEGEND, 'teckenförklaringen stämmer inte')

        # 4. Bantning: LandClimII behåller id, läge och de tre marktyperna; BIOME 6000 bara 6 och 21 ka, avkodad som Mac Roman
        lc = (mapp / 'skog' / 'landclim2-tw06-andel.csv').read_text(encoding='utf-8').splitlines()
        check(lc[0] == ','.join(hl.LANDCLIM_KOLUMNER), f'fel kolumner: {lc[0]}')
        check(lc[1] == '8,-7.5,40.5,6,10,84', f'fel rad: {lc[1]}')
        check(len(lc) == 3, 'rutor utan data ska finnas kvar (de visar var pollen saknas)')
        check(ok['skog/landclim2-tw06-andel.csv']['bytes_fore_bantning'] > ok['skog/landclim2-tw06-andel.csv']['bytes'], 'bantningen ska krympa filen')
        bio = (mapp / 'forr' / 'biome6000-6ka-21ka.csv').read_text(encoding='utf-8').splitlines()
        check(len(bio) == 3 and bio[1].startswith('6,Åkerhultagöl'), f'BIOME 6000 fel bantad eller avkodad: {bio}')
        check('Nutid' not in '\n'.join(bio), 'nutiden (0 ka) ska inte med')

        # 5. Omkörning: det som finns hämtas inte igen, bara Dryad försöks på nytt
        index2, server2 = kor(mapp, standardfiler())
        check({u for u, _ in server2.anrop} == {hl.REVEALS_NA}, f'omkörningen hämtade om färdiga filer: {set(u for u, _ in server2.anrop)}')
        check(sum(f['status'] == 'ok' for f in index2['filer']) == len(alla) - 1, 'omkörningen tappade filer')

        # 6. Manifestet: källor, licenser och att Becks licenser skiljer sig
        man = hl.skriv_naturdata_manifest(mapp, index2, idag='2026-12-15')
        k = {x['id']: x for x in man['kallor']}
        check(set(k) == {'beck-2023-koppen', 'landclim2-reveals-europa', 'reveals-nordamerika', 'biome6000'}, f'fel källor: {set(k)}')
        check('CC BY-NC' in k['beck-2023-koppen']['licensnot'] and 'skiljer sig' in k['beck-2023-koppen']['licensnot'],
              'Becks licensnot ska säga att källorna skiljer sig')
        check(all(x['licens'] in ('CC BY 4.0', 'CC0 1.0') for x in k.values()), 'bara CC BY 4.0 och CC0 får förekomma')
        check(len(k['landclim2-reveals-europa']['filer']) == 51, 'LandClimII ska ha 51 filer i manifestet')
        check(json.loads((mapp / hl.NATURDATA_MANIFEST).read_text(encoding='utf-8'))['schema'].startswith('historia-globen/naturdata'), 'manifestet skrevs inte')

    # 7. Felsidor sparas aldrig som data, och en saknad fil i arkivet ger ett begripligt skäl
    with tempfile.TemporaryDirectory() as tmp:
        filer = standardfiler()
        filer[hl.BIOME6000] = b'<!DOCTYPE html><html>Making sure you are not a bot</html>'
        filer[hl.BECK_ZIP] = beck_zip(utan=('1901_1930/koppen_geiger_0p1.tif',))
        index, _ = kor(Path(tmp), filer)
        skal = {f['ref']: f.get('skal', '') for f in index['filer'] if f['status'] != 'ok'}
        check('webbsida' in skal.get(hl.BIOME6000, ''), f'en webbsida ska avvisas: {skal}')
        check('finns inte i arkivet' in skal.get(hl.BECK_ZIP + '#1901_1930/koppen_geiger_0p1.tif', ''), f'saknad fil i arkivet: {skal}')
        check(not (Path(tmp) / 'forr' / 'biome6000-6ka-21ka.csv').exists(), 'webbsidan sparades')

    # 8. Ändrat format: en kolumn som saknas stoppar bantningen i stället för att ge fel data
    try:
        hl.banta_csv(b'LCGRID_ID,lonDD,latDD,ET,ST\n1,2,3,4,5\n', 'landclim')
        check(False, 'saknad kolumn OL ska ge EjHamtad')
    except hl.EjHamtad as e:
        check('OL' in str(e), f'felet ska nämna kolumnen: {e}')

    # 9. Ett arkiv som inte går att öppna ger samma skäl för alla dess filer, utan nya försök per fil
    with tempfile.TemporaryDirectory() as tmp:
        filer = standardfiler()
        filer[hl.BECK_ZIP] = 503
        index, server = kor(Path(tmp), filer, poster=hl.naturdata_poster(('klimat',)))
        check(all(f['status'] != 'ok' and 'arkivet gick inte att öppna' in f['skal'] for f in index['filer']), 'alla Beck-filer ska stå som ej hämtade')
        check(len([u for u, _ in server.anrop if u == hl.BECK_ZIP]) == 1, 'arkivet ska bara provas en gång per körning')

    # 10. Kommandot: körs för sig, och en gren som redan finns på GitHub hämtas inte om
    try:
        with contextlib.redirect_stderr(io.StringIO()):
            hl.main(['--namn', 'x', '--naturdata', '--fil', 'File:A.jpg'])
        check(False, '--naturdata ihop med --fil ska ge fel')
    except SystemExit as e:
        check(e.code == 2, 'fel slutkod för otillåten kombination')
    gammal = hl.naturdata_redan_uppladdad
    try:
        hl.naturdata_redan_uppladdad = lambda namn, rot=None: 'inkommande/' + namn
        with tempfile.TemporaryDirectory() as tmp:
            utskrift = []
            a = type('A', (), {'naturdata': 'alla', 'namn': 'naturdata-1', 'ut': tmp, 'push': False, 'max_vanta': 1, 'max_mb': 5, 'paus': 0})()
            check(hl.naturdata_main(a, logg=utskrift.append) == 0, 'en befintlig gren ska ge slutkod 0')
            check('finns redan' in utskrift[0] and not (Path(tmp) / 'naturdata-1').exists(), 'inget ska hämtas när grenen redan finns')
    finally:
        hl.naturdata_redan_uppladdad = gammal

    print('ok: naturdata (delhämtning ur zip, bantning, felsidor, omkörning, manifest och licenser, kommandot)')


if __name__ == '__main__':
    main()
