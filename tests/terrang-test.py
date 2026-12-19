#!/usr/bin/env python3
"""Prov för --kvar och --visa-kvar i tools/terrang.py (#3018). Inget nätverk och ingen reliefbild: bara urvalet av platser,
varningen för delvis överlapp och att --visa-kvar och felanropen avslutas innan något hämtas."""
import contextlib
import importlib.util
import io
import json
import sys
import tempfile
from pathlib import Path
from unittest.mock import patch

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('terrang', ROOT / 'tools' / 'terrang.py')
t = importlib.util.module_from_spec(spec)
spec.loader.exec_module(t)


def check(cond, msg):
    if not cond:
        print('FEL:', msg)
        sys.exit(1)


def plats(pid, w, s, e, n, typ='country'):
    """En plats med en kvadratisk gräns [väst, syd, öst, nord] i grader (nära ekvatorn: marginalen räknas i grader)."""
    return {'id': pid, 'type': typ, 'boundary': {'geometry': {'type': 'MultiPolygon',
                                                               'coordinates': [[[[w, s], [e, s], [e, n], [w, n], [w, s]]]]}}}


def main():
    # Marginalen (0,5 av längsta sidan åt varje håll, #3018) gör ramen 2 L för en gräns på L grader (vid ekvatorn, där cos är 1)
    places = {p['id']: p for p in [
        plats('liten', 0, 0, 2, 2),             # ram cirka 3,2°: under 5
        plats('fem', 10, 0, 13.2, 3.2),         # cirka 5,1°
        plats('sex', 20, 0, 24, 4, 'landskap'), # cirka 6,4°
        plats('tio', 30, 0, 36, 6),             # cirka 9,6°
        plats('stor', 50, 0, 60, 10),           # ram cirka 20°: över 15 men under 45, landet är 10° (får platsens karta)
        plats('enorm', 70, 0, 90, 20),          # landet är 20°: över 15 grader på marken, får globflyget och ingen skiva
    ]}
    kvar = t.kvar_platser(places, set(), antal=None)
    check([i for i, _ in kvar] == ['fem', 'sex', 'tio', 'stor'], f'kvar: bara ramar på 5–45 grader och platser under 15 grader på marken, minst först: {kvar}')
    check([i for i, _ in t.kvar_platser(places, set(), antal=2)] == ['fem', 'sex'], 'kvar: antal begränsar omgången')
    check([i for i, _ in t.kvar_platser(places, {'fem'}, antal=None)] == ['sex', 'tio', 'stor'], 'kvar: de som har terräng räknas bort')
    check([i for i, _ in t.kvar_platser(places, set(), antal=None, typ='country')] == ['fem', 'tio', 'stor'], 'kvar: --typ')
    check(t.kvar_platser(places, {'fem', 'sex', 'tio', 'stor'}, antal=None) == [], 'kvar: tomt när allt är gjort')
    check([i for i, _ in t.kvar_platser({**places, 'utan': {'id': 'utan', 'type': 'country'}}, set(), antal=None)] == ['fem', 'sex', 'tio', 'stor'],
          'kvar: en plats utan gräns hoppas över')
    check(all(5 <= s <= 45 for _, s in kvar), 'kvar: spannet anges i grader')
    # Valbar nedre gräns (#3668) utan att ändra intervallet för den vanliga kön.
    liten = t.langsta_sida(t.ram(places['liten'], 'liten'))
    check(t.kvar_platser(places, set(), 1, min_grader=liten) == [('liten', liten)], 'exakt på nedre gränsen')
    check(t.kvar_platser(places, set(), 1, min_grader=liten + 0.01) == kvar[:1], 'strax under gränsen')
    check(t.kvar_platser(places, {'liten'}, 1, min_grader=0) == kvar[:1], 'redan gjord liten skiva')
    # En ram som sticker ut över datumlinjen klipps vid 180° (#4015); en plats som själv korsar linjen (Aotearoa) hoppas över
    dl = {**places, 'ö': plats('ö', 176, 0, 179.9, 3.9), 'ö2': plats('ö2', -179.9, 0, -176, 3.9)}
    fr_o, fr_o2 = t.ram(dl['ö'], 'ö'), t.ram(dl['ö2'], 'ö2')
    check(fr_o[2] == 180.0 and fr_o[0] < 176 and fr_o2[0] == -180.0 and fr_o2[2] > -176, f'ram: klippt vid ±180: {fr_o} {fr_o2}')
    check(not t.over_datumlinjen(fr_o) and not t.over_datumlinjen(fr_o2) and 'ö' in [i for i, _ in t.kvar_platser(dl, set(), antal=None)], 'kvar: klippta ramar byggs')
    korsar = plats('korsar', 176, 0, 179.9, 3.9)
    korsar['boundary']['geometry']['coordinates'].append([[[-179.9, 0], [-176, 0], [-176, 3.9], [-179.9, 3.9], [-179.9, 0]]])
    dl['korsar'] = korsar
    check(t.over_datumlinjen(t.ram(korsar, 'korsar')), 'ram: en plats som själv korsar datumlinjen ger en ram över 180')
    check(t.over_datumlinjen([174.0, -11.0, 181.8, -3.8]) and not t.over_datumlinjen([-90.6, 14.6, -86.4, 19.8]), 'over_datumlinjen')
    check('korsar' not in [i for i, _ in t.kvar_platser(dl, set(), antal=None)], 'kvar: platser som korsar datumlinjen hoppas över (de får globflyget i alla fall)')
    # Australien (#4015): ramen ur fastlandet och Tasmanien, inte hela gränsen med Macquarieön
    aus = t.ram(places['stor'], 'australien')
    check(aus == [109.636, -46.612, 156.964, -7.088] and t.size_for(aus)[0] >= 25, f'RUTA: Australiens ram ger minst 25 px/grad: {aus}')
    check(t.markstorlek(places['stor']) < 15 < t.markstorlek(places['enorm']), 'markstorlek: landets ruta på marken avgör om platsen får platsens karta')

    # Terrängfilerna som redan finns: -small räknas inte som en egen plats
    with tempfile.TemporaryDirectory() as tmp:
        for namn in ('terrang-a.webp', 'terrang-a-small.webp', 'terrang-b-c.webp', 'annan-d.webp'):
            (Path(tmp) / namn).write_bytes(b'x')
        check(t.har_terrang(tmp) == {'a', 'b-c'}, f'har_terrang: {t.har_terrang(tmp)}')

    # Bara identiska rutor är fel (beslut 2026-12-11): nästlade, delvis överlappande och isärliggande rutor är tillåtna
    yttre, inre = [0, 0, 10, 10], [2, 2, 5, 5]
    check(not t.delvis(inre, yttre) and not t.delvis(yttre, inre), 'delvis: nästlade rutor är tillåtna')
    check(not t.delvis([0, 0, 3, 3], [2, 2, 5, 5]) and t.delvis(yttre, yttre), 'delvis: delvis överlapp är tillåtet, identiska rutor är fel')
    par = t.overlappar({'a': [0, 0, 3, 3], 'b': [2, 2, 5, 5], 'f': [0, 0, 3, 3]}, {'c': [2.5, 2.5, 4, 4], 'd': [10, 10, 11, 11], 'e': [0, 0, 3, 3]})
    check(par == [('a', 'f'), ('a', 'e'), ('f', 'e')], f'overlappar: bara identiska rutor, nya mot varandra och mot befintliga: {par}')
    check(t.overlappar({'a': [0, 0, 3, 3]}, {'a': [0, 0, 3, 3]}) == [], 'overlappar: en skiva som görs om jämförs inte med sig själv')

    # Rutorna ur data/bildlager.json
    with tempfile.TemporaryDirectory() as tmp:
        f = Path(tmp) / 'bildlager.json'
        f.write_text(json.dumps({'layers': [{'id': 'annat', 'slices': []}, {'id': 'terrang', 'slices': [
            {'id': 'terrang-oland', 'bounds': [1, 2, 3, 4]}, {'id': 'terrang-utan'}]}]}), encoding='utf-8')
        check(t.befintliga_rutor(f) == {'oland': [1, 2, 3, 4]}, 'befintliga_rutor: id utan terrang- och skivor utan bounds')
    check(set(t.befintliga_rutor()) >= {'oland', 'polen'}, 'befintliga_rutor: läser den riktiga filen')

    # Kommandoraden: --visa-kvar och felanropen avslutas utan nedladdning (open_relief anropas inte)
    def kor(*argv):
        gammal = sys.argv
        sys.argv = ['terrang.py', *argv]
        ut = io.StringIO()
        try:
            with contextlib.redirect_stdout(ut), contextlib.redirect_stderr(io.StringIO()):
                t.main()
            return 0, ut.getvalue()
        except SystemExit as e:
            return e.code, ut.getvalue()
        finally:
            sys.argv = gammal
    t.open_relief = lambda *_: (_ for _ in ()).throw(AssertionError('reliefbilden ska inte hämtas'))
    # Provet ska inte bero på hur många skivor som redan finns i images/karta/ (när allt är gjort återstår inget): två skivor låtsas finnas
    t.har_terrang = lambda out=None: {'oland', 'polen'}
    kod, ut = kor('--visa-kvar')
    check(kod == 0 and 'saknar terräng' in ut and 'Nästa omgång' in ut, f'visa-kvar: {kod} {ut[:200]}')
    check('oland' not in ut.split('\n', 1)[1] and 'polen' not in ut.split('\n', 1)[1], 'visa-kvar: de som har terräng står inte med')
    kod, _ = kor('--kvar', '2', '--plats', 'oland')
    check(kod == 2, f'--kvar och --plats ska ge användarfel, fick {kod}')
    kod, _ = kor('--kvar', '1', '--push', 'felaktigt namn')
    check(kod == 2, f'--push med ogiltigt namn ska ge användarfel före nedladdningen, fick {kod}')

    # Prova båda kommandona med ett styrt urval. Ingen relief eller landmask får hämtas.
    with tempfile.TemporaryDirectory() as tmp, patch.object(t, 'ROOT', Path(tmp)), \
            patch.object(t, 'OUT', Path(tmp) / 'ut'), patch.object(t, 'har_terrang', return_value=set()), \
            patch.object(t, 'fetch', side_effect=AssertionError('inget nätverk i provet')):
        (t.ROOT / 'data').mkdir()
        datum = plats('datum', 179, 0, 179.99, 1)
        datum['boundary']['geometry']['coordinates'].append([[[-179.9, 0], [-179, 0], [-179, 1], [-179.9, 1], [-179.9, 0]]])
        prov = [places['liten'], places['fem'], datum]
        (t.ROOT / 'data/platser.json').write_text(json.dumps({'places': prov}), encoding='utf-8')
        kod, ut = kor('--visa-kvar')
        check(kod == 0 and '  liten' not in ut and '  fem' in ut, 'standardgränsen är fortfarande fem')
        kod, ut = kor('--visa-kvar', '--min-grader', '0', '--hojd')
        check(kod == 0 and '2 platser' in ut and ut.index('  liten') < ut.index('  fem'), 'visa även små ramar')
        check('Hoppar över datum' not in ut and '--min-grader 0 --hojd' in ut, 'platser som korsar datumlinjen listas inte (globflyg), och nästa kommando')
        for fel in ('-1', '46', 'nan', 'inf'):
            check(kor('--visa-kvar', '--min-grader', fel)[0] == 2, f'ogiltig gräns {fel}')
        check(kor('--min-grader', '0')[0] == 2, 'gränsen kräver en kö')
        check(kor('--kvar', '2', '--min-grader', '44')[0] == 0, 'tom kö kräver ingen nedladdning')
        fr = t.ram(places['liten'], 'liten')
        with patch.object(t, 'land_polygons', return_value=[]), \
                patch.object(t, 'hojd_gray', return_value=np.full((2, 2), t.FLAT)) as hojd, \
                patch.object(t, 'land_mask', return_value=np.zeros((2, 2))), patch.object(t, 'save') as spara:
            kod, ut = kor('--kvar', '1', '--min-grader', '0', '--hojd')
            check(kod == 0 and 'liten: hoppas över' in ut, 'tom skiva hoppas över')
            hojd.assert_called_once_with(fr, None)
            spara.assert_not_called()

        # Kontrollera också hemkommandots mått, kvalitet och manifest utan bildhämtning eller git.
        with patch.object(t, 'land_polygons', return_value=[]), \
                patch.object(t, 'hojd_gray', return_value=np.full((2, 2), t.FLAT - 10)), \
                patch.object(t, 'land_mask', return_value=np.ones((2, 2))), \
                patch.object(t, 'hamta_lokalt_modul') as lokalt, patch.object(t, 'save', wraps=t.save) as spara:
            kod, ut = kor('--kvar', '1', '--min-grader', '0', '--hojd', '--push', 'terrang-sma')
            mapp = t.ROOT / 'inkommande/terrang-sma'
            check(kod == 0 and 'liten:' in ut, 'hemkommandot väljer minsta ramen')
            spara.assert_called_once()
            check(spara.call_args.kwargs['quality'] == 70, 'små skivor använder WebP-kvalitet 70')
            data = json.loads((mapp / 'terrang.json').read_text(encoding='utf-8'))
            post, = data['skivor']
            check(data['kalla'] == 'gebco-2026' and post['bounds'] == fr and 'small' not in post, 'en GEBCO-skiva')
            check(max(post['width'], post['height']) == 800, '800 bildpunkter på längsta sidan')
            lokalt.return_value.push.assert_called_once_with(mapp, 'terrang-sma')

    # Manifestet för --push: skivornas bounds och filer, så att agenten kan skriva raderna i data/bildlager.json
    with tempfile.TemporaryDirectory() as tmp:
        a, b = Path(tmp) / 'terrang-x.webp', Path(tmp) / 'terrang-x-small.webp'
        a.write_bytes(b'1' * 10)
        b.write_bytes(b'2' * 4)
        post = {'id': 'x', 'bounds': [1, 2, 3, 4], 'synlig': 0.5, **t.skivfil(a, 100, 50), 'small': t.skivfil(b, 80, 40)}
        d = t.skriv_manifest(Path(tmp) / 'ut', [post], idag='2026-12-11')
        lagrad = json.loads((Path(tmp) / 'ut' / 'terrang.json').read_text(encoding='utf-8'))
        check(lagrad == d and d['schema'] == 'historia-globen/terrang-inkommande@1' and d['skivor'][0]['small'] ==
              {'file': 'terrang-x-small.webp', 'width': 80, 'height': 40, 'bytes': 4} and d['skivor'][0]['bytes'] == 10,
              f'manifest: {d}')

    # Höjdläget (#3019): GEBCO_2026 via OPeNDAP. Inget nätverk: bara indexeringen, tolkningen av svaret och skuggningen.
    check(t.gebco_index([-180, -90, -179.5, -89.5]) == (0, 121, 0, 121), f'cellindex vid hörnet: {t.gebco_index([-180, -90, -179.5, -89.5])}')
    r0, r1, c0, c1 = t.gebco_index([11.388, 54.748, 15.652, 57.13])
    check(c0 / 240 - 180 <= 11.388 and c1 / 240 - 180 >= 15.652 and r0 / 240 - 90 <= 54.748 and r1 / 240 - 90 >= 57.13, 'cellerna täcker ramen')
    svar = 'Dataset {\n}\n---------\nelevation.elevation[2][3]\n[0], -3, 4, 5\n[1], 6, 7, -8\n\nelevation.lat[2]\n1, 2\n'
    z = t.gebco_parse(svar, 2, 3)
    check(z.tolist() == [[-3, 4, 5], [6, 7, -8]], f'tolkningen av .ascii: {z}')
    plan = np.zeros((20, 20))
    check(abs(t.hillshade(plan, 56.0).max() - t.hillshade(plan, 56.0).min()) < 1e-6 and abs(t.hillshade(plan, 56.0)[5, 5] - 0.7071) < 1e-3, 'platt mark ger sin(45°)')
    ramp = np.tile(np.arange(20, dtype=float) * 40, (20, 1))   # stiger åt öster: sluttningen vetter åt väst, mot ljuset från nordväst
    check(t.hillshade(ramp, 56.0)[10, 10] > t.hillshade(plan, 56.0)[10, 10], 'sluttning mot ljuset blir ljusare än platt mark')
    check(t.hillshade(ramp[:, ::-1], 56.0)[10, 10] < t.hillshade(plan, 56.0)[10, 10], 'sluttning från ljuset blir mörkare än platt mark')
    check(t.hillshade(np.full((9, 9), -500.0), 56.0).min() == t.hillshade(plan[:9, :9], 56.0).min(), 'havsbotten klipps till 0')
    rem = t.gebco_remsor(1000, 4000, 1_000_000)   # 250 rader per remsa
    check(rem == [(0, 250), (250, 500), (500, 750), (750, 1000)], f'remsor: {rem}')
    rem = t.gebco_remsor(10, 4000, 1_000_000)
    check(rem == [(0, 10)], f'en liten ram är en remsa: {rem}')
    rem = t.gebco_remsor(7, 5_000_000, 1_000_000)  # en rad är större än taket: en rad per remsa
    check(rem == [(i, i + 1) for i in range(7)], f'en rad per remsa: {rem}')
    rem = t.gebco_remsor(1003, 3000, 1_000_000)
    check(rem[0][0] == 0 and rem[-1][1] == 1003 and all(a[1] == b[0] for a, b in zip(rem, rem[1:])), f'remsorna täcker raderna utan hål: {rem}')
    ppd, w, h = t.size_for([11.388, 54.748, 15.652, 57.13], t.GEBCO_PPD)
    check(ppd == 240 and (w, h) == (1023, 572), f'GEBCO: högst källans egen upplösning: {ppd} {w} {h}')
    check(t.size_for([-3.5, 48.5, 38.8, 75.9], t.GEBCO_PPD)[0] < 240, 'stora ramar begränsas av LONG_SIDE')
    check(t.size_for([0, 0, 10, 10])[0] == 120.0, 'Natural Earth: högst tre gånger källan (oförändrat)')
    # --registrera (#3668): rader i bildlager och provlistan för skivor som saknar rad; idempotent
    from PIL import Image
    with tempfile.TemporaryDirectory() as tmp:
        tmp = Path(tmp)
        out = tmp / 'karta'
        out.mkdir()
        Image.new('RGBA', (30, 20)).save(out / 'terrang-liten.webp')
        Image.new('RGBA', (60, 40)).save(out / 'terrang-fem.webp')
        Image.new('RGBA', (30, 20)).save(out / 'terrang-fem-small.webp')
        Image.new('RGBA', (30, 20)).save(out / 'terrang-redan.webp')
        lager = tmp / 'bildlager.json'
        lager.write_text('{\n  "layers": [\n    {\n      "id": "terrang",\n      "slices": [\n        {\n          "id": "terrang-redan"\n        }\n      ]\n    },\n    {\n      "id": "skog",\n      "slices": []\n    }\n  ]\n}\n', encoding='utf-8')
        prov = tmp / 'prov.mjs'
        prov.write_text("const TERRANG_SMA = [\n  'terrang-a',\n];\n  assert.ok(slices.length >= 5);\n", encoding='utf-8')
        nya = t.registrera(places, True, lager, prov, out)
        check(nya == ['terrang-fem', 'terrang-liten'], f'registrera: nya id i ordning {nya}')
        rader = {x['id']: x for x in json.loads(lager.read_text(encoding='utf-8'))['layers'][0]['slices']}
        check(set(rader) == {'terrang-redan', 'terrang-fem', 'terrang-liten'}, 'registrera: raden för redan finns kvar, två nya')
        r = rader['terrang-fem']
        check(r['width'] == 60 and r['height'] == 40 and r['small'] == {'file': 'images/karta/terrang-fem-small.webp', 'width': 30, 'height': 20}
              and r['sources'] == ['gebco-2026'] and r['bounds'] == t.ram(places['fem'], 'fem') and r['review'] == 'source-checked', f'registrera: raden {r}')
        check('small' not in rader['terrang-liten'], 'registrera: ingen small utan fil')
        check("'terrang-fem', 'terrang-liten'," in prov.read_text(encoding='utf-8') and 'slices.length >= 3' in prov.read_text(encoding='utf-8'), 'registrera: provlistan och antalet')
        check(json.loads(lager.read_text(encoding='utf-8'))['layers'][1]['id'] == 'skog', 'registrera: skogsraden orörd')
        check(t.registrera(places, True, lager, prov, out) == [], 'registrera: idempotent')
        Image.new('RGBA', (30, 20)).save(out / 'terrang-sex.webp')
        Image.new('RGBA', (30, 20)).save(out / 'terrang-tio.webp')
        check(t.registrera(places, False, lager, prov, out, ids={'sex'}) == ['terrang-sex'], 'registrera: ids begränsar')
        rad = {x['id']: x for x in json.loads(lager.read_text(encoding='utf-8'))['layers'][0]['slices']}
        check(rad['terrang-sex']['sources'] == ['natural-earth-relief'] and 'terrang-tio' not in rad, 'registrera: källan följer --hojd')
    print('terrang-test: ok')


if __name__ == '__main__':
    main()
