# Källplan: riken och kulturer i Afrika och Amerika före 1500 (#2905)

**Datum:** 2026-12-05 · **Gjord av:** Claude Code · **Status:** underlag för beslut. Ingen data, ingen kod och ingen källpost är ändrad: inget i `data/empires/`, `data/handelser/` eller `data/sources.json`. Issuet: [#2905](https://github.com/DasKrokodil/historia-globen/issues/2905), uppföljning av #645 och #646.

**Regel som gäller:** bara data med licens som går ihop med CC BY 4.0 (CC0, CC BY, public domain, och GPL för gränsdata). Inte CC BY-NC, inte CC BY-SA för data (det undantaget gäller bara bild- och ljudfiler), inte "all rights reserved", inte oklara villkor. Varje licens nedan är läst på en sida som öppnades 2026-12-05. Varje Wikidata-uppgift i kandidatlistan är läst ur `Special:EntityData/<id>.json` samma dag. Inget är skrivet ur minnet. Det som inte kunde öppnas står som "ej kontrollerad".

## 1. Syfte

Rikeslagret är nästan tomt i Afrika söder om Sahara och i Amerika före 1500, fast täckningen annars är hög. Planen ska svara på tre frågor innan något byggs:

1. Vilka öppna källor kan ge gränser eller ytor där Cliopatria är tunt, och vilka får inte användas?
2. Vilka stater och kulturer är kandidater, med Wikidata-id, år och huvudstad enligt Wikidata?
3. Hur ska de visas: som rike med gräns, som kulturområde (`areaKind: "culture"` eller `"city-states"`, som Mykenska och Minoiska kulturen) eller som punkt?

## 2. Vad som redan finns

### I projektet (`data/empires/index.json`)

Grupper med en period före 1500 och etikettpunkt i Afrika eller Amerika (alla har `cliopatria` som källa):

| Världsdel | Grupper (ungefärlig plats) |
|---|---|
| Afrika, Nordafrika och Nildalen | Egyptens riken och dynastier, Övre och Nedre Egypten (kultur), Ptolemaiska riket, Kartago, Feniciska stadsstäder, Numidien, Mauretania, Vandalriket, Kush, Nobatia, Makuria, Alodia, Aksum, Fatimider, Aghlabider, Rustamider, Idrisider, Tulunider, Ayyubider, Mamluker, Almoravider, Almohader, Mariniderna, Wattasider, Zayyanider, Hafsider, Hammadider |
| Afrika söder om Sahara och Afrikas horn | Ghanariket (västra Sahel), Takrur (Senegalfloden), Maliriket (övre Niger), Songhairiket (Nigerkröken), Kanem-Bornu (Tchadsjön), Kongoriket (nedre Kongo), Etiopiska kejsardömet, Ifat och Adal (Afrikas horn) |
| Amerika | Olmeker (kultur, Mexikanska golfen), Zapoteker (kultur, Oaxaca), Mayakulturen (stadsstäder, Yucatán och Guatemala), Texcoco, Tenochtitlan och Aztekiska trippelalliansen (Mexikodalen), Purepecha (Michoacán), Chimor (Perus nordkust), Kungariket Cusco och Inkariket (Anderna) |

I Afrika söder om Sahara finns alltså inget söder om Kongo och Etiopien, och inget i Guineabukten eller längs Swahilikusten. I Amerika finns inget norr om Mexiko, inget i Karibien och inget i Sydamerika utanför Perus kust och Cusco.

### I Cliopatria v0.2.1 men inte i projektet

Jag läste Cliopatrias fil (`cliopatria_polities_only_v021.geojson`, Zenodo-posten nedan) och tog ut alla poster med startår före 1500 och mittpunkt i Afrika eller Amerika: 83 i Afrika (de flesta i Nordafrika, Egypten och på Iberiska halvön nära kusten) och 20 i Amerika. Söder om Sahara är det bara Kush, Nubiens riken, Aksum, Ghana, Takrur, Sosso, Mali, Kanem/Bornu, Songhai, Kongo, Etiopien, Ifat och Adal. Det som finns i Cliopatria men inte i projektet, och varför det inte är med enligt kommentarerna i `tools/riken.py`:

| Cliopatria-namn | Cliopatrias år | Cliopatrias Wikidata-id | Varför inte med (enligt `tools/riken.py`) |
|---|---|---|---|
| Teotihuacan | 50 f.Kr.–704 | Q172613 | Id:t är en arkeologisk plats, inte en stat |
| Toltec | 875–1187 | Q187897 | Id:t är ett folk |
| Classic Veracruz Culture | 555–1235 | Q2379418 | Inte en stat; väntade på #1300 |
| Puebloans – Chaco Regional System | 850–1151 | Q478805 | Inte en stat; väntade på #1300 |
| Puebloans – Aztec Regional System | 1152–1304 | Q478805 | Samma |
| Haudenosaunee | 1450–1571 | Q68518 | Id:t är ett folk |
| Norse Greenland | 1072–1384 | Q582948 | Inte prövad i kommentarerna; id:t är en historisk period (se kandidatlistan) |
| Sosso Empire | 1202–1235 | Q13099593 | Prövad mot Cliopatria men inte källkontrollerad, "väntar på nästa omgång" |

Cliopatrias årtal ovan är som i filen (N f.Kr. skrivs `-N`, se [docs/kallor.md](../kallor.md)). Formatet för kulturområden (#1300, `areaKind`) finns nu, så de sex amerikanska posterna kan prövas igen. Barghawata (793–1065 i Cliopatria) som issuet nämner ligger i Marocko, alltså i det redan täta Nordafrika, och är inte prövad här.

**Varför Cliopatria är tunt där.** Artikeln om Cliopatria (*Scientific Data* 2025, [doi:10.1038/s41597-025-04516-9](https://doi.org/10.1038/s41597-025-04516-9), fulltext läst via Europe PMC:s REST-gränssnitt, PMC11822181, CC BY 4.0) säger att en stat togs med bara när en eller flera *skrivna* källor belade att den fanns och angav läge och utbredning, och att staterna med få undantag är minst 5 000 km² och varade minst 50 år. Stater som främst är kända genom arkeologi och muntlig tradition faller därför bort. Det är inte ett fel som går att rätta i Cliopatria inom projektet.

## 3. Källor och licenser

| Källa | Vad den har för Afrika och Amerika före 1500 | Licens enligt sidan jag öppnade (2026-12-05) | Får användas? |
|---|---|---|---|
| **Cliopatria v0.2.1** ([Zenodo 23128623](https://zenodo.org/records/23128623), Seshat Global History Databank) | Polygoner för de poster som listas ovan. Inget söder om Kongo och Etiopien, inget i Guineabukten, inget i Sydamerika utom Chimor och Cusco/Inka | Zenodo-posten: "Creative Commons Attribution 4.0 International" (API:t: `cc-by-4.0`). `LICENSE.md` i arkivet: CC BY 4.0 | **Ja**, som i dag. Zenodo säger att en nyare version finns; den är inte läst här |
| **Seshat Databank** ([seshat-db.com](https://seshat-db.com/), [användarvillkoren](https://seshat-db.com/terms/current/)) | Variabler per stat, inte gränser | "Public Data … Licensed under the Creative Commons Attribution–ShareAlike 4.0 International License (CC BY-SA 4.0)". Nedladdning kräver registrering och godkända villkor | **Nej** för data (CC BY-SA). Bara länkad källa för årtal. Obs: Cliopatria har en egen licens (CC BY 4.0), så det här gäller bara Seshats övriga data |
| **Wikidata** ([Wikidata:Licensing](https://www.wikidata.org/wiki/Wikidata:Licensing)) | Stater med start (P571/P580), slut (P576/P582), huvudstad (P36) och koordinat (P625). **Inga gränser** | Strukturerad data "released into the public domain under Creative Commons Zero" (CC0) | **Ja**, för år, huvudstad och punkt. Ger ingen yta |
| **Historical Basemaps** (A. Ourednik, [GitHub aourednik/historical-basemaps](https://github.com/aourednik/historical-basemaps)) | Världskartor för 33 år före 1500 (bland annat 1000, 1100, 1200, 1279, 1300, 1400, 1492). Har ytor för till exempel Great Zimbabwe (1000–1400), Benin (1279–1492), Tiahuanaco och Huari (600–1200), Moche (1–700), Nazca (100 f.Kr.–500), Chavín (1000–100 f.Kr.), Teotihuacan, Toltec, Mixtec, Taíno, Kanem | `LICENSE`: "GNU GENERAL PUBLIC LICENSE Version 3, 29 June 2007" (GPL-3.0). README: "work in progress: verify the maps by comparison to other sources before using in academic work" | **Kanske, kräver beslut.** GPL är tillåtet för gränsdata. Men: (1) README säger att kartorna samlats "from diverse sources, sometimes only available through the wayback machine", bland annat från anonyma studenter (ThinkQuest), och anger ingen källa per yta, så upphovet är oklart; (2) alla afrikanska och amerikanska ytor jag läste i filerna för 1000 och 1400 har `BORDERPRECISION` 1 ("approximate"); (3) ingen yta har Wikidata-id; (4) 1492-kartan har många namngivna urfolksnationer, och README hänvisar till Native Land (som inte är CC BY-förenligt) utan att säga om något kommer därifrån |
| **Natural Earth** ([terms of use](https://www.naturalearthdata.com/about/terms-of-use/)) | Dagens gränser, kuster och floder. Inga historiska gränser | "All versions of Natural Earth raster + vector map data found on this website are in the public domain" | **Ja**, men ger inget för perioden. Kan ge kustlinje att klippa mot (som i dag) |
| **Pleiades** ([credits](https://pleiades.stoa.org/credits)) | Platser i den grekisk-romerska världen (Barrington Atlas). Inte Afrika söder om Sahara eller Amerika enligt sidan | "Creative Commons Attribution 3.0 License (cc-by)" | **Ja** i princip, men täcker inte området. Kan bekräfta platser i Nordafrika |
| **World Historical Gazetteer** ([licences](https://whgazetteer.org/licenses/)) | Ortnamn och platser (punkter), inga statsgränser för perioden | "The aggregated World Historical Gazetteer database is itself published under the Creative Commons Attribution 4.0 International (CC-BY-4.0) licence", utöver varje datamängds egen licens | **Ja per datamängd**, efter att den datamängdens licens är läst. Ger punkter, inte ytor |
| **GeaCron** ([terms and conditions](https://geacron.com/terms-and-conditions/)) | Historiska världskartor över alla år | "All products are property of GeaCron" och "Copyright © 2011 - geacron.com - All Rights Reserved" | **Nej.** Inte heller som underlag för egna polygoner |
| **AtlasPI** ([atlaspi.it](https://atlaspi.it/), nämns i Historical Basemaps README) | Över 1 000 historiska enheter med GeoJSON-gränser och källor | Sidan säger "Apache-2.0 licensed core" om koden. Ingen licens för själva datan hittades på startsidan | **Nej, inte nu:** datans villkor är oklara |

Källor som undersöktes i tidigare pass och inte får användas för ytor: Native Land Digital (icke-kommersiellt bruk, se [källsökningen 2026-11-30](2026-11-30-kallsokning-version-9-och-luckor.md)) och World History Encyclopedia (CC BY-NC-SA, bara länkad källa för årtal och plats).

**Slutsats om källor:** Det finns ingen öppen källa med *källbelagda* gränser för Afrika söder om Sahara och Amerika före 1500 utöver Cliopatria. Wikidata ger år och punkter (CC0). Historical Basemaps ger ytor under en tillåten licens, men grova och utan källor per yta, och upphovet är oklart.

## 4. Kandidatlista

Alla 39 poster nedan är öppnade i Wikidata 2026-12-05. Årtalen är Wikidatas egna värden: start är P571 (grundad) eller P580 (start), slut är P576 (upplöst) eller P582 (slut). Värden före vår tideräkning står som i Wikidata, och **vid import måste 1 läggas till** (Wikidata saknar år 0). Precisionen står när den är grövre än år: (å) betyder århundrade och (d) decennium. Huvudstad och koordinat är P36 (med huvudstadens egen P625) eller postens egen P625.

**Typ** är vad Wikidata säger att posten är (P31). Bara de som är "historical country", kungarike, sultanat, imperium eller förbund är staten. "Arkeologisk kultur" passar ett kulturområde. Folk, platser och perioder passar inte rikeslagret som de är.

**Yta** säger vilken öppen källa som kan ge en yta: **C** = Cliopatria v0.2.1, **HB** = Historical Basemaps (år inom parentes är de kartår där namnet finns, första och sista; HB:s index skriver år före vår tideräkning som negativa tal, och om de är astronomiska år är inte kontrollerat), **–** = ingen öppen yta hittad.

### Afrika

| # | Kandidat | Wikidata | Typ enligt Wikidata | Start–slut enligt Wikidata | Huvudstad eller koordinat | Yta | Rekommenderat visningssätt |
|---|---|---|---|---|---|---|---|
| 1 | Kungariket Zimbabwe | [Q596092](https://www.wikidata.org/wiki/Q596092) | historical country | 1220–1450 | Saknas i posten | HB "Great Zimbabwe" (1000–1400) | Punkt nu. Yta bara om HB godkänns, och då med `note`: HB börjar 1000, Wikidata 1220 ("Källorna skiljer sig") |
| 2 | Kungariket Mapungubwe | [Q98085401](https://www.wikidata.org/wiki/Q98085401) | kingdom, historical country | 1075–1220 | [29.24, −22.19] (postens P625) | – | Punkt |
| 3 | Kungariket Mutapa | [Q854468](https://www.wikidata.org/wiki/Q854468) | historical country | 1430–1760 | [30.90, −20.31] (postens P625) | HB "Mwenemutapa" (1492) | Punkt före 1492; yta från 1492 bara om HB godkänns |
| 4 | Sultanatet Kilwa | [Q3107156](https://www.wikidata.org/wiki/Q3107156) | sultanate, historical country | 957–1513 | Kilwa Kisiwani [39.52, −8.98] | – | Punkt |
| 5 | Kungariket Benin | [Q171203](https://www.wikidata.org/wiki/Q171203) | historical country, traditional state in Nigeria | 1170–1897 | Benin City [5.61, 6.32] | HB "Benin" (1279–1492) | Punkt nu; yta från 1279 om HB godkänns. Obs: postens beskrivning säger 1180, P571 säger 1170 |
| 6 | Ife | [Q110051642](https://www.wikidata.org/wiki/Q110051642) | historical country | **Saknas i posten** | [4.57, 7.47] (postens P625) | – | Väntar: utan årtal i Wikidata kan posten inte visas. Behöver annan källa för år |
| 7 | Oyoriket | [Q849623](https://www.wikidata.org/wiki/Q849623) | historical country, empire | 1400–1905 | Oyo-Ile [3.94, 7.84] | HB "Oyo" (1492) | Punkt |
| 8 | Hausastaterna | [Q1591030](https://www.wikidata.org/wiki/Q1591030) | historical country, group | 900 (å)–1808 | [5.25, 13.07] (postens P625) | HB "Hausa States" (1492) | Stadsstäder (`city-states`) som punkter. Wikidata säger "group": flera stater, inte en |
| 9 | Zagwedynastin | [Q140446](https://www.wikidata.org/wiki/Q140446) | dynasty, historical country | 900–1270 | Lalibela [39.05, 12.04] | – | Punkt. Kan höra till Etiopiens grupp som föregångare (beslut om gruppering) |
| 10 | Nokkulturen | [Q927291](https://www.wikidata.org/wiki/Q927291) | archaeological culture | −1500 (å) till −1 | [8.02, 9.50] (postens P625) | – (HB:s träff 1492 är ett annat namn) | Inte rikeslagret: händelse eller punkt i händelselagret |
| 11 | Kungariket Nri | [Q145749](https://www.wikidata.org/wiki/Q145749) | historical country, realm | 1000 (å)–1911 | [7.03, 6.15] (postens P625) | – | Punkt |
| 12 | Ajuuraan | [Q862532](https://www.wikidata.org/wiki/Q862532) | empire, historical country | 1201 (å)–1700 (å) | [43.30, 2.91] (postens P625) | – | Punkt |
| 13 | Jolofriket | [Q760893](https://www.wikidata.org/wiki/Q760893) | historical country, empire | 1350–1549 | Linguère [−15.11, 15.40] | – | Punkt |
| 14 | Garamanter | [Q839034](https://www.wikidata.org/wiki/Q839034) | historical ethnic group | Saknas | [13.0, 26.5] | – | **Id:t är folket, inte en stat.** Rätt post ej kontrollerad |
| 15 | Dʿmt | [Q139315](https://www.wikidata.org/wiki/Q139315) | kingdom, historical country | Start saknas; slut −400 | Yeha [39.02, 14.28] | – (HB har "Damot" −300, inte prövat om det är samma) | Väntar: startår saknas i Wikidata |
| 16 | Sultanatet Mogadishu | [Q861784](https://www.wikidata.org/wiki/Q861784) | historical country, sultanate | 901 (å)–1600 (å) | Mogadishu [45.34, 2.04] | – | Punkt |
| 17 | Damot | [Q2902588](https://www.wikidata.org/wiki/Q2902588) | historical country | 1100–1317 | [37.56, 9.39] (postens P625) | – | Punkt |
| 18 | Sossoriket | [Q13099593](https://www.wikidata.org/wiki/Q13099593) | historical country | 1200 (å)–1300 (å) | Koulikoro [−7.57, 12.87] (P36) | **C** (1202–1235) | Rike med Cliopatrias yta. `note`: Cliopatria 1202–1235, Wikidata 1200-talet med århundradesprecision |

### Amerika

| # | Kandidat | Wikidata | Typ enligt Wikidata | Start–slut enligt Wikidata | Huvudstad eller koordinat | Yta | Rekommenderat visningssätt |
|---|---|---|---|---|---|---|---|
| 19 | Tiwanaku | [Q1307407](https://www.wikidata.org/wiki/Q1307407) | archaeological culture, historical country, civilization | 300 (d)–1150 (d) | Tiwanaku [−68.67, −16.55] | HB "Tiahuanaco Empire" (600–1200) | Kulturområde om HB godkänns (Wikidata säger både kultur och stat, så kulturområde är försiktigast), annars punkt |
| 20 | Waririket | [Q923516](https://www.wikidata.org/wiki/Q923516) | empire | 600–1100 | Huari [−77.17, −9.35] | HB "Huari Empire" (600–1200) | Rike om HB godkänns (`note`: HB visar 1200, Wikidata slutar 1100), annars punkt. Obs: P36 pekar på Huari (Q3322143) och postens egen P625 är [−77.24, −9.37], cirka 25–30 km från Chavín de Huántar (nr 25). Att det är rätt ort för huvudstaden är **ej kontrollerat** mot en annan källa och ska kontrolleras före bygget |
| 21 | Muiscaförbunden | [Q5782830](https://www.wikidata.org/wiki/Q5782830) | confederation, historical country | 800–1540 | Bogotá, Tunja, Sogamoso | HB "Muisca" (1492) | Punkter (flera huvudorter, ett löst förbund) |
| 22 | Tlaxcala | [Q614072](https://www.wikidata.org/wiki/Q614072) | historical country | 1348–1520 | Tlaxcala de Xicoténcatl [−98.24, 19.32] | – (HB 1492 har bara en samlad "Nahua"-yta) | Punkt |
| 23 | Mochekulturen | [Q208188](https://www.wikidata.org/wiki/Q208188) | archaeological culture, civilization | 1–700 (d) | Saknas | HB "Moche" (1–700) | Kulturområde om HB godkänns |
| 24 | Nazcakulturen | [Q210570](https://www.wikidata.org/wiki/Q210570) | civilization, archaeological culture | 100 (å)–700 (å) | [−75.13, −14.72] (postens P625) | HB "Nazca" (100 f.Kr.–500) | Kulturområde om HB godkänns, med `note`: HB och Wikidata skiljer sig |
| 25 | Chavínkulturen | [Q13341477](https://www.wikidata.org/wiki/Q13341477) | archaeological culture | −1300 (d) till −500 (d) | Chavín de Huántar [−77.18, −9.59] | HB "Chavin" (1000–100 f.Kr.) | Kulturområde om HB godkänns, med `note` om att åren skiljer sig |
| 26 | Caral-Supe | [Q153836](https://www.wikidata.org/wiki/Q153836) | archaeological culture, civilization | −3500 (å) till −1800 (å) | Saknas | – | Inte rikeslagret: händelse eller punkt |
| 27 | Mississippikulturen | [Q1052095](https://www.wikidata.org/wiki/Q1052095) | archaeological culture | 800–1600 | Saknas | – (HB:s träff 1492 är "Mississauga", ett annat folk) | Inte rikeslagret: händelser (till exempel Cahokia) |
| 28 | Cahokia | [Q333661](https://www.wikidata.org/wiki/Q333661) | archaeological site, ancient city | 1050– | [−90.06, 38.65] | – | **Id:t är en plats.** Händelse, inte rike |
| 29 | Anasazikulturen (förfäder till puebloindianerna) | [Q478805](https://www.wikidata.org/wiki/Q478805) | historical ethnic group, archaeological culture, civilization | −1200 (å) till 1300 (å) | Saknas | **C** (Chaco 850–1151, Aztec 1152–1304); HB "Anasazi" (800–900) | Kulturområde med Cliopatrias yta. `note`: Cliopatrias två "Regional System" är delar av en kultur som enligt Wikidata är mycket äldre |
| 30 | Hohokamkulturen | [Q1255768](https://www.wikidata.org/wiki/Q1255768) | archaeological culture | 300–1500 | Saknas | HB "Hohokam" (1492, efter kulturens slut enligt Wikidata) | Inte rikeslagret nu |
| 31 | Mixtekisk kultur | [Q16481729](https://www.wikidata.org/wiki/Q16481729) | civilization, archaeological culture | −1500 till 1523 | Saknas | HB "Mixtecs" (800–900), "Mixtec Empire" (1279–1492) | Stadsstäder (`city-states`) om HB godkänns. HB:s ord "Empire" ska inte följa med |
| 32 | Chachapoya | [Q752688](https://www.wikidata.org/wiki/Q752688) | civilization, archaeological culture | 1000–1570 (P576) eller 1476 (P582) | Saknas | – | Inte rikeslagret nu. Wikidata har två olika slutår i samma post |
| 33 | Taíno | [Q210623](https://www.wikidata.org/wiki/Q210623) | ethnic group | Saknas | Saknas | HB "Taino" (1000–1492) | **Id:t är ett levande folk.** Inte rikeslagret (se Risker) |
| 34 | Teotihuacan | [Q172613](https://www.wikidata.org/wiki/Q172613) | archaeological site, historic site | −180 till 750 | [−98.84, 19.69] | **C** (50 f.Kr.–704); HB (323 f.Kr.–700) | Kulturområde med Cliopatrias yta, men id:t är platsen. En post för Teotihuacans kultur eller stat är ej kontrollerad |
| 35 | Tolteker | [Q187897](https://www.wikidata.org/wiki/Q187897) | indigenous people | 650 (d)–1168 | Saknas | **C** (875–1187); HB "Toltec Empire" (800–1200) | Kulturområde med Cliopatrias yta. Id:t är folket; en post för staten är ej kontrollerad |
| 36 | Klassisk Veracruzkultur | [Q2379418](https://www.wikidata.org/wiki/Q2379418) | archaeological culture | **Saknas i posten** | Saknas | **C** (555–1235); HB "Veracruz civilization" (500–700) | Kulturområde med Cliopatrias yta; åren bara ur Cliopatria (`note`: inga år i Wikidata) |
| 37 | Haudenosaunee (irokeser) | [Q68518](https://www.wikidata.org/wiki/Q68518) | nation | Saknas | Onondaga (utan koordinat) | **C** (1450–1571); HB (1492) | **Inte nu.** Ett levande folk med eget styre; se Risker |
| 38 | Nordbornas bosättningar på Grönland | [Q582948](https://www.wikidata.org/wiki/Q582948) | historical period | 900 (å)– | Saknas | **C** "Norse Greenland" (1072–1384) | Id:t är en period. Kulturområde eller punkt; rätt Wikidata-post ej kontrollerad |

**Antal:** 38 olika kandidater öppnade i Wikidata (Q478805 slogs upp två gånger). **20 har ett id som är staten** (nr 1–9, 11–13 och 15–22); en av dem, Ife, saknar årtal och Dʿmt saknar startår. 11 är arkeologiska kulturer (nr 10, 23–27, 29–32 och 36), och 7 har ett id som är ett folk, en plats eller en period och kan inte användas som de är (nr 14, 28, 33–35, 37 och 38).

**Ej kontrollerade** (finns med i planen men inte öppnade): en Wikidata-post för Teotihuacan som stat eller kultur, för toltekernas stat och för de nordiska bosättningarna; annan källa för Ifes och Dʿmts saknade årtal; Swahilikustens övriga stadsstater, Luba, Kitara, Mixtekernas enskilda stadsstater, Huastec, Tairona och Marajoara. Ingen av dem står i tabellerna.

## 5. Rekommenderat visningssätt

Tre sätt, i den här ordningen:

1. **Rike med gräns** bara där Cliopatria har en yta och Wikidata-posten är staten: **Sossoriket** (nr 18). Det går att göra med dagens `tools/riken.py`.
2. **Kulturområde** (`areaKind: "culture"` eller `"city-states"`, beslutet [2026-11-13](../beslut/2026-11-13-omraden-som-inte-ar-stat-1300.md)) där Cliopatria har en yta: **Teotihuacan, Tolteker, Klassisk Veracruzkultur, Anasazikulturen (Chaco och Aztec Regional System)** och eventuellt **Nordbornas Grönland** (nr 29, 34–36, 38). Formatet finns redan och kräver en faktaruta som säger att gränsen är forskarnas modell. Tre av dem har ett Wikidata-id som är plats eller folk, så faktarutan ska bygga på Cliopatria och en öppnad sekundärkälla, och nivån stannar på `source-checked`.
3. **Punkt på huvudstaden** för stater som Wikidata belägger men som saknar öppen yta: **Zimbabwe, Mapungubwe, Mutapa, Kilwa, Benin, Oyo, Nri, Ajuuraan, Jolof, Mogadishu, Damot, Zagwe, Muisca, Tlaxcala, Wari och Tiwanaku** (16 st.) och Hausastaterna som flera punkter. Det följer mönstret från [små stater som punkter](../beslut/2026-11-07-sma-stater-punkter-722.md), men det beslutet gäller nutida stater med Natural Earth-gräns. En punkt för en *historisk* stat utan gräns är ett nytt visningssätt i rikeslagret och kräver beslut (se nedan).

**Historical Basemaps** kan ge ytor för Zimbabwe, Benin, Tiwanaku, Wari, Moche, Nazca, Chavín och Mixtekerna. Jag rekommenderar **att inte använda den nu**: upphovet är oklart (ingen källa per yta, delvis insamlat från arkiverade webbsidor), alla prövade ytor är märkta "approximate", och ett kartår (till exempel 1400) säger inte när en yta började eller slutade. Det kan prövas senare i ett eget pass med en yta i taget jämförd mot en öppnad forskningskälla, om DasKrokodil vill.

**Inte i rikeslagret:** arkeologiska kulturer utan öppen yta (Nok, Caral-Supe, Mississippikulturen, Hohokam, Chachapoya) och poster som är platser (Cahokia). De passar bättre som händelser med källa i `data/handelser/`.

**Inga polygoner för hand**, som issuet säger.

## 6. Risker

- **Omstridda och okända gränser.** För stater utan skriftkultur är utbredningen en tolkning av arkeologiska fynd. En fylld yta ger fel bild ("här fanns en stat med gräns"). Därför punkt eller kulturområde, och mönstret för kulturområden ska inte förväxlas med ett rike.
- **Källorna skiljer sig i årtal** för flera kandidater: Zimbabwe (HB från 1000, Wikidata från 1220), Benin (1170 eller 1180 i samma post), Nazca och Chavín (HB och Wikidata), Chachapoya (två slutår i samma post), Sosso (Cliopatria 1202–1235, Wikidata 1200-talet). Varje sådan post får `note` ("Källorna skiljer sig") och stannar på `source-checked`.
- **Wikidata-id som inte är staten.** Cliopatria länkar Teotihuacan till platsen, Toltec och Haudenosaunee till folket och Norse Greenland till en period. Projektet har tidigare bytt till rätt id (till exempel Texcoco och Cusco i `tools/riken.py`); samma behövs här, och det är ej kontrollerat att rätt poster finns.
- **Urfolk och levande folk.** Taíno och Haudenosaunee är enligt Wikidata ett folk respektive en nation ("indigenous people of the Caribbean and Florida", "confederacy of northeast Native American people"), inte historiska stater, och flera andra kandidater kan höra till folk som lever i dag; det kontrolleras per post. Antropologens regler (`.claude/agents/antropolog.md`) säger att många folk inte får slås ihop till en yta, att bara öppet publicerat material används och att urfolkskort blockeras tills en granskare finns (beslutet 2026-11-13 i #873). Beslutet [2026-12-02](../beslut/2026-12-02-version-9-efter-kallsokningen.md) (punkt 4) strök ett urfolkslager i USA eftersom det kunde se ut som en suveränitetsgräns. Därför rekommenderas **inget lager för Taíno och Haudenosaunee nu**, och en historisk stat beskrivs i dåtid utan att antyda att folket är borta. Faktarutorna för amerikanska kulturer bör granskas av `antropolog` och `historiker` före release.
- **Slagsida.** Nordafrika och Egypten är redan tätt täckta. Om bara Cliopatrias poster läggs till (förslag 1 och 2) blir Amerika bättre men Afrika söder om Sahara knappt. Punkterna i förslag 3 är det som ändrar bilden där.
- **Licens.** Historical Basemaps är GPL-3.0 (tillåtet för gränsdata), men om ytor där i sin tur kommer från en källa med andra villkor kan GPL-märkningen vara fel. Det går inte att kontrollera utan källa per yta.

## 7. Vad DasKrokodil behöver besluta

1. **Cliopatrias återstående poster:** ska Sossoriket byggas som rike, och Teotihuacan, Tolteker, Klassisk Veracruzkultur, Anasazikulturen och Nordbornas Grönland som kulturområden (format finns, källa CC BY 4.0)? *Rekommendation: ja, i ett eget issue, högst sex poster.*
2. **Punkter för historiska stater utan gräns:** får rikeslagret visa en historisk stat som en punkt på huvudstaden (enligt Wikidata, CC0), utan yta, för de 16 staterna i avsnitt 5? Det är ett nytt visningssätt och kräver ett beslut om datamodell och utseende. *Rekommendation: ja, som pilot med högst fem afrikanska stater (till exempel Zimbabwe, Mapungubwe, Kilwa, Benin och Jolof).*
3. **Historical Basemaps:** ska källan prövas (GPL-3.0, men oklart upphov och grova ytor)? *Rekommendation: nej nu; möjligen senare, yta för yta mot en öppnad forskningskälla.*
4. **Urfolk:** bekräfta att inget lager byggs för Taíno, Haudenosaunee eller andra levande folk utan granskare, i linje med beslutet 2026-12-02.
5. **Arkeologiska kulturer utan yta** (Nok, Caral-Supe, Mississippikulturen, Hohokam, Chachapoya): som händelser i stället för i rikeslagret? *Rekommendation: ja.*

## Källor som öppnades (2026-12-05)

- Cliopatria v0.2.1: Zenodo-posten och dess API (`zenodo.org/api/records/23128623`), arkivets `LICENSE.md` och datafilen `cliopatria_polities_only_v021.geojson` (lästa lokalt, inte incheckade).
- Cliopatria-artikeln: Europe PMC REST, `PMC11822181/fullTextXML`.
- Seshat Databank: startsidan och `seshat-db.com/terms/current/`.
- Wikidata: `Wikidata:Licensing` och `Special:EntityData/<id>.json` för de 38 kandidaterna och deras huvudstäder; Q-id för nr 13–33 slogs upp via engelska Wikipedias `pageprops` (fältet `wikibase_item`) och nr 1–12 via Wikidatas sökning, och varje post lästes sedan i sin helhet.
- Historical Basemaps: `README.md`, `LICENSE`, `index.json` och `geojson/world_1000.geojson` och `world_1400.geojson` (raw.githubusercontent.com).
- Natural Earth: terms of use. Pleiades: credits. World Historical Gazetteer: `whgazetteer.org/licenses/`. GeaCron: `geacron.com/terms-and-conditions/` (sidan `terms-of-use/` svarade 404 efter en omdirigering). AtlasPI: startsidan.
