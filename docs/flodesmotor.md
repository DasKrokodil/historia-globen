# Flödesmotorn (#399)

Animerade flöden längs vägarna i linjelagret, först slavhandelns vägar. Byggd enligt [beslutet om flödesmotorn](beslut/2026-12-11-flodesmotor-ritvag.md) (ja av DasKrokodil 2026-12-11, [batch 2](beslut/2026-12-11-batch-2-och-flodesmotorn.md)). Mätningen: [docs/granskningar/2026-12-11-flodesmotor-matning.md](granskningar/2026-12-11-flodesmotor-matning.md).

## Flödet är av för besökare

**Inget flöde visas på globen i dag.** Två provlägen finns, båda bara i bygget för dev:

- **`?prova=flode`** visar de källbelagda siffrorna, alltså det besökarna ska få se: tio vägar ur [Manning och Liu (2020)](https://jwsr.pitt.edu/ojs/jwsr/article/view/971), en etapp per källväg, 1650–1849. Hur siffrorna är framtagna och vad som saknas: [rapporten 2026-12-24](granskningar/2026-12-24-flodet-tio-vagar-399.md).
- **`?flodesprov=1`** visar **provdata** ur `data/prov/flodesprov.json`: påhittade värden för mätningar av tekniken, tydligt märkta `"provdata": true`. Källan är `tests/fixtures/flodesprov.json`. `scripts/build-site.sh` kopierar den till `dist/data/prov/flodesprov.json` **bara i bygget för dev** (Cloudflares `CF_PAGES_BRANCH` är `main`) eller när `INKLUDERA_FLODESPROV=1` är satt, aldrig i produktionsbygget; `scripts/flodesprov.py` gör kopieringen och `scripts/validate-site.py` underkänner ett bygge där filen finns på fel ställe eller inte är märkt som provdata ([beslutet 2026-12-17](beslut/2026-12-17-provdata-for-flodet-pa-dev-aldrig-i-produktion.md)). Flödet slås på först när provdatan är laddad, så att påhittade och källbelagda siffror aldrig blandas.

SlaveVoyages-databasen har licensen CC BY-NC och används inte som data, bara som länkad källa för regionernas gränser (beslut 2026-10-29).

**Teckenförklaringen** (#3750): enheten ("En prick står för 1000 människor som kom fram under ett årtionde.") och källan med länk står utanför den hopfällbara listan (`pinned` i `js/ui/legend.js`), så att de syns så länge prickarna syns, även i mobil. Hopfällt under dem: riktningen, att siffrorna är uppskattningar, att de som dog under överfarten inte syns, vilka vägar och år som visas och alla källor. I låg liggande yta läggs rutan till höger, så att stegknapparna inte täcker källan.

**Innan flödet visas för besökare** (villkoren i beslutet): källbelagd omfattning per väg och period med spann, en fast siffra per prick som förklaras i teckenförklaringen, flödet bara tillsammans med källan, `historiker` granskar före release, och en mätning på en riktig telefon. Ett sätt att slå på flödet utan provparametern (`LinesLayer.flowOn`) är ett eget beslut när siffrorna finns.

Prova på dev (till exempel på telefonen, utan lokal server): öppna dev-adressen med parametern.

```
https://dev.historiagloben.se/?prova=flode#y=1785&l=routes
https://dev.historiagloben.se/?flodesprov=1#y=1750&l=routes
```

Prova lokalt (källträdet har ingen `data/prov/`, så bygg först):

```
INKLUDERA_FLODESPROV=1 INKLUDERA_PROVLAGE=1 bash scripts/build-site.sh
python3 -m http.server 8000 --directory dist
```

```
http://localhost:8000/?flodesprov=1#y=1750&l=routes
```

Tryck på Spela. Prickarna rör sig bara medan uppspelningen spelar. `&flodesbredd=2048` ger en större flödesbild (högst 2048 × 1024).

## Hur det ritas

- **Flödesbilden** (`Globe.enableFlow`, `js/globe.js`): en egen ekvirektangulär canvas, 1024 × 512 i mobil och 2048 × 1024 på dator, som läggs som en andra genomskinlig textur på en egen sfär strax utanför lagerbildens och det skarpa utsnittets (`R · 1,0035`, `renderOrder` 1). Texturen laddas upp utan mipmaps. Bilden och sfären skapas först när flödet är på och ett år har ett flöde; annars finns de inte.
- **Platt vy** (`FlatMap.enableFlow` och `drawFlow`, `js/ui/flatmap.js`): flödesbilden ritas i kartans vy (samma `_blit` som grundkartan och lagerbilden, med bildens storlek omräknad mot 4096) på en egen genomskinlig canvas `.flat-flow` ovanpå kartan och under etiketterna. Bara den ritas om medan flödet rör sig; kartan, medaljerna och etiketterna står kvar. Medan Platt vy är öppen ritas klotet inte om för flödets skull.
- **Lagerbilden** (4096 × 2048) ritas som förut bara vid `refresh`. Flödet gör inte att `registry.animating()` blir sant.
- **Registret** (`js/layers/registry.js`): en post kan ha `drawFlow(ctx, W, H, t)` och `flowing()` (valfria, bakåtkompatibla). `registry.flowing()` och `registry.drawFlow(ctx, W, H, state, t)` ritar lagren i z-ordning; ett dämpat lager (#235) ritas med `FADE`. I dag anmäler bara linjelagret ett flöde.
- **Linjelagret** (`js/layers/lines.js`): `update` väljer för varje väg som syns de etapper vars `flow` har en period som året ligger i. Antalet prickar = periodens `people` / vägens `flowUnit`, avrundat; ett spann ger det **lägsta** värdet, så att flödet aldrig visar mer än källorna säger säkert. `drawFlow` ger varje prick en fast plats längs etappen (gyllene snittet, så att inga prickar hoppar när antalet ändras), sprider täta flöden mer åt sidan och flyttar dem 4 grader per sekund flödesklocka, i den ordning vägens punkter står. Allt i två `fill`: en mörk kant och en ljus prick (pergament). Inga 3D-objekt (arkitekturbeslut 1 och 4).
- **Klockan** (`js/controllers/flow.js`): går bara medan uppspelningen spelar. Den står still när uppspelningen är pausad, när Lugn rörelse är vald och när webbläsaren säger `prefers-reduced-motion: reduce`; prickarna ritas då på sina platser. Renderingsstatus för proven: `data-flow` på `#globe-canvas` = prickar, bildrutor med rörelse, klockan, bildens storlek och sammanlagd ritningstid (bara i provläget).

## Datafältet

Se [datamodell.md](datamodell.md), avsnittet om `routes/`. I korthet, på vägen och etappen:

```json
{ "id": "…", "flowUnit": 1000,
  "legs": [{ "from": 1525, "to": 1867, "path": [[2.1, 6.25], [-76.8, 17.92]],
    "flow": [{ "from": 1701, "to": 1750, "people": [100000, 120000], "sources": ["…"] }] }] }
```

`tests/flodesmotor.test.mjs` stoppar `flow` utan `flowUnit`, en period utan källor och källor som inte finns i `sources.json`.

## Prov

- `node --test tests/flodesmotor.test.mjs`: antalet prickar ur datan, spannets lägsta värde, av tills det slås på, registrets ordning och dämpning, provläget bara med parametern och provdatan utanför `data/`.
- Webbläsarkontrollen "flödesprovet (#399)" i `tests/webblasare.mjs` (dator och mobil): utan parametern finns ingen flödesbild och ingen hämtning; med den syns prickar och teckenförklaringen, flödet rör sig bara under uppspelning, står still efter paus och med `prefers-reduced-motion`, och Platt vy visar prickarna.
- Mätningen: `tests/flodesmatning.mjs` (ingen kontroll).
