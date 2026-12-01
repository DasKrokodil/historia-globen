# Klickbara rikesytor (#2574)

**Datum:** 2026-12-01

## Beslut
Med DasKrokodils godkännande 2026-11-30 går kartlagda rikesytor att trycka på globen och i Platt vy. Riken utan faktaruta får ett avgränsat kort med namn, kartdatans årsspann, gränsnotisen om Cliopatria och länk till Om källorna; överlapp visas som en väljlista.

## Varför
Rikets karta ska kunna öppna befintlig information utan att hitta på fakta. Markörer, vägar, religioner och platser behåller företräde. Kartans gränser är ungefärliga och årsspannet kommer från kartdatan, inte från en ny historisk bedömning.

## Berör
- Byggt: `areaAt()`-träffar, överlappsväljare, pekare och engångshjälp, reservkort och öppning av samma kort från Fokus.
- Ingår inte: nya historiska faktarutor. De hanteras i separata data-issues om högst 20 riken.
- Risker: Cliopatrias förenklade gränser och överlapp kan göra en träff ungefärlig; marginalen gäller bara uppslaget och ändrar inte kartan.
