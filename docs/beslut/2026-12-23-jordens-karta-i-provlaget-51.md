# Den forntida kartan syns i provläget ?prova=jorden (#51 steg 2, #397)

**Datum:** 2026-12-23 · Bygger på DasKrokodils ja på #397 samma dag (målbild: globen visar Pangea och hur det med tiden delar upp sig i de olika kontinenterna) och på besluten [2026-11-14](2026-11-14-jordens-historia-design.md), [2026-12-11](2026-12-11-vaxlande-grundkarta-1420.md) och [2026-12-19 (#1518)](2026-12-19-jordens-lage-markning-1518.md).

## Beslut
1. **`?prova=jorden` på dev öppnar jordens läge** (`geologicAllowed` i `js/state.js`). Utan vy i adressen startar det på kartsteget 250 miljoner år, mitt över landmassan, i nivån Fanerozoikum och med farten 10 miljoner år per sekund. Den äldre förhandsvisningen `?geologi=1` är oförändrad och visar inga forntida kartor. Besökare ser ingenting: `GEOLOGIC_ENABLED` är fortfarande `false`, och produktionsbygget har inga provlägen.
2. **Närmaste kartsteg visas** (`nearestSlice` i `js/base-map.js`), och vid lika avstånd det yngre: samma regel som `mapStepAt` i skalposten. Det ersätter punkt 4 i [2026-12-19 (#51)](2026-12-19-forntida-kustskivor-in-osynligt-51.md), som lämnade frågan öppen. Inget räknas fram mellan stegen (beslut 10, 2026-11-14), och märkningen namnger alltid steget som ritas, till exempel "Kustlinjer för 95 miljoner år sedan" när tiden är 100.
3. **Märkningen fälls ihop.** Alltid synligt: kartsteget och "Rekonstruktion (PaleoMAP v7.3)" med streckad kant. Källa, licens och osäkerhet (hela den beslutade texten) fälls ut med ett tryck. Skälet är att hela texten täckte globen i 400 px. Märkningen följer det som ritas, inte det som begärts.
4. **Låg panel i provläget** (`compact` i `js/ui/jordens-reglage.js`): översiktsraden och tidsspannet ligger i Om kartan, och stegknapparna 0,1 och 100 är dolda. Klotet lyfts till den fria ytan ovanför panelen.
5. **Tid äldre än kartorna (över 540 miljoner år)** visar dagens kust med märkningen att den är dagens, som förut.
6. **Minne:** i jordens läge hålls den aktuella skivan och dess två grannar, och den yngre grannen hämtas i förväg. Mätningen görs i #1521.

## Varför
Kartan är det som gör jordens läge begripligt. Provläget låter DasKrokodil bedöma den på dev utan att något når besökare.

## Berör
`js/base-map.js`, `js/layers/basemap.js`, `js/layers/registry.js`, `js/controllers/domain.js`, `js/state.js`, `js/geologic-preview.js`, `js/ui/jordens-reglage.js`, `js/main.js`, `css/style.css`, `data/bildlager.json` (`badge`), `data/ui/*.json`, `tools/forntida_kust_in.py`, prov i `tests/`. Arkitekturens punkt 4 gäller oförändrad: allt ritas på `baseCanvas` med `Globe.setBase`.
