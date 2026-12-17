# Klimatzoner som lager på globen (#3802, del av #55)

Datum: 2026-12-17. Beslutat av DasKrokodil genom "gör som rekommenderat" 2026-12-15 (förstudien om klimatzoner, #3795); han ser skärmbilderna i pull requesten innan något slås ihop.

## Beslut

- Ett nytt bildlager "Klimatzoner (1901–2020)" (rad `klimatzoner`, `kind: lager`, grupp `perspective`) i `data/bildlager.json`, av som standard.
- Fyra skivor, en per 30-årsperiod (1901–1930, 1931–1960, 1961–1990, 1991–2020), med `from` och `to` lika med periodens år. Lagret följer tidsreglaget. **Före 1901 och efter 2020 finns ingen skiva**, så ingenting ritas, och Lager säger "Ingen data för året · data från 1901" (eller "till 2020").
- Fem huvudgrupper A–E (tropiskt, torrt, tempererat, kallt, polärt) efter första bokstaven i Köppen–Geiger-klassen. Färgerna (`--zon-a` … `--zon-e`) skiljer sig tydligt i ljushet (A mörkast, E ljusast) och går att skilja åt också vid färgblindhet; varje färg har text bredvid i teckenförklaringen. Färgerna är samma i bilderna (`tools/klimatzoner.py`), i CSS och i teckenförklaringen, och det kontrolleras i `tests/klimatzoner.test.mjs`.
- Märket (skivans rubrik) säger vilken period och att det är räknat ur mätningar: "Klimatet under perioden 1961–1990, räknat ur mätningar". Texten om osäkerheten (`caveat`) har träffsäkerheten per period ur Beck m.fl. 2023 (andel av väderstationerna där huvudgruppen stämde: 94,2 / 94,7 / 92,4 / 91,7 %), att stationerna är färre i de tidiga perioderna och att artikeln bedömer träffsäkerheten som något överskattad, samt att inga sådana kartor finns före 1901 och att klimatet inte var detsamma då.
- **Ihop med riken och religion: en text i teckenförklaringen, ingen spärr i Lager.** Texten säger att zonerna är ett eget perspektiv, inte förklarar rikenas eller religionernas utbredning och inte ska läsas ihop med dem.
- Inte i platsens karta och inte som kartbotten (0,1°, cirka 11 km, är för grovt för en plats).
- Källa och licens: `beck-2023-koppen` i `data/sources.json`, CC BY 4.0 enligt arkivposten och artikeln; **Källorna skiljer sig** (projektets webbsida länkar till CC BY-NC 4.0), se källposten.

## En liten kodändring

Raden "data från …" i Lager avrundar en ungefärlig gräns till närmaste 500 år, och en skiva med `caveat` räknas som ungefärlig. För klimatperioderna blev det "data från cirka 2000" i stället för 1901. Skivan har därför ett nytt valfritt fält `approx: false` som säger att gränserna är exakta (`sliceCoverage` i `js/layers/images.js`, provat i `tests/images.test.mjs`). Alla andra skivor beter sig som förut.

## Konsekvenser

- Fyra bilder om cirka 0,1 MB var (3600 × 1800, palett-PNG med genomskinligt hav).
- Ingen ny lagertyp och ingen ändring i arkitekturen.
