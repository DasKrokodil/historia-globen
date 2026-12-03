# Kartbotten i platsens karta: `kind: grund` med regionala skivor (#2702)

**Datum:** 2026-12-02 (DasKrokodil: "Gör som rekommenderat" i PR #2693, punkt 3 i [beslutet om förstudien #2556](2026-12-02-kartbotten-forstudie-2556.md)). Byggt 2026-12-03.

## Beslut

Den del av #1420 som gäller regionala skivor byggs nu, men bara för platsens karta i Platt vy (#1641):

- En rad i `data/bildlager.json` med `kind: grund` och `label` är en kartbotten. Den ritas direkt på grundkartan och under alla lager (`Z.ground`).
- Bara rasterskivor med `bounds` läses. Skivan väljs efter året och efter hur mycket av platsens ruta den täcker.
- Kartbottnen är alltid märkt i platsens ruta med `label`, källorna och licensen.
- Bilden släpps när platsens karta stängs, när året lämnar skivans period och när raden slås av (#1421, #1521).

Schemat är fortfarande `bildlager@2`. `bounds` får nu exakt fyra tal. En rasterskiva med `grund` kräver `bounds`. Skivor för olika platser får gälla samma år.

Två val gjordes vid bygget och kan ändras: kartbottnen är en egen rad i Lager som är avslagen från början, och märkningen står i platsens ruta, inte i teckenförklaringen.

## Varför

En världsbild ger bara cirka 19 bildpunkter över Blekinge, så en plats behöver en egen, förberäknad bild (förstudien #2556). Samma format ska senare bära terrängpiloten (#2703) och #397, så det blir inte en tredje mekanism. Platsens karta är redan en tillåten skärmbunden ritväg, och arkitekturens punkt 4 gäller som förut. 4096-bilderna, globen och affischen får ingen kartbotten. Ingen riktig kartbild läggs in förrän källorna är kontrollerade (#2701, #2704).

## Berör

#2702, #1420, #397, #2556, #2703, #1421, #1521, #129, `data/bildlager.json`, `schemas/bildlager.schema.json`, `js/layers/images.js`, `js/controllers/ground.js`, `docs/datamodell.md`, `docs/arkitektur.md`.
