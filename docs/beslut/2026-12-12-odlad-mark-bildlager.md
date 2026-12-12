# Odlad mark (HYDE 3.2.1) som rad i bildlagret (#3452, del av #8)

**Datum:** 2026-12-12

## Beslut
Odlad mark visas som raden **Odlad mark (uppskattning)** (`odlad-mark`) i det befintliga bildlagret, enligt [beslutet 2026-12-02](2026-12-02-odlingsmark-hyde-bygg-smalare.md). Ingen ny lagertyp, inga nya beroenden. Valen nedan gör Claude Code där beslutet lämnade dem öppna; DasKrokodil kan ändra dem.

- **Närmaste steg, utan toning.** Gränsen mellan två steg ligger mitt emellan dem (till exempel 1250 mellan 1000 och 1500), så tidslinjens år kan ligga upp till flera hundra år från modellens år. Det sägs i teckenförklaringens text.
- **Nedtonat före år 1.** Skivorna 4000 f.Kr. och år 1 (åren före år 1) har `opacity` 0,5. Steget år 1 är därför två skivor med samma bild.
- **Tre klasser i grönt, ordentligt mörka.** 5–20 %, 20–50 % och minst 50 % av rutan (klassen 1–5 % är struken). Den ljusaste har 3,2:1 mot kartans land, så att även den lägsta klassen syns (WCAG 1.4.11); priset är att bilden täcker landet mer än en ljus ton skulle. De tre klasserna skiljer sig mest i ljushet och går att skilja också vid färgblindhet (ΔE00 minst 5, prövat i `tests/odlad-mark.test.mjs`).
- **Bilderna är PNG, 2160 × 1080** (3 × 3 bildpunkter per ruta), 3–18 KB per steg, ritade ur de incheckade rutnäten. Rutorna är medvetet synliga: bilden ska se grov ut, eftersom den är grov.
- **Märkningen** "Modellerad uppskattning (HYDE 3.2)" står i radens `note` i Lager och i rubriken på varje skiva, som är rubriken i teckenförklaringen. När flera lager förklaras samtidigt heter rubriken Teckenförklaring (som för andra bildlager); märkningen står då i rutans text.
- **Före år 1** nämner texten artikelns spann för hela jorden (5–49 miljoner hektar mot modellens 21 för 4000 f.Kr.; 48–333 mot 145 för år 1), ur tabell 2 i artikeln (läst i #3451).
- **Förstudiens utkast** i `data/utkast/hyde/` är rensat. `tools/hyde_forstudie.py` finns kvar eftersom `hyde_odling.py` använder dess hämtning.

## Varför
Rutnäten stämmer med artikelns tabeller (#3451) och blir små i det befintliga bildlagret. Raden följer samma väg som Istidens kust (modellerad, med `caveat`, `keys` och källor), så märkningen syns överallt där lagret syns.

## Inte gjort här
- Jordbruksperioden i `data/perioder.json` och händelser med källa om jordbrukets början (beslutet 2026-12-02, punkt 6) ryms inte i den här pull requesten; de behöver källor som öppnas en och en och är ett eget issue.
- Bete ingår inte, och inget steg för 8000 f.Kr.

## Berör
`data/bildlager.json`, `images/lager/odlad-mark-*.png`, `tools/hyde_odling.py` (steget `bilder`), `css/style.css` (`--odling-1`–`--odling-3`, `rl-crop1`–`rl-crop3`), `schemas/bildlager.schema.json`, `tests/odlad-mark.test.mjs`, `tests/webblasare.mjs`; #3451, #3452, #8; [beslutet 2026-12-02](2026-12-02-odlingsmark-hyde-bygg-smalare.md).
