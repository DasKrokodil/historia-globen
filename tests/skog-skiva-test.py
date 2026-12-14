#!/usr/bin/env python3
"""Prov för tools/skog_skiva.py (#3022): rutorna som täcker en ram, nivåvalet och att skogen bakas in under reliefens skuggning. Kör: python3 tests/skog-skiva-test.py"""
import sys
from pathlib import Path

import numpy as np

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
print('skog-skiva-test: ok')
