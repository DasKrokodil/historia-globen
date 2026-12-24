# Krigsanimationer som försök: en schematisk skiss som följer tidsåldern (#4739, #436)

Beslutat: DasKrokodil 2026-12-24, kommentar i #4739 ("jag vill också faktiskt ha animationer för krig … lite beroende på vilken tidsålder man är i"). **Datum:** 2026-12-24 · **Del av:** #4739, #436 · Bygger vidare på [ramverket](2026-12-24-animationer-ramverk-4739.md).

Hans ja gäller att krig ska animeras med ett bildspråk som följer tidsåldern. Utformningen nedan är ett **försök** som han bedömer innan fler slag byggs. Det ändrar det tidigare förslaget i #4739 att slag och belägringar inte animeras.

## Beslut
1. **En enda scen, `strid`, för alla slag.** Tidsåldern (`era`), sidorna, terrängen, trupperna och rörelserna står i slagets egen fil i `data/animationer/`. Koden innehåller inga årtal, platser eller siffror ur historien.
2. **En skiss i en ruta, inte rörelser på kartan.** Källorna säger hur härarna stod och i vilken ordning saker hände, men sällan exakta lägen. Därför ritas slaget i en egen ruta märkt "Schematisk skiss", och rutan säger "Illustration, inte skalenlig".
3. **Tidsåldern syns i tecknen och skotten:** pilskurar och block (`medieval`), salvor och linjer (`gunpowder`), tät eld och långa linjer (`industrial`), fartyg och flyg (`modern`).
4. **Båda sidor väger lika.** Samma tecken, lika starka färger, neutrala namn. Den som slås tillbaka glesnar och bleknar.
5. **Tonen ur #436:** inga människor, inget blod, inga explosioner, inga dödstal i bilden och inget ljud. Slutbilden visar rörelserna och utfallet, och sista texten säger vilka som drabbades. Knappen heter **Visa tid och plats**, som vid katastroferna ([beslut](2026-12-24-knapptext-vid-katastrofer.md)).
6. **Fyra försök** från olika tidsåldrar och världsdelar: Crécy 1346 (Europa), Nagashino 1575 (Asien), Isandlwana 1879 (Afrika) och Midway 1942 (Stilla havet). En pull request per slag.
7. **Ingår inte:** folkmord och förintelse.

## Nya fält
`schemas/animation-track.schema.json` får `era`, `sides`, `terrain`, `units` och `times`, bara för scenen `strid`. `data/moments.json` får scenen `strid` i sin fasta lista och är i övrigt oförändrad.

## Risken
Krig kan se ut som ett spel. Därför finns det inget att styra, ingen poäng och ingen vinnarskylt, och försöket ligger i provläget `?prova=animationer`.

## DasKrokodil bedömer
Stilen, tonen och om det är för mycket spel.
