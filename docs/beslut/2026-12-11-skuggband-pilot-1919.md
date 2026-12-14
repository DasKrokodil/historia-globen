# Skuggbandet 1919 som en linje (pilot, 2026-12-11)

**Beslut av DasKrokodil 2026-12-11:** alternativ 1 i #3387. En förmörkelses skuggband visas som en linje, totalitetens mittlinje, i det befintliga linjelagret. Ingen ny lagertyp.

## Beslut
1. **Pilot med en förmörkelse:** bara solförmörkelsen 29 maj 1919 (Eddington på Príncipe, expeditionen i Sobral). Linjen ligger i `data/routes/himlen.json` med id `solformorkelsen-1919-mittlinje`, är kopplad till händelsen `eddingtons-formorkelse-pa-principe` ("Läs mer") och syns år 1919.
2. **Område prövas först när piloten är sedd.** Om bandet senare ska visas som område (alternativ 2) beslutas det i ett eget issue.
3. **Källa:** NASA:s bantabell för förmörkelsen (Fred Espenak, NASA/GSFC, [SE1919May29Tpath](https://eclipse.gsfc.nasa.gov/SEpath/SEpath1901/SE1919May29Tpath.html), inte upphovsrättsskyddad). Varje punkt på linjen är en rad ur tabellens kolumn för mittlinjen (en per minut 11.30–14.47 världstid och ändpunkterna vid soluppgång och solnedgång), omräknad från grader och minuter till decimalgrader. Längsta totaliteten är jämförd med NASA:s dekadtabell 1911–1920. Källposterna är `nasa-espenak-se1919-bantabell` och `nasa-espenak-se-dekad-1911`. Granskningsstatus `source-checked`.
4. **Bredden redovisas i text, inte som geometri:** sammanfattningen säger att bandet var cirka 180–244 km brett, och noten ger tabellens värden (cirka 180 km i början och slutet, som bredast 244 km över Atlanten) och totalitetens längd på mittlinjen (cirka 3 minuter i början och slutet, som längst cirka 6 minuter 51 sekunder: 6 min 50,7 s i bantabellen, 6 min 51 s i katalogen).
5. **Kategori `vetenskap`:** händelsernas kategori `rymden` är inte tillåten för linjer, och `vetenskap` är tillåten sedan [beslutet om linjernas kategori](2026-12-11-linjer-kategori-och-synlighet.md). Ingen ny kategori.
6. **Temat Himlen slår på vyn Resor** (`"view": "resor"` i `data/teman.json`), så att linjen syns när temat väljs. Det är samma mönster som för Transport och kommunikation och Mat och grödor i [beslutet om linjernas synlighet](2026-12-11-linjer-kategori-och-synlighet.md); inget annat i temat ändras.
7. **Inget flöde:** linjen har ingen `flow` och är en vanlig linje (`kind: "trade"`, ritas stilla och dämpad), så flödesmotorn ([2026-12-11-flodesmotor-ritvag.md](2026-12-11-flodesmotor-ritvag.md)) berörs inte.

## Berör
#3387, #2641, #2640, #2604. Arkitekturen, datamodellen och lagertyperna är oförändrade.

## Ersatt 2026-12-12
Linjen ersattes av bandet (#3461, [2026-12-12-footprint-pa-handelse.md](2026-12-12-footprint-pa-handelse.md)): totalitetsbandet ritas som en yta (fältet `footprint` på `eddingtons-formorkelse-pa-principe`), linjen `solformorkelsen-1919-mittlinje` och `data/routes/himlen.json` är borttagna, och temat Himlen har inte längre `"view": "resor"`.
