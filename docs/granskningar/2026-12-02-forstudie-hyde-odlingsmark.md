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
- **Expertgranskningen är gjord** (lärare, UX och tillgänglighet, arkitekt, historiker, 2026-12-02; dirigenten körde dem). Alla fyra säger bygg smalare eller godkänt med krav. Se avsnitt 6 och listan med beslut före rekommendationen.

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

**En sak stämmer inte rakt av:** artikelns tabell 6 anger "Rangeland" 181 Mha år 1, men min `rangeland`-fil ger 147,5 Mha. Pasture + rangeland (165) blir mindre än grazing (199). Artikelns sammanfattning visar att tabell 6:s Rangeland är **omvandlad plus ej omvandlad betesmark**: år 1700 är den omvandlade 82 Mha och den ej omvandlade 437 Mha, summa 519 = tabell 6:s Rangeland, och pasture 145 + 519 = 664 = grazing (kontrollerat i PDF:en, rättat efter historikerns påpekande). Filen `rangeland` saknar därför troligen den omvandlade delen, som ligger i `conv_rangeland` (inte hämtad; skillnaden år 1 är cirka 33 Mha). Readme säger inte det tydligt (den har dessutom samma definitionstext för pasture och rangeland). **Filens innehåll är fortfarande ej verifierat.** Det påverkar inte förslaget, som bara använder `grazing` för bete.

## 5. Visningsförslag (uppdaterat efter expertgranskningen)

### Lagertyp: det befintliga bildlagret

HYDE passar i bildlager v2 (`js/layers/images.js`, `data/bildlager.json`, #1325) utan ny lagertyp. Arkitekten har bekräftat det i koden (avsnitt 6):

- En **rad** med `kind: "lager"` och en **skiva** per steg (`from`, `to`, `file`, `caveat`, `sources`, `review`, `license`). Det är samma mönster som "Istidens kust (modell)", som också är ett modellerat lager i steg.
- `drawOverlay` ritar bilden på den ekvirektangulära lagerbilden med `drawImage`. **Arkitekturpunkt 4 bryts inte.** Platt vy, affischen och det skarpa utsnittet får lagret utan extra kod.
- `caveat` och `keys` ger teckenförklaringen med text, rutor och källor. **Varje skiva måste ha `caveat`.** Annars syns skivan inte i teckenförklaringen och tidsgränsen märks inte "cirka". Texten behövs på fem språk.
- Det här behöver byggas:
  - `swatch`-listan i `schemas/bildlager.schema.json` (i dag bara `shelf` och `ice`) utökas med `odling` och `bete`.
  - Två rutklasser i CSS (`rl-odling`, `rl-bete`).
  - Raderna i `data/bildlager.json`.
  - Källposterna i `data/sources.json`, med båda licenserna och "Källorna skiljer sig".
  - Bilderna i `images/lager/`.
  - Ett webbläsartest som pekar ut skiva och år (som istidstestet).
- Ingen ny JS-modul. `data/utkast/hyde/` rensas i bygg-PR:en. Bygget bör inte gå parallellt med andra bildlagerissues, eftersom samma filer ändras.

### Märkning (krav från UX och tillgänglighet och läraren)

- **Lagernamn:** "Odlad mark (uppskattning)". Om bete byggs senare: "Bete (osäkrare)".
- **`note` under namnet i Lager:** "Modellerad uppskattning (HYDE 3.2)".
- **Teckenförklaringens rubrik:** samma ord, "Odlad mark – modellerad uppskattning (HYDE 3.2)". På mobil visar en ihopfälld rad bara rubriken.
- **Textstorlek:** märkningen ska vara minst 12 px, både i dator och på mobil. I dag är `.layer-note` och `.rl-title` 11 px i dator.
- **Skärmläsare:** `keys` namnger klasserna i ord ("liten del / stor del av rutan"), och teckenförklaringens etikett säger att det är en modell.
- **Tomt läge:** före första skivan säger raden varför ("inget modellsteg före …").

### Bete: väntar

Alla experter som tog upp bete vill att det väntar. Om det byggs senare gäller detta:

- en egen rad som är avslagen från början;
- snedstreck renderade i **minst 2048×1024**, inte 720×360 uppskalat (det ger suddiga ränder);
- strecken minst cirka 2 px breda, kontrollerade med skärmbild på en utzoomad glob i 400 px;
- Amerika före 1500 maskas som "ingen modelldata" med en förklaring, i stället för att visas tomt.

### Hur lagret följer årsreglaget

**Närmaste steg, ingen toning mellan stegen.** Toning skulle visa värden som inte finns i källan, alltså falsk exakthet. Den kräver dessutom ny kod (arkitekten). Vill man ha mjukare övergångar finns riktiga HYDE-steg att lägga till som fler skivor, och varje skiva kostar några KB.

Förslag på intervall (astronomiska år, gränsen mitt mellan stegen). Stegen 5000 f.Kr., 1900 och 1950 finns i HYDE (kolumnrubrikerna i `cropland_r.txt`), men de är **inte beräknade** i den här förstudien.

| Skiva (HYDE-steg) | `from` | `to` | Kommentar |
|---|---|---|---|
| (5000 f.Kr., valfritt) | −5499 | −4500 | Tabell 6: 5,8 Mha odlat, mot 21 Mha år 4000 f.Kr. |
| 4000 f.Kr. | −4499 | −2000 | Börjar inte −5999 (historikern): då skulle 21 Mha visas för år där modellen har mycket mindre |
| 1 e.Kr. | −1999 | 500 | |
| 1000 | 501 | 1250 | |
| 1500 | 1251 | 1650 | |
| 1800 | 1651 | 1850 | |
| (1900, förslag) | 1851 | 1925 | Arkitekten: odlingen ökar 3,6 gånger mellan 1800 och 2000 |
| (1950, förslag) | 1926 | 1975 | |
| 2000 | 1976 | (tills vidare) | |

Utan stegen 1900 och 1950 gäller 1800-skivan till 1900 och 2000-skivan från 1901.

**Steget 8000 f.Kr. utelämnas.** Modellen har 0,011 Mha odlad mark i hela världen då, och ingen ruta når 1 % (max 0,2 %). En tom karta kan läsas som att det inte fanns något jordbruk. Jordbrukets början visas bättre med händelser med källa.

### Osäkerhet i bilden

- **Klasser (förslag):** odlad mark från 1 e.Kr. i tre klasser: 1–5 %, 5–20 % och minst 20 %. Före 1 e.Kr. bara två klasser och lägre `opacity` (förslag 0,6).
- **UX-förslaget (kräver ditt ja):** stryk klassen 1–5 % för odling. Den svagaste klassen når bara cirka 1,4:1 i kontrast mot landet. Det är under 3:1 (WCAG 1.4.11), och klassen läses som "inget jordbruk". Den nya svagaste klassen ska nå minst 2:1 mot `--land`, gärna med tunn kontur eller prickar.
- **Upplösning:** 720×360 räcker för odlingsklasserna (arkitekten). Bildutjämningen gör kanterna mjuka och motverkar det "exakta rutnätet".
- **Färger:** odling #7a3a12 och bete #2f5d50 ger 4,2:1 och 3,7:1 mot `--land` i den starkaste klassen. **Mot varandra är kontrasten bara 1,15:1 (1,02:1 vid deuteranopi)**, så bara mönstret skiljer dem åt (UX och tillgänglighet). Det är ytterligare ett skäl att bete väntar.

## 6. Expertgranskning (2026-12-02)

Dirigenten körde de fyra experterna på rapporten. Här är en sammanfattning per expert. Rad- och filhänvisningarna är experternas egna. Mina tidigare förberedande iakttagelser är borttagna.

**Läraren (`larare`). Dom: bygg smalare** (viktigt, men blockerar inte).
- Håller med om sex steg med odlad mark, inget bete i första versionen och inget steg 8000 f.Kr.
- Två risker:
  - Tomt Amerika och ingen åker i Afrika söder om Sahara läses som "inget jordbruk där".
  - 4000 f.Kr. visar bara Mellanöstern, Europa och Kina, och det läses som "jordbruket kom därifrån".
  - Därför måste texten säga vad tomma ytor betyder.
- Ändringar i svenskan (inarbetade i avsnitt 7):
  - lagernamnet "Odlad mark (uppskattning)";
  - en enklare förklaring;
  - två meningar om tomma ytor;
  - "spreds inte som en jämn våg" byts mot en positiv mening, eftersom negationen planterar bilden;
  - "närmaste modellsteg" byts mot "stora hopp";
  - "jordbruksrevolution" står inte i lagertexten, eftersom ordet säger "plötsligt". Det hör hemma på elevbladet.
- Elevbladet senare: jämför 4000 f.Kr., 1 e.Kr. och 1800; hur kan forskarna veta (modell kontra mätning, koppla till turen `data/turer/hur-vet-vi-det-har.json`); varför vissa platser är tomma; orden åker, bete, bofast och uppskattning.
- Lucka: `data/perioder.json` säger att jordbruksperioden "väntar" (se beslutslistan).

**UX och tillgänglighet (`ux-tillganglighet`). Dom: godkänt med krav.** Experten läste avsnitt 5 och 7, förhandsbilderna, `js/ui/legend.js` och `css/style.css`, och räknade kontrasterna själv. Appen är inte provad i webbläsare.
- Märkningen syns inte överallt. Använd korta namn, lägg "Modellerad uppskattning (HYDE 3.2)" i radens `note` och samma ord i teckenförklaringens rubrik. En ihopfälld rad visar bara rubriken (`legend.js` rad 195).
- Märkningen ska vara minst 12 px. `.layer-note` och `.rl-title` är 11 px i dator (`style.css` rad 525 och 2362).
- Färgblindhet: kontrasten mellan odling och bete är 1,15:1 (1,02:1 vid deuteranopi, 1,39:1 vid protanopi), så bara mönstret skiljer dem åt. Snedstrecken ska renderas i 2048×1024, vara minst cirka 2 px breda och kontrolleras med skärmbild.
- Den svagaste klassen (cirka 1,4:1) ligger under 3:1. Förslag: stryk 1–5 % för odling och höj betets lägsta gräns till 5 %. Det kräver DasKrokodils ja.
- Skärmläsare: rutorna är `aria-hidden`, så `keys` ska namnge klasserna i ord. Det tomma läget ska förklaras. Texterna får plats i 400 px om namnen kortas.

**Arkitekten (`arkitekt`). Dom: förslaget håller.** Allt läst i koden, inget kört.
- Bildlagret räcker:
  - varje rad blir en egen rad i Lager (`images.js` rad 15–20 och 67–83);
  - bilden ritas med `drawImage` (rad 115–120);
  - närmaste steg är redan skivmodellen (`sliceAt`, rad 30–32);
  - alla bildrader är avslagna från början (rad 73).
  - Arkitekturpunkt 1 och 4 bryts inte.
- Krävs i bygget: utöka `swatch` i `schemas/bildlager.schema.json` rad 28, lägg CSS bredvid `style.css` rad 2391–2392, och ge varje skiva en `caveat` (`images.js` rad 54 och 39).
- Risker och förslag:
  - Snedstrecken för bete blir suddiga när de skalas upp 5,7 gånger. Rendera i minst 2048×1024.
  - Önskvärt: HYDE-steg för 1900 och 1950.
  - Deflate64-uppackaren är en begränsad underhållsrisk. Behåll den i `tools/` och nämn 7z eller bsdtar som reserv.
  - Lägg till ett webbläsartest (som istidstestet i `tests/webblasare.mjs` rad 12133) och rensa `data/utkast/hyde/` i bygg-PR:en.
  - Bygget ska inte gå parallellt med andra bildlagerissues.
- Modellnivå: Opus för källor och caveat-texter, Sonnet high för bygget.

**Historikern (`historiker`). Dom: bygg smalare,** med odlad mark i sex steg och inget bete i första versionen. Experten läste artikelns PDF själv.
- Stämmer: tabell 2 med spann, feltrycken i raden World, tabell 5 (inget bete i Amerika till och med 1400, första värde 1700), tabell 6, avsnitt 5 och ±83 % för 4000 f.Kr. Slagsidan står rätt som antagande.
- Rättat (viktigt), efter kontroll i PDF:en:
  - "Inga lägre och övre värden för bete" gäller bara tabell 5. Avsnitt 5 lägger spann A och B på "cropland or grazing land", och sammanfattningen ger spann för bete. Rättat i avsnitt 8.
  - Tabell 6:s Rangeland är omvandlad plus ej omvandlad betesmark. Rättat i avsnitt 4.
- Önskvärt (inarbetat i avsnitt 5 och 8):
  - Använd tabell 2:s osymmetriska spann (år 1: −67 %/+130 %) i stället för ±-procent.
  - Låt inte skivan 4000 f.Kr. börja −5999.
  - Kreditera enligt CC BY 3.0 och ange båda licenserna i `sources.json`.
- Bete ska vänta. Lamaskötsel i Anderna före 1500 nämns i Wikipedia (sekundärkälla, inte kontrollerad mot primärkälla), så ett tomt Amerika går emot källan. Om bete byggs senare ska Amerika före 1500 maskas som "ingen modelldata".

## 7. Märkningstexter på fem språk (förslag, inte i `data/ui/`)

Texterna är uppdaterade efter läraren och UX och tillgänglighet. Svenskan skrivs först. Översättningarna säger samma sak och granskas i översättningspasset. Texterna tilltalar inte läsaren direkt, så frågan om Sie, usted och vous uppstår inte.

**Lagernamn och märkning**

| | Lagernamn | `note` och märkningsrad |
|---|---|---|
| sv | Odlad mark (uppskattning) | Modellerad uppskattning (HYDE 3.2) |
| en | Cropland (estimate) | Modelled estimate (HYDE 3.2) |
| de | Ackerland (Schätzung) | Modellierte Schätzung (HYDE 3.2) |
| es | Tierras de cultivo (estimación) | Estimación modelizada (HYDE 3.2) |
| fr | Terres cultivées (estimation) | Estimation modélisée (HYDE 3.2) |

Teckenförklaringens rubrik är lagernamnets första del plus märkningen, till exempel "Odlad mark – modellerad uppskattning (HYDE 3.2)".

**Förklaring (`caveat`, den synliga delen)**

- sv: Kartan är en gissning som forskare har räknat fram, inte en karta som någon ritade då. De utgick från hur många människor som troligen levde på olika platser. Mörkare färg betyder mer åker. Ju längre bak i tiden, desto osäkrare är gissningen. Ingen färg betyder inte att ingen odlade där. Det kan betyda lite åker, eller att forskarna vet för lite. Människor började odla på flera ställen i världen, vid olika tider. Kartan byter bild i stora hopp, till exempel från år 1800 till år 2000.
- en: The map is a guess calculated by researchers, not a map that someone drew at the time. They started from how many people probably lived in different places. Darker colour means more cropland. The further back in time, the less certain the guess. No colour does not mean that nobody farmed there. It can mean little cropland, or that researchers know too little. People began farming in several places in the world, at different times. The map changes in big jumps, for example from 1800 to 2000.
- de: Die Karte ist eine von Forschenden berechnete Schätzung, keine Karte, die damals jemand gezeichnet hat. Sie gingen davon aus, wie viele Menschen wahrscheinlich an verschiedenen Orten lebten. Dunklere Farbe bedeutet mehr Ackerland. Je weiter zurück in der Zeit, desto unsicherer ist die Schätzung. Keine Farbe bedeutet nicht, dass dort niemand Ackerbau betrieb. Es kann wenig Ackerland bedeuten oder dass die Forschung zu wenig weiß. Menschen begannen an mehreren Orten der Welt zu verschiedenen Zeiten mit dem Ackerbau. Die Karte wechselt in großen Sprüngen, zum Beispiel von 1800 zu 2000.
- es: El mapa es una estimación calculada por investigadores, no un mapa que alguien dibujó en su época. Partieron de cuántas personas vivían probablemente en distintos lugares. Un color más oscuro significa más tierra cultivada. Cuanto más atrás en el tiempo, más incierta es la estimación. La ausencia de color no significa que nadie cultivara allí. Puede significar poca tierra cultivada o que los investigadores saben demasiado poco. Los seres humanos empezaron a cultivar en varios lugares del mundo, en épocas distintas. El mapa cambia a grandes saltos, por ejemplo de 1800 a 2000.
- fr : La carte est une estimation calculée par des chercheurs, pas une carte dessinée à l’époque. Ils sont partis du nombre de personnes qui vivaient probablement à différents endroits. Une couleur plus foncée signifie davantage de terres cultivées. Plus on remonte dans le temps, plus l’estimation est incertaine. L’absence de couleur ne signifie pas que personne ne cultivait la terre à cet endroit. Cela peut signifier peu de terres cultivées, ou que les chercheurs en savent trop peu. Les humains ont commencé à cultiver en plusieurs endroits du monde, à des époques différentes. La carte change par grands sauts, par exemple de 1800 à 2000.

**Extra mening i tomt läge (före första skivan)**

- sv: Före 4000 f.Kr. visas ingen färg, men människor började odla långt tidigare.
- en: No colour is shown before 4000 BCE, but people began farming much earlier.
- de: Vor 4000 v. Chr. wird keine Farbe gezeigt, aber Menschen begannen viel früher mit dem Ackerbau.
- es: Antes del 4000 a. C. no se muestra color, pero los seres humanos empezaron a cultivar mucho antes.
- fr : Avant 4000 av. J.-C., aucune couleur n’est affichée, mais les humains ont commencé à cultiver bien plus tôt.

Stöd i källan: modellen har odlad mark redan 8000 f.Kr. i mitt rutnät, och tabell 6 anger 5,8 Mha år 5000 f.Kr. Ska "långt tidigare" stå i appen behöver det en händelse med källa. Byggs ett steg för 5000 f.Kr. ändras årtalet i meningen.

**"Läs mer" (den ihopfällda delen)**

- sv: Forskarna räknade fram en yta utifrån uppskattad folkmängd och hur mycket mark varje person brukade. Sedan lade de ut ytan på kartan med regler för var jordbruk är troligt (jord, floder, kust, sluttning och klimat). Färgen visar i grova steg hur stor del av en ruta som var åker.
- en: Researchers calculated an area from estimated population and how much land each person used. Then they placed it on the map using rules for where farming is likely (soil, rivers, coast, slope and climate). The colour shows, in rough steps, how much of each cell was cropland.
- de: Die Forschenden berechneten eine Fläche aus der geschätzten Bevölkerung und der Fläche, die jeder Mensch bewirtschaftete. Dann verteilten sie diese Fläche auf der Karte, mit Regeln dafür, wo Landwirtschaft wahrscheinlich ist (Boden, Flüsse, Küste, Hangneigung und Klima). Die Farbe zeigt in groben Stufen, wie viel von jedem Feld Ackerland war.
- es: Los investigadores calcularon una superficie a partir de la población estimada y de la tierra que usaba cada persona. Después la situaron en el mapa con reglas sobre dónde es probable la agricultura (suelo, ríos, costa, pendiente y clima). El color indica, en pasos aproximados, qué parte de cada celda era tierra cultivada.
- fr : Les chercheurs ont calculé une surface à partir de la population estimée et de la terre utilisée par chaque personne. Ils l’ont ensuite placée sur la carte selon des règles indiquant où l’agriculture est probable (sol, rivières, côte, pente et climat). La couleur indique, par grands paliers, quelle part de chaque case était cultivée.

**Teckenförklaringens rutor (`keys`), med klasserna i ord**

| | Stor del | Liten del |
|---|---|---|
| sv | Odlad mark: stor del av rutan (mörk) | Odlad mark: liten del av rutan (ljus) |
| en | Cropland: large share of the cell (dark) | Cropland: small share of the cell (light) |
| de | Ackerland: großer Anteil des Feldes (dunkel) | Ackerland: kleiner Anteil des Feldes (hell) |
| es | Cultivos: gran parte de la celda (oscuro) | Cultivos: pequeña parte de la celda (claro) |
| fr | Terres cultivées : grande part de la case (foncé) | Terres cultivées : petite part de la case (clair) |

Om bete byggs senare:

| | Bete |
|---|---|
| sv | Bete, randigt: osäkrare |
| en | Grazing land, striped: less certain |
| de | Weideland, gestreift: unsicherer |
| es | Pastos, rayado: menos seguro |
| fr | Pâturages, rayé : moins sûr |

**Kreditrad (CC BY, under Om källorna och i "Läs mer")**

- sv: Data: Klein Goldewijk, K., Beusen, A., Doelman, J. och Stehfest, E. (2017), HYDE 3.2, Earth System Science Data 9:927–953, CC BY 3.0. Bearbetad av Historia-globen: summerad till 0,5° och grova klasser.
- en: Data: Klein Goldewijk, K., Beusen, A., Doelman, J. and Stehfest, E. (2017), HYDE 3.2, Earth System Science Data 9:927–953, CC BY 3.0. Adapted by Historia-globen: aggregated to 0.5° and rough classes.
- de: Daten: Klein Goldewijk, K., Beusen, A., Doelman, J. und Stehfest, E. (2017), HYDE 3.2, Earth System Science Data 9:927–953, CC BY 3.0. Bearbeitet von Historia-globen: auf 0,5° und grobe Klassen zusammengefasst.
- es: Datos: Klein Goldewijk, K., Beusen, A., Doelman, J. y Stehfest, E. (2017), HYDE 3.2, Earth System Science Data 9:927–953, CC BY 3.0. Adaptado por Historia-globen: agregado a 0,5° y clases aproximadas.
- fr : Données : Klein Goldewijk, K., Beusen, A., Doelman, J. et Stehfest, E. (2017), HYDE 3.2, Earth System Science Data 9:927–953, CC BY 3.0. Adapté par Historia-globen : agrégé à 0,5° et en classes approximatives.

Ordet "jordbruksrevolution" används inte i lagertexten (läraren). Det hör hemma på elevbladet.

## 8. Osäkerhet

### Vad artikeln säger (öppnad, avsnitt och tabeller anges)

- **Avsnitt 5, "Uncertainties":** spannen gäller både odlad mark och bete ("cropland or grazing land"). Osäkerhetsspann A är ±1 % år 2000, 5 % år 1900, 10 % år 1800, 25 % år 1700, 50 % år 850, **75 % år 1 e.Kr.** och **95 % år 10 000 f.Kr.**, med linjär interpolering emellan. Spann B är dubbelt så brett, och författarna bedömer det som mycket osannolikt att den verkliga ytan låg utanför B. Spannen bygger delvis på litteraturen och delvis på författarnas egen bedömning.
- **Tabell 2 (odlad mark, lägre och övre uppskattning, i Mha):** 4000 f.Kr. 21 (5–49), 1 e.Kr. 145 (48–333), 1100 209 (124–309), 1400 219 (148–299), 1800 429 (366–494), 2000 1 531 (1 512–1 542). Spannen är osymmetriska: 4000 f.Kr. −76 %/+133 %, år 1 −67 %/+130 %, 1100 −41 %/+48 %, 1400 −32 %/+37 %, 1800 −15 %/+15 %, 2000 −1 %/+1 %. Kring år 1 kan alltså den verkliga ytan vara en tredjedel av eller mer än dubbelt så stor som modellens värde. I elevtext bör tabellens spann användas, inte ±-procent (historikern).
- **Sammanfattningen:** bete är "much more uncertain". År 1700: odlat 293 Mha (220–367), bete 667 Mha (507–820). Det finns alltså spann för bete i sammanfattningen och i avsnitt 5. Det är **bara tabell 5** (bete per region) som saknar lägre och övre värden.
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
2. **4000 f.Kr.:** visas, med två klasser och nedtonat. Osäkerheten skrivs med tabell 2:s spann: 5–49 Mha mot modellens 21. (Spann A i avsnitt 5 är cirka ±83 % där, linjärt mellan 95 % och 75 %.) Skivan börjar inte −5999 (se avsnitt 5).
3. **Bete före 1500 i Amerika:** modellen har **noll** bete i Nord- och Latinamerika till och med 1400 (tabell 5) och nästan noll 1500 i mina rutnät. Det är en följd av modellens antaganden, inte en mätning. Historikern bör avgöra om bete alls visas före 1500, eller bara med en uttrycklig anmärkning.
4. **Bete över huvud taget:** bredare spann än odlad mark (år 1700 507–820 Mha mot 220–367 Mha för odlat, enligt sammanfattningen), och tabell 5 ger inga regionala spann. Förslag efter expertgranskningen: ingen bete-rad i första versionen (se avsnitt 5).
5. **Föreslagna klassgränser:** 1 %, 5 % och 20 % för odlad mark från 1 e.Kr.; 1 % och 5 % före 1 e.Kr. Under 1 % visas inget. UX föreslår att klassen 1–5 % stryks (beslut behövs). För bete, om det byggs: 5 % och 20 %.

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
| Vad `rangeland`-filen exakt innehåller | Sammanfattningen visar att tabell 6:s Rangeland = omvandlad + ej omvandlad; att filen saknar `conv_rangeland` är troligt men inte kontrollerat (filen hämtades inte) |
| Stegen 5000 f.Kr., 1900 och 1950 som rutnät | Finns som kolumner i HYDE:s regionfiler; inte hämtade eller beräknade |
| Lamaskötsel i Anderna före 1500 | Historikern hänvisar till Wikipedia (sekundärkälla); inte kontrollerat mot primärkälla och inte öppnat av mig |
| Slagsidan per region | Inte uttryckligen i artikeln (se avsnitt 8) |
| Artikelns tabell S7 och supplementtabellerna S1–S6 | Finns i `general_supplementary.zip`; inte öppnade |

## 10. Kontroller som kördes

- `python3 -m json.tool data/utkast/hyde/resultat.json`: ok.
- CRC32 för varje uppackad fil mot zip-katalogen: alla 34 ok.
- Uppackaren mot zlib på vanlig Deflate-data (komprimeringsnivå 1 och 9): identisk.
- Rutnätens summor mot HYDE:s egna regionfiler: identiska; mot artikelns tabeller: se avsnitt 4.
- `node --test 'tests/*.test.mjs'`: 786 av 786 godkända (2026-12-02).

## Beslut som behövs från DasKrokodil

1. **Lagernamnet:** ska lagret heta "Odlad mark (uppskattning)", med "Modellerad uppskattning (HYDE 3.2)" som rad under namnet och i teckenförklaringens rubrik? (Läraren och UX och tillgänglighet.)
2. **Bete väntar:** ingen bete-rad i första versionen (alla experter som tog upp bete). Om bete byggs senare: en egen rad som är avslagen från början, snedstreck i minst 2048×1024, och Amerika före 1500 maskat som "ingen modelldata" med förklaring.
3. **Start:** ska skivan 4000 f.Kr. börja −4499, eller ska ett extra steg 5000 f.Kr. läggas till (5,8 Mha enligt tabell 6)? Steget 8000 f.Kr. stryks i båda fallen.
4. **Klassen 1–5 %:** UX föreslår att den stryks för odling. Den syns nästan inte (cirka 1,4:1 i kontrast mot landet) och läses som "inget jordbruk".
5. **Stegen 1900 och 1950:** ska de läggas till? Arkitekten tycker det är önskvärt.
6. **Jordbruket i `data/perioder.json`:** Lgr22-perioden för jordbruket står som "väntar". Ska perioden och händelser med källa om jordbrukets början komma före lagret eller samtidigt? (Läraren.)
7. **Kreditering:** enligt CC BY 3.0, med båda licenserna (CC0 och CC BY 3.0) i `sources.json` och anteckningen "Källorna skiljer sig" (historikern)?

## Rekommendation till DasKrokodil

Beslutat 2026-12-02: se [docs/beslut/2026-12-02-odlingsmark-hyde-bygg-smalare.md](../beslut/2026-12-02-odlingsmark-hyde-bygg-smalare.md).

**Bygg smalare.** Du avgör. Alla fyra experterna stöder det.

1. **Bygg odlad mark som ett märkt bildlager**, "Odlad mark (uppskattning)", i sex steg från 4000 f.Kr. till 2000, eventuellt med 1900 och 1950. Lagret visar närmaste steg utan toning, i grova klasser och nedtonat före 1 e.Kr. Bilderna är små, och det behövs inga nya beroenden och ingen ny lagertyp. Det som ändras i koden är bara en utökad swatch-lista i schemat och två CSS-klasser. Siffrorna stämmer med artikeln.
2. **Stryk steget 8000 f.Kr.** och låt inte skivan 4000 f.Kr. börja för tidigt. Låt händelser med källa visa jordbrukets början, helst före lagret eller samtidigt (beslut 6).
3. **Inget bete i första versionen.**
4. **Bygg på HYDE 3.2.1 nu.** Ta ställning till HYDE 3.3 (CC BY 4.0) först när någon kan hämta filerna och det finns dokumentation om vad som ändrats.
5. **I bygget:** märkningen ska vara minst 12 px och synas även när teckenförklaringen är ihopfälld på mobil. Klasserna ska ha ord för skärmläsare. Det ska finnas ett webbläsartest för skiva och år och en kontroll med skärmbild i 400 px.

Varför inte "bygg som issuet": betet och det äldsta steget är svagare än resten och skulle ge falsk säkerhet. Varför inte "stryk": odlad mark från 4000 f.Kr. till 2000 är väl beskriven i källan, billig att visa och passar globens idé om samtidighet.
