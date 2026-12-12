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

## Berör
`js/globe.js`, `js/globe-detail.js`, `js/controllers/render.js`, `js/layers/registry.js`, `js/layers/areas.js`, `js/layers/area-transition.js`, `js/layers/discovery.js`, `js/ui/flatmap.js`; #248, #3453, #2604, #56, #390; arkitekturbeslut 4 i `docs/referens/arkitektur-beslut.md`.
