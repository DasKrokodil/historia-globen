# Personer: urvalet om 100 godkänns enligt rekommendationerna (#2643, del av #161)

**Datum:** 2026-12-09

## Beslut
DasKrokodil svarade "Gör som rekommenderat" på de nio frågorna (utom fråga 6, se nedan) i [personurval.md](../utkast/issue-2643/personurval.md) (pull request #3107). Alltså:

1. **Tröskel 260 poäng** (steg A, 60 personer).
2. **Populärmusik och film räknas inte som konst** i första omgången (Michael Jackson, Marilyn Monroe, Elvis Presley, Walt Disney ingår inte). Kan tas som eget beslut senare.
3. **Kontrollrunden K godkänns:** de 8 kvinnor som precis missade tröskeln, och de 3 toppkvinnorna (Aisha, Cixi, Murasaki Shikibu) för kretsar utan kvinna. Rekommendationen var villkorad för de tre; DasKrokodil kan stryka dem rad för rad.
4. **Steg B behålls** med 3, 2 och 1 per kulturkrets; kretsarna granskas i bygget (särskilt Sydöstasien, Stäpp och Centralasien, Osmansk-turkisk).
5. **Omstridda ledare och osäkra religiösa grundare tas med**, skrivs neutralt med källa, osäkra år märks med `~`.
6. **Upptäcktsresande tas med** (ändrat mot rekommendationen: DasKrokodil svarade "ta med upptäcktsresande" samma dag). De bildar ett sjätte fält, "upptäckt och resor", med samma regler som övriga fält: tröskel 260 poäng och regional väg in. I förslaget klarar Christofer Columbus (262) tröskeln; Marco Polo (229) och de andra (Magellan, Cook, da Gama) avgörs av den fullständiga poängkörningen i #3108. Listan kan då bli något över 100 (beslut 8 i urvalsreglerna tillåter upp till 150, och tröskeln höjs inte för att klippa listan). Händelserna hör till befintliga kategorier (till exempel `upptackter`); ingen ny kategori läggs till, och ändras det i #2644 krävs ett nytt ok.
7. **Världsdel enligt verksamhetsort** (`location`), som datamodellen säger.
8. **Poängen körs över alla 3 000 kandidater** i Actions (issue skapas), och #2644 byggs på den körningen, inte på den mindre poolen på 370.
9. **Kärnlistan på 30–40 namn** tas ur A och B tillsammans efter den fullständiga körningen, med blandade fält och världsdelar.

## Varför
Rekommendationerna följer urvalsreglerna i [2026-12-01-personer-urvalsregler-161.md](2026-12-01-personer-urvalsregler-161.md) och försöker rätta slagsidan mot Europa och män öppet i stället för att dölja den. Inget skrivs in i `data/` förrän #2644 har öppnat källorna per person: urvalet är ett förslag på vilka som ska undersökas, inte en uppgift som visas.

## Berör
#2643, #2644, #161, [personurval.md](../utkast/issue-2643/personurval.md), `data/utkast/teman/personer.json`. Poängen är körd över en pool på 370 av 3 000 (Wikidata gav 429); steg A bör vara fullständigt täckt men B och K kan ändras när hela körningen finns.
