# Nya kategorisymboler (#4362, steg 2)

**Datum:** 2026-12-22
**Beslutat av:** DasKrokodil, som sa ja till förslagen i provbilden (natur: blad, människans ursprung: fotavtryck, sport: pokal, hälsa: hjärta med puls, katastrofer: låga, ekonomi: balansvåg; upptäcktsresor behåller skeppet). Byggt av Claude Code (Sonnet high, gränssnitt). Fortsättning på [2026-12-22-teckenforklaring-4362.md](2026-12-22-teckenforklaring-4362.md), punkt 6.
**Gäller:** `img/icons/` (sex nya SVG-filer), `js/model.js` (`CAT_ICON`), `data/ui/` (`help.catsT`, alla fem språk), `index.html`, `tests/kategoriforklaring.test.mjs`. Utkastmappen `docs/utkast/kategorisymboler-4362/` är borttagen.

## Beslut

1. **Alla 14 kategorier har nu en egen symbol i `CAT_ICON`, och ingen symbol delas av två kategorier.** Nya filer i `img/icons/`: `leaf.svg` (natur), `footprint.svg` (människans ursprung), `trophy.svg` (sport), `scales.svg` (ekonomi), `heart-pulse.svg` (hälsa), `flame.svg` (katastrofer). Ekonomi delar inte längre skeppet med upptäcktsresor. Kategorierna, deras färger och formerna i `CAT_SHAPE` (#1931) är orörda. Symbolen är en andra kodning bredvid formen; namnet är fortfarande det som bär betydelsen (symbolen är `aria-hidden` eller har tom `alt`).
2. **Förslagen justerades så att de syns bättre vid 11 px** (storleken i medaljen i Hjälp, `.hm`). Idén är densamma, men:
   - **Pokalen** har bredare skål, större öron och en sockel i stället för en tunn fot.
   - **Balansvågen** har en stolpe och en lutande bom med två tydliga skålar. Lutningen gör att den skiljer sig från pokalen på siluetten (pokalen är symmetrisk, vågen är det inte).
   - **Hjärtat** har en puls som går rakt igenom hjärtat och ut på båda sidor, i stället för inne i hjärtat där den smälte ihop med hjärtats kontur.
   - **Fotavtrycket** har tre stora, väl åtskilda tår i stället för fyra små som smälte ihop, och en bredare sula.
   - **Lågan** har en inre låga, så att den inte tas för en droppe, och bladet är oförändrat.
3. **Teckenförklaringen i Hjälp visar de nya symbolerna av sig själv** (den läser `CAT_ICON`); ingen kod i `js/ui/kategoriforklaring.js` är ändrad. Texten under rubriken Kategorierna (`help.catsT`) sa "vissa en symbol. Saknas symbolen visas bara färgen och formen", vilket inte stämmer längre. Den är omskriven på sv, en, de, es och fr till att symbolen är en andra markering bredvid färgen och att namnet är det som gäller. Ingen ny text har lagts till, och antalet oöversatta texter är oförändrat (`python3 tools/oversattning.py`).
4. **Prov:** `tests/kategoriforklaring.test.mjs` kräver att varje kategori har en symbol, att ingen symbol delas av två kategorier och att varje fil finns, är en SVG med 24-ruta i ikonstilen (linje 1,6, rundade ändar, ingen fyllning) och inte har skript, bilder eller länkar i sig. Webbläsarkontrollen "teckenförklaringen för kategorierna i Hjälp och genvägen i Lager (#4362)" jämför varje ruta i Hjälp med `CAT_ICON` och fick därmed de nya symbolerna utan ändring.

## Var symbolerna syns

`CAT_ICON` används på tre ställen, och de tre visar de nya symbolerna: rutnätet i Hjälp (14 px i en medalj på `--medal`, kontrast 12,6:1), den lilla symbolen vid rubriken i faktarutan för en händelse utan bild (18 px på en rund bricka i kategorins färg, `symbolMark` i `js/ui/panel.js`) och reservrutan i Visste du?-kortet (40 px, `js/ui/funfact.js`). Markörerna på globen och i Platt vy använder bara händelsens egen ikon (`e.icon`); en händelse utan egen ikon har en prick eller kategoriformen. Det är oförändrat, så ingen ritning på canvasen är ändrad och den ekvirektangulära renderingen är orörd. Kategorichipsen i Lager och Samtidigt visar prick eller form, inte symbol, som förut. Händelser utan egen ikon och utan kategorisymbol (hälsa, katastrofer, natur, människans ursprung, sport) fick förut stjärnan som reserv; de får nu sin kategorisymbol.

## Kontrast och vad som är svårt att skilja åt

- På brickan vid rubriken (en gradient av kategorins färg mot mörkt) ligger den ljusa linjen på 2,7:1 (hälsa, gul) till 5,1:1 (katastrofer) i mitten av brickan; natur 3,4:1 och ekonomi 3,3:1. Det är i samma klass som befintliga rymden (2,9:1) och kultur (3,3:1). Symbolen är en andra kodning och namnet står i texten bredvid, så det underkänner inget, men gul bricka (hälsa) är svagast. Ingen färg på brickorna är ändrad.
- Vid 11 px (en bildpunkt per px, som en vanlig dator) går pokalen och balansvågen att skilja åt på siluetten, men hjärtat blir en rombliknande form med en linje genom, fotavtryckets tre tår smälter till en prick eller två, och bladet och lågan är små. Vid 16 px och uppåt är alla 14 tydliga. Detaljer i pull requesten.

## Licens och härkomst

De sex symbolerna är egenritade SVG, skrivna för hand som några få `path`-element (kurvor och linjer) i samma stil som `img/icons/ship.svg`. Inget material är kopierat från ikonuppsättningar (Material, Lucide, Font Awesome med flera), Wikimedia Commons eller någon annan källa, och inga teckensnitt eller bilder är inbäddade. De licensieras som koden i övrigt (GPL v3.0), som övriga ikoner i `img/icons/` (README, licensavsnittet). Inget nytt beroende.

## Granskning

Den som byggde hade inget agentverktyg i det här passet och kunde inte kalla in `ux-tillganglighet`. Genomgången är gjord av den som byggde (symbolernas läsbarhet vid 11, 16 och 24 px på hav, medaljbotten och pergament, kontrasten, mobil 400 px utan sidscroll, tangentbordsvägen oförändrad eftersom ingen interaktion ändrats) och bör tas med i batchgranskningen före release, särskilt hjärtat och fotavtrycket vid 11 px.
