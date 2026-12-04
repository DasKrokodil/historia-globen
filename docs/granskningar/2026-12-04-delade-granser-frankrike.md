# Delade gränser, steg 5: Kungariket Frankrike (#1765)

**Datum:** 2026-12-04. **Av:** Claude Code (DasKrokodil). **Bygger på:** [steg 4, Centraleuropa och Östersjön](2026-12-04-delade-granser-centraleuropa.md), som lämnade Frankrike utanför.

## Orsaken till att Frankrike stod utanför
Filen `data/empires/kungariket-frankrike.json` gav 6 nya texter utan de, es och fr vid ett nytt bygge: de sex inflytandeposterna "Duchy of Aquitaine" (990–1138) har i verktyget ett svenskt namn (från gruppen `hertigdomet-akvitanien`), men filen och `index.json` hade bara det engelska. Perioderna var oförändrade.

## Vad som ändrats
- Namnet "Hertigdömet Akvitanien" på sv, en, de, es och fr (samma som gruppen `hertigdomet-akvitanien` i `index.json`) står nu på inflytandeposterna i filen och i `index.json`. Inga fakta ändrade, bara att namnet visas på alla språk.
- `kungariket-frankrike` ingår i regionen `ryssland-sibirien` (`tools/riken.py`).
- Perioden 1687 får en delning (`splits`): med den delade gränsen slogs 1683–1686 och 1687–1690 ihop, men Luxemburgs plats i `data/platser.json` börjar Frankrike 1687 (och Spanien slutar 1686). Delningen behåller de gränserna utan att `platser.json` ändras.

## Mått (kvadratgrader gånger år, 1294–1793)
| Par | Före | Efter |
|---|---:|---:|
| Habsburg och Kungariket Frankrike | 19,6 (26,5 efter steg 4) | 0,7 (Cliopatria själv: 0,7) |
| Venedig och Kungariket Frankrike | 3,6 | 0 |

Filstorlek: `kungariket-frankrike.json` 62 970 till 106 289 byte (+69 %). `data/empires/` totalt 10 330 375 till 10 384 481 byte (+0,5 % mot steg 4, +1,6 % mot före steg 3), alltså under taket på 5 % per region ([beslutet 2026-12-04](../beslut/2026-12-04-filstorlek-delade-granser.md)). Preussen, Habsburg och Venedig ritas om något (+3 %, +6 %, +3 %) eftersom de gränsar mot Frankrike.

## Kvar i #1765
- Ryska imperiet i regionen (kräver delning vid 180° för perioden 1778–1782).
- Överlapp mot grannar utanför regionerna, gränsen vid kanten 1600, Isle of Man och Norgesväldet/Man (punkt 7).
