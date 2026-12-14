# Jämför två tider: mobil (#3550)

**Datum:** 2026-12-13
**Status:** byggt. DasKrokodil sa ja till rekommendationen i #3550 och mätte på en iPhone 14 Pro (kommentar i #3550). Ändrar beslutet "bara på dator" i [2026-12-12](2026-12-12-jamfor-tva-tider-ritvag.md) och [2026-12-13](2026-12-13-jamfor-tva-tider-reglaget.md).

## Mätningen
Tre extra lagerbilder i storleken 4096 × 2048 (fyra gånger mobilens 2048 × 1024) ritades och laddades upp på 58, 55 och 70 ms (median), fliken överlevde och Historia-globen fungerade direkt efteråt. Under riktvärdet 100 ms: mobil är ett ja för en ny telefon. Äldre telefoner är inte mätta, därför skyddet nedan.

## Beslut (det som är nytt)
- **Stående mobil får jämförelsen.** Knappen Jämför ligger i Meny. Spärren 'narrow' betyder nu bara ett lågt fönster (under 601 px högt: liggande telefon och låga fönster); både dator och stående mobil är med. Länken (`j`) och `?jamfor=` följer samma regel. Texten `compare.blocked.narrow` säger det.
- **Samma gränssnitt, anpassat för 400 px:** i sidhuvudet står bara huvudårtalet, med "Före" över; det andra årtalet är en knapp (med "Efter") i raden över tidsreglaget, som öppnar samma Hoppa till år-ruta. Raden är två rader: knapp och Lämna överst, det andra tidsreglaget i full bredd under. Tryckytorna är 44 px.
- **Skiljelinjen flyttas bara med knoppen** (44 px, `touch-action: none`); en dragning på globen runt den roterar globen som vanligt.
- **Skydd för lite grafikminne:** förlorar webbläsaren grafikkontexten (`webglcontextlost`) medan jämförelsen är på, lämnas den, besked ur `compare.lost` ("enheten fick slut på grafikminne"), och klotet ritas som vanligt när kontexten kommer tillbaka. Bilden tas bort igen när jämförelsen lämnas, så minnet ligger bara medan läget är på.
- **Texter på fem språk:** `compare.lost` är ny, `compare.blocked.narrow` omskriven.

## Berör
`js/controllers/compare.js`, `js/ui/comparebar.js`, `index.html` (`#compare-jump`), `css/style.css`, `data/ui/*.json`, `tests/jamfor.test.mjs`, `tests/webblasare.mjs`; #248, #3550.
