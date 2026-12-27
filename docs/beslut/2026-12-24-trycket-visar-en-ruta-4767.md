# Trycket på kartan visar en ruta, och utgången återställer vyn (#4767)

**Datum:** 2026-12-24. **Beslutat av:** DasKrokodil ("ja, gör som rekommenderat").

## Beslut
1. **Ett tryck på kartan där en plats ligger öppnar inte platsen.** En liten ruta visar riket som fanns där det valda året ("Läs om …") och platserna i dag ("Öppna …"). År, zoom och läge ändras inte av trycket. Enter på globen eller kartan ger samma ruta för mitten av vyn.
2. **Lämna Följ återställer** år, kamera och vy (glob eller Platt karta) från före platsen. Byter man plats medan man följer gäller bilden från före den första. En plats som öppnades ur en länk har inget att återställa.
3. **Länder och regioner får en egen väg in:** först knappen **Länder** i menyn Visa, som öppnar den sökbara listan världsdel, land, region med världsdelarna hopfällda (skiss 2, `js/lander.js`). Senare ett kartblad per land (skiss 1), i en egen pull request. Knappen heter inte "Länder och regioner", eftersom *region* betyder världsdel i [ordlistan](../ordlista-oversattning.md).
4. **De elva regionkorten** i Frankrike, Italien och Spanien byggs därefter (#4768).

Punkt 1 ersätter "ett tryck öppnar kortet" i [2026-11-13-tryck-pa-plats.md](2026-11-13-tryck-pa-plats.md). Företrädet för markörer, vägar och religioner är oförändrat, och ett tryck på platsen man redan följer öppnar fortfarande dess kort. Raden "Länder och landskap här" är kvar.

## Var det gäller
Byggt som provlägena `platsruta` och `lander`: **av som standard**, också på dev, tills DasKrokodil har bedömt dem (ändrat samma dag; de stod först i `PA_PA_DEV` i `js/prova.js`). Prova båda med `https://dev.historiagloben.se/?prova=platsruta,lander`. Namnet `tryck` är upptaget av #4495.

Innan de släpps för alla ska globens namn för skärmläsare (`globe.label`) och hjälptexterna `help.s4t` och `help.s4k` skrivas om: de beskriver fortfarande att Enter och ett tryck öppnar platsen.

## Varför
Inzoomat över Europa öppnade 40–83 % av den synliga globen en plats vid ett tryck, och vägen ut ledde till zoom 1. Mätning och skisser: [regioner-2026-12-24](../ux-review/regioner-2026-12-24/README.md).

## Berör
`js/lander.js`, `js/ui/focusmenu.js`, `js/platsruta.js`, `js/controllers/places.js`, `js/controllers/focus.js`, `js/main.js`, `js/prova.js`.
