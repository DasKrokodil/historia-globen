# Källor med © som bara länkas är tillåtna (2026-12-14)

## Beslut

DasKrokodil sa ja ("Ja, till att göra som rekommenderat") till att källposter i `data/sources.json` med en upphovsrättsmarkering (till exempel "© Store norske leksikon, begrenset gjenbruk" eller "© UNESCO") får användas **om de bara länkas**: de används för att kontrollera årtal, plats och sakuppgifter, och ingen text, data eller bild kopieras till Historia-globen.

## Varför

Beslutet 2026-10-29 (NC-licenser får länkas för kontroll) nämner uttryckligen bara NC-licenser. I release-granskningen inför v6.8.0 hittade historikern cirka 110 SNL-poster med "© begrenset gjenbruk", två PNAS-poster ("© National Academy of Sciences") och sex poster med "licens ej granskad", och bad om en bekräftelse. Samma arbetssätt används redan i produktion: 426 källposter bär någon © eller "licens ej granskad"-markering, alla märkta "bara länkad".

## Regeln framåt

- Posten ska ha `license` med © och texten "bara länkad" (eller "ingen text kopierad").
- Ingen text, tabell, bild eller dataserie hämtas ur källan till `data/`. Egna korta sammanfattningar och källans uppgifter (årtal, plats, siffror) går bra; Wikipedias och andra källors text kopieras inte, som förut.
- En källa med oklara villkor ("licens ej granskad") får användas som länkad källa men inte som underlag för kopierad data; licensen ska granskas när posten får en första användare utöver länken.
- Datakällor vars innehåll **kopieras** följer som förut CLAUDE.md, "Licenser": CC0, CC BY, public domain eller GPL för gränsdata.

## Genomförande

Inga ändringar i data eller kod. Beslutet dokumenterar gällande praxis så att batchgranskningarna inte tar upp ©-posterna som fel. Underlag: `docs/granskningar/release-6-8-0-2026-12-14.md`, punkt 3, B-12.
