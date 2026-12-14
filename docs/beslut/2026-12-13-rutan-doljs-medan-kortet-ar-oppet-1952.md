# Platsens karta: rutan döljs medan platskortet är öppet i låg liggande yta (2026-12-13, #1952)

## Beslut

DasKrokodil valde alternativ 1 ("Ja, gör alternativ 1 som en PR"): i en låg liggande yta (högst 480 px hög) döljs rutan "Platsens karta" på globen medan platskortet är öppet. Rutan kommer tillbaka när kortet stängs. Regionvyn står kvar hela tiden.

## Varför

Rutan och kortet ligger båda uppe till höger i låg liggande yta (800 × 360: rutan x 504–784, kortet x 390–784) och täckte varandra. Rutan låg över kortets kryss, så kortet gick inte att stänga med ett tryck. Överlappningen fanns förut men syntes inte i provet (#1952) förrän följarket (#3564) gjorde fokusraden lägre och flyttade rutan 16 px uppåt.

## Alternativen

1. **Dölj rutan medan kortet är öppet** (valt). Minsta ändringen: inget täcker något, kortet är det man just bett om.
2. Flytta rutan till vänster om kortet: ryms knappt vid 800 px och inte vid 640 px, och kräver ett fall till för smalare ytor.
3. Gör kortet smalare eller lägre: mindre plats för kortets text i en redan låg yta.

## Genomförande

En CSS-regel i `css/style.css`: `.app.globe-region-view.has-detail #globe-region-chip { display: none; }` i `(max-height: 480px) and (orientation: landscape)`. Rutans `hidden`-attribut rörs inte, så regionvyn och dess tillstånd är oförändrade. Platt karta har en egen ruta (`#flat-region`) och rörs inte. Provet #1952 är oförändrat.

## Tillägg: zoomknapparna i två kolumner i smal låg liggande yta

Provet #1952 hade ett andra fel som det första dolde: i Platt karta vid 640 × 360 täcktes knappen Affisch av Följ-raden (raden börjar på y 183, fyra knappar i en kolumn gick till y 192). DasKrokodil sa ja ("Ja ändra"): zoomknapparna ligger i två kolumner med Affisch över båda också i smal låg liggande yta (92 × 140 px), som de redan gjorde i bred. CSS-regeln gäller nu alla låga liggande ytor och `ZOOM_LOW.narrow` i `js/controllers/region.js` följer med. Kartan förlorar 26 px bredd på höger sida i den vyn och får 48 px mer höjd.
