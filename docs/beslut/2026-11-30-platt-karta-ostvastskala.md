# Platt karta: öst–västskalan tonas in vid inzoomning (#2573)

**Datum:** 2026-11-30. **Beslut av:** DasKrokodil ("Ja, kör alternativ A" i chatten).

## Problem
Platt karta ritas ekvirektangulärt (arkitekturbeslut 1). Vid hög latitud blir allt utdraget i sidled (vid 60° N cirka 2 gånger, vid 65° N cirka 2,4 gånger), så Norden, Brittiska öarna och Island ser konstiga ut när man zoomar in.

## Beslut
Alternativ A: öst–västskalan `kx` tonas från 1 (zoom 2 och lägre, alltså hela världen som förut) till cos(kartans mittbredd) vid zoom 5 och högre (smoothstep, `js/flat-kx.js`). Bredden begränsas till 80°. Regionvyn (#1641) har kvar sin egen `kx`.

- 4096-bilderna ändras inte. Affischen och en fysisk globskärm får samma bilder som förut. Beslut 1 (ekvirektangulär rendering) gäller, och inget nytt beroende tillkommer.
- Alternativ B (Web-Mercator) och C (Natural Earth, Winkel tripel) valdes bort: de bryter mot beslut 1 och kräver omprojicering av alla lager.

## Följder
- Rikesnamn och andra texter som är inbakade i lagerbilden pressas ihop i sidled i takt med skalan. De är läsbara men smalare vid hög latitud. En bättre lösning (etiketter ritade i skärmpixlar) hör ihop med #2572.
- Den skarpa omritningen i #2572 (suddig karta vid inzoomning) är inte gjord här.

## Test
`tests/flat-kx.test.mjs`. Kontrollerat i Chromium: Platt karta, år 1000, zoom på Europa.
