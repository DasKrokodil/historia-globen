# Delade gränser, steg 3: Polen–Litauen–Ryssland (#1765)

**Datum:** 2026-12-04. **Av:** Claude Code (DasKrokodil). **Före:** [steg 2](2026-11-26-delade-granser-steg-2.md). **Beslut:** DasKrokodil 2026-11-26 (steg 2 får byggas region för region); inget nytt beroende.

## Vad som ändrats
Regionen `ryssland-sibirien` i `SHARED_REGIONS` (`tools/riken.py`) får fyra grupper till, Storfurstendömet Litauen, Jagellonska ätten, Polsk-litauiska samväldet och Krimkhanatet, och slutår 1793 i stället för 1600. Då delar Samväldet och Ryska tsardömet en gräns i täckningen. Toleransen är oförändrad (0,15): med 0,18 eller högre faller Köpenhamnsproven i `tests/area-lookup.test.mjs` (#1524) på grund av Kalmarunionen.

Ryska imperiet (polity, 1721–) ingår inte. Perioden 1778–1782 når datumgränsen, och verktyget avbryter då med "kan inte förenklas som en täckning utan att delas vid 180° först". Det ger ett kvarstående överlapp, se nedan.

## Mått (Cliopatria v0.2.1, summa av grannpars gemensamma yta i kvadratgrader gånger år)

| Par | Före | Efter |
|---|---:|---:|
| Ryska tsardömet/imperiet och Polsk-litauiska samväldet | 399,1 (störst 31,4 år 1662) | 81,0 (störst 1,7 år 1721) |
| Ryska tsardömet/imperiet och Jagellonska ätten | 11,4 | 0 |
| Moskvariket och Jagellonska ätten | 26,0 | 0 |
| Moskvariket och Storfurstendömet Litauen | 1,7 | 0 |
| Storfurstendömet Litauen och Novgorod | 31,1 | 0 |
| Jagellonska ätten och Novgorod | 6,0 | 0 |
| Jagellonska ätten och Krimkhanatet | 4,5 | 0 |

Det som finns kvar av Samväldet och Ryssland (81,0) gäller 1721–1793, då Ryska imperiet står utanför regionen: som mest 1,7 kvadratgrader (cirka 13 000 km²) 1721–1751, därefter 0,4–1,0 (geografens kontroll). I Cliopatria är överlappet noll. Resten i de oförändrade paren (till exempel imperiet och Kazakkhanatet 1721, imperiet och Sverige 1709) kommer av samma sak och ligger utanför regionens år eller grupper.

## Filstorlek
Berörda rikesfiler växer från 465 till 693 kB (+49 %), mest `ryska-imperiet.json` (+66 %), `polsk-litauiska-samvaldet.json` (+99 %) och `jagellonska-atten.json` (+126 %). Hela `data/empires/` växer från 9,996 till 10,224 MB (+2,3 %). Det ligger i nivå med steg 2 (+59 % och +37 %), men över det ursprungliga målet på cirka 20 %. Med tolerans 0,25 hade ryska-imperiet bara vuxit +29 %, men Köpenhamnsproven faller.

## Följder i texten
Faktarutan för Polsk-litauiska samväldet nämnde ett överlapp på cirka 31 kvadratgrader 1662–1669. Det är borta; meningen beskriver nu det kvarvarande överlappet 1721–1793 (sv, en, de, es, fr).

## Kvar i #1765
- Ryska imperiet med i regionen kräver att perioden vid datumgränsen delas vid 180° först (punkt 5 i pilotrapporten).
- Fler regioner, till exempel Tyskland och grannarna, Sverige och Östersjön, Osmanska riket och Krimkhanatet.
- Filstorleksmålet (cirka 20 %) är inte nått för de berörda filerna; ett beslut behövs om en tolerans per region ska införas.
