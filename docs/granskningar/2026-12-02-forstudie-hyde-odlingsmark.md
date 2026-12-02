# Förstudie: odlad mark och bete över tid (HYDE 3.2) som lager

**Datum:** 2026-12-02 · **Issue:** [#8](https://github.com/DasKrokodil/historia-globen/issues/8) (del av) · **Beslut:** [2026-12-02-version-9-efter-kallsokningen.md](../beslut/2026-12-02-version-9-efter-kallsokningen.md), punkt 2 · **Gjord av:** Claude Code (Opus), underagent i en dirigenttråd

Inget är byggt i appen. Inga filer som appen läser är ändrade. Skriptet ligger i `tools/hyde_forstudie.py`, små utdata och förhandsbilder i `data/utkast/hyde/` (läses inte av appen).

## Kort sammanfattning

- **Det går att bygga, och det blir litet.** Sju tidssteg som genomskinliga bilder (720×360) väger **72 KB tillsammans**. Uppskalade till globens 4096×2048 är de 147 KB. Lagret passar i det bildlager som redan finns (`js/layers/images.js`, bildlager v2 #1325), så det behövs ingen ny lagertyp.
- **Siffrorna stämmer med artikeln.** Mina rutnät ger samma globala summor som artikelns tabeller 2, 5 och 6. Till exempel 145 Mha odlad mark år 1 och 1 531 Mha år 2000.
- **Steget 8000 f.Kr. är nästan tomt.** Modellen har bara cirka 0,01 Mha odlad mark i hela världen då. Ingen ruta når 1 %. Ett lager som börjar där visar en tom jord, och det kan läsas som att det inte fanns något jordbruk. Börja lagret vid 4000 f.Kr.
- **Bete är svagare än åker.** Artikeln säger själv att betet är "mycket mer osäkert". Dessutom har modellen **inget bete alls i Amerika före 1500**. Det är ett antagande i modellen och behöver historikerns bedömning innan bete visas.
- **Det finns en nyare version, HYDE 3.3** (2023, licens CC BY 4.0). Dess filer gick inte att nå härifrån. Se avsnitt 2.
- **Licenserna skiljer sig åt:** DANS-posten anger CC0, men datamängdens egen readme säger CC BY 3.0. Båda är tillåtna enligt CLAUDE.md. Kreditera enligt CC BY så är båda uppfyllda.
- **Underagenter gick inte att starta** (verktyget saknades i den här körningen). Expertgranskningen (arkitekt, ux-tillganglighet, historiker, lärare) återstår, se avsnitt 6.

**Rekommendation till DasKrokodil: bygg smalare.** Se sista avsnittet.

---

## 1. Öppnade källor

Allt öppnat 2026-12-02 från den här sessionen. Licensen är återgiven så som jag läste den, med egna ord.

| Vad | URL | Resultat | Licens som jag läste den |
|---|---|---|---|
| DANS-posten, Dataverse-API:t (metadata och fillista) | `https://archaeology.datastations.nl/api/datasets/:persistentId/?persistentId=doi:10.17026/DANS-25G-GEZ3` | HTTP 200. Titel "Anthropogenic land-use estimates for the Holocene; HYDE 3.2", **version 2.0**, utgiven 2025-06-02. Fem filer, bland dem `HYDE3_2_1-baseline.zip` (5 339 653 974 byte), `HYDE3_2_1-general_supplementary.zip` (23 585 889 byte) och `readme_release_HYDE3.2.1.txt`. I anteckningen står att datamängden är 77,8 GB uppackad | **CC0-1.0** (fältet `license`, med länk till creativecommons.org/publicdomain/zero/1.0) |
| DANS-postens webbsida | `https://archaeology.datastations.nl/dataset.xhtml?persistentId=doi:10.17026/DANS-25G-GEZ3` | HTTP 200, samma post | (se ovan) |
| `readme_release_HYDE3.2.1.txt` (i posten, 8 826 byte) | `https://archaeology.datastations.nl/api/access/datafile/5396388` | HTTP 200. Versionen är **HYDE 3.2.1** (12 september 2017). Beskriver filerna: `cropland`, `grazing`, `pasture`, `rangeland` m.fl., alla i **km² per ruta**, 5 bågminuter (4320×2160), ESRI ASCII grid. `garea_cr.asc` är rutans totala yta i km², `maxln_cr.asc` största möjliga landyta i km² | Readme säger att **CC BY 3.0 gäller all HYDE-data**. Det skiljer sig från DANS-postens CC0 |
| Artikeln i ESSD (webbsidan) | `https://essd.copernicus.org/articles/9/927/2017/` | HTTP 200. Klein Goldewijk, Beusen, Doelman, Stehfest (2017), *Anthropogenic land use estimates for the Holocene – HYDE 3.2*, ESSD 9:927–953, doi:10.5194/essd-9-927-2017 | **CC BY 3.0** ("distributed under the Creative Commons Attribution 3.0 License") |
| Artikeln som PDF (läst i sin helhet med pdftotext) | `https://essd.copernicus.org/articles/9/927/2017/essd-9-927-2017.pdf` | HTTP 200. Sammanfattningen, avsnitt 2.3, 3.2, 4.6, 5, 6 och tabellerna 2, 5 och 6 används nedan | CC BY 3.0 |
| HYDE 3.3 på Utrechts universitets datapublicering (Yoda) | `https://public.yoda.uu.nl/geo/UU01/AEZZIT.html` (DOI 10.24416/UU01-AEZZIT) | HTTP 200. "History Database of the Global Environment 3.3", utgiven **2023-11-30**, säger att den ersätter HYDE 3.2 från 2017, täcker 10 000 f.Kr.–2023, samma upplösning och filformat. Relationen "IsNewVersionOf" pekar på DANS-posten | **CC BY 4.0** ("Creative Commons Attribution 4.0 International Public License") |
| HYDE 3.3, filerna | `https://geo.public.data.uu.nl/vault-hyde/HYDE%203.3%5B1701183392%5D/` | **Ej nådd:** servern svarar med en robotkontroll ("Making sure you're not a bot", Anubis) som kräver JavaScript. Jag har inte försökt ta mig runt den | – |
| PBL:s sida om HYDE | `https://www.pbl.nl/en/hyde-history-database-of-the-global-environment` | **Ej nådd: HTTP 403** från webbplatsen | – |
| Licenstexterna | `creativecommons.org/publicdomain/zero/1.0/legalcode`, `/licenses/by/3.0/legalcode`, `/licenses/by/4.0/legalcode` | HTTP 200 alla tre | – |

**Hur jag hittade HYDE 3.3:** DANS sökfunktion gav bara 3.2-posterna (och två ersatta äldre versioner av 3.2). DOI:n för 3.3 prövade jag ur minnet. Den ledde till sidan ovan, och allt jag skriver om 3.3 kommer från den öppnade sidan.

**Källorna skiljer sig:**
1. **Licens för datan:** CC0 enligt DANS-posten, CC BY 3.0 enligt readme i samma post. Båda är tillåtna (CLAUDE.md, Licenser). Förslag: kreditera enligt CC BY 3.0, för då följer vi båda.
2. **Tabell 2 i PDF:en** har två uppenbart felaktiga värden i raden "World" (1850: "20", 1920: "51"). Sammanfattningen anger 578 Mha för 1850. Det rör inte våra sju steg.

## 2. Nyare version: HYDE 3.3

| | HYDE 3.2.1 (DANS) | HYDE 3.3 (Yoda, Utrecht) |
|---|---|---|
| Utgiven | 2017 (DANS-postens version 2.0: 2025-06-02) | 2023-11-30 (senast ändrad 2026-09-28) |
| Period | 10 000 f.Kr.–2015 (regionfilerna går till 2017) | 10 000 f.Kr.–2023 |
| Format | 5′ ESRI ASCII grid, km² per ruta | Samma enligt sidan |
| Licens | CC0 (DANS) / CC BY 3.0 (readme) | CC BY 4.0 |
| Vetenskaplig artikel | Ja, ESSD 2017, med osäkerhetsavsnitt och tabeller | **Ej verifierat.** Sidan länkar bara till 2017 års artikel om 3.2 |
| Filerna går att läsa härifrån | Ja (range-anrop mot objektlagringen) | **Nej** (robotkontroll) |

**Bör 3.3 användas i stället?** Den är nyare, säger själv att den ersätter 3.2 och har en ren CC BY 4.0-licens. Men jag kunde inte öppna filerna, och jag hittade ingen artikel som beskriver vad som ändrats och hur osäkerheten ser ut. Hela förstudien (summor, osäkerhet, bilder) bygger därför på 3.2.1. Förslag: bygg den första versionen på 3.2.1, som beslutet säger. Byt till 3.3 bara om någon kan hämta filerna (till exempel i en webbläsare på egen dator) och det finns dokumentation om vad som skiljer. Skriptet fungerar för 3.3 om filnamnen är desamma.

## 3. Vad som laddades ner, och hur

**Metod:** Dataverse svarar med en omdirigering till en tidsbegränsad adress i objektlagringen (objectstore.surf.nl), och den tar emot HTTP Range-anrop. Skriptet läser slutet av zip-filen (EOCD och ZIP64-posten), sedan hela centralkatalogen (2 738 poster i baseline.zip). Därefter hämtar det bara de enskilda poster som behövs: lokal header plus komprimerad data.

**Ett hinder och hur det löstes:** posterna i `baseline.zip` är packade med **Deflate64** (zip-metod 9). Varken `zlib` eller Pythons `zipfile` klarar det formatet. Skriptet har därför en egen uppackare i ren Python (cirka 100 rader). Den är kontrollerad mot zlib på vanlig Deflate-data, och varje uppackad fil kontrolleras mot zip-katalogens CRC32. Alla 34 filer stämde. `general_supplementary.zip` använder vanlig Deflate.

**Vilka år:** HYDE:s filer heter `8000BC`, `4000BC`, `0AD`, `1000AD`, `1500AD`, `1800AD` och `2000AD`. Regionfilerna har kolumnerna −8000, −4000, 0, 1000 och så vidare. **"0AD" är HYDE:s steg närmast 1 e.Kr.** Nästa steg är 100 e.Kr., och artikelns tabeller kallar samma värden "1 CE" (145 Mha stämmer exakt). Om HYDE:s −8000 betyder 8000 f.Kr. (astronomiskt −7999) eller astronomiskt −8000 framgår inte av filerna. Ett år hit eller dit spelar ingen roll i steg om 1 000 år.

**Hämtat:**

| Vad | Komprimerat |
|---|---|
| Zip-katalogerna (svans och centralkatalog, båda zip-filerna) | 0,38 MB |
| `garea_cr.asc` och `maxln_cr.asc` (allmänna filer) | 1,49 MB |
| `cropland`, `grazing`, `pasture`, `rangeland` × 7 steg (28 filer) + HYDE:s regionsummor `*_r.txt` (4 filer) | 98,71 MB |
| Ett första försök som avbröts (fel i uppackaren, filen hämtades om) | cirka 4,8 MB |
| **Totalt** | **cirka 105 MB**, alltså cirka 2 % av baseline.zip (5,34 GB) |

Uppackat tog det 1,6 GB tillfälligt i `/tmp/hyde-ra/` (utanför repot). Katalogen raderades när arbetet var klart. Python som läste nedladdade filer kördes med `python3 -I`.

**Enheter, kontrollerade:** filhuvudet i varje `.asc` är `ncols 4320, nrows 2160, xllcorner −180, yllcorner −90, cellsize 0.0833333, NODATA −9999`. Enligt readme är värdena km² per ruta. Det bekräftas av att rutnätets summa över jorden blir exakt HYDE:s egen totalsumma (raden "Total" i `cropland_r.txt` och de andra regionfilerna) och artikelns tabeller (se avsnitt 4). Summan av `garea_cr.asc` är 135,2 miljoner km² (hela jordens landrutor inklusive Antarktis), och summan av `maxln_cr.asc` är 129,9 miljoner km².

**Beräkning (`python3 -I tools/hyde_forstudie.py rakna`):**
1. Summera 6×6 (0,5°) och 12×12 (1°) rutor med 5′-värden i km².
2. Andel = summa km² odlat (eller bete) / rutans totala yta (`garea_cr.asc`). Det är en andel av hela rutan, inte bara av landet. Det ger lägre värden vid kuster, men det är enkelt och ärligt.
3. Grova klasser (förslag): 0 = under 1 %, 1 = 1–5 %, 2 = 5–20 %, 3 = 20–50 %, 4 = minst 50 %. Det är "mättnad", inte procent per ruta.
4. Bilder: odling i mörk rödbrun (#7a3a12), bete i mörk blågrön (#2f5d50) med snedstreck. Täckningen (alfa) stiger med klassen.

**Filstorlekar** (alla sju steg tillsammans, bara rutor med data):

| Form | Per steg | Sju steg | Incheckad? |
|---|---|---|---|
| Klassrutnät 0,5° binärt (720×360, en byte per ruta), odling och bete var för sig | 259 KB × 2 | 3,6 MB | nej |
| Klassrutnät 1° binärt (360×180) | 65 KB × 2 | 0,9 MB | nej |
| Klass-JSON 0,5°, odling och bete i ett tecken per ruta | – | 1,8 MB (74 KB gzippad) | nej |
| **Ett lager per steg, odling och bete i samma genomskinliga webp, 720×360, förlustfri** | 0,2–24 KB | **72 KB** | ja, `data/utkast/hyde/raster/lager_*.webp` |
| Samma, uppskalat till 4096×2048 webp | 1–45 KB | 147 KB | nej |
| Odling och bete som separata webp, 720×360 | – | 30 KB + 41 KB | ja, `raster/odling_*` och `raster/bete_*` |
| Separata, 720×360 png | – | 76 KB + 110 KB | nej |
| Separata, 4096×2048 webp / png | – | 67 + 92 KB / 360 + 432 KB | nej |
| Förhandsbild med hav och land (720×360, webp) | 18–29 KB | 173 KB | ja, `data/utkast/hyde/forhandsbild_*.webp` |

Incheckat totalt: cirka 340 KB (`data/utkast/hyde/`), och dessutom `resultat.json` med alla summor, klassfördelningar, områdessiffror, filhuvuden och storlekar. Bilderna är små eftersom klasserna ger stora ytor med samma färg.

## 4. Globala summor mot artikeln

Mina summor kommer ur rutnäten (5′-värden summerade över jorden, 1 Mha = 10 000 km²). Artikelns värden kommer ur tabell 2 (odlad mark), tabell 5 (bete) och tabell 6 (sammanfattning, för 1000 och 1500).

| Steg | Odlad mark, mitt rutnät | Artikeln | Bete, mitt rutnät | Artikeln | Pasture / rangeland, mitt rutnät |
|---|---|---|---|---|---|
| 8000 f.Kr. | 0,01 | – (inte i tabellerna) | 1,0 | – | 0,0 / 0,7 |
| 4000 f.Kr. | 20,6 | 21 (tab. 2) | 41,4 | 41,4 (tab. 5) | 0,1 / 33,4 |
| 1 e.Kr. ("0AD") | 145,1 | 145 (tab. 2, 6) | 198,8 | 198,8 (tab. 5), 199 (tab. 6) | 17,5 / 147,5 |
| 1000 | 161,5 | 162 (tab. 6) | 365,6 | 366 (tab. 6) | 55,1 / 253,0 |
| 1500 | 255,8 | 256 (tab. 6) | 515,4 | 515 (tab. 6) | 105,3 / 344,5 |
| 1800 | 428,8 | 429 (tab. 2) | 914,9 | 914,9 (tab. 5) | 188,5 / 624,7 |
| 2000 | 1 531,2 | 1 531 (tab. 2) | 3 322,7 | 3 323 (tab. 5) | 783,5 / 2 211,7 |

Alla värden i miljoner hektar (Mha). **Odlad mark och bete stämmer på avrundningen när.** HYDE:s egna regionfiler ("Total") ger exakt samma tal som mina rutnät.

**En sak stämmer inte rakt av:** artikelns tabell 6 anger "Rangeland" 181 Mha år 1, men min `rangeland`-fil ger 147,5 Mha. Pasture + rangeland (165) blir mindre än grazing (199). Troligen innehåller `rangeland`-filen bara den ej omvandlade betesmarken, och den omvandlade ligger i `conv_rangeland` (som jag inte hämtade). Readme säger inte det tydligt (den har dessutom samma definitionstext för pasture och rangeland). **Ej verifierat.** Det påverkar inte förslaget, som bara använder `grazing` för bete.

## 5. Visningsförslag

### Lagertyp: det befintliga bildlagret

HYDE passar i bildlager v2 (`js/layers/images.js`, `data/bildlager.json`, #1325) utan ny lagertyp:

- En **rad** med `kind: "lager"` och en **skiva** per steg (`from`, `to`, `file`, `caveat`, `sources`, `review`, `license`). Det är samma mönster som "Istidens kust (modell)", som också är ett modellerat lager i steg.
- `drawOverlay` ritar bilden på den ekvirektangulära lagerbilden med `drawImage(image, 0, 0, W, H)`. **Arkitekturpunkt 4 bryts inte.** Platt vy, affischen och det skarpa utsnittet får lagret utan extra kod.
- `caveat` och `keys` ger teckenförklaringen med text, rutor för odling och bete, och källorna. `sliceCoverage` visar automatiskt när lagret saknar data.
- Det som behöver byggas: två nya rutklasser i CSS (`rl-odling`, `rl-bete`), raderna i `data/bildlager.json`, källposterna i `data/sources.json`, och bilderna i `images/lager/`. Ingen ny JS-modul. Kanske en liten ändring om bete ska vara en egen rad som är avslagen från början (se nedan).

### Två rader, inte en

Förslag: **"Odlad mark (modell)"** och **"Bete (modell, osäkrare)"** som två rader i Lager. Bildlagret klarar redan flera rader. Då kan man se åkern utan betet, och betet kan vara avslaget från början. Det ger 2 × 6 filer om 1–14 KB (cirka 71 KB totalt med de färger som föreslås här).

### Hur lagret följer årsreglaget

**Närmaste steg, ingen toning mellan stegen.** Toning skulle visa värden som inte finns i källan, alltså falsk exakthet. Vill man ha mjukare övergångar finns riktiga HYDE-steg (100 år mellan 1 och 1700 e.Kr., 10 år efter 1700). Då lägger man till fler riktiga skivor. Varje skiva kostar 5–25 KB.

Förslag på intervall (astronomiska år, gränsen mitt mellan stegen):

| Skiva (HYDE-steg) | `from` | `to` |
|---|---|---|
| 4000 f.Kr. | −5999 | −2000 |
| 1 e.Kr. | −1999 | 500 |
| 1000 | 501 | 1250 |
| 1500 | 1251 | 1650 |
| 1800 | 1651 | 1900 |
| 2000 | 1901 | (tills vidare) |

**Steget 8000 f.Kr. utelämnas.** Modellen har 0,011 Mha odlad mark i hela världen då, och ingen ruta når 1 % (max 0,2 %). Bete: 1,0 Mha, max 4 % i en enda ruta. En tom karta skulle kunna läsas som att det inte fanns något jordbruk 8000 f.Kr. Före 4000 f.Kr.-skivan visar lagret därför ingenting, och teckenförklaringen säger varför. Jordbrukets uppkomst visas bättre med händelser (punkter med källa).

### Osäkerhet i bilden

- **Före 1 e.Kr.** (skivan 4000 f.Kr.): bara två klasser (1–5 % och minst 5 %) och lägre `opacity` (förslag 0,6).
- **Bete:** alltid snedstreckat, blekare än odlingen och högst två klasser (minst 1 % och minst 20 %). Aldrig samma täta fyllning som åker.
- **Odlad mark från 1 e.Kr.:** tre synliga klasser (1–5 %, 5–20 %, minst 20 %). Jag föreslår att 20–50 % och minst 50 % slås ihop, så att kartan inte ser mer exakt ut än källan.
- **Upplösning:** 720×360 (0,5°) som ritas uppskalad. Bildutjämningen i webbläsaren gör kanterna mjuka, och det motverkar det "exakta rutnätet" som historikern varnade för. Snedstrecken bör ritas i den upplösning som visas (förslag 2048×1024), annars blir de grova ränder. Det avgörs i bygget.
- **Färger:** de första färgerna (ockra och grågrön) gav under 2:1 i kontrast mot landfärgen `--land` (#c8b48a) och byttes. Med #7a3a12 och #2f5d50 ger den starkaste klassen 4,2:1 (odling) och 3,7:1 (bete) mot landet. De svagaste klasserna når bara 1,4:1. Det är normalt för en mättnadsskala, men därför ska teckenförklaringen visa den starkaste klassen. Snedstrecken gör att bete och åker skiljs åt även utan färgseende. **ux-tillganglighet har inte granskat detta.**

## 6. Expertgranskning

**Underagenter kunde inte startas.** Verktyget för att kalla in `arkitekt`, `ux-tillganglighet`, `historiker` och `larare` fanns inte i den här körningen. Dirigenten behöver ta expertgranskningen. Nedan står mina egna förberedande kontroller och frågorna till varje expert. **Det är inte expertutlåtanden.**

| Expert | Vad som ska granskas | Mina förberedande iakttagelser |
|---|---|---|
| `arkitekt` | Bildlagret (två rader, sex skivor, närmaste steg, 720×360 uppskalat) mot arkitekturpunkterna 3–5 och #1325 | Ingen ny lagertyp, ingen ändring i Timeline, och ritningen sker på den ekvirektangulära canvasen. Öppen fråga: ska snedstrecken ligga i bilden eller ritas som mönster i koden? (Det andra kräver kod i `images.js`.) |
| `ux-tillganglighet` | Märkningen, kontrast mot pergament och hav, mobil 400 px, färgblindhet | Kontrastsiffrorna i avsnitt 5. Märkningen "Modellerad uppskattning (HYDE 3.2)" bör stå i lagernamnet eller direkt under det, inte bara i teckenförklaringen, så att den syns på mobil när teckenförklaringen är ihopfälld |
| `historiker` | Osäkerhetsspannen, slagsidan och betet i Amerika | Se avsnitt 8. Huvudfrågan: modellen har inget bete i Amerika före 1500. Är det rimligt att visa, eller vilseleder det (lamadjur i Anderna)? Jag har inte kontrollerat det mot någon källa |
| `larare` | Begreppen (odling/åker, bete, jordbruksrevolution, modell kontra mätning), missförstånd och elevblad senare | Texterna i avsnitt 7 försöker förebygga båda missförstånden ("visar vad som faktiskt odlades" och "spred sig som en pil"). Att steget 8000 f.Kr. är tomt är ett nytt missförstånd att förebygga |

## 7. Märkningstexter på fem språk (förslag, inte i `data/ui/`)

Fakta i texterna kommer från artikeln och DANS-posten. Att jordbruket uppstod på olika håll vid olika tider syns i artikelns tabell 2 (regionerna börjar olika tidigt) och avsnitt 4.6. Meningen om att det inte spreds som en jämn våg är lärarens pedagogiska formulering och bör granskas av historikern. Översättningarna ska granskas i översättningspasset.

**Lagernamn (Lager-menyn)**

| | Odlad mark | Bete |
|---|---|---|
| sv | Odlad mark (modell, HYDE 3.2) | Bete (modell, osäkrare) |
| en | Cropland (model, HYDE 3.2) | Grazing land (model, less certain) |
| de | Ackerland (Modell, HYDE 3.2) | Weideland (Modell, unsicherer) |
| es | Tierras de cultivo (modelo, HYDE 3.2) | Tierras de pastoreo (modelo, menos seguro) |
| fr | Terres cultivées (modèle, HYDE 3.2) | Pâturages (modèle, moins sûr) |

**Märkning (alltid synlig med lagret)**

- sv: Modellerad uppskattning (HYDE 3.2)
- en: Modelled estimate (HYDE 3.2)
- de: Modellierte Schätzung (HYDE 3.2)
- es: Estimación modelizada (HYDE 3.2)
- fr: Estimation modélisée (HYDE 3.2)

**Kort förklaring (teckenförklaringen, `caveat`)**

- sv: Kartan visar en datormodell, inte mätningar. Forskarna har räknat fram hur mycket mark som kan ha odlats och betats utifrån uppskattad folkmängd och regler för var jordbruk är troligt. Färgen visar i grova steg hur stor del av en ruta som användes. Ju längre bak i tiden, desto osäkrare. Bete är mycket osäkrare än åker. Jordbruket uppstod på flera håll vid olika tider; det spreds inte som en jämn våg. Det närmaste modellsteget visas.
- en: The map shows a computer model, not measurements. Researchers estimated how much land may have been farmed and grazed from estimated population and rules about where farming is likely. The colour shows, in rough steps, how much of each cell was used. The further back in time, the less certain. Grazing land is much less certain than cropland. Farming began in several places at different times; it did not spread as one even wave. The nearest model step is shown.
- de: Die Karte zeigt ein Computermodell, keine Messungen. Die Forschenden haben aus geschätzten Bevölkerungszahlen und Regeln dafür, wo Landwirtschaft wahrscheinlich ist, berechnet, wie viel Land bewirtschaftet und beweidet worden sein könnte. Die Farbe zeigt in groben Stufen, wie viel von jedem Feld genutzt wurde. Je weiter zurück, desto unsicherer. Weideland ist viel unsicherer als Ackerland. Die Landwirtschaft entstand an mehreren Orten zu verschiedenen Zeiten; sie breitete sich nicht als gleichmäßige Welle aus. Gezeigt wird der nächstgelegene Modellschritt.
- es: El mapa muestra un modelo informático, no mediciones. Los investigadores calcularon cuánta tierra pudo cultivarse y usarse para pastoreo a partir de la población estimada y de reglas sobre dónde es probable la agricultura. El color indica, en pasos aproximados, qué parte de cada celda se usaba. Cuanto más atrás en el tiempo, mayor es la incertidumbre. Los pastos son mucho más inciertos que los cultivos. La agricultura surgió en varios lugares en épocas distintas; no se extendió como una ola uniforme. Se muestra el paso del modelo más cercano.
- fr : La carte montre un modèle informatique, pas des mesures. Les chercheurs ont estimé la surface qui a pu être cultivée et pâturée à partir de la population estimée et de règles sur les lieux où l’agriculture est probable. La couleur indique, par grands paliers, quelle part de chaque case était utilisée. Plus on remonte dans le temps, plus l’incertitude est grande. Les pâturages sont bien plus incertains que les cultures. L’agriculture est apparue en plusieurs endroits à des époques différentes ; elle ne s’est pas répandue comme une vague régulière. L’étape du modèle la plus proche est affichée.

(Texterna har inget direkt tilltal, så frågan om Sie, usted och vous uppstår inte. I franskan används fransk typografi med mellanslag före semikolon och kolon, enligt ordlistan.)

**Teckenförklaringens rutor (`keys`)**

| | Odling | Bete |
|---|---|---|
| sv | Odlad mark (åker), mörkare = större del av rutan | Bete, randigt: osäkrare |
| en | Cropland, darker = larger share of the cell | Grazing land, striped: less certain |
| de | Ackerland, dunkler = größerer Anteil des Feldes | Weideland, gestreift: unsicherer |
| es | Cultivos, más oscuro = mayor parte de la celda | Pastos, rayado: menos seguro |
| fr | Terres cultivées, plus foncé = plus grande part de la case | Pâturages, rayé : moins sûr |

**Kreditrad (CC BY, under Om källorna och i teckenförklaringen)**

- sv: Data: Klein Goldewijk, K., Beusen, A., Doelman, J. och Stehfest, E. (2017), HYDE 3.2, Earth System Science Data 9:927–953, CC BY 3.0. Bearbetad av Historia-globen: summerad till 0,5° och grova klasser.
- en: Data: Klein Goldewijk, K., Beusen, A., Doelman, J. and Stehfest, E. (2017), HYDE 3.2, Earth System Science Data 9:927–953, CC BY 3.0. Adapted by Historia-globen: aggregated to 0.5° and rough classes.
- de: Daten: Klein Goldewijk, K., Beusen, A., Doelman, J. und Stehfest, E. (2017), HYDE 3.2, Earth System Science Data 9:927–953, CC BY 3.0. Bearbeitet von Historia-globen: auf 0,5° und grobe Klassen zusammengefasst.
- es: Datos: Klein Goldewijk, K., Beusen, A., Doelman, J. y Stehfest, E. (2017), HYDE 3.2, Earth System Science Data 9:927–953, CC BY 3.0. Adaptado por Historia-globen: agregado a 0,5° y clases aproximadas.
- fr : Données : Klein Goldewijk, K., Beusen, A., Doelman, J. et Stehfest, E. (2017), HYDE 3.2, Earth System Science Data 9:927–953, CC BY 3.0. Adapté par Historia-globen : agrégé à 0,5° et en classes approximatives.

## 8. Osäkerhet

### Vad artikeln säger (öppnad, avsnitt och tabeller anges)

- **Avsnitt 5, "Uncertainties":** osäkerhetsspann A är ±1 % år 2000, 5 % år 1900, 10 % år 1800, 25 % år 1700, 50 % år 850, **75 % år 1 e.Kr.** och **95 % år 10 000 f.Kr.**, med linjär interpolering emellan. Spann B är dubbelt så brett, och författarna bedömer det som mycket osannolikt att den verkliga ytan låg utanför B. Spannen bygger delvis på litteraturen och delvis på författarnas egen bedömning.
- **Tabell 2 (odlad mark, lägre och övre uppskattning, i Mha):** 4000 f.Kr. 21 (5–49), 1 e.Kr. 145 (48–333), 1100 209 (124–309), 1400 219 (148–299), 1800 429 (366–494), 2000 1 531 (1 512–1 542). Kring år 1 kan alltså den verkliga ytan vara en tredjedel av eller mer än dubbelt så stor som modellens värde.
- **Sammanfattningen:** bete är "much more uncertain". År 1700: odlat 293 Mha (220–367), bete 667 Mha (507–820). **Tabell 5 har inga lägre och övre värden för bete.**
- **Avsnitt 5:** före 1950 bygger befolkningen på några få historiska källor, som för vissa regioner och perioder är omstridda och troligen i underkant. Särskilt före 1500 ska siffrorna tolkas med försiktighet.
- **Avsnitt 2.1, 2.3.1 och 3.2 (hur kartan ritas):** före 1960 räknas ytan som folkmängd gånger mark per person. Mark per person följer en kurva bakåt i tiden som varierar mellan länder. Före 1500 placeras marken **helt efter regler**: befolkningstäthet (under 0,1 invånare per km² ger inget permanent jordbruk), jordens lämplighet, närhet till floder och kust, sluttning, och temperatur. Temperaturen kommer från klimatet 1960–1990. Mellan 1500 och 2010 vägs regelkartan successivt över mot en satellitkarta från 2010. Dagens administrativa gränser används för alla tider.

**Följd för globen:** kartan för år 1 e.Kr. visar *var reglerna lägger* en uppskattad yta, inte var man vet att det odlades. Det är huvudbudskapet till eleven.

### Hur äldre steg ser ut (mina rutnät, 0,5°)

| Steg | Odlade rutor ≥ 1 % | Störst andel i en ruta | Bete, rutor ≥ 1 % |
|---|---|---|---|
| 8000 f.Kr. | 0 | 0,2 % | 128 (max 4 %) |
| 4000 f.Kr. | 1 589 | 57 % | 5 017 (max 11 %) |
| 1 e.Kr. | 6 565 | 94 % | 13 258 (max 43 %) |
| 1000 | 9 251 | 73 % | 16 125 |
| 1500 | 11 457 | 94 % | 19 431 |

Grova områden år 4000 f.Kr. (rutor med minst 1 % odlat): Mellanöstern och Nordafrika 844, Europa 432, Östasien 366, Amerika 90, Sydasien 64, Afrika söder om Sahara 0, Nya Guinea och Oceanien 1. (Områdena är grova rutor som delvis överlappar; siffrorna står i `resultat.json`.)

### Vad som är för osäkert att visa

1. **8000 f.Kr.:** visas inte (se avsnitt 5).
2. **4000 f.Kr.:** visas, med två klasser, nedtonat och med text om osäkerheten: spann A är cirka ±83 % där (linjärt mellan 95 % år 10 000 f.Kr. och 75 % år 1 e.Kr., avsnitt 5), och tabell 2 anger 5–49 Mha mot modellens 21.
3. **Bete före 1500 i Amerika:** modellen har **noll** bete i Nord- och Latinamerika till och med 1400 (tabell 5) och nästan noll 1500 i mina rutnät. Det är en följd av modellens antaganden, inte en mätning. Historikern bör avgöra om bete alls visas före 1500, eller bara med en uttrycklig anmärkning.
4. **Bete över huvud taget:** inga lägre och övre värden i tabell 5. Förslag: egen rad, avslagen från början, snedstreckad och med högst två klasser. Eller ingen bete-rad i första versionen.
5. **Föreslagna klassgränser:** 1 %, 5 % och 20 % för odlad mark från 1 e.Kr.; 1 % och 5 % före 1 e.Kr.; 1 % och 20 % för bete. Under 1 % visas inget.

### Slagsida

- **Antagande (från issuet, inte direkt belagt i artikeln):** Europa och Kina är bättre belagda än Afrika söder om Sahara, Amerika före 1492 och Oceanien.
- **Vad artikeln ger stöd för, delvis:** befolkningskällorna före 1950 är få och för vissa regioner omstridda och troligen i underkant (avsnitt 5). Litteraturen om jordbrukspraktik finns lättare för det senaste årtusendet (avsnitt 6, om Pongratz m.fl.). Statistik på lägre nivå än land nämns för USA, Kanada, Mexiko, Argentina, Brasilien, Indien, Kina och Australien (avsnitt 2.3.1), men det gäller modern statistik. Artikeln säger inte uttryckligen att Afrika, Amerika före 1492 eller Oceanien är sämre belagda. Därför ska slagsidan stå som **antagande** i texten.
- **En slagsida som syns i datan:** Afrika söder om Sahara har mycket bete men nästan ingen åker före 1 e.Kr., och Amerika har åker men inget bete före 1500. Båda är modellantaganden som en elev lätt läser som fakta.

## 9. Ej verifierat

| Vad | Varför |
|---|---|
| HYDE 3.3:s filer, filnamn och innehåll | `geo.public.data.uu.nl` svarar med robotkontroll (Anubis, kräver JavaScript). Inte kringgånget |
| Artikel eller dokumentation om vad som ändrats i HYDE 3.3 | Inte hittad på Yoda-sidan; ingen vidare sökning |
| PBL:s HYDE-sida | `www.pbl.nl/en/hyde-history-database-of-the-global-environment`: HTTP 403 |
| Lägre och övre scenarier som rutnät | Readme säger att utgåvan har tre scenarier. DANS version 2.0 innehåller bara baseline. Inte efterfrågat hos författaren |
| Om HYDE:s −8000 är 8000 f.Kr. (astronomiskt −7999) eller astronomiskt −8000 | Framgår inte av filerna |
| Vad `rangeland`-filen exakt innehåller (omvandlad eller ej omvandlad betesmark) | Readme är otydlig; `conv_rangeland` hämtades inte |
| Slagsidan per region | Inte uttryckligen i artikeln (se avsnitt 8) |
| Artikelns tabell S7 och supplementtabellerna S1–S6 | Finns i `general_supplementary.zip`; inte öppnade |
| Om betet i Amerika före 1500 är historiskt rimligt | Kräver historikern och en källa |

## 10. Kontroller som kördes

- `python3 -m json.tool data/utkast/hyde/resultat.json`: ok.
- CRC32 för varje uppackad fil mot zip-katalogen: alla 34 ok.
- Uppackaren mot zlib på vanlig Deflate-data (komprimeringsnivå 1 och 9): identisk.
- Rutnätens summor mot HYDE:s egna regionfiler: identiska; mot artikelns tabeller: se avsnitt 4.
- `node --test 'tests/*.test.mjs'`: 786 av 786 godkända (2026-12-02).

## Rekommendation till DasKrokodil

**Bygg smalare.** Du avgör. Mitt förslag:

1. **Odlad mark som ett märkt bildlager i sex steg** (4000 f.Kr., 1 e.Kr., 1000, 1500, 1800, 2000). Närmaste steg och ingen toning. Grova klasser, och nedtonat före 1 e.Kr. Det kostar cirka 30–70 KB bilder, inga nya beroenden och ingen ny lagertyp. Det visar det läraren efterfrågade: jordbruket växer fram på flera håll vid olika tider. Siffrorna stämmer med artikeln.
2. **Stryk steget 8000 f.Kr.** Det är tomt i modellen och kan vilseleda. Låt händelser med källa visa jordbrukets början.
3. **Bete väntar** tills historikern har bedömt det, framför allt att Amerika saknar bete före 1500. Blir det ja: en egen rad, avslagen från början och snedstreckad.
4. **Bygg på HYDE 3.2.1 nu.** Ta ställning till HYDE 3.3 (CC BY 4.0) först när någon kan hämta filerna och det finns dokumentation om vad som ändrats.
5. **Före bygget:** expertgranskningen som inte kunde göras här (arkitekt, ux-tillganglighet, historiker, lärare), och beslut om kreditraden (CC BY 3.0, se licensskillnaden i avsnitt 1).

Varför inte "bygg som issuet": betet och det äldsta steget är svagare än resten och skulle ge falsk säkerhet. Varför inte "stryk": odlad mark från 4000 f.Kr. till 2000 är välbelagd i källan, billig att visa och passar globens idé om samtidighet.
