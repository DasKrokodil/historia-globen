# Transport och kommunikation: förslag på urval och källplan (#2659, del av #478)

**Status:** FÖRSLAG till DasKrokodil. Inget är skrivet i data/, och filen läses inte av appen. Gjord av Claude Code 2026-12-11.

## Kort sammanfattning

- **30 kandidater** i två delar: **vägar och transport** (vägar, kanaler, järnvägar, flyg och en kanotresa) och **kommunikation** (budsystem, optisk telegraf, frimärken, telegraf, kablar, radio och internet). De kommer från **fem världsdelar**, från cirka 500 f.Kr. till 2002.
- **Nio finns redan** som händelser (till exempel Kungsvägen, Kejsarkanalen, Liverpool–Manchester, telegraflinjen genom Australien, ARPANET och webben). De tas med i temat utan nytt arbete. **21 är nya.**
- **Förslag på batch 1: 20 rader** (16 nya och 4 befintliga), med fyra från varje världsdel.
- Varje ny rad bygger på **Wikidata-posten, som jag öppnade 2026-12-11** (`Special:EntityData/<Q>.json`, CC0), och för de flesta också på **engelska Wikipedia** (`action=raw`), öppnad samma dag. Där Wikidata saknar datum kommer året från Wikipedia, och det står i tabellen.
- **Linjerna väntar på flödesmotorn (#2604).** Urvalet gäller händelserna. För varje kandidat står om den passar som linje och vilken öppen källa som skulle ge sträckningen (tabellen "Linjer").
- **Rättelse till issuet:** `data/routes/` har i dag **inga** romerska vägar, inkavägar eller järnvägar. Där finns bara resor och handelsvägar (Zheng He, Columbus, Magellan, Sidenvägen, vikingar, kryddvägarna, Cook, Ibn Battuta och slavhandeln). Vägarna finns i stället som **punkthändelser** i `data/events.json` (`kungsvagen-susa-sardes`, `qhapaq-nan-varldsarv-2014`, järnvägshändelserna).
- **Där källorna skiljer sig** står det öppet. Det gäller Egyptens järnväg (1853 eller 1854), Ugandabanan (1901 eller 1903), TAZARA (1975 eller 1976), SAT-3 (2001 eller 2002) och Penny Black (tre datum).

## Hur tabellen ska läsas

- **År** står som astronomiskt år (0 = 1 f.Kr.). 1 är tillagt på år före vår tideräkning vid läsningen ur Wikidata.
- **Prec.** är Wikidatas precision: 11 = dag, 10 = månad, 9 = år, 8 = årtionde, 7 = århundrade. "WP" betyder att Wikidata saknar datum och att året kommer från engelska Wikipedia.
- **Koordinat** är Wikidatas P625. "–" betyder att posten saknar koordinat, och då måste platsen beläggas när händelsen byggs.
- **Del:** V = vägar och transport, K = kommunikation.
- **Kategori:** förslaget är `ekonomi` för vägar, kanaler och järnvägar och `vetenskap` för telegraf, radio och internet. Det är så de befintliga händelserna redan är satta (till exempel `forsta-jarnvagen-mellan-stader` = ekonomi, `telegraflinjen-genom-australien` = vetenskap). Se fråga 3.

## Kandidaterna (30)

| Nr | Namn | Wikidata | År enligt Wikidata | Prec. | Koordinat [lon, lat] | Världsdel | Status | Batch 1 |
|---:|---|---|---|---|---|---|---|:-:|
| 1 | V. Kungsvägen Susa–Sardes ([WP](https://en.wikipedia.org/wiki/Royal_Road)) | Q220796 | −499 (P571) | 7 | – | Asien | **finns** (`kungsvagen-susa-sardes`, −499~/−400~, source-checked). Wikidata stämmer med spannet. | ✓ |
| 2 | V. Via Appia byggs ([WP](https://en.wikipedia.org/wiki/Appian_Way)) | Q189417 | −311 (P571) | 9 | [12.533, 41.841] | Europa | ny. WP: censorn Appius Claudius Caecus, 312 f.Kr. (= −311), Rom–Brindisi. Stämmer. | ✓ |
| 3 | V. Inkavägarna Qhapaq Ñan och chasquibuden ([WP](https://en.wikipedia.org/wiki/Inca_road_system), [WP](https://en.wikipedia.org/wiki/Chasqui)) | Q948975, Q1068064 | – (ingen tid i någon av posterna) | – | [−69.592, −18.25] | Amerika | **finns** (`qhapaq-nan-varldsarv-2014`, världsarvet 2014). Själva vägnätet saknar datering i de öppnade källorna. WP: cirka 40 000 km; delar byggdes av Wari och Tiwanaku före inkariket; chasquistationer cirka 2,5 km isär; budskap upp till 300 km per dag. | ✓ |
| 4 | V. Grand Trunk Road ([WP](https://en.wikipedia.org/wiki/Grand_Trunk_Road)) | Q300701 | – (WP: Uttarapatha 200-talet f.Kr.; Sher Shah Suri 1540–1556; ombyggd 1833–1860) | WP | [79.062, 27.337] | Asien | ny. **Osäker**: WP motsäger sig själv ("Mauryan period (16th Century)") och Sher Shahs omläggning är märkt "citation needed". Behöver en bättre källa. | |
| 5 | V. Kejsarkanalen fullbordas | – | händelse: 605/609 | – | – | Asien | **finns** (`kejsarkanalen-fullbordas`, source-checked) | ✓ |
| 6 | K. Örtöö, mongolernas budsystem ([WP](https://en.wikipedia.org/wiki/Yam_(route))) | Q2369507 | 1200 (P580) till 1865 (P582) | 8 / 9 | – | Asien | ny. **Källorna skiljer sig** om grundaren: WP säger att Hemliga historien ger Ögedei, och att andra källor ger ett enklare system redan under Djingis khan. Bud 200–300 km per dag (WP). Saknar plats. | |
| 7 | K. Chappes optiska telegraf Paris–Lille ([WP](https://en.wikipedia.org/wiki/Optical_telegraph)) | Q378499 (allmän post) | – (WP: uppdraget sommaren 1792; i drift 1794) | WP | – | Europa | ny. WP: 1794 kom nyheten om Condé-sur-l'Escaut till Paris mindre än en timme efter att staden tagits; ett helt meddelande Paris–Lille tog cirka 32 minuter. Wikidata har bara en allmän post. | ✓ |
| 8 | V. Liverpool–Manchester, första järnvägen mellan två städer | – | händelse: 1830-09-15 | – | – | Europa | **finns** (`forsta-jarnvagen-mellan-stader`, two-sources) | |
| 9 | K. Penny Black, det första frimärket ([WP](https://en.wikipedia.org/wiki/Penny_Black)) | Q107701 | 1840-04-01 (P571) | 11 | – | Europa | ny. **Källorna skiljer sig**: WD 1 april; WP utgivet 1 maj, giltigt från 6 maj 1840. Ska stå öppet. Saknar plats. | |
| 10 | K. Morses telegraf Washington–Baltimore, "What hath God wrought" ([WP](https://en.wikipedia.org/wiki/Baltimore–Washington_telegraph_line)) | Q4852762 | – (WP: 1844-05-24) | WP | – | Amerika | ny. WP: från Capitolium i Washington till Mount Clare-stationen i Baltimore. | ✓ |
| 11 | V. Egyptens första järnväg, Alexandria–Kafr el-Zayyat ([WP](https://en.wikipedia.org/wiki/Egyptian_National_Railways)) | Q253927 | 1853 (P571) | 9 | [31.244, 30.063] | Afrika | ny. **Källorna skiljer sig**: WD 1853; WP grundad och första sträckan öppnad 1854, till Kairo 1856, till Suez 1858. WP:s påstående om "näst äldst i världen" används inte. Koordinaten är Kairo. | ✓ |
| 12 | V. Panamajärnvägen Colón–Panamá ([WP](https://en.wikipedia.org/wiki/Panama_Canal_Railway)) | Q649965 | 1855-01-28 (P1619) | 11 | [−79.568, 8.977] | Amerika | ny. WP samma datum; bygget började 1850. | ✓ |
| 13 | K. Den första telegrafkabeln över Atlanten ([WP](https://en.wikipedia.org/wiki/Transatlantic_telegraph_cable)) | Q2395922 | 1858 (P580) | 9 | – | Europa (Irland) och Amerika | ny. WP: första meddelandet 16 augusti 1858 men dålig hastighet; varaktig förbindelse från 27 juli 1866 (Heart's Content). Valentia Island är ändpunkten i Irland. Två händelser eller en med spann, se fråga 4. | ✓ |
| 14 | K. Pony Express ([WP](https://en.wikipedia.org/wiki/Pony_Express)) | Q859130 | 1860 (P571) till 1861 (P576) | 9 / 9 | [−104.517, 42.213] | Amerika | ny. WP: 18 månader, St. Joseph–Sacramento, brev öst–väst på cirka 10 dagar. Koordinaten är en punkt längs leden i Wyoming, inte en ändpunkt. | ✓ |
| 15 | V. Den transkontinentala järnvägen i USA | – | händelse: 1869-05-10 | – | – | Amerika | **finns** (`transkontinentala-jarnvagen-1869`) | |
| 16 | K. Telegraflinjen genom Australien | – | händelse: 1872-08-22 | – | – | Oceanien | **finns** (`telegraflinjen-genom-australien`, two-sources) | ✓ |
| 17 | K. Världspostföreningen bildas i Bern ([WP](https://en.wikipedia.org/wiki/Universal_Postal_Union)) | Q17495 | 1874 (P571) | 9 | [7.473, 46.939] | Europa | ny. WP: bildad 1874 som General Postal Union (Bernfördraget). | |
| 18 | K. Bell får patent på telefonen | – | händelse: 1876-03-07 | – | – | Amerika | **finns** (`telefonen`, two-sources) | |
| 19 | V. Ugandabanan Mombasa–Kisumu ([WP](https://en.wikipedia.org/wiki/Uganda_Railway)) | Q500115 | 1903 (P1619) | 9 | [36.87, −1.298] | Afrika | ny. **Källorna skiljer sig**: WD invigd 1903; WP bygget 1896 i Mombasa, klart i Kisumu 1901. Koordinaten är Nairobi. | ✓ |
| 20 | K. Marconis radiosignal över Atlanten, Poldhu–St. John's ([WP](https://en.wikipedia.org/wiki/Poldhu)) | Q1129610 (platsen Poldhu) | – (WP: 1901-12-12) | WP | [−5.265, 50.03] | Europa och Amerika | ny. WP: signalen sändes från Poldhu och togs emot av Marconi i St. John's, Newfoundland. | ✓ |
| 21 | K. Stillahavskabeln fullbordar All Red Line ([WP](https://en.wikipedia.org/wiki/All_Red_Line)) | Q2837523, Q24089769 (kabelstationen i Southport) | – (WP: invigd 1902-10-31) | WP | [153.429, −27.984] (Southport) | Oceanien | ny. WP: sträckan Bamfield (Kanada)–Fanning Island lades 1902; Pacific Cable Board med Storbritannien, Kanada, Australien och Nya Zeeland. | ✓ |
| 22 | V. Hejazbanan når Medina ([WP](https://en.wikipedia.org/wiki/Hejaz_railway)) | Q924225 | 1908 (P1619) | 9 | [36.104, 32.63] | Asien | ny. WP: beställd av Abdülhamid II i mars 1900, nådde Medina 1 september 1908, aldrig fram till Mecka. | ✓ |
| 23 | V. Transaustraliska järnvägen över Nullarbor ([WP](https://en.wikipedia.org/wiki/Trans-Australian_Railway)) | Q1361233 | 1917 (P571) | 9 | – | Oceanien | ny. WP: öppnad 1917, Port Augusta–Kalgoorlie; bygget började i Port Augusta i september 1912. | |
| 24 | V. Southern Cross flyger över Stilla havet ([WP](https://en.wikipedia.org/wiki/Southern_Cross_(aircraft))) | Q3438624 (planet) | – (WP: 1928-05-31 till 1928-06-09) | WP | – | Oceanien och Amerika | ny. WP: Kingsford Smith, Ulm, Lyon och Warner, från Oakland till Brisbane, den första flygningen över Stilla havet från USA:s fastland till Australien. | ✓ |
| 25 | V. Tōkaidō Shinkansen öppnar ([WP](https://en.wikipedia.org/wiki/Tokaido_Shinkansen)) | Q660895 | 1964-10-01 (P1619) | 11 | – | Asien | ny. WP samma datum, Tokyo–Osaka, inför OS i Tokyo. | ✓ |
| 26 | K. Första meddelandet över ARPANET | – | händelse: 1969-10-29 | – | – | Amerika | **finns** (`forsta-meddelandet-pa-arpanet-1969`) | |
| 27 | V. TAZARA, järnvägen Dar es Salaam–Kapiri Mposhi ([WP](https://en.wikipedia.org/wiki/TAZARA_Railway)) | Q1432750 | 1976 (P571 och P1619) | 9 | [32.764, −9.316] | Afrika | ny. **Källorna skiljer sig**: WD 1976; WP byggd 1970–1975 med kinesisk finansiering. Koordinaten är en punkt längs linjen. | ✓ |
| 28 | V. Hōkūleʻa seglar Hawaii–Tahiti utan instrument ([WP](https://en.wikipedia.org/wiki/Hōkūleʻa)) | Q2728219 (kanoten) | – (WP: 1976-05-01 till 1976-06-04) | WP | – | Oceanien | ny. WP: från Honolua Bay på Maui till Papeete, med traditionell navigation; navigatör Mau Piailug. Knyter an till de befintliga polynesiska händelserna. | ✓ |
| 29 | K. Webben uppfinns | – | händelse: 1989-03 | – | – | Europa | **finns** (`www`, two-sources) | |
| 30 | K. SAT-3/WASC, fiberkabeln Portugal–Sydafrika ([WP](https://en.wikipedia.org/wiki/SAT-3/WASC)) | Q3492221 | 2002-04 (P571) | 10 | – | Afrika | ny. **Källorna skiljer sig**: WD april 2002; WP första användning 2001. WP: cirka 13 000 km, Sesimbra–Melkbosstrand, med grenar till länder i Västafrika. | ✓ |

**Batch 1 (20):** nr 1, 2, 3, 5, 7, 10, 11, 12, 13, 14, 16, 19, 20, 21, 22, 24, 25, 27, 28 och 30. Det är 16 nya och 4 befintliga (1, 3, 5, 16) som tas med i temat.

| Världsdel | Batch 1 | Alla 30 |
|---|---:|---:|
| Afrika | 4 | 4 |
| Asien | 4 | 6 |
| Europa | 4 | 8 |
| Amerika | 4 | 7 |
| Oceanien | 4 | 5 |

Kablar och flygningar över hav räknas till den världsdel där markören står (nr 13 och 20 i Europa, nr 21 och 24 i Oceanien). Europa har bara fyra av åtta i batch 1, eftersom det redan finns många europeiska järnvägs- och kanalhändelser (Malmö–Lund, Bryssel–Mechelen, Göta kanal, Gotthardtunneln med flera).

## Linjer: vilka som passar och var sträckningen kan komma ifrån

Linjerna byggs först när flödesmotorn (#2604) är klar. Formatet i `data/routes/` (etapper med tid och punkter i [longitud, latitud]) passar redan för resor, så flygningarna och kanotresan kan läggas där som `voyage`.

| Nr | Linje? | Öppen källa för sträckningen | Licens (kontrollerad 2026-12-11?) |
|---:|---|---|---|
| 1 | Ja, Susa–Sardes | Ändpunkterna ur Wikidata P625. Vägens exakta lopp är inte belagt i det jag öppnat, så linjen blir "mellan", inte en exakt väg. | CC0 |
| 2 | Ja, Rom–Brindisi | **Itiner-e**, den digitala atlasen över antika vägar (Brughmans m.fl. 2024). | **CC BY 4.0**, villkoren öppnade |
| 3 | Ja, men stort nät | Ändpunkter och knutpunkter (Cusco, Quito med flera) ur Wikidata. En öppen GIS-fil över hela nätet har jag inte hittat. | CC0 |
| 4 | Ja | Ändpunkter ur Wikidata; Itiner-e täcker inte Indien. | CC0 |
| 5 | Ja | Ändpunkter ur Wikidata. OpenStreetMap har kanalen, men se nedan. | CC0 |
| 6 | Nät, inte linje | Ingen | – |
| 7 | Ja, kort | Paris och Lille ur Wikidata. | CC0 |
| 10, 12 | Ja, korta | Ändpunkter ur Wikidata (Washington, Baltimore; Colón, Balboa). | CC0 |
| 11, 19, 22, 23, 25, 27 | Ja | Ändpunkter ur Wikidata. Natural Earth har ett järnvägslager (dagens nät); det kan ge loppet för linjer som finns kvar, men jag har inte kontrollerat vilka som ingår. | Natural Earth: **public domain**, villkoren öppnade |
| 13, 21, 30 | Ja, under havet | Ändpunkter (Valentia–Heart's Content; Bamfield–Fanning Island–Southport; Sesimbra–Melkbosstrand) ur Wikidata, med stödpunkter. TeleGeographys kabelkarta har SAT-3, men licensen gick **inte** att kontrollera (README gav 404). Används inte förrän licensen är läst. | CC0 |
| 14 | Ja, St. Joseph–Sacramento | Ändpunkter ur Wikidata. Leden finns hos amerikanska National Park Service, men den sidan är inte öppnad. | CC0 |
| 16 | Ja, Adelaide–Darwin | Ändpunkter ur Wikidata (händelsen finns redan som punkt). | CC0 |
| 20 | Ja, Poldhu–St. John's | Ändpunkter ur Wikidata. | CC0 |
| 24, 28 | Ja, resor | Oakland–Brisbane och Honolua Bay–Papeete ur Wikidata, som storcirkel med etappernas datum. | CC0 |
| 8, 9, 15, 17, 18, 26, 29 | Nej, punkt | – | – |

**OpenStreetMap** har de flesta vägar, kanaler och järnvägar, men licensen är ODbL (öppnad 2026-12-11), som inte står i listan över tillåtna licenser i CLAUDE.md. Den används inte utan ditt beslut.

**Förslag på första linje:** telegrafkabeln över Atlanten (nr 13) eller Stillahavskabeln (nr 21). Issuet nämner telegrafkablar, och båda har två tydliga ändpunkter. Via Appia (nr 2) är den enda där en öppen källa ger hela loppet.

## Hur lång tid ett budskap tog (underlag för samtidighet)

Issuet vill ha siffror med källa. De här står i de öppnade sidorna (engelska Wikipedia, sekundärkälla) och kan användas i fun facts när de har kontrollerats mot den källa Wikipedia hänvisar till:

- Chasquibud: upp till 300 km per dag (nr 3).
- Örtöö: 200–300 km per dag (nr 6).
- Chappes telegraf: ett meddelande Paris–Lille på cirka 32 minuter (nr 7).
- Pony Express: brev mellan östkusten och västkusten på cirka 10 dagar (nr 14).
- Southern Cross: Oakland–Brisbane 31 maj–9 juni 1928 (nr 24).

En fun fact av typen "samma år som …" kräver källa för båda leden, och siffran måste gå att räkna fram ur händelsernas årtal.

## Där källorna skiljer sig eller är svaga

- **Egyptens järnväg:** Wikidata 1853, Wikipedia 1854. Spann och not.
- **Ugandabanan:** Wikidata 1903 (invigning), Wikipedia 1896–1901 (bygget). Det kan vara två olika saker (färdig och invigd), men ingen öppnad källa säger det. Spann och not.
- **TAZARA:** Wikidata 1976, Wikipedia byggd 1970–1975. Samma sak.
- **SAT-3/WASC:** Wikidata april 2002, Wikipedia första användning 2001.
- **Penny Black:** Wikidata 1 april 1840, Wikipedia utgivet 1 maj och giltigt 6 maj. 1 april stöds inte av Wikipedia.
- **Grand Trunk Road:** Wikipedia är motsägelsefull och har "citation needed". Inte i batch 1.
- **Örtöö:** grundaren är omstridd (Djingis eller Ögedei). Wikidatas startår har bara årtiondesprecision.
- **Inkavägarna** har inget byggår i någon öppnad källa. Temat använder den befintliga händelsen om världsarvet.
- **Tio poster saknar koordinat** i Wikidata (nr 6, 7, 9, 10, 13, 23, 24, 25, 28, 30). Platsen tas ur Wikidata-posten för respektive ort när händelsen byggs, och står öppet i `place`.

## Reserver

Med öppnad källa men inte i urvalet: Diolkos vid Korinth (Q1226902, Wikidata −599 med sekelprecision, Wikipedia "cirka 600 f.Kr."), Lindberghs flygning New York–Paris (Q939784, Wikipedia 20–21 maj 1927, 33 timmar 30 minuter), Telstar 1 (Q751132, uppskjuten 1962-07-10), Intelsat I "Early Bird" (Q1250614, 1965-04-06), radiostationen KDKA i Pittsburgh (Q1718482, 1920-11-02), Benguelabanan (Q817256) och Tōkaidō-vägen under Edoperioden (Q963514, Wikipedia: 53 stationer Edo–Kyoto).

Befintliga händelser som kan läggas till i temat utan nytt arbete: Indiens första persontåg, Afghanistans första frimärken, radiostationen i Grimeton, Suezkanalen, Panamakanalen, Bröderna Wright, Benz motorvagn, Sputnik, vagnshjulen i Novokorsunskaja och de polynesiska resorna.

Utan öppnad källa för år eller plats (ska inte byggas förrän källan är öppnad): Mayavägen (sacbe) mellan Cobá och Yaxuná, Roms statliga post cursus publicus, Te- och hästvägen i Yunnan, telegrafkabeln till Indien och Store Nordiske Telegrafs kabel till Kina och Japan.

## Begränsningar

- Wikidatas sök-API gav 429 hela körningen. Q-id togs fram via Wikipedias `pageprops` och `Special:ItemByTitle`, och posterna hämtades en och en via `Special:EntityData`.
- Ingen källa utöver Wikidata och engelska Wikipedia är öppnad för händelserna. Wikipedia räknas inte som oberoende av Wikidata (beslut 2026-12-07, #2977), så batchen blir högst `source-checked`.
- Överlappar teknik (#105, #1111): Wright, telefonen, ARPANET och webben är redan gemensamma. Inget i urvalet krockar med kandidaterna i teknik- och medicinurvalet (#2663).

## Källplan för bygget

1. Wikidata-posten (Q-id i tabellen) och engelska Wikipedia. Där Wikipedia hänvisar till en primärkälla eller myndighet (järnvägsbolag, postverk, National Park Service) öppnas den hellre. Högst `source-checked`.
2. Svenska skrivs och kontrolleras först. `en`, `de`, `es` och `fr` görs i samma pull request och ändrar aldrig fakta.
3. Linjerna byggs i en egen pull request efter #2604, med källan per linje i `sources.json`.

## Frågor till DasKrokodil

1. **Godkänner du batch 1 (20 rader) som den står?** *Rekommendation:* ja. Den täcker fem världsdelar, har både vägar och kommunikation och lika många rader (fyra) från varje världsdel.
2. **Linjerna:** ska sträckningen tas från ändpunkter i Wikidata (CC0) plus Itiner-e (CC BY 4.0) för romerska vägar, och OpenStreetMap (ODbL) lämnas utanför? *Rekommendation:* ja. Första linjen blir telegrafkabeln över Atlanten, eftersom issuet nämner kablar och den bara behöver två ändpunkter.
3. **Kategori:** `ekonomi` för vägar, kanaler och järnvägar, `vetenskap` för telegraf, radio och internet, och `upptackter` för Hōkūleʻa och Southern Cross? *Rekommendation:* ja. Det följer de befintliga händelserna, och inga nya kategorier behövs.
4. **Datum som skiljer sig** (Egypten, Uganda, TAZARA, SAT-3, Penny Black, och atlantkabeln 1858 mot 1866): ska de visas som spann med not? *Rekommendation:* ja, spann med "Källorna skiljer sig" i noten. Atlantkabeln blir en händelse för 1858 med 1866 i noten.

**Rekommendation till DasKrokodil:** godkänn batch 1 och låt atlantkabeln bli temats första linje när flödesmotorn (#2604) är klar.
