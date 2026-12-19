# Flödesmotorn (#399)

Animerade flöden längs vägarna i linjelagret, först slavhandelns vägar. Byggd enligt [beslutet om flödesmotorn](beslut/2026-12-11-flodesmotor-ritvag.md) (ja av DasKrokodil 2026-12-11, [batch 2](beslut/2026-12-11-batch-2-och-flodesmotorn.md)). Mätningen: [docs/granskningar/2026-12-11-flodesmotor-matning.md](granskningar/2026-12-11-flodesmotor-matning.md).

## Flödet är av för besökare

**Inget flöde visas på globen i dag.** Det finns källbelagda siffror för sex etapper. Underlaget för övriga vägar är ofullständigt. SlaveVoyages-databasen har licensen CC BY-NC och får inte användas som data här (bara som länkad källa för att kontrollera årtal och plats, beslut 2026-10-29). Inga siffror får tas ur minnet. Därför:

- Ouidah–Kingston har flöde för 1650–1869 (väg 5-2, [första granskningen](granskningar/2026-12-15-flodesmotor-kallor-399.md)). Luanda–Salvador företräder hela väg 7-4. Den och fyra [nya regionpar](granskningar/2026-12-16-flodesvagar-3749.md) använder hela årtionden till och med 1849. Provläget läser enbart provvärden även när en etapp saknas i provfilen.
- Flödet slås bara på med provparametern **`?flodesprov=1`** i adressen. Då läses **provdata** ur `data/prov/flodesprov.json`: syntetiska värden (en mjuk kurva per etapp, högst ett par tiotal prickar per årtionde, en prick står för 1 000 människor under ett årtionde, [beslut 2026-12-19](beslut/2026-12-19-flodets-utseende-4124.md)), tydligt märkta `"provdata": true`. Källan är `tests/fixtures/flodesprov.json`. `scripts/build-site.sh` kopierar den till `dist/data/prov/flodesprov.json` **bara i bygget för dev** (Cloudflares `CF_PAGES_BRANCH` är `main`) eller när `INKLUDERA_FLODESPROV=1` är satt, aldrig i produktionsbygget (`CF_PAGES_BRANCH=production`); `scripts/flodesprov.py` gör kopieringen och `scripts/validate-site.py` underkänner ett bygge där filen finns på fel ställe eller inte är märkt som provdata ([beslutet 2026-12-17](beslut/2026-12-17-provdata-for-flodet-pa-dev-aldrig-i-produktion.md)). Appen läser den bara med parametern. På historiagloben.se svarar sökvägen därför 404, och appen skriver en varning i konsolen utan att något syns.
- Teckenförklaringen (`render.js`, rutan "Flöde") säger "En prick = 1 000 människor under ett årtionde" (`legend.flowUnit`), visar källorna för etappernas riktiga siffror som länkar (#3750; i provläget de källor som de riktiga siffrorna för vägarna bygger på, med texten att siffrorna i provläget är påhittade, `legend.flowProv` i `data/ui/`).
- Valet av etapper i provdatan (triangelns etapp Ouidah–Kingston, båda etapperna Luanda–Brasilien och Zanzibar–Muskat) följer bara i vilken ordning punkterna står i vägens `path`. Riktningen är inte kontrollerad av en historiker.

**Innan flödet visas för besökare** (villkoren i beslutet): källbelagd omfattning per väg och period med spann, en fast siffra per prick som förklaras i teckenförklaringen, flödet bara tillsammans med källan, `historiker` granskar före release, och en mätning på en riktig telefon. Ett sätt att slå på flödet utan provparametern (`LinesLayer.flowOn`) är ett eget beslut när siffrorna finns.

Prova på dev (till exempel på telefonen, utan lokal server): öppna dev-adressen med parametern.

```
https://dev.historiagloben.se/?flodesprov=1#y=1750&l=routes
```

Prova lokalt (källträdet har ingen `data/prov/`, så bygg först):

```
INKLUDERA_FLODESPROV=1 bash scripts/build-site.sh
python3 -m http.server 8000 --directory dist
```

```
http://localhost:8000/?flodesprov=1#y=1750&l=routes
```

Tryck på Spela. Prickarna rör sig bara medan uppspelningen spelar. Flödesbildens bredd väljs efter skärmen (1536 × 768 på smal skärm och pekskärm, 2048 × 1024 på bred skärm); `&flodesbredd=1024`, `1536` eller `2048` styr för hand (högst 2048 × 1024), till exempel för att jämföra skärpa och värme på telefonen.

## Hur det ritas

- **Flödesbilden** (`Globe.enableFlow`, `js/globe.js`): en egen ekvirektangulär canvas, 1536 × 768 på smal skärm och pekskärm och 2048 × 1024 på bred skärm (`defaultFlowWidth`, `js/controllers/flow.js`; 1024 × 512 gav suddiga prickar, #4124; högst 2048 × 1024), som läggs som en andra genomskinlig textur på en egen sfär strax utanför lagerbildens och det skarpa utsnittets (`R · 1,0035`, `renderOrder` 1). Texturen laddas upp utan mipmaps. Bilden och sfären skapas bara när flödet slås på; annars finns de inte.
- **Platt vy** (`FlatMap.enableFlow` och `drawFlow`, `js/ui/flatmap.js`): flödesbilden ritas i kartans vy (samma `_blit` som grundkartan och lagerbilden, med bildens storlek omräknad mot 4096) på en egen genomskinlig canvas `.flat-flow` ovanpå kartan och under etiketterna. Bara den ritas om medan flödet rör sig; kartan, medaljerna och etiketterna står kvar. Medan Platt vy är öppen ritas klotet inte om för flödets skull.
- **Lagerbilden** (4096 × 2048) ritas som förut bara vid `refresh`. Flödet gör inte att `registry.animating()` blir sant.
- **Registret** (`js/layers/registry.js`): en post kan ha `drawFlow(ctx, W, H, t)` och `flowing()` (valfria, bakåtkompatibla). `registry.flowing()` och `registry.drawFlow(ctx, W, H, state, t)` ritar lagren i z-ordning; ett dämpat lager (#235) ritas med `FADE`. I dag anmäler bara linjelagret ett flöde.
- **Linjelagret** (`js/layers/lines.js`): `update` väljer för varje väg som syns de etapper vars `flow` har en period som året ligger i. Antalet prickar = periodens `people` / vägens `flowUnit`, avrundat; ett spann ger det **lägsta** värdet, så att flödet aldrig visar mer än källorna säger säkert. `drawFlow` lägger prickarna jämnt längs etappen (lite oregelbundet, samma varje bildruta) och flyttar dem 4 grader per sekund flödesklocka, i den ordning vägens punkter står. Allt i två `fill`: en mörk kant och en ljus prick (pergament). Inga 3D-objekt (arkitekturbeslut 1 och 4).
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
