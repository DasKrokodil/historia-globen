# Trycket på kartan visar en ruta, och utgången återställer vyn (#4767)

**Datum:** 2026-12-24. **Beslutat av:** DasKrokodil ("ja, gör som rekommenderat").

## Beslut
1. **Ett tryck på kartan där en plats ligger öppnar inte platsen.** En liten ruta visar riket som fanns där det valda året ("Läs om …") och platserna i dag ("Öppna …"). År, zoom och läge ändras inte av trycket. Enter på globen eller kartan ger samma ruta för mitten av vyn.
2. **Lämna Följ återställer** år, kamera och vy (glob eller Platt karta) från före platsen. Byter man plats medan man följer gäller bilden från före den första. En plats som öppnades ur en länk har inget att återställa.
3. **Länder och regioner får en egen väg in:** först en sökbar lista (skiss 2), senare ett kartblad per land (skiss 1). Byggs i egna pull requests.
4. **De elva regionkorten** i Frankrike, Italien och Spanien byggs därefter (#4768).

Punkt 1 ersätter "ett tryck öppnar kortet" i [2026-11-13-tryck-pa-plats.md](2026-11-13-tryck-pa-plats.md). Företrädet för markörer, vägar och religioner är oförändrat, och ett tryck på platsen man redan följer öppnar fortfarande dess kort. Raden "Länder och landskap här" är kvar.

## Var det gäller
Byggt som provläget `platsruta`, som står i `PA_PA_DEV` (`js/prova.js`): på utan parameter på dev, av i produktion tills DasKrokodil säger till. `?prova=av` visar hur det var förut.

## Varför
Inzoomat över Europa öppnade 40–83 % av den synliga globen en plats vid ett tryck, och vägen ut ledde till zoom 1. Mätning och skisser: [regioner-2026-12-24](../ux-review/regioner-2026-12-24/README.md).

## Berör
`js/platsruta.js`, `js/controllers/places.js`, `js/controllers/focus.js`, `js/main.js`, `js/prova.js`.
