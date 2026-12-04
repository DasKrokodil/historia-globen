# Delade gränser, steg 5: Kungariket Frankrike prövades och drogs tillbaka (#1765)

**Datum:** 2026-12-04. **Av:** Claude Code (DasKrokodil). **Bygger på:** [steg 4](2026-12-04-delade-granser-centraleuropa.md), som lämnade Frankrike utanför.

## Orsaken till att Frankrike stod utanför
Filen `data/empires/kungariket-frankrike.json` gav 6 nya texter utan de, es och fr vid ett nytt bygge: de sex inflytandeposterna "Duchy of Aquitaine" (990–1138) har i verktyget ett svenskt namn (från gruppen `hertigdomet-akvitanien`), men filen och `index.json` hade bara det engelska. Perioderna var oförändrade.

## Vad som ändrats (och behålls)
Namnet "Hertigdömet Akvitanien" på sv, en, de, es och fr (samma som gruppen `hertigdomet-akvitanien` i `index.json`, ordlistan rad 375) står nu på inflytandeposterna i filen och i `index.json`. Inga fakta ändrade, bara att namnet visas på alla språk. Därmed ger ett nytt bygge inte längre avvikelsen i Frankrikes fil.

## Det som prövades och drogs tillbaka
Kungariket Frankrike lades i regionen `ryssland-sibirien`. Överlappet Habsburg–Frankrike sjönk från 26,5 till 0,7 (Cliopatria själv: 0,7) och Venedig–Frankrike till 0, men geografens kontroll visade en regression: med den delade gränsen ligger Luxemburg stad (6,13° Ö, 49,61° N) utanför Frankrike 1683–1690 (avstånd 0,09°, mer än områdesmarginalen 0,05°), medan den förut låg innanför från 1687. `data/platser.json` låter Frankrike gälla för Luxemburg från 1687, och platsen hade därmed inget rike 1687–1690. En delning av perioden vid 1687 hjälpte inte, eftersom det är geometrin som flyttats. Filen växte dessutom +69 %.

Att ändra Luxemburgs spann i `platser.json` vore att flytta en historisk uppgift för att passa förenklingen, och rätt gräns 1687–1690 är därför inte avgjord här.

## Följd
Överlappet Habsburg–Frankrike (26,5 kvadratgrader gånger år 1294–1793, Cliopatria 0,7) står kvar. Det är ungefär 0,1 % av yta gånger år för de två rikena och syns som en smal remsa längs gränsen. Åtgärd som kräver ett eget beslut: ritas Frankrike om inom regionen med Luxemburg som tvingad punkt (till exempel en särskild `SHARED_FIX` för platser), eller godtas överlappet.

## Kvar i #1765
- Habsburg–Frankrike (se ovan).
- Ryska imperiet i regionen (kräver delning vid 180° för perioden 1778–1782).
- Överlapp mot grannar utanför regionerna, gränsen vid kanten 1600, Isle of Man och Norgesväldet/Man (punkt 7).
