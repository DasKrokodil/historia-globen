#!/usr/bin/env python3
"""Prov för tools/skog_forr.py (#3797): klasser, rutor utan pollen, randiga rutor, årsomräkningen, PNG och de riktiga filerna.
Använder en liten egen indata och filerna i data/utkast/skog-forr/ (LandClimII, Githumbi m.fl. 2022). Inget nätverk, bara standardbiblioteket."""
import importlib.util
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('skog_forr', ROOT / 'tools' / 'skog_forr.py')
sf = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sf)

fel = []


def kolla(villkor, text):
    if not villkor:
        fel.append(text)


# Klasser: gränserna 20, 40 och 60 hör till den högre klassen
kolla([sf.klass_for(x) for x in (0, 19.99, 20, 39.99, 40, 59.99, 60, 100)] == [1, 1, 2, 2, 3, 3, 4, 4], 'klassgränserna 20/40/60 stämmer inte')

# Årsomräkning: from = 1950 - äldre, to = 1950 - yngre - 1; första fönstret slutar 1949, fönstren ansluter och blir 25
kolla(len(sf.GRANSER) == 25, f'ska vara 25 tidsfönster, är {len(sf.GRANSER)}')
kolla(sf.fonster_ar(1) == (1850, 1949), f'TW1: {sf.fonster_ar(1)}')
kolla(sf.fonster_ar(2) == (1600, 1849), f'TW2: {sf.fonster_ar(2)}')
kolla(sf.fonster_ar(25) == (-9750, -9251), f'TW25: {sf.fonster_ar(25)}')
for nr in range(1, 25):
    kolla(sf.fonster_ar(nr + 1)[1] + 1 == sf.fonster_ar(nr)[0], f'fönster {nr} och {nr + 1} ansluter inte')

# Rutkod: genomskinlig utan pollen, klass 1-4, randig (+4) vid kvalitet 2 eller medelfel >= värdet
kolla(sf.ruta_kod(0, 0, 0, 0, 0, 1) == 0, 'ET+ST+OL = 0 ska vara genomskinlig')
kolla(sf.ruta_kod(10, 10, 80, 1, 1, None) == 0, 'kvalitet nodata ska vara genomskinlig')
kolla(sf.ruta_kod(10, 5, 85, 1, 1, 1) == 1, 'bara 15 % träd, säker: klass 1')
kolla(sf.ruta_kod(30, 20, 50, 1, 1, 1) == 3, '50 % träd, säker: klass 3')
kolla(sf.ruta_kod(50, 20, 30, 1, 1, 1) == 4, '70 % träd, säker: klass 4')
kolla(sf.ruta_kod(50, 20, 30, 1, 1, 2) == 8, 'kvalitet 2 ska vara randig (klass 4 + 4)')
kolla(sf.ruta_kod(5, 3, 92, 4, 4, 1) == 5, 'medelfel (8) lika stort som värdet (8) ska vara randigt')
kolla(sf.ruta_kod(5, 3, 92, 3, 4, 1) == 1, 'medelfel (7) mindre än värdet (8) ska vara säkert')
kolla(sf.ruta_kod(0, 0, 100, 0, 0, 1) == 1, 'säkert noll träd (öppen mark, medelfel 0) är klass 1, inte randigt')
kolla(sf.ruta_kod(0, 0, 100, 2, 0, 1) == 5, 'noll träd men medelfel över noll är randigt')

# Små filer: placering, koordinater ur kvalitetsbladet, ruta utanför kartan, tomma värden
with tempfile.TemporaryDirectory() as tmp:
    mapp = Path(tmp)
    (mapp / 'a.csv').write_text('LCGRID_ID,lonDD,latDD,ET,ST,OL\n1,-24.5,74.5,10,5,85\n2,59.5,30.5,60,10,30\n3,#N/A,#N/A,40,20,\n4,#N/A,#N/A,40,20,40\n', encoding='utf-8')
    a = sf.las_andelar(mapp / 'a.csv')
    kolla(a['1'] == (-24.5, 74.5, 10.0, 5.0, 85.0), f'las_andelar: {a["1"]}')
    kolla(a['3'][0] is None and a['3'][4] == 0.0, 'tomt OL ska bli 0 och #N/A koordinater None')
    kv = {'1': (-24.5, 74.5, [1] * 25), '2': (59.5, 30.5, [1] * 25), '3': (0.5, 50.5, [1] * 25)}
    grid, utan, med_data, randiga = sf.rakna_fonster(1, a, {}, kv)
    kolla(len(grid) == sf.HOG and len(grid[0]) == sf.BRED, 'rutnätets storlek')
    kolla(grid[5][140] == 1, f'74,5° N, 24,5° V ska vara rad 5, kolumn 140 och klass 1: {grid[5][140]}')
    kolla(grid[49][sf.BRED - 1] == 4, f'30,5° N, 59,5° Ö (70 % träd) ska vara klass 4: {grid[49][sf.BRED - 1]}')
    kolla(grid[29][165] == 4, f'ruta 3 (60 % träd) ska hämta koordinater (0,5° Ö, 50,5° N) ur kvalitetsbladet: {grid[29][165]}')
    kolla(utan == 1 and med_data == 3 and randiga == 0, f'utan={utan}, med_data={med_data}, randiga={randiga}')
    try:
        sf.rakna_fonster(1, {'9': (61.5, 40.5, 1.0, 1.0, 1.0)}, {}, {})
        fel.append('en ruta utanför kartan ska ge fel')
    except ValueError:
        pass

# PNG: storlek, palett, ränder och samma bytes två gånger
grid = [[0, 1, 4], [5, 8, 2]]
png = sf.rita_png(grid, 12)
b, h, rader = sf.las_png(png)
kolla((b, h) == (36, 24), f'PNG-storlek {b} x {h}')
kolla(rader[0][0] == 0 and rader[0][12] == 1 and rader[0][24] == 4, 'solida rutor ska fylla hela rutan')
kolla(set(rader[r][c] for r in range(12, 24) for c in range(0, 12)) == {0, 5}, 'en randig ruta ska bara ha sin färg och genomskinligt')
kolla(sum(1 for r in range(12, 24) for c in range(0, 12) if rader[r][c] == 5) == 72, 'hälften av bildpunkterna i en randig ruta ska vara färgade')
kolla(png == sf.rita_png(grid, 12), 'samma indata ska ge samma bytes')
try:
    sf.las_png(png[:-1] + b'\x00')
    fel.append('en skadad PNG ska ge fel')
except (ValueError, Exception):
    pass

# Nordamerika (#3799): medelvärde per plats och sedan per ruta, tidsfönstret ur medelåldern, prov utan träd hoppas över, och osäkerhetsregeln
def prov(lon, lat, alder, trad, spridning='1', stor='FALSE'):
    return {'Longitude': str(lon), 'Latitude': str(lat), 'Age_mean [yrs BP]': str(alder), 'forest [mean of cover in %]': str(trad),
            'forest [sd of cover in %]': spridning, 'valid_as_site': stor}


na = sf.sammandrag_nordamerika([prov(-80.1, 47.2, 50, 60), prov(-80.1, 47.2, 99, 80), prov(-80.9, 47.9, 0, 10), prov(-80.1, 47.2, 100, 30),
                                prov(-80.1, 47.2, 20, 'NA'), prov(-80.1, 47.2, 12000, 50), prov(-60.5, 50.5, 20, 90, stor='TRUE')])
kolla(na == [(1, -80.5, 47.5, 40.0, 1.0, 2, 0), (1, -60.5, 50.5, 90.0, 1.0, 1, 1), (2, -80.5, 47.5, 30.0, 1.0, 1, 0)], f'sammandraget: {na}')
grid = [[0] * sf.BRED for _ in range(sf.HOG)]
kolla(sf.lagg_in_nordamerika(grid, [r[1:] for r in na if r[0] == 1]) == (2, 0), 'två platser eller en stor sjö ska vara säkra')
kolla(grid[32][84] == 3 and grid[29][104] == 4, 'rutorna i Nordamerika ligger fel')
grid = [[0] * sf.BRED for _ in range(sf.HOG)]
kolla(sf.lagg_in_nordamerika(grid, [(-80.5, 47.5, 30.0, 1.0, 1, 0), (-70.5, 47.5, 5.0, 6.0, 3, 1)]) == (2, 2), 'en enda liten sjö, eller spridning över värdet, ska vara randig')

# De riktiga filerna
mapp = sf.IN_DIR
kv = sf.las_kvalitet(mapp / 'landclim2-kvalitet.xlsx')
kolla(len(kv) == 414, f'kvalitetsbladet ska ha 414 rutor, har {len(kv)}')
kolla(all(len(v[2]) == 25 for v in kv.values()), 'varje ruta ska ha 25 kvaliteter')
kolla(set(x for v in kv.values() for x in v[2]) == {1, 2, None}, 'kvaliteterna ska vara 1, 2 och nodata')
for nr in range(1, 26):
    a = sf.las_andelar(mapp / f'landclim2-tw{nr:02d}-andel.csv')
    m = sf.las_medelfel(mapp / f'landclim2-tw{nr:02d}-medelfel.csv')
    kolla(len(a) == 420 and set(a) == set(m), f'TW{nr:02d}: rutorna i andel och medelfel ska vara samma 420')
    grid, utan, med_data, randiga = sf.rakna_fonster(nr, a, m, kv)
    kolla(utan == 6, f'TW{nr:02d}: sex rutor saknar koordinater överallt, fick {utan}')
    kolla(100 < med_data < 450 and 0 < randiga < med_data, f'TW{nr:02d}: {med_data} rutor, {randiga} randiga')
    kolla(all(0 <= k <= 8 for rad in grid for k in rad), f'TW{nr:02d}: koderna ska vara 0-8')

# Hela körningen: 25 bilder och fonster.json
with tempfile.TemporaryDirectory() as tmp, tempfile.TemporaryDirectory() as ut:
    import shutil
    for f in [*mapp.glob('landclim2-*'), mapp / sf.NA_FIL]:
        shutil.copy(f, tmp)
    import contextlib, io
    with contextlib.redirect_stdout(io.StringIO()):
        sf.main(['--in', tmp, '--ut', ut, '--faktor', '4'])
    kolla(len(list(Path(ut).glob('skog-forr-*.png'))) == 25, 'ska skriva 25 bilder')
    import json
    d = json.loads((Path(tmp) / 'fonster.json').read_text(encoding='utf-8'))
    kolla(d['ruta'] == list(sf.RUTA) and len(d['fonster']) == 25 and d['fonster'][0]['to'] == 1949, 'fonster.json stämmer inte')
    b, h, _ = sf.las_png((Path(ut) / 'skog-forr-01.png').read_bytes())
    kolla((b, h) == (sf.BRED * 4, sf.HOG * 4), f'bildens storlek {b} x {h}')

if fel:
    print('FEL:')
    for f in fel:
        print(' -', f)
    raise SystemExit(1)
print('skog-forr-test: ok')
