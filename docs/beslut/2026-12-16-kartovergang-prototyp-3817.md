# Avgränsad prototyp för kartövergång (#3817)

**Datum:** 2026-12-16

## Beslut
DasKrokodil godkände steg 1 i [#3817](https://github.com/DasKrokodil/historia-globen/issues/3817): förstudie och ett avgränsat experiment med knappstyrd animation mellan glob och befintlig Platt vy. Reducerad rörelse ger direkt byte. Inget nytt beroende och ingen kod från TREK används.

## Varför
Övergångens läsbarhet behöver prövas innan den införs i appen. Zoomkoppling och ersättning av Platt vy är inte beslutade och kräver ett nytt beslut efter UX- och användartest.

## Berör
Första geometriprovet ligger separat i `tools/prototyper/kartovergang/`. Appens renderare och knappar ändras inte. [Förstudien](../granskningar/2026-12-17-kartovergang-3817.md) beskriver avgränsningen och kvarvarande integration med appens innehåll. Denna fil återger ägarens beslut; den innebär inget nytt godkännande av produktionsinförande.
