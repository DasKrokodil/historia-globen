# Mars i rymddialogen: `mars` som himlakropp och en färgsatt Mars-karta (#3738)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationen följdes.

**Datum:** 2026-12-18 (DasKrokodil, genomfört av nattkörningen)

## Beslut
Ur förstudien [2026-12-15-rymden.md](../forstudier/2026-12-15-rymden.md) (fråga 1 och 2, DasKrokodil svarade ja 2026-12-15, och i #3738).

1. **`mars` blir en himlakropp** i `CELESTIAL_BODIES` (`js/state.js`), vilket beslutet [2026-11-14](2026-11-14-rymden-forsta-steget.md) punkt 5 öppnade för ("senare möjligen fler"). Fältet `body` skrivs fortfarande inte i tillståndet eller adressen; vyn är fortfarande en dialog (etapp 1), inget eget läge.
2. **Dialogen gäller flera himlakroppar.** `data/rymd.json` får `maps.mars` och poster med `body: "mars"`. `spaceFor(eventId)` ger händelsens första synliga post på valfri himlakropp, och `spaceKey(bas, kropp)` ger gränssnittsnyckeln (månens nycklar behåller sina namn, Mars får ett `Mars` efter: `space.showMars`). Knappen i faktarutan heter "Visa på månen" respektive "Visa på Mars" och visas bara när händelsen har en post.
3. **Kartan** är USGS Viking MDIM 2.1 färgmosaik (Astropedia: "Access Constraints: Public domain", "Use Constraints: None", öppnad 2026-12-18), förminskad från USGS egen 1 km-bilaga till 2048 × 1024, WebP kvalitet 70, 253 858 byte. Källpost `usgs-viking-mdim21-color-mosaic` i `data/sources.json` och avsnitt i README:ns licensavsnitt. HRSC/ESA används inte (CC BY-SA 3.0 IGO står inte på projektets lista).
4. **Bildtexten** på fem språk säger att färgen är satt av NASA Ames och inte är verklig, att kartan är bearbetad och inte skalenlig, att polerna är kraftigt utdragna på bredden och att den vita fläcken vid Hellas-bäckenet är väder eller frost i Viking-bilderna, inte en landform. Texten på kartans plats är `maps.mars.caption`; kartans alternativtext (`space.mapAltMars`) nämner de konstnärliga färgerna.
5. **Posterna** (Mars landningsplatser) kommer i #3739 och #3740 med egen källkontroll. Tills dess finns ingen Mars-post och ingen knapp: funktionen är byggd men tom, som förstudien förutsåg.
6. **Tiden** är oförändrad (beslutet 2026-11-14 punkt 4): jordens år styr, och reglaget ändrar inte Mars-kartan.

## Berör
#3738, #14, #60; `js/state.js`, `js/model.js`, `js/main.js`, `js/ui/moon.js`, `js/ui/panel.js`, `js/ui/sources.js`, `data/rymd.json`, `data/sources.json`, `data/ui/*.json`, `images/rymd/mars-viking-2048.webp`, `README.md`.
