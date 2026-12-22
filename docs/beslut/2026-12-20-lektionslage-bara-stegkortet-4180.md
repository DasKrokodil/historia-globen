# Lektionsläget visar bara stegkortet (#4180)

**Datum:** 2026-12-20

## Beslut
DasKrokodil sa ja 2026-12-20 ("Ja till alla", beslut 4 i den stora användargranskningen, #4176; fynd S-17: läraren kallade det "ostadigt framför klass").

- **I lektionsläget (`m=lektion`) syns bara stegkortet.** Händelsens (och platsens) kort öppnas inte av sig självt, ens på dator och projektor. Det ligger bakom knappen **Visa händelsen** (**Visa platsen** för ett steg med plats) i stegkortet, samma knapp som mobilen redan hade ("Läs om händelsen"). Nästa eller föregående steg stänger kortet igen. Texten är `lesson.showEvent` och `lesson.showPlace` i `data/ui/`.
- **Inga etiketter på det som bara ligger nära i tid** (tonade markörer) medan en lektion pågår, varken på klotet (`js/controllers/labels.js`) eller i Platt vy (`quiet` i `FlatMap.setMarkers`). Medaljerna och de händelser som pågår vid året behåller sin etikett, och den valda händelsen behåller sin.
- **Turer (inte lektioner) ändras inte.** Allt går tillbaka när lektionen avslutas.

## Berör
`js/ui/tour.js`, `js/controllers/labels.js`, `js/controllers/render.js`, `js/ui/flatmap.js`, `data/ui/*.json`, `tests/webblasare.mjs`. Bygger på [2026-11-07-lektionslage.md](2026-11-07-lektionslage.md).
