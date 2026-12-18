# Skog förr som lager på globen: pollenskogen i Europa (#3798, del av #3667)

Datum: 2026-12-17. Beslutat av DasKrokodil genom "gör som rekommenderat" 2026-12-15 (förstudien om skogens historia, #3795); han ser skärmbilderna i pull requesten innan något slås ihop.

## Beslut

- Ett nytt bildlager "Skog förr (pollen, uppskattning)" (rad `skog-forr`, `kind: lager`, grupp `perspective`) i `data/bildlager.json`, av som standard. Ingen ny lagertyp.
- **25 skivor**, en per tidsfönster i LandClimII (REVEALS, Fyfe, Githumbi m.fl. 2021): `from` = 1950 − äldre gräns, `to` = 1950 − yngre gräns − 1, ur `data/utkast/skog-forr/fonster.json`. Det yngsta fönstret går 1850–1949 och det äldsta 9751–9252 f.Kr. Före och efter finns ingen skiva, så ingenting ritas (efter 1949 gäller "Skog i dag (2021)"), och Lager säger "data från cirka 10 000 f.Kr." och "data till 1949" (`approx: false` på det yngsta fönstret så att gränsen 1949 inte avrundas till 2000, se klimatzoner #3802).
- Kartans ruta är `[-25, 30, 60, 75]` (inte 50° Ö som i förstudien): fyra rutor i underlaget ligger vid 54–57° Ö.
- Fyra klasser efter andel träd (ET + ST): under 20 %, 20–40 %, 40–60 %, minst 60 %. Rutor utan pollen har ingen färg. **Osäkra rutor är randiga** (kvalitet 2, eller medelfelet minst lika stort som värdet), så att man ser att något finns men att det är osäkert.
- Färgerna (`--skog-1` … `--skog-4`) är blågröna och skiljer sig från Odlad mark; de är samma i bilden (`tools/skog_forr.py`), i CSS och i teckenförklaringen, och det kontrolleras i `tests/skog-forr.test.mjs`. Varje klass och den randiga rutan har text bredvid.
- **Märket** "uppskattning ur pollen, inte en karta från tiden" står i varje skivas rubrik, som syns också när teckenförklaringen är ihopfälld (minst 12 px), och i radens anmärkning i Lager. Osäkerhetstexten säger att bilden gäller hela tidsfönstret, att årtalen är ungefärliga, att bilden är fläckvis, att tomma rutor inte betyder att skog saknades, att öppen mark kan vara både naturlig och odlad, och att kartan bara täcker Europa.
- Källa och licens: `landclim2-reveals-europa` i `data/sources.json`, CC BY 4.0 (PANGAEA-posten och artikeln). Nordamerika ingår inte (filen är inte hämtad och licensen är oklar, #3799).

## Konsekvenser

- 25 bilder om 4–6 kB (1020 × 540, palett-PNG), 0,1 MB tillsammans.
- Underlaget är glest: bara cirka 200–370 av 3 825 rutor har pollen, så bilden är fläckvis, och cirka hälften av rutorna är randiga.
- Nya swatch-namn i schemat: `skog-1` … `skog-4` och `skog-osaker`.
