# Afrika: förslag på urval och källplan (#2880, uppföljning av #2782)

**Status:** FÖRSLAG till DasKrokodil. Inget är skrivet i `data/`, och filen läses inte av appen. Gjord av Claude Code 2026-12-15 (#2880, del av #2782). Översikt, byggbatcher och nedladdning: [2026-12-15-tackning-urval-2880](../../forstudier/2026-12-15-tackning-urval-2880.md).

## Kort sammanfattning

- **22 kandidater** och **6 reserver**, alla söder om Sahara. Förslaget är **2 batcher om 11** (högst 20 per pull request). Batch 1 (nr 1–11) har år och ort i den öppnade källan. Batch 2 (nr 12–22) har bara land eller region som plats, eller en datering som behöver en andra källa.
- Delområden: Västafrika 7, Östafrika 5, Södra Afrika 5, Centralafrika 4, Afrikas horn 1. **Indiska oceanen och Nordafrika har ingen kandidat:** Madagaskar finns bara bland reserverna, och Nordafrika, Egypten och Etiopien utelämnades medvetet eftersom de redan är väl täckta.
- **Källor:** engelska Wikipedia som råtext (sekundärkälla, alltså högst `source-checked`). Wikidata-id är Wikipedias egen länk till posten.
- **15 av 22 har en öppen oenighet** i artikeln (datering, tolkning, dödstal), **4 är "först"-påståenden** och **5 är känsliga** (slavhandel, kolonial markpolitik, katastrofer). De skrivs som artikelns uppgift och höjs aldrig till `two-sources`.
- **Lokala perspektiv:** 18 av 22 har lokala aktörer eller traditioner som huvudsak (till exempel Kuba, Bamum, N'Ko, mouridorden, Moshoeshoe, Timbuktus bibliotekarier). Tre har europeiska huvudaktörer: Hans Meyer (med guiden Yohani Lauwo), Bunce Island och Virunga-parken.
- **Medeltiden är fortfarande tunn.** Bara fem kandidater ligger före 1500 (Fakhr al-Din-moskén 1269, Songo Mnara, Gobarau-minareten, Engaruka och Askias grav), och ingen ligger i 500–1200. Läsaren hittade inget daterat Wikipedia-uppslag med plats för de sekeln (Husuni Kubwa och Khami gav 404; Kebra Nagast och Baqt-fördraget hör till Etiopien och Nubien och undveks). 1300-talet har bara Songo Mnara, med sekelprecision. Det kräver andra källor än Wikipedia (arkeologisk litteratur) och är en fråga i slutet.
- Nya landkort för Afrika söder om Egypten och Etiopien är en separat fråga (kräver DasKrokodils ok) och ingår inte.

## Utgångsläget (mätt 2026-12-15 på `main` d261a26, `python3 tools/tackningsrapport.py` och `tools/tackning.py`)

Händelser som visas: **461 av 3 093 (14,9 %) i Afrika** mot Afrikas 22 % av landytan. Tabellerna räknar världsdel med `region()` (Madeira och Kanarieöarna räknas som Afrika).

| Period | Europa | Asien | Afrika | Amerika | Oceanien | Summa | Afrikas andel |
|---|---:|---:|---:|---:|---:|---:|---:|
| Förhistoria | 111 | 115 | 61 | 51 | 34 | 372 | 16 % |
| Antiken | 148 | 125 | 69 | 63 | 35 | 440 | 16 % |
| Medeltid | 195 | 124 | 64 | 50 | 38 | 471 | 14 % |
| Tidigmodern | 197 | 69 | 51 | 69 | 35 | 421 | 12 % |
| 1800-tal | 168 | 112 | 59 | 79 | 41 | 459 | 13 % |
| 1900-tal | 316 | 142 | 123 | 104 | 63 | 748 | 16 % |
| 2000-tal | 75 | 34 | 34 | 23 | 16 | 182 | 19 % |
| **Alla** | **1210** | **721** | **461** | **439** | **262** | **3093** | **14.9 %** |

**Afrika: kategori och period** (fet 0 = tom cell):

| Kategori | Förhistoria | Antiken | Medeltid | Tidigmodern | 1800-tal | 1900-tal | 2000-tal | Summa |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| natur | 3 | 5 | 1 | 3 | 1 | 15 | 5 | 33 |
| manniskan | 19 | 7 | 3 | **0** | **0** | **0** | 2 | 31 |
| civilisationer | 3 | 12 | 19 | 15 | 14 | 27 | 5 | 95 |
| religion | 3 | 4 | 11 | 3 | 3 | 5 | 1 | 30 |
| vetenskap | 5 | 7 | 3 | 3 | 2 | 9 | 4 | 33 |
| upptackter | 1 | 3 | 3 | 1 | 1 | 3 | 1 | 13 |
| krig | **0** | 3 | 3 | 10 | 15 | 34 | 3 | 68 |
| kultur | 15 | 15 | 8 | 6 | 3 | 12 | 7 | 66 |
| sport | **0** | 3 | 1 | 2 | 3 | 3 | 2 | 14 |
| ekonomi | 5 | 3 | 5 | 3 | 7 | 5 | 1 | 29 |
| halsa | 2 | 4 | 2 | 2 | 4 | 5 | 1 | 20 |
| klimat | 3 | 2 | 1 | 2 | 1 | 1 | 2 | 12 |
| katastrofer | 1 | 1 | 3 | 1 | 1 | 1 | **0** | 8 |
| rymden | 1 | **0** | 1 | **0** | 4 | 3 | **0** | 9 |
| **Summa** | **61** | **69** | **64** | **51** | **59** | **123** | **34** | **461** |

**Afrika söder om Sahara, per sekel** (grov gräns: norr om 18° N räknas som Nordafrika; "utan krig" och antalet olika kategorier utan krig):

| Sekel | Händelser | Utan krig | Kategorier utan krig |
|---|---:|---:|---:|
| 500–999 (fem sekel) | 9 | 9 | 1–3 per sekel |
| 1000–1299 | 14 | 12 | 2–3 per sekel |
| 1300–1399 | 6 | 6 | 5 |
| 1400–1499 | 10 | 10 | 4 |
| 1500–1799 | 48 | 39 | 5–8 |
| 1800–1899 | 52 | 37 | 12 |
| 1900–1999 | 95 | 79 | 12 |

**Mål som rimligen gäller.** Riktlinjen i #1269 (minst 12 händelser, minst 4 sekel, minst 3 kategorier utöver krig, högst 50 % krig) gäller landkort. Afrika som helhet klarar den, så luckan ligger i cellerna: **fem sekel (500–999) med 9 händelser tillsammans, 1300-talet med 6**, `manniskan` efter år 1500 (0), `rymden` före 1800 (0) och `katastrofer` på 2000-talet (0). Att nå 22 % av händelserna kräver cirka 280 nya Afrikahändelser och är inte realistiskt i ett issue; **22 nya (plus 6 i sport) lyfter Afrika från 14,9 % till cirka 15,5 %**. Rimligt mål för den här omgången är att fylla de tomma cellerna och få minst 3 kandidater per delområde, inte att nå 22 %.

## Hur tabellen ska läsas

- **År** står som i källan. Vid bygget räknas de om till astronomiska år (0 = 1 f.Kr.; efter vår tideräkning samma som kalenderåret). Sekelangivelser ("1400-talet") skrivs som spann.
- **Källa:** WP = engelska Wikipedia, artikeln länkad, öppnad 2026-12-15 som råtext. Citatet efter "WP:" är den mening som bär årtalet.
- **Plats:** "platsen står inte i artikeln" betyder att källan inte anger platsen för själva händelsen. Sådana kandidater ligger i batch 2.
- **Batch:** 1 = år och ort i öppnad källa, 2 = platsen eller en andra källa återstår.
- Alla kandidater är nya: jag jämförde mot alla 3093 befintliga händelser (id, titel, plats och år) och mot de andra godkända urvalen och fann ingen dubblett. Närliggande men egna händelser står i anmärkningen (till exempel `nyos-maarutbrottet`, `askia-muhammad-tar-makten`, `levande-kvastfening-hittas-1938`).

## Kandidater

| Nr | Kandidat | Wikidata | Vad källan säger (år, plats) | Källa | Oenighet och anmärkning | Kategori | Batch |
|---:|---|---|---|---|---|---|:-:|
| 1 | Fakhr al-Din-moskén byggs i Mogadishu | Q186169 | **1269 CE**; Hamar Weyne, Mogadishu, Somalia. WP: “The construction of the mosque is dated by a 1269 CE inscription” | [WP Fakhr al-Din Mosque](https://en.wikipedia.org/wiki/Fakhr_al-Din_Mosque), [WP Sultanate of Mogadishu](https://en.wikipedia.org/wiki/Sultanate_of_Mogadishu) | Årtalet är inskriptionens datering av bygget. Artikeln är kort; sultanens bakgrund finns i Sultanate of Mogadishu (öppnad, ej citerad). Ny geografisk lucka: Somalias kust. | religion | 1 |
| 2 | Slavhandelsfortet på Bunce Island byggs | Q1004939 | **c.1670**; Bunce Island i Sierra Leonefloden, Sierra Leone. WP: “houses a castle that was built by the Royal Africa Company in c.1670” | [WP Bunce Island](https://en.wikipedia.org/wiki/Bunce_Island) | Känsligt (slavhandel). Europeisk huvudaktör (engelska bolag); den lokala vinkeln i artikeln är att den luso-afrikanske handlaren José Lopez da Moura förstörde anläggningen 1728. Tiotusentals människor skeppades härifrån enligt artikeln. Artikeln skriver både "Royal Africa Company" och "Royal African Company" (namnvariant, inte sakmotsättning). | ekonomi | 1 |
| 3 | Moshoeshoe flyttar till fästningsberget Thaba Bosiu | Q2408243 | **July 1824**; Thaba Bosiu, Maseru-distriktet, Lesotho. WP: “Moshoeshoe I and his people took occupation of this mountain in July 1824.” | [WP Thaba Bosiu](https://en.wikipedia.org/wiki/Thaba_Bosiu) | Året stämmer med text: 'migrated from Butha-Buthe in 1824'. Platsen blev Basothofolkets huvudstad enligt artikeln. Nära Mfecane-kontexten men ligger inte i befintlig data (Maseru 1869 finns). | civilisationer | 1 |
| 4 | Hans Meyer, Purtscheller och Yohane Lauwo når Kilimanjaros topp | Q70875 | **6 October 1889**; Kibo, Kilimanjaro, Kilimanjaroregionen, Tanzania. WP: “they reached the summit on the southern rim of the crater on Purtscheller's 40th birthday, 6 October 1889” | [WP Hans Meyer (geographer)](https://en.wikipedia.org/wiki/Hans_Meyer_%28geographer%29) | **Källorna skiljer sig:** Artikeln skriver 'is credited with being the first to reach the summit'. Den nämner att Chagga-guiden Yohane Lauwo var med i laget. "Först"- eller prioritetspåstående: skrivs som artikelns uppgift. Europeisk huvudperson (Meyer), men med lokal guide (Yohane Lauwo, Chagga) som artikeln nämner. Prioritetspåstående ('credited with'). Koordinater saknas i infoboxen; topp: Kibo, 'Kaiser Wilhelm Spitze' (nu Uhuru Point). | upptackter | 1 |
| 5 | Albert-nationalparken (Virunga) bildas | Q223589 | **April 1925**; Albertinska gravsänkan, östra Demokratiska republiken Kongo. WP: “When Albert National Park was established in April 1925 as the Congo's first national park” | [WP Virunga National Park](https://en.wikipedia.org/wiki/Virunga_National_Park) | "Först"- eller prioritetspåstående: skrivs som artikelns uppgift. Prioritet: 'Congo's first national park' (inte Afrikas första). Belgisk kolonial parkbildning; artikeln skriver att ursprungsbefolkning förlorade markrättigheter och flyttades (känsligt). Heter då Albert-nationalparken; Virunga-parken tillkom 1929. Kruger (1926) finns redan. | natur | 1 |
| 6 | Solomana Kanté skapar N'Ko-skriften | Q1062587 | **1949**; Bingerville, Elfenbenskusten (senare Kankan, Guinea). WP: “is an alphabetic script devised by Solomana Kanté in 1949” | [WP N'Ko script](https://en.wikipedia.org/wiki/N'Ko_script) | **Källorna skiljer sig:** Artikeln skriver att skriften 'is believed to have been finalized' den 14 april 1949; skapandeåret anges som 1949 i inledningen. 14 april 1949 firas som N'Ko-dagen. Kanté skapade skriften som svar på påståendet att inga inhemska afrikanska skriftsystem fanns; Kankan i Guinea är hans hemort, inte uttryckligen platsen för färdigställandet. | kultur | 1 |
| 7 | Nyossjön släpper ut dödlig gas | Q332628 | **1986**; Nyossjön, Nordvästra regionen, Kamerun. WP: “In 1986, possibly as the result of a landslide, Lake Nyos suddenly emitted” | [WP Lake Nyos](https://en.wikipedia.org/wiki/Lake_Nyos) | **Källorna skiljer sig:** Orsaken anges med reservation: 'possibly as the result of a landslide'. "Först"- eller prioritetspåstående: skrivs som artikelns uppgift. Prioritet: artikeln kallar det 'the first known large-scale asphyxiation caused by a natural event'. Dödsoffer enligt artikeln 1 746 människor och 3 500 boskap. Skiljs från befintlig händelse 'nyos-maarutbrottet' (sjöns bildande, cirka 11 850 f.Kr.). | katastrofer | 1 |
| 8 | Gammateleskopen H.E.S.S. börjar observera i Namibia | Q1617774 | **2002**; Khomashöglandet nära Gamsberg, Namibia. WP: “located in the Khomas Region of Namibia and operating since 2002” | [WP High Energy Stereoscopic System](https://en.wikipedia.org/wiki/High_Energy_Stereoscopic_System) | **Källorna skiljer sig:** Första teleskopet startade sommaren 2002, alla fyra var i drift i december 2003 och anläggningen invigdes officiellt 2004. Startår 2002 enligt artikeln. Infobox saknar koordinater. Uppkallat efter Victor Hess, upptäckare av kosmisk strålning. | vetenskap | 1 |
| 9 | Teleskopet SALT får sitt första ljus | Q833639 | **1 September 2005**; Sutherland, Karoo, Sydafrika. WP: “First light with the full mirror was declared on 1 September 2005” | [WP Southern African Large Telescope](https://en.wikipedia.org/wiki/Southern_African_Large_Telescope) | Invigning 10 november 2005 (Thabo Mbeki) enligt artikeln. Den största optiska teleskopet på södra halvklotet enligt artikeln. Partnerländer: Sydafrika, Tyskland, Polen, USA, Storbritannien, Nya Zeeland. Infobox saknar koordinater. Skild från befintliga MeerKAT 2018 (också Karoo). | rymden | 1 |
| 10 | Timbuktus manuskript räddas undan islamisterna | Q2209578 | **2012 and 2013**; Timbuktu, Mali. WP: “4,203 of Timbuktu's manuscripts were burned or stolen following between 2012 and 2013.” | [WP Timbuktu Manuscripts](https://en.wikipedia.org/wiki/Timbuktu_Manuscripts) | Känsligt (väpnad konflikt, islamister). Siffror enligt artikeln: 4 203 manuskript brändes eller stals, cirka 350 000 fördes till säkerhet i Bamako. Lokal räddningsinsats (Abdel Kader Haidara, SAVAMA-DCI, lokalbefolkningen). Egen händelse jämfört med befintliga Timbuktu-poster (Sankore, lärdomen). Koordinater för Timbuktu saknas i artikelns infobox. | kultur | 1 |
| 11 | Cyklonen Idai drabbar Moçambique, Zimbabwe och Malawi | Q62023294 | **4 March 2019**; Beira, Moçambique. WP: “originated from a tropical depression that formed off the east coast of Mozambique on 4 March 2019” | [WP Cyclone Idai](https://en.wikipedia.org/wiki/Cyclone_Idai) | **Källorna skiljer sig:** Dödstalen skiljer sig: 'more than 1,500' (ingress), 'at least 1,593' (text) och presidentens uppgift 'more than 1,000 people may have died'. Stormen drabbade också Madagaskar, Malawi och Zimbabwe. Landfall nära Beira 15 mars (rapporterat 00:00 UTC). Alternativ som öppnats men inte valts: översvämningarna i Moçambique 2000. | katastrofer | 1 |
| 12 | Swahilistaden Songo Mnara är bebodd | Q2301527 | **14th to 16th centuries**; Songo Mnara-ön, Kilwa-distriktet, Lindiregionen, Tanzania. WP: “The stone town was occupied from the 14th to 16th centuries.” | [WP Songo Mnara](https://en.wikipedia.org/wiki/Songo_Mnara) | **Källorna skiljer sig:** Infoboxen anger 'built = 9th century', medan brödtexten anger att stenstaden var bebodd från 1300-talet till 1500-talet. Sekelprecision (1300-talet–1500-talet). Infoboxens 9th century motsägs av texten, så startåret bör bekräftas i en andra källa (t.ex. UNESCO). Ligger nära Kilwa Kisiwani (finns redan), men Songo Mnara är en egen plats och har inte egen händelse. | kultur | 2 |
| 13 | Gobarau-minareten i Katsina | Q5575409 | **15th century**; Katsina, Nigeria. WP: “part of a former mosque that was built in the 15th century during the reign of Sarkin (King) Katsina, Muhammadu Korau (1445–1495)” | [WP Gobarau Minaret](https://en.wikipedia.org/wiki/Gobarau_Minaret) | **Källorna skiljer sig:** Artikeln återger också en folklig myt om hur moskén fick sin bönriktning; den behandlas som myt, inte som fakta. Sekelprecision (1400-talet); regenten Korau anges 1445–1495. Mer exakt år saknas i artikeln. | religion | 2 |
| 14 | Engaruka, bevattningsbygd i Tanzanias Riftdal | Q2761613 | **15th to 18th centuries**; Monduli-distriktet, Arushaområdet, Tanzania. WP: “inhabited between the 15th and 18th centuries” | [WP Engaruka](https://en.wikipedia.org/wiki/Engaruka) | **Källorna skiljer sig:** Artikeln anger att grundarnas identitet är oklar (traditionellt förknippas de med Iraqw-folkets förfäder) och att orsaken till att platsen övergavs är okänd. Spann: byggdes 'sometime in the 15th century', övergavs 'at latest in the mid-18th century'. ar_slut 1750 är min tolkning av 'mid-18th century'. | ekonomi | 2 |
| 15 | Askias grav byggs i Gao | Q503823 | **end of the fifteenth century**; Gao, Mali. WP: “It was built at the end of the fifteenth century and is designated as a UNESCO World Heritage Site.” | [WP Tomb of Askia](https://en.wikipedia.org/wiki/Tomb_of_Askia) | **Källorna skiljer sig:** Artikeln skriver 'is believed to be' om att graven är Askia Muhammads; den säger också att han kom hem från pilgrimsfärden 1497/8 och tog med material till graven, utan att ge ett bestämt byggår. Sekelslut, inte ett exakt år (1497/8 är pilgrimsfärdens hemkomst). Ligger nära befintlig händelse 'askia-muhammad-tar-makten' (1493) men är ett eget monument. Kategori religion (gravmoské/gravkomplex); kan även vara kultur. | religion | 2 |
| 16 | Kubariket enas under Shyaam a-Mbul | Q209327 | **approximately 1625**; området mellan Sankuru, Lulua och Kasai, Demokratiska republiken Kongo. WP: “In approximately 1625, an individual from outside the area known as Shyaam a-Mbul a Ngoong usurped the position of one of the area rulers” | [WP Kuba Kingdom](https://en.wikipedia.org/wiki/Kuba_Kingdom) | **Källorna skiljer sig:** Året är 'approximately 1625' och grundaren beskrivs enligt tradition ('Tradition states'); artikeln säger också att riket blomstrade 1600–1800-talen. Muntlig tradition som datering. Artikeln nämner att kungadömet fortfarande finns. Ingen stad som plats, endast regionen. | civilisationer | 2 |
| 17 | Amadou Bamba grundar mouridorden | Q1953724 | **1883**; Senegal (Baol; ordens huvudort blev Touba). WP: “The Mouride brotherhood was founded in 1883 in Senegal by Amadou Bamba.” | [WP Mouride Order](https://en.wikipedia.org/wiki/Mouride_Order), [WP Amadou Bamba](https://en.wikipedia.org/wiki/Amadou_Bamba) | **Källorna skiljer sig:** Amadou Bamba anges som född cirka 1853 i en artikel och 1850 i en annan; Touba grundades enligt hans egen artikel 1887, alltså efter ordens grundande. Plats på landsnivå. Fransmännen förvisade Bamba till Gabon 1895–1902 (artikeln). Touba-koordinater saknas i artiklarna. Skild från befintlig händelse om Stora moskén i Touba 1963. | religion | 2 |
| 18 | Kung Njoya skapar bamumskriften | Q806024 | **1896 to 1910**; Bamumriket, västra Kamerun. WP: “evolving from a pictographic system to a semi-syllabary in the space of fourteen years, from 1896 to 1910” | [WP Bamum script](https://en.wikipedia.org/wiki/Bamum_script) | **Källorna skiljer sig:** Skriften utvecklades i sex–sju steg (1896–1897 första versionen, 1910 stavelseskrift, 1918 sista versionen); skriften föll ur bruk 1931. Startår 1896 enligt texten (första fasen 1896–1897). Foumban som huvudstad nämns i artikeln, men inte uttryckligen som plats för skapandet. | kultur | 2 |
| 19 | Sömnsjukeepidemin i Uganda | Q203133 | **1901**; Ugandas sjöstränder, Uganda. WP: “In 1901, a devastating epidemic erupted in Uganda, killing more than 250,000 people, including about two-thirds of the population in the affected lakeshore areas.” | [WP African trypanosomiasis](https://en.wikipedia.org/wiki/African_trypanosomiasis) | **Källorna skiljer sig:** Artikeln anger 1901 för epidemin i Uganda och, på ett annat ställe, ett stort utbrott 1896–1906 i Uganda och Kongobäckenet. Känsligt ämne: skrivs sakligt. ar_slut 1906 från 'one from 1896 to 1906'. Uppdrag att hitta bättre källa för orsaken (David Bruce 1903 enligt artikeln). Plats på landsnivå. | halsa | 2 |
| 20 | Natives Land Act 1913 begränsar svarta människors markägande | Q444974 | **1913**; Sydafrika (unionens parlament). WP: “The Natives Land Act of 1913 was the first major piece of segregation legislation passed by the Union Parliament.” | [WP Natives Land Act, 1913](https://en.wikipedia.org/wiki/Natives_Land_Act,_1913) | Känsligt (rasåtskillnad, markfråga). Inte europeisk huvudperson men antagen av parlamentet i den vita minoritetsstyrda unionen; motståndet leddes bl.a. av SANNC (John Dube) enligt artikeln. Exakt datum för antagandet står inte i det jag öppnat. Plats på landsnivå. | civilisationer | 2 |
| 21 | Ousmane Sembène filmar La Noire (Black Girl) | Q3211102 | **1966**; Senegal. WP: “is a 1966 drama film, written and directed by Senegalese filmmaker Ousmane Sembène in his feature directorial debut” | [WP Black Girl (1966 film)](https://en.wikipedia.org/wiki/Black_Girl_%281966_film%29), [WP Ousmane Sembène](https://en.wikipedia.org/wiki/Ousmane_Semb%C3%A8ne) | **Källorna skiljer sig:** Artikeln skriver 'often considered the first Sub-Saharan African film by an African filmmaker to receive international attention' och att den först togs emot dåligt av västerländska kritiker. "Först"- eller prioritetspåstående: skrivs som artikelns uppgift. Prioritet ('often considered'). Platsen är landet (Senegal); Dakar och Antibes är handlingens platser, inte uttryckligen inspelningsorter. | kultur | 2 |
| 22 | M-Pesa startar i Kenya | Q252382 | **2007**; Kenya. WP: “launched in 2007 by Vodafone and Safaricom, the largest mobile network operator in Kenya” | [WP M-PESA](https://en.wikipedia.org/wiki/M-PESA) | **Källorna skiljer sig:** Artikeln anger att en pilot startade i oktober 2005 i Kenya, men att tjänsten lanserades 2007 (infoboxen: grundad 2007). Plats på landsnivå (Kenya); aktörer är Safaricom (Kenya) och Vodafone (Storbritannien), med finansiering från brittiska DFID:s fond enligt artikeln. Kan ses som delvis europeisk aktör. | ekonomi | 2 |

## Reserver (inte med i de 22)

Öppnade och daterade, men inte tagna i första omgången (kvot, känslighet eller oklar datering). De kan få numrerade rader efter ditt ok.

- **Tidigaste säkra spåren av bofast människa på Madagaskar** (History of Madagascar, Q769743; 490 CE; Andavakoera, Madagaskar): Källorna skiljer sig: Artikeln skriver att det finns spridda tecken på mycket tidigare besök och att det inte finns arkeologiska belägg för bosättning i högländerna före cirka 1200. Året 490 ligger strax före period 501–1500 (extra kandidat). Artikeln anger inte var Andavakoera ligger i landet; plats och andra källan återstår. Formuleringen är artikelns 'earliest unambiguous evidence'.
- **Jordvallarna vid Bigo bya Mugenyi** (Bigo bya Mugenyi, Q859697; c. AD 1300-1500; södra stranden av Katongafloden, sydvästra Uganda): Daterat med radiometriska metoder (spann 1300–1500). Artikeln citerar uppgiften att platsen kallats Ugandas 'largest and most important ancient monument' (påstående, inte kontrollerat mot annan källa). Infoboxen saknar koordinater; plats i Uganda enligt artikeln ('southwestern Uganda').
- **Handelsplatsen Ing'ombe Ilede vid Zambezi** (Ingombe Ilede, Q1663267; around the 16th century; Siavonga, Zambezi, Zambia): Källorna skiljer sig: Dateringen har ändrats: tidiga dateringar gav 600–1000-tal, senare undersökningar 1300–1400-tal och 1400-talets mitt till 1600-talets mitt, med 1500-talet som troligast. Sekelprecision (1500-talet). Texten säger att platsen 'is thought to have been'.
- **Slaget vid Mbwila: Kongos kung António I stupar** (Battle of Mbwila, Q1752752; 29 October 1665; Mbwila vid Ulangaflodens dal, Angola): Känsligt: halshuggning av kungen, slavhandelskonflikt (Angola/Kongo). Infoboxen anger 'Mbwila (modern Angola)'. Stridsplatsens koordinater saknas. Finns inte som egen händelse (Kimpa Vita 1706 och kungadömet Kongo finns).
- **Gamla testamentet på malagassiska klart och tryckt** (Ranavalona I, Q169794; 1835; Imerina, Madagaskar (tryckpressen i Antananarivo är inte uttryckligen angiven)): Källorna skiljer sig: Samma år, 26 februari 1835, förbjöd drottning Ranavalona I kristendomen för malagassierna; artikeln skriver att mission och tryck fortsatte men att de som ägde Bibeln kunde straffas. Känsligt (förföljelse av kristna, kvinnlig härskare). Artikeln anger inte var pressen stod; året för Nya testamentet var 1829–1830 (3 000 ex). Missionärer från London Missionary Society var huvudaktörer, med malagassiska tryckare. Kräver bättre källa för plats (Antananarivo) och 'första kompletta Bibeln'.
- **Levande kvastfening hittas vid Komorerna** (Coelacanth, Q59166; December 1952; Komorerna): Skild från befintlig händelse om fyndet 1938 i Sydafrika. Artikeln anger bara 'Comoro Islands', inte ö eller finnare. Lokalt perspektiv ej belagt i det jag öppnat; en andra källa behövs för ö och aktörer.
- **Lundariket** (Lunda Empire): 'c. 1665' enligt en tradition och 'about 1695' enligt andra källor. God reserv med öppen oenighet.
- **Rova i Antananarivo** (Rova of Antananarivo): byggd 'around 1610 or 1625', oenig; brandskadan 1995 finns i artikeln. Madagaskar har redan landkort-liknande täckning i datan.
- **Samori Tourés stat** (Samorian State): 'roughly 1878 until 1898, although dates vary'.
- **Nyiragongo 2002** (januariutbrott mot Goma, katastrofer) och **Le Joola 2002** (färjan som kantrade utanför Gambia, 26 september 2002, katastrofer): starka reserver för `katastrofer` på 2000-talet, som är tom.
- **Moçambiqueöversvämningarna 2000** (februari–mars 2000, katastrofer/klimat): bra reserv; Idai 2019 är redan med.
- **Yamoussoukro-basilikan** (byggd 1985–1989, invigd 10 september 1990) och **William Wadé Harris färd 1913** (religion, lokal aktör).
- **Luigi Broglio-rymdcentret / Uhuru** (Malindi, Kenya, 12 december 1970): daterat, men italiensk huvudaktör.

**Öppnade men avvisade:** Mungo Park vid Niger 1796, Saint-Louis 1659, Gorée, Mozambique Island, Mau Mau (europeiska huvudaktörer eller oprecis datering); Things Fall Apart 1958 och Samuel Crowthers biskopsvigning 1864 (händelsen ägde rum i London och Canterbury, inte i Afrika); Golden Stool och Buganda (ingen datering); Zheng Hes besök på Swahilikusten (ingen enskild datering). Wikipedia-sidorna för Husuni Kubwa, Khami, den etiopiska hungersnöden 1888–92 och Zipline i Rwanda gav 404 eller en disambigueringssida och är inte öppnade; de är kvar som sökspår men saknar källa.

## Slagsidan (öppen redovisning)

1. **Tid:** 11 av 22 är före 1900 och 11 från 1900. Men bara fem ligger före 1500, och 500–1200 saknas helt. Det speglar vad som är lätt att datera på engelska Wikipedia, inte vad som hände.
2. **Kategorier:** kultur 5, religion 4, ekonomi 3, civilisationer 3, katastrofer 2, och en vardera av natur, upptäckter, vetenskap, rymden och hälsa. **Tomma:** `klimat` och `manniskan` (ingen daterad kandidat med plats), `sport` (egen studie, 6 Afrikahändelser där). Krig: 0 (Slaget vid Mbwila är reserv).
3. **Delområden:** Västafrika får mest (7) eftersom Nigeria, Mali och Senegal är bäst belagda. **Afrikas horn har bara en** (Mogadishu), och Indiska oceanen och Nordafrika ingen. Madagaskar ligger bland reserverna.
4. **Konsekvens för kategorin "oenighet":** många uppgifter är omstridda (15 av 22). Det är ärligt, men det betyder att bygget kräver mer skrivarbete per händelse än ett vanligt batch.
5. **Källan:** bara engelska Wikipedia. Ingen primärkälla (museum, arkeologisk rapport, UNESCO) är öppnad. Alla blir `source-checked`; `two-sources` kräver en andra öppnad källa.

## Batchbedömning

| Batch | Innehåll | Antal | Kommentar |
|---|---|---:|---|
| 1 | Nr 1–11 | 11 | År och ort i öppnad källa. Kan byggas direkt. |
| 2 | Nr 12–22 | 11 | Plats eller en andra källa återstår; `locationPrecision` på region- eller landsnivå tills en ort är belagd. |
| 3 (om reserverna dateras) | Reserverna ovan | högst 15 | Egen källsökning först. |

**Bedömning: 2 batcher om 11, eller 3 om reserverna tas.** Fördelning i batch 1: Södra Afrika 4, Västafrika 3, Centralafrika 2, Östafrika 1, Afrikas horn 1; i batch 2: Östafrika 4, Västafrika 4, Centralafrika 2, Södra Afrika 1.

## Källplan för bygget

1. **Engelska Wikipedia** (artiklarna i tabellen) som första källa. Hellre den källa Wikipedia själv hänvisar till, när den går att öppna.
2. **Wikidata** för koordinat och Q-id. Wikidata räknas inte som oberoende källa till årtal som kommer från Wikipedia (beslut 2026-12-07, #2977). Wikidatas årtal är inte öppnade i förstudien.
3. Omstridda påståenden och "först"-påståenden skrivs med "enligt …" och "källorna skiljer sig" i `note`, och höjs aldrig till `two-sources`.
4. Svenska skrivs och kontrolleras först. `en`, `de`, `es` och `fr` görs i samma pull request, och Antalet oöversatta texter får inte öka. Högst 20 händelser per pull request.
5. **Platsen:** där tabellen säger att artikeln inte anger platsen för själva händelsen sätts `locationPrecision` på region- eller landsnivå tills en källa för orten är öppnad (som i beslutet om kejsarsnittet i Kahura).
6. **Nedladdning hemifrån (valfritt, rekommenderat före bygget):** filen läses av `python3 tools/hamta_lokalt.py --teman <fil>`. Den tar Wikidata-id på de numrerade raderna och de engelska Wikipedia-länkarna; reserverna står i löptext och tas inte med förrän de får en numrerad rad. Kommandot står i [översikten](../../forstudier/2026-12-15-tackning-urval-2880.md).
7. Batchgranskning före release: `historiker` (alla), `antropolog` för Bunce Island, mouridorden, bamumskriften, N'Ko och Timbuktu, `geograf` för platserna i batch 2.

## Begränsningar

- **Hur uppgifterna togs fram:** tre läsare (hjälpagenter) öppnade engelska Wikipedia som råtext 2026-12-15 efter strikta regler (inget ur minnet, ett ordagrant citat för år och ett för plats per kandidat). Jag kontrollerade sedan **maskinellt att varje citat finns ordagrant i den sparade artikeltexten (0 fel)** och jämförde mot alla befintliga händelser och alla andra godkända urval. Jag har **inte** läst alla artiklar i sin helhet själv; källan ska öppnas på nytt av den som bygger.
- Wikipedia gav 429 under delar av passet (Wikipedias API för Q-id svarade långsamt). UNESCO och Britannica öppnades inte.
- Texten i tabellen är min egen korta sammanfattning; citaten på engelska är högst en mening ur artikeln, som underlag för kontroll, och kopieras inte in i datan.
- Delområdesgränserna i utgångsläget är grova rutor på koordinater. De skiljer sig från FN:s indelning för några platser.
- Koordinater: bara de som infoboxen i artikeln har; resten hämtas ur Wikidata vid bygget.

## Frågor till DasKrokodil

1. **Godkänner du batch 1 (11) och batch 2 (11) som de står?** *Rekommendation:* ja. Batch 2 byggs med plats på region- eller landsnivå tills ort är belagd.
2. **Ska de känsliga och omstridda kandidaterna med?** Bunce Island (slavhandel), Natives Land Act 1913, Hans Meyer och Kilimanjaro, Nyossjön och Idai (dödstal som skiljer sig). *Rekommendation:* ja, skrivna sakligt och granskade av `historiker` och `antropolog` före release.
3. **Ska reserverna (15 i listan) få en egen källsökning i bygget av batch 2?** *Rekommendation:* ja, och bara de som får en daterad källa tas som batch 3.
4. **Ska ett eget issue skapas för medeltiden söder om Sahara (500–1300 och 1300-talet) med andra källor än Wikipedia?** *Rekommendation:* ja, efter batch 1. Jag har inte skapat något.
