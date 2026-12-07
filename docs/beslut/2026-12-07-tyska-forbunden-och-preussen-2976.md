# Beslut 2026-12-07: Rhenförbundet, Tyska förbundet och Preussen 1809–1867 (#2976)

**Bakgrund.** DasKrokodil svarade "Gör som rekommenderat" på #2976 (2026-12-07). Mätningen: [docs/granskningar/2026-12-07-tyska-forbunden-mot-cliopatria.md](../granskningar/2026-12-07-tyska-forbunden-mot-cliopatria.md).

**Beslut (Claude Code, inom rekommendationen).**
1. Cliopatrias polygoner för Rhenförbundet 1809–1814 och Tyska förbundet 1815–1867 är Preussens territorium. De ritas inte som förbund över Berlin, Königsberg och Posen.
2. Rhenförbundet 1809–1813 byggs av medlemsstaternas egna poster i Cliopatria. Preussen visas 1809–1813 med Cliopatrias polygon (99,7 procent inom Preussens gräns 1806).
3. Tyska förbundet 1815–1867 klipps med Cliopatrias egna provinsgränser (Östpreussen, Västpreussen, Posen) utom 1848–1851, och det som klipps bort läggs till Preussen. Hamburg läggs till förbunden.
4. Ny hjälp i `tools/riken.py` (`minusAt`, `addAt`); ingen ändring av datamodellen, formatet eller beroenden.

**Öppet.** Berlin 1814 har ingen stat. Bara delar av Västpreussen och Posen stod enligt Wikipedia utanför förbundet; kartan klipper hela provinserna (redovisas i faktarutan).
