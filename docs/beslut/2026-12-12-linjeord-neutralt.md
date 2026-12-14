# Neutralt ord för linjetypen trade i linjerutan (#3449)

**Datum:** 2026-12-12

## Beslut
DasKrokodil valde alternativ 1 i #3449: etiketten för `kind: "trade"` i linjerutan byts från "Handelsväg" till ett neutralare ord, bara i texterna i `data/ui/` (`route.kind.trade`). Orden är sv "Väg eller linje", en "Route or line", de "Weg oder Linie", es "Ruta o línea" och fr "Route ou ligne". `route.kind.voyage` ("Resa") är oförändrad. Datamodellen, schemat och koden är oförändrade.

## Varför
Rutan kallade alla stilla linjer för handelsvägar, även telegraf- och kabellinjer och skuggbandet 1919, vilket är en felaktig uppgift i gränssnittet. Alternativ 1 kräver minst arbete och rör inte datamodellen.

## Berör
`data/ui/{sv,en,de,es,fr}.json`, `js/ui/routepop.js` (läser nyckeln, oförändrad), `docs/ordlista-oversattning.md`. Om fler sorters linjer kommer kan ett eget värde i `kind` (alternativ 2 i #3449) prövas senare. Texter om faktiska handelsvägar i `data/` rörs inte.
