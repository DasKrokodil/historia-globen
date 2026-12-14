# Flödesmotorn: egen liten flödescanvas i stället för att rita om hela lagerbilden (#2604)

**Datum:** 2026-12-11
**Status:** beslutat 2026-12-11 (ja av DasKrokodil, se [beslutet om batch 2](2026-12-11-batch-2-och-flodesmotorn.md)). Villkoren nedan gäller innan flödet visas för besökare.

## Beslut (föreslaget)
Animerade flöden (först slavhandeln, #399) ritas inte genom att hela lagerbilden ritas om varje bildruta. I stället får flödet en **egen ekvirektangulär canvas, 1024×512 (högst 2048×1024)**, som läggs som en andra, genomskinlig textur på sfären och i Platt vy och som ensam ritas om och laddas upp medan flödet rör sig. Partikelkoden ligger i linjelagret (`js/layers/lines.js`); resten av lagerbilden ritas som i dag, bara vid `refresh`.

## Varför
Mätningen i [docs/granskningar/2026-12-11-flodesmotor-slavhandeln.md](../granskningar/2026-12-11-flodesmotor-slavhandeln.md) visar att partiklarna är billiga (10 000 kostar 1–5 ms), men att omritningen av alla lager plus uppladdningen tar bildfrekvensen från 60 till cirka 4 bilder/s, även med noll partiklar och även med mobilens mindre lagerbild (#390). En fristående flödescanvas på 1024×512 kostade 1–25 ms per bildruta med upp till 5 000 partiklar, även i mobilprofilen. Siffrorna kommer från programvaru-GL utan grafikkort och ska bekräftas på en riktig telefon. Förslaget håller beslut 1: allt på klotet ritas först på en ekvirektangulär canvas, och inga partiklar blir 3D-objekt. Men det lägger till en canvas och en textur i `js/globe.js` och Platt vy, och det är en arkitekturändring som kräver ja.

**Alternativ som inte rekommenderas:** (b) dela registrets ritning i en stilla och en rörlig del i samma lagerbild: uppladdningen av hela bilden (4096×2048) blir kvar och kostade ensam cirka 60 ms per bildruta på dator i mätningen. (c) Partiklar som 3D-objekt: bryter beslut 1.

## Villkor innan flödet visas för besökare
1. Mätning på en riktig telefon (sätt i granskningsrapporten) som godkännandevillkor för målet "jämnt på mobil" (#56).
2. Källbelagd omfattning per väg och period, med spann; en partikel står för ett fast antal människor som förklaras i teckenförklaringen; flödet visas bara tillsammans med källan. `historiker` granskar före release. Inget som dekoration.
3. Flödet står stilla när uppspelningen är pausad och när användaren har valt minskad rörelse (`prefers-reduced-motion`).

## Berör
`js/layers/lines.js`, `js/globe.js`, `js/ui/flatmap.js`, `js/controllers/render.js`, `data/routes/slavhandeln.json`; #2604, #399, #56, #390; arkitekturbeslut 1 och 4 i `docs/referens/arkitektur-beslut.md`.
