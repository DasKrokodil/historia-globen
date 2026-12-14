# Skogsdata (trädtäcke) för platsens karta: källkontroll (2026-12-11)

**Del av #3022** (fortsättning på #2703, del av #2556). Det här är bara källkontrollen. Inget är byggt, inget är hämtat till repot och inget är lagt i `data/bildlager.json`. Issuet förblir öppet för DasKrokodils beslut.

## Kort svar

| | ESA WorldCover | Hansen/UMD Global Forest Change | Copernicus Global Land Cover (LC100) |
|---|---|---|---|
| Licens enligt öppnad sida | **CC BY 4.0** | **CC BY 4.0** | **CC BY 4.0** enligt Zenodo; Copernicus egen sida gick **inte** att öppna (503) |
| Godkänd enligt CLAUDE.md (CC0, CC BY, public domain) | Ja | Ja | Troligen ja, men **inte fullt kontrollerad** |
| Vad den visar | 11 klasser marktäcke, bland annat träd | Trädtäcke i procent (0–100) år 2000, och förlust efter det | 23 klasser och trädtäcke i procent |
| År för datan | 2020 och 2021 | 2000 (trädtäcket), förlust 2001–2024 | 2015–2019 |
| Upplösning | cirka 10 m | cirka 30 m (1 bågsekund) | 100 m |
| Behövs för Polen | 15 rutor, cirka 1,1 GB | 4 rutor, cirka 1,6 GB | en global fil, cirka 5,7 GB |
| Behövs för Öland | 2 rutor, cirka 80 MB | 1 ruta, cirka 340 MB | samma globala fil |
| Går att läsa en nedskalad version utan att hämta allt | **Ja** (filerna har översiktsnivåer) | Nej (inga översiktsnivåer) | Okänt (servern angav inte stöd för delhämtning) |

**Rekommendation:** ESA WorldCover 2021 för ett testbygge, med Öland först (två rutor). Licensen och krediteringstexten är tydligast, och filerna har inbyggda nedskalade nivåer, så bara några megabyte behöver läsas för en karta i globens skala. Hansen är ett bra andra val om DasKrokodil hellre vill ha en mjuk ton (procent trädtäcke) än klasser, men varje ruta är 340–420 MB. Copernicus LC100 bör vänta tills Copernicus egen licenssida går att öppna.

**Märkningen måste säga att det är skog i dag**, inte vid händelsens tid. Förslag på text längst ned.

## Hur kontrollen gjordes

Varje uppgift nedan kommer från en sida som öppnades 2026-12-11. Filstorlekarna är mätta med HTTP-anrop som bara läser filhuvudet (`Content-Length`), inte med nedladdning. Rutorna för Polen och Öland är uträknade ur gränserna som redan finns i `data/platser.json` (Polen: Natural Earth, längd 14,13–24,1 och bredd 49,02–54,84; Öland: landskapsgränsen, längd 16,39–17,12 och bredd 56,22–57,36). Om filerna har nedskalade nivåer (översikter) kontrollerades genom att läsa de första 64 kB av en fil (HTTP-delhämtning, svar 206) och räkna bildnivåerna i filhuvudet.

## 1. ESA WorldCover

- **Utgivare:** Europeiska rymdorganisationen (ESA), framtaget av WorldCover-konsortiet; distribueras av VITO via Terrascope, AWS Open Data och Zenodo.
- **Licens:** sidan säger att produkten är fri att använda utan begränsning och hänvisar till **Creative Commons Attribution 4.0 International** (CC BY 4.0).
- **Kreditering i en publicerad karta** (källans egen text, ska stå ordagrant): "© ESA WorldCover project 2021 / Contains modified Copernicus Sentinel data (2021) processed by ESA WorldCover consortium". För 2020 byts båda årtalen till 2020.
- **Att citera:** Zanaga m.fl., 2022, *ESA WorldCover 10 m 2021 v200*, https://doi.org/10.5281/zenodo.7254221.
- **Upplösning och format:** cirka 10 m; Cloud Optimized GeoTIFF i EPSG:4326, rutor om 3 × 3 grader (2 651 rutor, cirka 117 GB för hela kartan). Kartan har 11 klasser, varav en är trädtäcke.
- **År:** 2020 (algoritm v100) och 2021 (v200). Sidan varnar för att skillnaden mellan åren delvis beror på algoritmen, inte bara på verklig förändring.
- **Träffsäkerhet enligt källan:** 74,4 % (2020) och 76,7 % (2021), validerat av Wageningen University och IIASA.
- **Storlek, 2021 v200:**
  - Polen: 15 rutor, sammanlagt cirka 1 124 MB (N48E012–N54E024).
  - Öland: 2 rutor (N54E015 och N57E015), cirka 24 MB och 56 MB, sammanlagt cirka 80 MB.
- **Översiktsnivåer:** rutan N54E015 har sju bildnivåer, från 36 000 × 36 000 pixlar ned till 562 × 562. Den minsta nivån motsvarar cirka 0,005 grader per pixel, vilket räcker för en karta i globens skala. Det betyder att ett testbygge kan läsa bara de små nivåerna med delhämtning, i stället för hela rutorna. (Att läsa nivåerna kräver antingen ett verktyg som GDAL eller ett eget litet lässkript; inget nytt beroende läggs till utan DasKrokodils ok.)
- **Öppnade sidor:** https://esa-worldcover.org/en/data-access, https://registry.opendata.aws/esa-worldcover-vito/.

## 2. Hansen/UMD Global Forest Change

- **Utgivare:** Global Land Analysis and Discovery (GLAD), University of Maryland, tillsammans med Global Forest Watch; data från Landsat (USGS/NASA), beräknat i Google Earth Engine.
- **Licens:** sidan säger **Creative Commons Attribution 4.0 International** (CC BY 4.0), även för kommersiellt bruk, med krav på kreditering, länk till licensen och uppgift om ändringar.
- **Kreditering när datan visas** (källans text): "Source: Hansen/UMD/Google/USGS/NASA". Länka till https://glad.earthengine.app/view/global-forest-change (sidan ber om just den adressen).
- **Att citera:** Hansen m.fl. 2013, *High-Resolution Global Maps of 21st-Century Forest Cover Change*, Science 342, s. 850–853.
- **Version:** 1.12 (2000–2024).
- **Upplösning och format:** 1 bågsekund, cirka 30 m vid ekvatorn; GeoTIFF, 8 bitar, rutor om 10 × 10 grader, sju filer per ruta. Den som behövs är `treecover2000`: trädtäcke år 2000 som procent (0–100), där "träd" betyder vegetation högre än 5 m.
- **År:** trädtäcket gäller **år 2000**. Förlustlagret (`lossyear`) täcker 2001–2024, men sidan varnar för att åren före 2011 inte är omräknade och att jämförelser över tid kräver försiktighet.
- **Storlek, `treecover2000`:**
  - Polen: 4 rutor (50N_010E, 50N_020E, 60N_010E, 60N_020E), cirka 403, 406, 338 och 416 MB, sammanlagt cirka 1,56 GB.
  - Öland: 1 ruta (60N_010E), cirka 338 MB.
- **Översiktsnivåer:** filen 60N_010E har bara en bildnivå (40 000 × 40 000). Servern tillåter delhämtning, men utan översikter måste i praktiken hela rutan läsas för att skala ned den. Det är ett skäl att hämta hemifrån enligt beslutet 2026-12-09, inte i molnet.
- **Öppnad sida:** https://storage.googleapis.com/earthenginepartners-hansen/GFC-2024-v1.12/download.html.

## 3. Copernicus Global Land Cover (CGLS-LC100, collection 3)

- **Utgivare:** Copernicus Global Land Service (EU:s Copernicusprogram); kartorna framtagna ur satelliten PROBA-V. Zenodo-posten har upphovspersonerna Buchhorn, Smets, Bertels, De Roo med flera.
- **Licens:** Zenodo-posten (epoken 2019, version 3.0.1, publicerad 2020-09-08) anger **CC BY 4.0**. **Copernicus egen produktsida och handbok gick inte att öppna** (land.copernicus.eu svarade 503, "Temporary disruption to European Environment Agency online services", två försök). Copernicus brukar ha en egen datapolicy, men den är **inte öppnad här och inte antagen**. Licensen är därför bara delvis kontrollerad.
- **Upplösning och format:** 100 m; GeoTIFF i EPSG:4326. Zenodo har bara globala filer: trädtäcke i procent (`Tree-CoverFraction-layer`) cirka 5,65 GB, klasskartan (`Discrete-Classification-map`) cirka 1,71 GB.
- **År:** epokerna 2015, 2016, 2017, 2018 och 2019 (egna Zenodo-poster).
- **Storlek för Polen eller Öland:** ingen landsruta på Zenodo; hela den globala filen behövs om inte en annan distributionsväg (Copernicus egen) används. Servern angav inget stöd för delhämtning (inget `Accept-Ranges` i svaret).
- **Öppnade sidor:** https://zenodo.org/records/3939050 (via Zenodos API). Försökte utan resultat: https://land.copernicus.eu/en/products/global-dynamic-land-cover och handboken på land.copernicus.eu (503).
- **Rekommendation:** vänta. Öppna Copernicus licens och handbok när sidan fungerar igen, och skriv i `data/sources.json` vilken licens som gäller. Är Copernicus licens en annan än CC BY 4.0: fråga DasKrokodil innan källan används.

## Skog i dag är inte skog vid händelsens tid

Ja, märkningen måste säga det. Alla tre källorna visar trädtäcke från år 2000 eller senare, men platsens karta visar händelser från förhistorien till nu. Polen hade enligt issuet mer skog för tusen år sedan och Egypten mindre; ingen av de öppnade källorna säger något om skog före 2000, och det påståendet är inte kontrollerat här. Därför:

- Skriv **källans år** i märkningen (till exempel "Trädtäcke 2021" eller "Trädtäcke år 2000"), på samma sätt som terrängen är märkt.
- Skriv en kort varning, till exempel: **"Skogen på kartan är dagens (2021), inte skogen vid händelsens tid."** Texten ska finnas på fem språk när den byggs.
- Visa inte skogen som om den vore historisk, till exempel genom att tona den efter tidslinjens år, utan en källa för skog i det förflutna.

## Förslag till nästa steg (kräver DasKrokodils ja, görs inte här)

1. **Testbygge med ESA WorldCover 2021 för Öland**, som lokal skärmbild till DasKrokodil, inget publicerat. Läs bara de minsta översiktsnivåerna i de två rutorna.
2. Behöver ett nytt verktyg (till exempel GDAL) användas för att läsa nivåerna: fråga först, eftersom inga nya beroenden får läggas till utan ok. Alternativet är ett litet eget lässkript i `tools/` utan beroenden.
3. Lägg källan i `data/sources.json` (CC BY 4.0, krediteringstexten ovan, kontrollerad 2026-12-11) och i README:ns licensavsnitt först när något byggs.
4. Polen efter Öland. Hansen eller Copernicus bara om DasKrokodil vill jämföra.
