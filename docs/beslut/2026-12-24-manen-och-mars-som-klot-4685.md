# Månen och Mars som små klot i rymddialogen: beslut 1 per himlakropp (#4685, #3743, #59, #83)

**Datum:** 2026-12-24
**Status:** standard sedan 2026-12-24 (#4692): DasKrokodil provade kloten på telefon och sa ja ("Lägg in dem som standard"). Klotet visas utan `?prova=`, och översikterna Månen som klot och Mars som klot ligger i Lager. Först byggt som prov på dev ("Lägg till månen och mars som klot"). Det är alternativ B i [förstudien](../forstudier/2026-12-15-rymden.md) och etapp 2 i [2026-11-14](2026-11-14-rymden-forsta-steget.md).

## Beslut
1. **Ett eget litet klot i dialogen**, en egen liten three.js-scen (`js/himlaklot.js`). Jordklotet byter aldrig himlakropp.
2. **Beslut 1 gäller per himlakropp.** Månens och Mars yta är också ekvirektangulära bilder (`data/rymd.json`, `maps`), och samma bild visas som platt karta i dialogen. Den läggs direkt på sfären, utan canvas, eftersom inget lager ritas på den. Landningsplatserna är 3D-prickar ovanpå, som arkitekturbeslut 4 säger om markörer. Jordens canvaspar, lager och Platt karta ändras inte.
3. **Ett klot åt gången.** Det skapas när dialogen öppnas. När den stängs frigörs bilden, geometrin och WebGL-kontexten. Som mest finns alltså två kontexter: jordens och ett litet klot. Jordklotet ritas inte medan dialogen är öppen, och det lilla klotet ritas bara när något ändras.
4. **Samma kartor som förut** (2048 × 1024, public domain, 287 och 254 kB). Inget nytt hämtas. Bilden tar cirka 11 MB grafikminne (räknat, med mipmaps).
5. **Jordens år styr.** Prickar för landningar till och med året är gula. Senare landningar är ett val, och de är gråa. Valet är på från början på månen (så att alla sex Apollo-landningarna syns) och när ingen landning har skett än.
6. **Ett tryck på en plats öppnar händelsen om landningen** och flyttar året dit om det behövs. Samma platser står i en lista, som fungerar med tangentbord och skärmläsare. Den platta kartan finns kvar ett tryck bort.
7. **Lugn rörelse och `prefers-reduced-motion`:** klotet hoppar till platsen i stället för att vridas dit. Det snurrar aldrig av sig självt.
8. **Går klotet inte att visa** (ingen WebGL, förlorad kontext, bilden saknas) visas en lugn text, och listan fungerar ändå.

## Inte med
Inga nya fakta, händelser eller koordinater: allt kommer ur de källkontrollerade posterna i `data/rymd.json`. Himlakroppen skrivs inte i adressen.

## Berör
`js/himlaklot.js` (ny), `js/ui/moon.js` (`openPlain`, `onOpen`, `onClose`), `js/globe.js` (`setPaused`), `js/main.js`, `css/style.css`, `data/ui/*.json`, `tests/webblasare.mjs`.
