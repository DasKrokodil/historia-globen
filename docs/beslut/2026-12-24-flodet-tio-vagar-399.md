# Flödet för slavhandeln: tio vägar, vad en prick betyder och provläget (#399, #3750)

**Datum:** 2026-12-24

## Beslut
- **En prick är 1000 människor som kom fram under ett årtionde.** Den beslutade texten var "en prick = 1 000 människor under ett årtionde". "Som kom fram" är tillagt eftersom prickarna räknas på källans lägsta tal, de anlända. Förklaringen säger att de som dog under överfarten inte syns.
- **Skiljer sig källans två versioner rymmer spannet båda.** Prickarna följer det lägsta värdet. Källans fel rättas inte.
- **Inga prickar 1850–1869.** Versionerna går isär om den största vägen i perioden, och prickar på en enda väg skulle ge en skev bild.
- **Provläget `?prova=flode`** (bara dev) visar de källbelagda siffrorna. `?flodesprov=1` har kvar den påhittade provdatan för mätningar.
- **Flödesbilden är 2048 × 1024 på dator** och 1024 × 512 i mobil, som i telefonmätningen 2026-12-19.

Flödet är fortfarande av för besökare.

## Varför
DasKrokodil skrev i #399 samma dag: "399 gör klart denna". Valen ovan är gjorda av Claude Code efter granskning av `geograf`, `historiker` och `ux-tillganglighet`, och kan ändras av DasKrokodil.

## Berör
`data/routes/slavhandeln.json`, `js/controllers/flow.js`, `js/layers/lines.js`, `js/ui/legend.js`, #399, #3750. Siffror, metod och vad som inte gick att belägga: [rapporten](../granskningar/2026-12-24-flodet-tio-vagar-399.md).
