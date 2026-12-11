# Den växlande grundkartan: grundkartan ritas om när skivan byts (#1420)

**Datum:** 2026-12-11

## Beslut
Följer DasKrokodils ja 2026-11-14 på #1420 ("Följ rekommendationerna") och designbeslutet [2026-11-14-jordens-historia-design.md](2026-11-14-jordens-historia-design.md) (grundsteg 4 av 4 i #397). DasKrokodil bad 2026-12-11 om att bygga #1420.

1. **Arkitekturens punkt 4 ändras i en mening.** Grundkartan (`baseCanvas`) ritas inte längre bara en gång: `Globe.setBase(land)` ritar om den när en annan grundkarta börjar eller slutar gälla. Regeln att allt ritas på en ekvirektangulär bild som läggs på sfären gäller som förut. CLAUDE.md punkt 4 och `docs/referens/arkitektur-beslut.md` är uppdaterade i samma pull request.
2. **En grundkarta är en rad med `kind: grund`, `label` och `domains`** vars skivor är `format: vektor` utan `bounds` (samma filform som `data/land.json`). En rad utan `domains` byter aldrig kartan, så en rad som glömt fältet kan inte byta kartan i människans historia av misstag. Det är svar 3 på #1420 ("grundkartan får inte växla utanför Jordens historia-läget"): i människans läge används `lager` (#1096). `domains` är fältet från #1513; värdena `human` och `geologic` är preliminära tills #1516.
3. **Den gamla kartan står kvar tills den nya är laddad** (arkitektens tillägg). Misslyckas hämtningen står den kvar, märkningen visas inte (den ska beskriva det som ritas) och hämtningen försöks inte om vid varje omritning.
4. **Skivans egen fil används överallt**, också i det skarpa utsnittet, regionvyn och Platt vy (`Globe.baseLand()`). Ingen finare fil finns, så en forntida kust byts aldrig mot dagens 1:10m-kust vid inzoomning. Vektorns egen ritstil (`style`) ingår inte; grundkartan använder grundkartans stil, pergament på blått (`paintBase`).
5. **Märkningen står alltid när kartan inte är dagens:** i teckenförklaringen först av noterna (radens `label` som rubrik, skivans rubrik och osäkerhet, licensen och källorna) och som en rad på affischen. Platt vy visar samma teckenförklaring och samma bild som globen. Texten är text, inte bara färg.
6. **Lager som bygger på dagens geografi** (riken, religioner, gränser, platser, krig, vägar) stängs av i jordens läge med `domains` (#1513), inte med en egen mekanism här. Raden i Lager som förklarar varför ett lager är avstängt kommer med domänbytet (#1516, #1517), eftersom grundkartan i dag aldrig byter kartan i en domän där lagren är på.

## Varför
En växlande grundkarta behövs bara för tider långt före människans läge, och inget syns för besökaren så länge ingen rad i `data/bildlager.json` listar en domän. Det gör steget osynligt och backbart, som resten av grundstegen i #397. Att `domains` styr både grundkartan och lagren gör att "lager av medan kartan är forntida" och "grundkartan byter inte i människans läge" är samma regel.

## Berör
`js/base-map.js`, `js/layers/basemap.js`, `js/layers/index.js`, `js/globe.js`, `js/globe-detail.js`, `js/main.js`, `js/controllers/render.js`, `js/ui/poster.js`, `schemas/bildlager.schema.json`, `scripts/validate-site.py`, `tests/base-map.test.mjs`, `tests/grundkarta.webblasare.mjs`, CLAUDE.md, `docs/arkitektur.md`, `docs/datamodell.md`, `docs/referens/arkitektur-beslut.md`. Issues #1420, #397, #1513, #1516, #1096, #51.
