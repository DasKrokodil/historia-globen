# Urfolkens teknik och medicin i Nordamerika och Latinamerika: förslag på urval (#3732, del av #2663)

**Status:** FÖRSLAG till DasKrokodil. Inget är skrivet i `data/`, och filen läses inte av appen. Beslutsförslag längst ner.

## Kort sammanfattning

- **6 kandidater med daterad öppnad källa** (3 för Nordamerika, 3 för Latinamerika) och **2 reserver** utan datering (Fajada Butte, Moray). Det räcker för ett batchissue om högst 20 (här 6 till 8 händelser).
- **Redan i datan** (jämfört mot `data/events.json` 2026-12-18): `cahokia` (1050), `trepanation-i-paracaskulturen` (-799), `qhapaq-nan-varldsarv-2014` (2014) samt Hohokam (`casa-grande-hohokam`, `nya-grodor-hos-hohokam`). De tas inte om; förslaget lägger till det som saknas.
- **Källor.** Alla uppgifter är öppnade 2026-12-18: engelska Wikipedia som råtext eller sida, NPS-sidan *Archeoastronomy in Stone* och artikeln Maezumi m.fl. 2018 i *Nature Plants* (PMC6119467). Issuet ber om andra källor än Wikipedia; det är bara delvis uppfyllt här (två av åtta), och resten behöver en museisida, en arkeologisk artikel eller en urfolksinstitution öppnas vid bygget. Det står som villkor nedan.
- **Antropologens granskning:** se avsnittet "Granskning" längst ner.
- **Passar:** Opus för urvalet, Sonnet medium för bygget.

## Hur tabellen ska läsas

År står som i källan; vid bygget räknas de om till astronomiska år (0 = 1 f.Kr.). "Batch 1" = år och plats finns i en öppnad källa; "reserv" = datering saknas. Ingen uppgift är skriven ur minnet. Wikidata-id hämtas vid bygget (inte öppnade).

## Nordamerika (3 + 1 reserv)

| Nr | Kandidat | Vad källan säger (år, plats) | Källa | Oenighet och anmärkning | Kategori | Batch |
|---:|---|---|---|---|---|:-:|
| 1 | Tre systrar (majs, bönor, squash) vid Cahokia | Wikipedia: "From 800 AD" användes tresystrarssystemet i Cahokia (Mississippis översvämningsslätt nära dagens St. Louis); odlade bönor "not grown at Cahokia until 1250". | [WP Three Sisters (agriculture)](https://en.wikipedia.org/wiki/Three_Sisters_(agriculture)) | Två årtal i samma artikel (800 för systemet, 1250 för bönor): skrivs som spann och öppet. Kopplas till den befintliga händelsen `cahokia`. | vetenskap | 1 |
| 2 | Haudenosaunees tre systrar | Paleobotanikern John Hart drar slutsatsen att Haudenosaunee började odla så "sometime after 700 BP"; europeiska 1500-talsskildringar beskriver systemet i östra USA och Kanada. | [WP Three Sisters (agriculture)](https://en.wikipedia.org/wiki/Three_Sisters_(agriculture)) | **Omstritt:** Mt. Pleasant "surmises" att de kunde plantera blandat, men "could also have planted monocultures". Skrivs som möjligt, inte som fakta. Haudenosaunees egna berättelser ska läggas till som källa före bygget. | vetenskap | **blockerad** tills urfolkskälla eller granskare finns |
| 3 | Woodhenge vid Cahokia | Trästolpscirklar "thought to have been constructed between 900 and 1100 CE"; funna vid räddningsgrävningar tidigt 1960-tal av Warren Wittry; St. Clair County, Illinois. | [WP Cahokia](https://en.wikipedia.org/wiki/Cahokia) | Dateringen är en uppskattning. **Funktionen (kalender, astronomi) öppnade jag inte i någon källa** och får inte påstås förrän den har en. | vetenskap | 2 (funktion saknas) |
| R1 | Sun Dagger på Fajada Butte, Chaco Canyon | NPS: tre stenhällar och två spiralristningar där ljuset "is believed to have marked" solstånd och dagjämningar; platsen i Chaco Culture National Historical Park; stängd för besökare efter erosion. | [NPS Archeoastronomy in Stone](https://www.nps.gov/articles/000/archeoastronomy-in-stone.htm) | **Ingen datering i NPS-sidan.** WP: det är omstritt när spiralerna ristades (en forskare menar att de "postdates the height of the Chaco tradition"). Reserv tills en daterad källa öppnats. Platsen är betydelsefull för pueblofolk: **blockerad tills en granskare finns**. | vetenskap | reserv, blockerad |

## Latinamerika (3 + 1 reserv)

| Nr | Kandidat | Vad källan säger (år, plats) | Källa | Oenighet och anmärkning | Kategori | Batch |
|---:|---|---|---|---|---|:-:|
| 4 | Nixtamalisering (majs behandlas med lut) | Äldsta belägg: redskap från Guatemalas sydkust, "from 1200 to 1500 BCE" (Staller och Carrasco 2009 enligt WP). | [WP Nixtamalization](https://en.wikipedia.org/wiki/Nixtamalization) | "How nixtamalization was discovered is not currently known with certainty." Ingen exakt fyndplats i artikeln: platsen skrivs som kust, med `locationPrecision: region`. | vetenskap | 1 |
| 5 | Chinampas, flytande trädgårdar i Mexikodalen | "Earliest fields that have been securely dated": 1150–1350 e.Kr.; Culhuacan på Ixtapalapahalvön "constructed the first chinampas in C.E. 1100" (presenterat som belägg, inte säkert fynd); aztekerna byggde Tenochtitlan "around 1325" och var först att utveckla tekniken i stor skala. | [WP Chinampa](https://en.wikipedia.org/wiki/Chinampa) | Två dateringar (1100 och 1150–1350), skrivs som spann. Wikipedia: FN (FAO) utsåg chinampas till GIAHS, ett jordbruksarvssystem som inte är Unescos världsarv, år 2018. Antropologen anger 2017 enligt FAO:s egen sida (inte öppnad av mig): skrivs som "Källorna skiljer sig" i `note`. Folk: skriv mexica/nahuafolk i stället för "aztekerna", och nämn att Culhuacan beskrivs som en nahuabosättning. | vetenskap | 1 |
| 6 | Mörk jord (terra preta) i Amazonas | Maezumi m.fl. 2018: byn Serra do Maguari-1, Belterra-platån nära Santarém i Pará: kullbygge och mörk jord "between ~530 and 450 cal B.P."; i abstract: mörk jord utvecklades "after ~2,000 cal yr B.P."; polykultur-skogsbruk i 4 500 år. | [Maezumi m.fl. 2018, Nature Plants (PMC)](https://pmc.ncbi.nlm.nih.gov/articles/PMC6119467) | **Artikeln är själv inkonsekvent** (4 500, 2 000 och 530–450 år sedan) och säger inte uttryckligen att jorden skapades med avsikt. Skrivs som spann och öppet; urfolkets egen praktik (Xingu) har en annan studie (MIT 2023) som inte är öppnad. | vetenskap | **blockerad** tills urfolkskälla eller granskare finns |
| R2 | Moray, inkaterrasserna i Cusco-dalen | Söktreffen beskriver koncentriska terrasser i en skålformad sänka; antagande att de var en försöksstation. | (endast sammanfattning, ingen sida öppnad) | **Ingen datering och bara hypotes.** Reserv. | vetenskap | reserv |

## Slagsidan

- Förslaget lägger **tre händelser vardera** i vetenskap för Nordamerika och Latinamerika, men **ingen i hälsa** (växtläkekonst). Ingen daterad källa med plats för urfolkens växtläkekonst öppnades; `Libellus de Medicinalibus Indorum Herbis` (Badianus, 1552) är redan byggd i #3985. Hälsa behöver en egen sökning i en urfolkskälla (till exempel läkekonst bland Anishinaabe eller Quechua) innan den kan föreslås.
- Allt i förslaget är **jordbruk och byggande**; astronomi (Sun Dagger) och medicin saknas så länge dateringar saknas.
- Fördelning efter tid: **före 1000 e.Kr.:** nr 1, 3, 4; **efter:** nr 2, 5, 6. Förslaget är jämnt fördelat men rör bara tre länder (USA, Mexiko, Brasilien) plus Guatemala; Kanada, Peru (utöver redan inlagt) och Karibien saknas.

## Bedömning av batcher

Sex kandidater i batch 1 (varav nr 2 och 6 kräver en andra källa) och två reserver blir **en batch om högst 8 händelser**. Det är fler än behövs för ett batchissue men för få för en egen omgång; jag föreslår att de byggs tillsammans med nästa urfolksförslag (Oceanien, #3204) eller med kandidaterna som hälsa får.

## Frågor till DasKrokodil (med rekommendation)

1. **Godkänner du urvalet nr 1–6?** Rekommendation: ja, men bara som förslag. Antropologen vill inte att något byggs med bara Wikipedia som källa: nr 4 och 5 (och nr 1 när folket namnges) byggs när en arkeologisk eller urfolksnära källa är öppnad; nr 2, 3 och 6 och Fajada Butte är blockerade enligt avsnittet Granskning.
2. **Ska en urfolkskälla vara ett krav för varje händelse?** Rekommendation: ja för nr 2 (Haudenosaunee) och nr 6 (Amazonas); för övriga räcker en arkeologisk källa.
3. **Ska hälsa sökas separat?** Rekommendation: ja, som en egen förfrågan till `antropolog` med urfolksinstitutioner som källor.

## Granskning

Granskad av `antropolog` 2026-12-18. Allt nedan är antropologens synpunkter; det som är markerat "att kontrollera" är inte öppnat.

**Blockerande:** nr 2 (Haudenosaunee) och nr 6 (Amazonas) byggs inte förrän en urfolksinstitution eller granskare finns (beslutet 2026-11-13 i #873); Fajada Butte (R1) är blockerad tills en granskare finns, eftersom platsen är betydelsefull för pueblofolk; legenden om "Earth Woman" och tre systrar, som Wikipedia nämner, är en helig berättelse och används inte utan granskare från traditionen.

**Ändras i förslaget:**
- Folk ska namnges där källan ger det (nixtamalisering: Mesoamerika, nahua- och mayafolk; chinampas: mexica/nahuafolk i stället för "aztekerna"). Cahokia (mississippiansk kultur) och Haudenosaunee (ett förbund av flera nationer) får inte ligga under samma etikett.
- "Tre systrar" är en liknelse som Wikipedia inte förklarar; använd "trestammig odling (majs, bönor, squash)" och förklara namnet i en egen mening. Mayafolkets namn är milpa. Tekniken lever än och skrivs i nutid.
- Chinampas är FAO:s GIAHS, inte Unescos världsarv; året 2017 (FAO, att kontrollera) mot 2018 (Wikipedia) står i `note`.
- Mörk jord: Wikipedia anger 450 f.Kr.–950 e.Kr. och att jorden kan vara naturlig; artikeln Maezumi m.fl. ger 530–450 år sedan. Tre dateringar, ingen avsiktlig skapelse påstås utan källa.
- "Woodhenge" är ett namn givet av utgrävarna, inte Cahokias eget; anmärkning i `note`.
- Nixtamalisering skrivs med "cirka" och osäkerheten i EDTF.

**Källor att öppna före bygget (att kontrollera licens och innehåll):** Haudenosaunee Confederacy och Onondaga Nation, Smithsonian NMAI (licens troligen inte CC BY), Cahokia Mounds State Historic Site, Illinois State Museum, INAH (Mexiko), CARE-principerna för urfolksdata och Xingu-studien (MIT 2023) med urfolksledda forskare.

**Fler kandidater att söka (alla att kontrollera):** hälsa och växtläkekonst (kinin ur kinabark i Peru, curare i Amazonas, Anishinaabe-medicin som kräver granskare), Kanada (Haida och kustfolkens byggkonst, inuiternas kajak och snöhus, Mi'kmaq-hieroglyfer, näverkanot), Peru (kipu, chuño), Karibien (taíno-hängmattan, kanoer och cassava; beskriv inte taíno som utrotade), Mesoamerika (mayafolkets kalender och matematik, i nutid). Slagsidan är jordbruk och byggande; hälsa, navigation, matematik och konst saknas.
