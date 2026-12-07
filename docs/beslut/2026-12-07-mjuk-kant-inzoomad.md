# Mjuka kanter hålls tunna och inåt när man zoomar in (2026-12-07, #3027)

**Beslut (DasKrokodil, rekommendationen i #3027: alternativ 1 och 2):**
1. Rikenas mjuka kant (osäker gräns, #73) får en största bredd i skärmpixlar även i det skarpa utsnittet på globen, som Platt kartas skarpa karta redan har (FLAT_LINE, #2572). Förut följde bredden bildens upplösning och växte med zoomen.
2. Den mjuka kanten ritas bara inåt: den klipps mot rikets egen yta (`softEdge` i `js/layers/area-style.js`), så att den inte lägger sig över grannen eller de nutida gränserna.

**Hur:** `GlobeDetail` skickar `texelPerCss` till lagren som `view.px`; `AreasLayer.drawOverlay` begränsar den mjuka kantens skala till `SOFT_EDGE_PX` (0,5) × bildpunkter per skärmpixel. Helbilden (4096, den som kan skickas till en fysisk glob) har ingen zoom och ritas som förut, förutom att kanten nu bara går inåt. Inget i datamodellen, ingen ny kategori och inget beroende ändras. Alternativ 3 (prickad linje) valdes inte.
