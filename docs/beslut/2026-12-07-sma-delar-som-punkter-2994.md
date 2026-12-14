# Små delar av stadsstäder och kulturområden ritas som punkter (#2994)

**Datum:** 2026-12-07. Beslutsfattare: DasKrokodil ("Gör som rekommenderat" i #2994, samma dag). Del av #1300.

## Beslut
1. **Delar av ett område med `areaKind` under cirka 1 000 km² ritas som punkter, större delar som yta med mönstret.** Det genomför punkt 8 i beslutet [2026-11-13](2026-11-13-omraden-som-inte-ar-stat-1300.md), som beslutet [2026-11-16](2026-11-16-areakind-1300.md) (punkt 2) sköt till efter mätningen.
2. **Tröskel i ritningen, inget fält i datan.** Konstanten `SMALL_PART_KM2` (1 000) i `js/layers/area-style.js`; ytan räknas ur geometrin (plan yta i grader gånger cos(latitud)), alltså inget fält per period och ingen ändring av datamodellen eller `data/`. Det valdes framför ett fält per period eftersom mätningen visade att det är samma regel för alla 30 grupper och att inga delar försvinner i de förenklade filerna.
3. **Punkten är en fylld ring i områdets färg med mörk kant och ljus ytterkant**, rund så att den inte förväxlas med rombens form för stater utan känd gräns (#2930). Den har ingen medalj, flagga eller namn och är inte klickbar (områden är inte klickbara på kartan, beslutet 2026-11-16, punkt 4); området nås som förut via teckenförklaringen, Fokus och sökning.
4. **Affischen:** `js/ui/poster.js` lägger samma lagerbild på kartan, så mönster och punkter kommer med. Webbtestet "områden som inte är en stat" kontrollerar nu att punkten har områdets färg och att affischen visar lagerbilden.

## Mätningen (2026-12-07, [rapporten](../granskningar/tackning-riken-2026-12-07.md))
1 368 delar i 30 grupper, 583 under cirka 1 000 km²: Grekiska stadsstater 509 av 1 075, Mykenska kulturen 28 av 47, Andra atenska förbundet 27 av 36, Fenicien 13 av 53, Etrusker 3 av 17. Minsta delen är 49 km² och ingen delas bort av förenklingen.

## Berör
`js/layers/area-style.js` (`splitSmallParts`, `partAreaKm2`, `drawAreaDot`), `js/layers/areas.js`, `tests/area-style.test.mjs`, `tests/webblasare.mjs`, `docs/datamodell.md`.
