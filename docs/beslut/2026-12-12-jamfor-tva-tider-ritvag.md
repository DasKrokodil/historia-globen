# Jämför två tider: en andra lagerbild och tillstånd per vy (#3453)

**Datum:** 2026-12-12
**Status:** beslutat 2026-12-12 (DasKrokodil skrev "Gör som rekommenderat i 3453" i chatten efter rapporten i PR [#3475](https://github.com/DasKrokodil/historia-globen/pull/3475)). Bygget delas upp i #3484 (steg 1, dator) och #3485 (steg 3, reglaget och gränssnittet); mobilen öppnas först efter mätning på en riktig telefon.

## Beslut
Jämförelsen mellan två tider (#248) ritas med **en andra ekvirektangulär lagerbild** (canvas och textur) i `js/globe.js`, i samma storlek som den första (4096×2048 på dator, 2048×1024 på mobil). Lagren får **tillstånd per vy** (`lastYear`, områdesövergångar, dimmans cache) och den skarpa detaljbilden får ett år eller en vy som parameter. Första steget gäller **bara dator**; mobil öppnas efter mätning på en riktig telefon.

## Varför
Mätningen i [docs/granskningar/2026-12-12-jamfor-tva-tider-minne-andra-lagerbild.md](../granskningar/2026-12-12-jamfor-tva-tider-minne-andra-lagerbild.md) visar att en andra lagerbild kostar cirka 78 MB på dator och cirka 22 MB på mobil (canvas och textur; tidigare uppskattning 32/8 MB saknade texturen), och cirka 10 ms respektive 40–60 ms per växling mellan två år. Utan ändringen visar det skarpa utsnittet fel år och två nära år blandas av övergångsminnet. Mobilens minnestak är inte mätt.

**Alternativ som inte rekommenderas:** (b) rita om samma lagerbild vid varje växling (ingen extra minneskostnad, men en uppladdning på cirka 65–70 ms per växling i mätningen och flimmer); (c) stänga av skarp detalj och övergångar i jämförelsen (billigast, men oskarpt vid inzoomning).

## Villkor innan det byggs för besökare
1. Mätning på en riktig telefon (utdraget i rapporten) innan mobilen får jämförelsen.
2. Upptäcktsresornas dimma får en cache per vy, eller så stöds inte det lagret i jämförelsen.
3. Bygg tillsammans med den beslutade flödescanvasen ([2026-12-11-flodesmotor-ritvag.md](2026-12-11-flodesmotor-ritvag.md)), så att två extra texturer hanteras med samma mekanism.

## Steg 1 byggt (#3484, 2026-12-12)
Steg 1 (dator, bara ritvägen) är byggt, med mätning i [docs/granskningar/2026-12-12-jamfor-steg-1-matning.md](../granskningar/2026-12-12-jamfor-steg-1-matning.md). Det som gäller:
- **Provläge, ingen knapp:** `?jamfor=<år>` i adressen slår på den andra bilden (på dator). Utan parametern, och på mobil, skapas ingenting. Ingen länkparameter i delbara länkar, ingen knapp.
- **Inget nytt läge i `MODE_RULES` ännu.** Hur jämförelsen förhåller sig till Fokus, turer, lektioner, intervall och Samtidighetsjakten är en fråga om gränssnittet och flyttas till steg 3 (#3485), tillsammans med reglaget. Provläget rör inget av det (det är ett tillstånd, `state.compare`, inte ett läge, och bara med parametern).
- **Andra lagerbilden:** `Globe.enableCompare()` skapar canvas (samma storlek som lagerbilden), textur med mipmaps och en sfär strax ovanför lagerbildens; `disableCompare()` släpper allt. Klotet delas av ett klippplan mitt på skärmen tills reglaget finns.
- **Tillstånd per vy:** rikeslagrets förra år, förra lista och övergång ligger per vy (`AreaViews` i `js/layers/area-transition.js`). Den andra tiden har ingen övergång. Prov: `tests/jamfor-omraden.test.mjs` och webbläsarprovet.
- **Skarp detaljbild:** av medan jämförelsen är på (den har bara ett år). Man ser då oskarpt vid inzoomning; det tas upp igen i steg 3 om det behövs.
- **Lager som inte stöds i jämförelsen (`noCompare`):** Upptäcktsresornas dimma (en enda cachad bild), bildlagren och kartbottnarna (en enda aktiv bildfil per lager; med två år skulle de byta fil i varje omritning och ladda om i en slinga), spridningens masker och grundkartan (delad och byts globalt). De är av medan jämförelsen är på, och raden i Lager säger varför (`layers.compareOff`). Att få dem att stödjas (minne per vy) är en uppgift för steg 3 eller senare. Arkitektgranskningen av steg 1 hittade bildlagren och spridningen. Stöds i steg 1: händelser, riken, religioner, vägar, gränser, krig, platser och Samtidigt (de skriver om sina fält vid varje uppdatering).
- **Den andra tidens namn och medaljer** placeras utan hänsyn till huvudtidens händelsemarkörer, och 3D-markörerna (händelser, rikenas medaljer) och klick hör till huvudtiden. Den andra tiden ritas om vid varje `refresh()`; att bara rita om den när den ändrats är en förbättring till steg 3 (se mätningen).

## Berör
`js/globe.js`, `js/globe-detail.js`, `js/controllers/render.js`, `js/layers/registry.js`, `js/layers/areas.js`, `js/layers/area-transition.js`, `js/layers/discovery.js`, `js/ui/flatmap.js`; #248, #3453, #2604, #56, #390; arkitekturbeslut 4 i `docs/referens/arkitektur-beslut.md`.
