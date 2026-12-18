# Mars landningsplatser: sju händelser och sju poster, med öppen källskillnad (#3739)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationen följdes.

**Datum:** 2026-12-18 (genomfört av nattkörningen)

## Beslut
Ur issuet #3739 (rekommendation: "Ja. Först när U4 finns", U4 = #3738, [beslutet 2026-12-18](2026-12-18-mars-i-dialogen.md)) och förstudien [2026-12-15-rymden.md](../forstudier/2026-12-15-rymden.md).

1. **En händelse per landning** i `data/handelser/` (Viking 1, Viking 2, Mars Pathfinder, Spirit, Opportunity, Phoenix, Curiosity), på samma sätt som Apollo-händelserna: årtalet är landningens, `location` är en jordplats (uppskjutningen vid Cape Canaveral) och datumet är i världstid. Bara landningarna som har en källa med koordinat får en Mars-post; Perseverance, InSight, Zhurong m.fl. kommer i #3740.
2. **En post per landningsplats** i `data/rymd.json` (`body: "mars"`). Koordinaten är NASA/PDS ODE:s, omräknad från 0–360° Ö till kartans −180 till 180 (längd över 180 minus 360; prov i `tests/rymd-mars.test.mjs`).
3. **Granskningsnivå per post, enligt källpolicyn** (tre öppnade källor till koordinaten: NASA/PDS ODE, NASA NSSDCA och NASA GISS Mars24; en bildpunkt på 2048 × 1024 är cirka 0,18°, cirka 10 km): `two-sources` när minst två av dem ger samma punkt inom en bildpunkt: Viking 1, Spirit, Opportunity, Phoenix (ODE och GISS; NSSDCA:s värde är nominellt och räknas inte) och Curiosity (ODE och GISS, som kan bygga på samma mätning, vilket checkNote säger). **Viking 2 och Mars Pathfinder är `source-checked` med noten "Källorna skiljer sig":** för Viking 2 ger ODE och NSSDCA cirka 47,65° N men GISS 48,27° N (Kuchynka m.fl. 2014, cirka 36 km); för Pathfinder ger de tre källorna 19,10, 19,33 och 19,47° N. Den ritade punkten är ODE:s värde (Folkner m.fl. 1997, radiospårning), och noten visar spannet; ingen källa väljs i tysthet. Pathfinders slutdatum (NSSDCA 27 september 1997, GISS 7 oktober 1997) står inte i texten eftersom källorna är oense.
4. **Källor:** NASA NSSDCA-sidorna (public domain), NASA/PDS ODE och NASA GISS Mars24 (länkade källor, bara koordinater och datum som fakta, ingen text kopierad) och USGS/IAU Gazetteer (public domain; bara för att kontrollera att punkten ligger inom det namngivna området).
5. **Texter** på fem språk, egna sammanfattningar.

## Berör
#3739, #3738, #3740; `data/handelser/1946-1979.json`, `data/handelser/1980-.json`, `data/rymd.json`, `data/sources.json`, `README.md`, `tests/rymd-mars.test.mjs`.
