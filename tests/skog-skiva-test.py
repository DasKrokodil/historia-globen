#!/usr/bin/env python3
"""Prov för tools/skog_skiva.py (#3022, #3658). Rutorna, nivåvalet, bakningen och omgångar utan nätverk."""
import json
import sys
from contextlib import redirect_stdout
from io import StringIO
from tempfile import TemporaryDirectory
from unittest import TestCase
from unittest.mock import patch
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'tools'))
import skog_skiva as ss  # noqa: E402

# Rutorna: Ölands ram sträcker sig över 54–57 och 57–60 N, och över 15–18 och 18–21 E (östra kanten 18,059)
assert ss.rutor_for([15.454, 55.701, 18.059, 57.871]) == ['N54E015', 'N54E018', 'N57E015', 'N57E018'], ss.rutor_for([15.454, 55.701, 18.059, 57.871])
assert ss.rutor_for([16, 56, 17, 57]) == ['N54E015'], 'en ruta när ramen ligger inom en ruta'
assert ss.rutor_for([-3.5, -1, 0.5, 1]) == ['S03W006', 'S03W003', 'S03E000', 'N00W006', 'N00W003', 'N00E000'], 'över nollmeridianen och ekvatorn'
assert ss.rutor_for([-80, -60, -78.5, -57]) == ['S60W081'], ss.rutor_for([-80, -60, -78.5, -57])

# Nivåvalet: den grövsta nivån med minst dubbelt så många bildpunkter per grad som skivan; annars den finaste
kat = [{'bredd': 36000}, {'bredd': 18000}, {'bredd': 9000}, {'bredd': 4500}, {'bredd': 2250}, {'bredd': 1125}, {'bredd': 562}]
assert ss.valj_niva(kat, 240) == 4, 'Öland: 240 px/grad ger nivå 4 (750 px/grad)'
assert ss.valj_niva(kat, 60) == 6, 'en stor skiva räcker med den grövsta nivån (187 px/grad)'
assert ss.valj_niva(kat, 60, fin=True) == 5, 'ett stort landskap får nivå 5 i stället för 6'
assert ss.valj_niva(kat, 240, fin=True) == 4, 'små landskap behåller sin finare nivå'
assert ss.valj_niva(kat, 1e6) == 0, 'finare än filen: den finaste nivån'

# Bakningen: skuggningen ligger kvar ovanpå skogen, och utan skog är skivan oförändrad
relief = np.zeros((2, 2, 4), np.uint8)
relief[0, 0] = [120, 100, 80, 100]   # skuggad bildpunkt
relief[0, 1] = [120, 100, 80, 0]     # ingen skuggning
relief[1, 0] = [120, 100, 80, 100]
relief[1, 1] = [0, 0, 0, 0]
andel = np.array([[1.0, 1.0], [0.0, 0.0]], np.float32)
ut = ss.baka(relief, andel)
assert (ut[1] == relief[1]).all(), 'utan skog ändras inget'
assert ut[0, 1, 3] == int(round(ss.STYRKA * 255)), 'ren skog utan skuggning: alfa = styrkan'
assert tuple(ut[0, 1, :3]) == tuple(int(v) for v in ss.GRON), 'ren skog utan skuggning har skogens ton'
assert ut[0, 0, 3] > 200 and ut[0, 0, 1] > ut[0, 0, 0], 'skuggad skog är täckande och grön (grönt över rött)'
assert ut[0, 0, 0] != ut[0, 1, 0], 'skuggningen syns genom skogen'

# Hela kommandot i en tillfällig projektmapp. Inga anrop till ESA.
def prova_omgang():
    def terrang(pid, ram):
        return {'id': 'terrang-' + pid, 'bounds': ram, 'file': 'terrang.webp',
                'width': 1200, 'height': 600, 'from': -99999}

    # Annan ordning i registret än vid tillverkningen. Två lika små ramar sorteras på id.
    terr = [terrang('stor', [0, 0, 4, 2]), terrang('b', [0, 0, 2, 1]),
            terrang('a', [0, 82, 2, 83]), terrang('tom', [1, 0, 2, 0.5]),
            terrang('utanfor', [1, -64, 2, -63.5])]
    doc = {'layers': [{'id': 'terrang', 'slices': terr}, {'id': 'skog', 'slices': []}]}
    with TemporaryDirectory() as mapp, patch.object(ss, 'ROOT', Path(mapp)), \
            patch.object(ss.sv, 'lista_rutor', return_value={'N00E000': 1}) as lista, \
            patch.object(ss, 'trad_andel') as trad:
        lager = ss.ROOT / 'data/bildlager.json'
        prov = ss.ROOT / 'tests/grund-skivor.test.mjs'
        lager.parent.mkdir()
        prov.parent.mkdir()
        lager.write_text(json.dumps(doc), encoding='utf-8')
        prov.write_text('const SKOG = [\n];\n', encoding='utf-8')
        Image.new('RGBA', (1200, 600)).save(ss.ROOT / 'terrang.webp')

        def skivor():
            data = json.loads(lager.read_text(encoding='utf-8'))
            assert data['layers'][0]['slices'] == terr
            return data['layers'][1]['slices']

        def las(ram, w, h, *_):
            assert (w, h) == (800, 400)
            return np.full((h, w), 0.0 if ram == terr[3]['bounds'] else 0.5, np.float32), []

        trad.side_effect = las
        logg = StringIO()
        with redirect_stdout(logg):
            ss.main(['--kvar', '1'])
        assert 'inga träd' in logg.getvalue() and 'utanför ESA' in logg.getvalue()
        assert 'delvis utanför' in logg.getvalue()
        a, = skivor()
        assert a['id'] == 'skog-a' and a['bounds'] == terr[2]['bounds']
        assert set(a['title']) == {'sv', 'en', 'de', 'es', 'fr'}
        assert a['sources'] == [ss.KALLA] and a['review'] == 'source-checked' and 'small' not in a
        fil = ss.ROOT / a['file']
        with Image.open(fil) as bild:
            assert bild.size == (800, 400) and bild.format == 'WEBP'
        assert f'Summa för nya skivor: {fil.stat().st_size} byte (antal: 1)' in logg.getvalue()
        assert not (fil.parent / 'skog-tom.webp').exists()

        def avbryt(ram, *args):
            if ram == terr[0]['bounds']:
                raise ss.sv.Fel('simulerat avbrott')
            return las(ram, *args)

        trad.side_effect = avbryt
        with TestCase().assertRaises(ss.sv.Fel):
            ss.main(['--alla'])
        assert [s['id'] for s in skivor()] == ['skog-b', 'skog-a']
        assert "'skog-b', 'skog-a'" in prov.read_text()
        assert not (fil.parent / 'skog-stor.webp').exists()
        trad.reset_mock()
        trad.side_effect = las
        ss.main(['--alla'])
        assert [s['id'] for s in skivor()] == ['skog-stor', 'skog-b', 'skog-a']
        assert "'skog-stor', 'skog-b', 'skog-a'" in prov.read_text()
        assert [call.args[0] for call in trad.call_args_list] == [terr[3]['bounds'], terr[0]['bounds']]
        assert 'title' not in skivor()[0]

        # En mätning får inte skriva i den riktiga skivlistan eller provlistan.
        innan = lager.read_bytes(), prov.read_bytes()
        ss.main(['--plats', 'a', '--ut', str(ss.ROOT / 'prov')])
        assert (ss.ROOT / 'prov/skog-a.webp').is_file()
        assert innan == (lager.read_bytes(), prov.read_bytes())
        lista.reset_mock()
        ss.main(['--plats', 'stor', 'b', 'a'])
        lista.assert_not_called()
        # Avbrott mellan skrivning av bildlager och provlistan rättas utan ny hämtning.
        prov.write_text('const SKOG = [\n];\n', encoding='utf-8')
        ss.main(['--plats', 'a'])
        assert prov.read_bytes() == innan[1]
        lista.assert_not_called()


assert not ss.rutor_for([0, 82.5, 1, 84])
assert not ss.rutor_for([0, -62, 1, -60])
assert ss.rutor_for([0, -61, 1, -59]) == ['S60E000']
assert ss.rutor_for([0, 82, 1, 85]) == ['N81E000']
with patch.object(ss.sv, 'las_kataloger', return_value=[{'bredd': 6}]), \
        patch.object(ss.sv, 'lasa_niva', return_value=(bytes([10] * 36), (6, 6))):
    nord, _ = ss.trad_andel([0, 81, 3, 84], 6, 6, {'N81E000'}, lambda *args: b'')
    assert not nord[:3].any() and nord[3:].all(), 'inga träd norr om 82,5° N'
prova_omgang()
print('skog-skiva-test: ok')
