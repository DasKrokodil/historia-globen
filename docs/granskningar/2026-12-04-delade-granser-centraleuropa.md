# Delade gränser, steg 4: Centraleuropa och Östersjön (#1765)

**Datum:** 2026-12-04. **Av:** Claude Code (DasKrokodil). **Bygger på:** [steg 3, Polen–Litauen–Ryssland](2026-12-04-delade-granser-polen-ryssland.md). **Beslut:** [filstorlek, tak på totalen](../beslut/2026-12-04-filstorlek-delade-granser.md) (högst +5 % för `data/empires/` per region).

## Vad som ändrats
Regionen `ryssland-sibirien` i `SHARED_REGIONS` (`tools/riken.py`) får sju grupper till: Preussen, Habsburgska riket, Svenska stormaktsväldet, Konungariket Danmark, Kungariket Ungern, Republiken Venedig och Kyrkostaten. Samma år (1294–1793), samma tolerans (0,15) och samma breddskalning (55°). Regionen behåller sitt nyckelnamn eftersom en grupp bara kan höra till en region och Polen–Litauen redan ingår; den omfattar nu Östeuropa, Östersjön och Centraleuropa.

**Tysk-romerska riket ingår inte.** Det är avsiktligt byggt som ett paraplyrike som innehåller Habsburg, Preussen, Sachsen med flera (`EXTEND` i `tools/riken.py`), så dess överlapp mot dem (till exempel 7 680 kvadratgrader gånger år mot Habsburg) är designen och inte en följd av förenklingen. Det vore fel att "rätta" det.

**Kungariket Frankrike ingår inte.** Filen `data/empires/kungariket-frankrike.json` skiljer sig redan i repot från vad verktyget bygger (handskrivna delar, översatta texter och perioder som Luxemburg pekar på). Ett nytt bygge hade tappat dem; det behöver rättas för sig.

## Mått (Cliopatria v0.2.1; kvadratgrader gånger år, år 1294–1793)

| Par | I Cliopatria | Före | Efter |
|---|---:|---:|---:|
| Preussen och Polsk-litauiska samväldet | 0,2 | 95,6 | 0 |
| Habsburg och Polsk-litauiska samväldet | 0 | 55,4 | 0 |
| Habsburg och Republiken Venedig | 0,6 | 30,3 | 0,5 |
| Preussen och Habsburg | 0 | 11,9 | 1,2 |
| Preussen och Svenska stormaktsväldet | 0 | 6,3 | 0 |
| Svenska stormaktsväldet och Habsburg | 0 | 2,5 | 0 |
| Danmark och Svenska stormaktsväldet | 1,5 | 64,4 | 54,2 |
| Venedig och Ungern | 1,1 | 22,1 | 14,8 |
| Habsburg och Kungariket Frankrike | 0,7 | 19,6 | 26,5 |

Danmark–Sverige: det som finns kvar är 1363, då Cliopatria själv har en gemensam yta (4,3 kvadratgrader, Sverige under medeltiden och Danmark, ritas i båda). Venedig–Ungern: resten ligger före 1294 (1188), utanför regionens år. Habsburg–Frankrike blev något större eftersom Habsburg ritas om medan Frankrike står kvar (se ovan).

## Filstorlek
| | Före | Efter |
|---|---:|---:|
| `data/empires/` totalt | 10 224 346 byte | 10 330 375 byte (+1,0 %) |
| Preussen | 30 757 | 41 428 |
| Habsburgska riket | 80 438 | 119 434 |
| Svenska stormaktsväldet | 90 458 | 97 666 |
| Konungariket Danmark | 103 258 | 115 756 |
| Kungariket Ungern | 19 682 | 27 697 |
| Republiken Venedig | 99 800 | 80 707 |
| Kyrkostaten | 7 896 | 8 718 |

Under taket på 5 %.

## Kontroller
`node --test` 802 gröna (Köpenhamnsproven i `tests/area-lookup.test.mjs` håller med tolerans 0,15), `oversattning --check` och `dela_data --check` rena. Ingen text ändrad: faktarutorna nämner inget överlapp för de nya grupperna.

## Kvar i #1765
- Kungariket Frankrike och Habsburg (se ovan): rätta filens avvikelse först.
- Ryska imperiet i regionen (kräver delning vid 180° för perioden 1778–1782).
- Danmark–Sverige 1363 är Cliopatrias eget överlapp och rörs inte.
