# Animationer på globen: så bygger du en till (#4739)

Beslut: [2026-12-24](beslut/2026-12-24-animationer-ramverk-4739.md). Prova: `?prova=animationer`, gå till 1919, öppna "Eddington prövar Einsteins teori under en solförmörkelse" och tryck **Spela ögonblick**.

## Delarna

| Del | Ansvar |
|---|---|
| `data/moments.json` | Vad som visas: händelse, tider, texter och källor. Laddas av alla besökare, så håll den liten. Fälten står i [datamodell.md](datamodell.md) |
| `data/animationer/<händelse>.json` | Källans mätvärden (`track`), en fil per animation. Hämtas först när den spelas |
| `js/animationer.js` | Uppspelaren: rutan, knapparna, klockan, stegtexterna, etiketterna, lugn rörelse, Escape. Samma för alla animationer |
| `js/animationer/<scen>.js` | Scenen: ritar just den här rörelsen. Hämtas först när den spelas |
| `js/animationer/bana.js` | Rena hjälpfunktioner: mjuk övergång, läget på en bana vid en viss minut, vilket steg som gäller |
| `js/layers/moments.js` | Vet vilken händelse som har ett ögonblick och om det spelas, och ritar slutbilden i Platt karta |

## Lägga till en animation
1. **Händelsen** ska redan finnas i `data/handelser/` med tid och plats.
2. **Öppna källan till rörelsen** (väg, fart, tider) och lägg den i `data/sources.json`. Finns ingen källa till rörelsen byggs animationen inte.
3. **Ny post i `data/moments.json`** med `type: "animation"`. Källans värden läggs i `data/animationer/<händelsens id>.json` (`schema`, `notes`, `source`, `columns`, `rows`), och `track` är sökvägen dit. Aldrig i koden. Scenen får innehållet som `post.track`. Uträknade värden förklaras i `caption`.
4. **Ny scen** i `js/animationer/<scen>.js`. Lägg namnet i `SCENER` i `js/animationer.js` och i `scene` i `schemas/moments.schema.json`.
5. **Prov** i `tests/` för det som går att räkna, till exempel att figuren är på rätt plats vid källans klockslag. Webbläsarprovet i `tests/webblasare.mjs` finns redan för uppspelaren.

En ny animation av en sort som redan finns behöver ofta bara en post och en befintlig scen.

## Scenens gränssnitt

```js
export function skapa({ globe, grupp, post, data, farg, etikett, smal }) {
  // grupp: THREE.Group ovanpå klotet, städas av uppspelaren. post: raden i moments.json.
  // farg: färger ur :root. etikett(at, namn, tid, {dx, dy}) ger { tand(bool) }. smal(): sant i mobilbredd.
  return {
    rita(ms) { return '12:01'; },            // ställer in bilden för tiden ms, ger klocktexten
    kamera(ms) { return { lat, lon, zoom }; },
    platt(ctx, W, H, u) {},                  // slutbilden på den ekvirektangulära lagerbilden
  };
}
```

**Allt ska vara en ren funktion av `ms`.** Inget tillstånd mellan bildrutor: då blir slutbilden vid lugn rörelse exakt samma som sista bildrutan, och omspelning fungerar av sig själv. Rita rörelsen som 3D-objekt; lagerbilden ritas inte om medan animationen spelas, för prestandans skull.

## Regler
- **Källa för rörelsen**, högst `source-checked`. Är källorna oense står det i `caption` eller i stegets text.
- **Märkningen "Illustration, inte skalenlig"** läggs dit av uppspelaren. Ta inte bort den. Skriv i `caption` vad som är beräknat, hur mycket tiden är förkortad och vad som är tillagt.
- **Inget startar av sig självt**, inget blinkar och inget ljud spelas. Kameran rör sig mjukt.
- **Texterna** finns på alla fem språken. En stegtext ska hinna läsas: räkna med minst två sekunder.
- **Etiketterna** får inte hamna bakom faktarutan. Kontrollera 1280 och 400 px.
- **Katastrofer** (Tjernobyl, Hiroshima, Nagasaki med flera): inga människor som skadas, ingen explosion som effekt, dämpade färger och en text som säger att det var en tragedi. Antal offer bara ur öppnade källor och som spann. Granskas av `historiker` före ihopslagning. Alla regler står i #4739.

## Testa
```
node --test tests/animationer.test.mjs
python3 scripts/validate-site.py
ENDAST="Animationer" BREDD=dator node tests/webblasare.mjs 8000
ENDAST="Animationer" BREDD=mobil node tests/webblasare.mjs 8000
```
Titta själv på globen, i Platt karta och med lugn rörelse.

## Vågen: `vag`
En våg från händelsens plats, för havet (`"medium": "sea"`) eller luften (`"air"`). En ny våg behöver bara en post och en fil i `data/animationer/`; tsunamin 1960 och Hunga Tonga 2022 är förlagor.

- `columns`: `["lat", "lon", "minutes"]`, en rad per uppmätt plats. `minutes` räknas från `start` (UTC).
- `hours` är hur många timmar som visas och `play` mellan vilka millisekunder. En plats som nås efter *h* timmar tänds vid `play[0] + (play[1] − play[0]) · h / hours`; använd samma tal i `steps`.
- `camera`: rader med timme, latitud, longitud och zoom. `places`: platserna med namn (högst fyra eller fem); utan `row` är det startplatsen, `point` är en plats vars tid inte räknas in i farten (motpunkten), `wide` visas bara på bred skärm.
- Farten åt varje håll vägs ihop ur platsernas tider (`fartRunt`), så fronten är utjämnad. Provet i `tests/animationer.test.mjs` kräver att den når varje plats inom en timme från den uppmätta tiden, och de namngivna platserna, som väger tyngre, inom en halvtimme. Utelämna mätare inne i vikar och skriv i `notes` vilka som är borta och varför.
- En havsvåg ritas inte på land och stannar vid land som är bredare än cirka 40 mil. En luftvåg går runt klotet och kommer tillbaka från motpunkten.
