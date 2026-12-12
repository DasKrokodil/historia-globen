#!/usr/bin/env python3
"""Prov för tools/hyde_odling.py (#3451, del av #8): odlad mark ur HYDE 3.2.1 som grova rutnät. Inget nätverk och ingen HYDE-data:
själva hämtningen provas mot DANS för hand (se verktygets docstring). Provet gäller

  1. blocksummeringen och klassningen på ett litet påhittat rutnät (NODATA, 5 %-gränsen, den strukna klassen 1-5 %),
  2. längdkodningen av raderna (rundtur och felfall),
  3. urvalet av steg (--kvar och --bara),
  4. de incheckade filerna i data/hyde/: måtten, klassfördelningen, och att summorna per steg stämmer med HYDE:s egna regionsummor
     och med artikelns tabeller (till exempel 145 Mha år 1 och 1 531 Mha år 2000).

Kör: python3 -I tests/hyde-odling-test.py
"""
import importlib.util
import json
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('hyde_odling', ROOT / 'tools' / 'hyde_odling.py')
h = importlib.util.module_from_spec(spec)
spec.loader.exec_module(h)


def check(cond, msg):
    if not cond:
        print('FEL:', msg)
        sys.exit(1)


def asc(rader, nodata=-9999):
    """Ett ESRI ASCII grid som bytes-rader, som open(..., 'rb') ger dem."""
    nr, nc = len(rader), len(rader[0])
    huvud = [f'ncols {nc}', f'nrows {nr}', 'xllcorner -180', 'yllcorner -90', 'cellsize 0.0833333', f'NODATA_value {nodata}']
    return [(r + '\n').encode() for r in huvud + [' '.join(str(v) for v in rad) for rad in rader]]


def main():
    # 1. Blocksummering: ett rutnät på 12 x 12 delas i fyra block om 6 x 6
    rad_noll = [0] * 12
    rutnat = [list(rad_noll) for _ in range(12)]
    for i in range(6):
        for j in range(6):
            rutnat[i][j] = 1.5            # övre vänstra blocket: 36 * 1,5 = 54 km²
    rutnat[0][6] = 10.25                   # övre högra blocket: 10,25 km²
    rutnat[7][1] = -9999                   # NODATA räknas som 0
    rutnat[8][8] = 4                       # nedre högra blocket: 4 km²
    huvud, total, block = h.las_asc_block(asc(rutnat))
    check(huvud['ncols'] == 12 and huvud['nrows'] == 12, f'huvudet läses: {huvud}')
    check(block == [[54.0, 10.25], [0.0, 4.0]], f'blocksummor: {block}')
    check(abs(total - 68.25) < 1e-9, f'totalsumman räknar NODATA som 0: {total}')
    for fel_rutnat, namn in (([[1] * 12 for _ in range(11)] + [[1] * 11], 'kort rad'), ([[1] * 7 for _ in range(7)], 'går inte att dela')):
        try:
            h.las_asc_block(asc(fel_rutnat))
            check(False, f'{namn}: ska ge ValueError')
        except ValueError:
            pass
    try:
        h.las_asc_block(asc([[-5] + [0] * 5] * 6))
        check(False, 'ett negativt värde som inte är NODATA ska ge ValueError')
    except ValueError:
        pass

    # Klassgränserna: 5 %, 20 % och 50 %; under 5 % är klass 0, och rutor med 1-5 % räknas som struken klass
    check([h.klass_for(a) for a in (0, 0.0499, 0.05, 0.1999, 0.2, 0.4999, 0.5, 1.0)] == [0, 0, 1, 1, 2, 2, 3, 3], 'klass_for: gränserna')
    yta = [[100.0, 100.0], [100.0, 0.0]]
    klasser, strukna = h.klassa([[3.0, 5.0], [60.0, 7.0]], yta)
    check(klasser == [[0, 1], [3, 0]], f'klassa: {klasser}')
    check(strukna == 1, f'klassa: en ruta med 3 % är struken ({strukna}); en ruta utan yta (hav) är klass 0 och inte struken')
    check(h.rutor_per_klass(klasser) == [2, 1, 0, 1], 'rutor_per_klass')

    # 2. Längdkodningen
    rad = [0, 0, 0, 2, 2, 1, 0, 3, 3, 3]
    kodad = h.kodar_rader([rad])
    check(kodad == ['0*3 2*2 1*1 0*1 3*3'], f'kodar_rader: {kodad}')
    check(h.avkodar_rader(kodad, bredd=10) == [rad], 'avkodar_rader: rundtur')
    for dalig, namn in (('0*5', 'fel bredd'), ('0*10 x', 'ogiltig följd'), ('4*10', 'klass utanför 0-3'), ('0*0 1*10', 'längd noll')):
        try:
            h.avkodar_rader([dalig], bredd=10)
            check(False, f'avkodar_rader: {namn} ska ge ValueError')
        except ValueError:
            pass

    # 3. Urval av steg
    namn = [n for n, _, _ in h.STEG]
    check(namn == ['4000BC', '0AD', '1000AD', '1500AD', '1800AD', '1900AD', '1950AD', '2000AD'], f'stegen enligt beslutet 2026-12-02: {namn}')
    check('8000BC' not in namn, 'inget steg för 8000 f.Kr. (beslutet 2026-12-02, punkt 3)')
    check([a for _, _, a in h.STEG][:2] == [-3999, 1], 'astronomiska år: 4000 f.Kr. = -3999, HYDE:s 0AD = år 1')
    check(set(h.ARTIKEL_MHA) == set(namn), 'artikelvärde för varje steg')
    check(h.steg_val() == h.STEG, 'utan val: alla steg')
    check([n for n, _, _ in h.steg_val(bara=['2000AD', '4000BC'])] == ['4000BC', '2000AD'], '--bara: i STEG:s ordning')
    try:
        h.steg_val(bara=['8000BC'])
        check(False, '--bara med ett okänt steg ska ge ValueError')
    except ValueError as e:
        check('8000BC' in str(e), f'felet nämner steget: {e}')
    with tempfile.TemporaryDirectory() as tmp:
        ut = Path(tmp)
        check(h.steg_val(kvar=True, ut=ut) == h.STEG, '--kvar utan filer: alla steg')
        (ut / 'odling-0AD.json').write_text('{}', encoding='utf-8')
        (ut / 'odling-2000AD.json').write_text('{}', encoding='utf-8')
        check([n for n, _, _ in h.steg_val(kvar=True, ut=ut)] == ['4000BC', '1000AD', '1500AD', '1800AD', '1900AD', '1950AD'], '--kvar: bara de som saknas')
        check([n for n, _, _ in h.steg_val(bara=['0AD'], kvar=True, ut=ut)] == ['0AD'], '--bara går före --kvar')
    check(h.sla_ihop([{'steg': '0AD', 'v': 1}, {'steg': '9999', 'v': 1}], [{'steg': '2000AD', 'v': 2}, {'steg': '0AD', 'v': 2}])
          == [{'steg': '0AD', 'v': 2}, {'steg': '2000AD', 'v': 2}], 'sla_ihop')

    # Artikeljämförelsen: avrundat till hela Mha, med marginal 0,05
    check(h.jamfor_med_artikel('0AD', 145.1)[3] and h.jamfor_med_artikel('2000AD', 1531.2)[3], 'jamfor_med_artikel: stämmer')
    check(not h.jamfor_med_artikel('0AD', 150.0)[3], 'jamfor_med_artikel: 150 Mha mot 145 stämmer inte')
    check(h.jamfor_med_artikel('0AD', 150.0)[2] == 5.0, 'jamfor_med_artikel: avvikelsen redovisas')

    # 4. De incheckade filerna
    mapp = ROOT / 'data' / 'hyde'
    fel, rader = h.kontrollera(mapp)
    check(not fel, 'data/hyde: ' + '; '.join(fel))
    check(h.steg_val(kvar=True, ut=mapp) == [], 'data/hyde saknar steg som --kvar skulle ta')
    summor = json.loads((mapp / h.SUMMOR).read_text(encoding='utf-8'))
    per = {r['steg']: r for r in summor['steg']}
    check(abs(per['0AD']['summa_Mha'] - 145.1) < 0.05, f"1 e.Kr.: 145 Mha enligt artikeln, {per['0AD']['summa_Mha']}")
    check(abs(per['2000AD']['summa_Mha'] - 1531.2) < 0.05, f"2000: 1 531 Mha enligt artikeln, {per['2000AD']['summa_Mha']}")
    check(all(r['stammer'] for r in summor['steg']), 'alla steg stämmer mot artikelns tabeller')
    check(all(r['hyde_regionsumma_total_Mha'] is not None for r in summor['steg']), 'HYDE:s egna regionsummor finns för varje steg')
    sov = [per[n]['summa_Mha'] for n in namn]
    check(sov == sorted(sov), f'odlad mark växer med tiden: {sov}')
    for n in namn:
        d = json.loads((mapp / h.namn_pa(n)).read_text(encoding='utf-8'))
        check(d['kalla'] == h.KALLA_ID and d['variabel'] == 'cropland' and (d['bredd'], d['hojd']) == (720, 360), f'{n}: huvudfälten')
        check(d['rutor_per_klass'][0] > 200000, f'{n}: de flesta rutor är klass 0 (hav, öken, is, lite eller ingen odling)')
        check(sum(d['rutor_per_klass']) == 720 * 360, f'{n}: alla rutor räknas')
    # 5. Bilderna till bildlagret (#3452): rutnätet ritas om till PNG, rutorna blir 3 x 3 bildpunkter och klass 0 är genomskinlig
    liten = [[0, 1, 2, 3], [3, 2, 1, 0]]
    b, hh, pal, alfa, bild = h.las_png(h.rita_png(liten, faktor=2))
    check((b, hh) == (8, 4), f'rita_png: måtten {(b, hh)}')
    check(pal[1:] == [h.BILD_FARGER[1], h.BILD_FARGER[2], h.BILD_FARGER[3]] and alfa == [0, 255, 255, 255], f'rita_png: palett och alfa {pal} {alfa}')
    check(bild == [[0, 0, 1, 1, 2, 2, 3, 3]] * 2 + [[3, 3, 2, 2, 1, 1, 0, 0]] * 2, f'rita_png: bildpunkterna {bild}')
    check(h.rita_png(liten) == h.rita_png(liten), 'rita_png: samma indata ger samma bytes')
    check(h.bildnamn('4000BC') == 'odlad-mark-4000bc.png' and h.bildnamn('0AD') == 'odlad-mark-0ad.png', 'bildnamn')
    for n in namn:
        grid = h.avkodar_rader(json.loads((mapp / h.namn_pa(n)).read_text(encoding='utf-8'))['rader'])
        fil = ROOT / h.BILD_MAPP / h.bildnamn(n)
        check(fil.is_file(), f'{fil} saknas: kör python3 -I tools/hyde_odling.py bilder')
        check(fil.read_bytes() == h.rita_png(grid), f'{fil.name} är inte ritad ur data/hyde/odling-{n}.json (kör bilder igen)')
    # Färgerna i bilden är samma som i css/style.css (teckenförklaringen); kontrasten mot landet provas i tests/odlad-mark.test.mjs
    css = (ROOT / 'css' / 'style.css').read_text(encoding='utf-8')
    import re
    for k in (1, 2, 3):
        hexv = re.search(rf'--odling-{k}:\s*#([0-9a-fA-F]{{6}})', css).group(1)
        check(tuple(int(hexv[i:i + 2], 16) for i in (0, 2, 4)) == h.BILD_FARGER[k], f'--odling-{k} i css/style.css är inte samma som bildens färg')
    # Källposterna finns, med båda licenserna och anteckningen "Källorna skiljer sig"
    ks = {s['id']: s for s in json.loads((ROOT / 'data' / 'sources.json').read_text(encoding='utf-8'))['sources']}
    k = ks.get(h.KALLA_ID)
    check(k is not None, f'källan {h.KALLA_ID} saknas i data/sources.json')
    check('CC0' in k['license'] and 'CC BY 3.0' in k['license'], f"källposten ska ange båda licenserna: {k['license']}")
    check('Källorna skiljer sig' in k.get('note', ''), 'källposten ska säga "Källorna skiljer sig"')
    check('klein-goldewijk-2017-essd' in ks and ks['klein-goldewijk-2017-essd']['license'] == 'CC BY 3.0', 'artikelns källpost')
    print('hyde-odling-test: ok')


if __name__ == '__main__':
    main()
