# Miljöhistoria: förslag på urval och källplan (#2658, del av #480)

**Status:** FÖRSLAG till DasKrokodil. Inget är skrivet i data/, och filen läses inte av appen. Gjord av Claude Code 2026-12-11.

## Kort sammanfattning

- **30 kandidater** om hur människan har påverkat naturen och hur naturen har påverkat människan. **25 är nya** och **5 finns redan** som händelser. Kandidaterna kommer från **fem världsdelar** och Antarktis, och en är global.
- Temat bygger på klimatomgången (#2391). Där finns redan många händelser som hör hit, till exempel dronten, vandringsduvan, Dust Bowl, Aralsjön, Montrealprotokollet, Keelingkurvan, Tjernobyl och Parisavtalet. De står i listan "Befintliga händelser som kan ingå" och behöver inget nytt arbete.
- Det nya fyller luckorna i issuet: **utdöda djur** (huia, karolinaparakit, guldpadda, västafrikansk svart noshörning), **ozonhålet** (rapporten 1985 och Kigalitillägget 2016), **smog och miljöskydd** (London 1952, Cuyahoga 1969, Seveso 1976), **klimatförändringen** (Hansens vittnesmål 1988, 2024 som första året över 1,5 °C) och **skövling och vatten** (Chipko, Chico Mendes, Tchadsjön, Mesopotamiens träskmarker, Kariba, De tre ravinernas damm, Gröna muren).
- Varje ny rad bygger på **Wikidata-posten och engelska Wikipedia, som jag öppnade 2026-12-11**. Rad 25 bygger på Copernicus (C3S/ECMWF). Ingen rad är `source-checked` ännu.
- **Siffror står som spann** där källorna ger det: dödsoffer i Londonsmogen (4 000 eller 10 000–12 000), flyttade vid De tre ravinernas damm (1,13–1,4 miljoner), uppvärmningen 2024 (1,51–1,60 °C).
- **Avgränsning mot Jordens historia (version 8):** inget före människans tid. Den tidigaste nya kandidaten är huian 1907. Äldre utdöenden och vulkanutbrott som redan finns (megafaunan, Toba med flera) räknas inte till temat.

## Hur tabellen ska läsas

- **År** står som astronomiskt år. Alla nya kandidater ligger efter vår tideräkning, så ingen omräkning behövdes.
- **Prec.** är Wikidatas precision: 11 = dag, 10 = månad, 9 = år, 8 = årtionde, 7 = århundrade. Står det "WP" kommer året från engelska Wikipedia, eftersom Wikidata saknar datum.
- **Koordinat** är Wikidatas P625 för händelsen eller, om den saknas, för platsen (anges i kolumnen). "Region" betyder att punkten bara visar ett område.
- **Kategori:** `natur` och `klimat` enligt #480. Förslag: `klimat` för klimat, ozon och luft, `natur` för djur, skog, vatten och mark. Olyckor som Seveso och oljeutsläpp kan i stället vara `katastrofer`, som Tjernobyl och Bhopal redan är. Se fråga 2.
- **Batch 1** markerar förslaget på första batchen (20 nya).

## Kandidaterna (30)

| Nr | Namn | Wikidata | År enligt Wikidata | Prec. | Koordinat [lon, lat] | Världsdel | Status | Batch 1 |
|---:|---|---|---|---|---|---|---|:-:|
| 1 | Dronten ses för sista gången, Mauritius | – | händelse: 1662 | – | – | Afrika | **finns** (`dronten-sista-gangen`, source-checked) | |
| 2 | Huian ses för sista gången, Tararua Range ([en](https://en.wikipedia.org/wiki/Huia)) | Q285008 | inget datum i Wikidata; WP: 1907-12-28, en trovärdig iakttagelse 1924 | WP | [175.4, −40.8] (Tararua Range, Q497196, region) | Oceanien | ny | ✓ |
| 3 | Vandringsduvan Martha dör, Cincinnati | – | händelse: 1914-09-01 | – | – | Amerika | **finns** (`vandringsduvan-dor-ut`, two-sources) | |
| 4 | Incas, den sista karolinaparakiten, dör i Cincinnati ([en](https://en.wikipedia.org/wiki/Carolina_parakeet)) | Q114152914 (Incas), Q629204 (arten) | 1918-02-21 (P570 för Incas); WP: arten förklarad utdöd 1939 | 11 | [−84.5075, 39.145] (Cincinnati Zoo, Q623333) | Amerika | ny | |
| 5 | Londonsmogen ([en](https://en.wikipedia.org/wiki/Great_Smog_of_London)) | Q913640 | 1952-12-05 till 1952-12-09 | 11 | Wikidata [0.1167, 51.5167]; London Q84 [−0.1275, 51.5072] | Europa | ny | ✓ |
| 6 | Keelingkurvan: koldioxiden mäts på Mauna Loa | – | händelse: 1958-03 | – | – | Oceanien (Hawaii) | **finns** (`keelingkurvan`, source-checked) | |
| 7 | Kampanjen mot de fyra skadedjuren, Kina ([en](https://en.wikipedia.org/wiki/Four_Pests_campaign)) | Q779863 | 1958-03-18 till 1962 | 11 / 9 | saknas; hela Kina (se fråga 3) | Asien | ny | ✓ |
| 8 | Karibadammen dämmer Zambezi ([en](https://en.wikipedia.org/wiki/Kariba_Dam)) | Q1367609 | byggd 1955 (P571, två värden: 1955 och 1960); öppnad 1959 (P1619). WP: byggd 1955–1959, invigd 1960-05-17 | 9 | [28.7614, −16.5217] | Afrika | ny | ✓ |
| 9 | Aralsjön börjar krympa | – | händelse: 1960~/2007 | – | – | Asien | **finns** (`aralsjon-borjar-krympa`, source-checked) | |
| 10 | Tchadsjön krymper ([en](https://en.wikipedia.org/wiki/Lake_Chad)) | Q125309 | inget datum i Wikidata; WP: 1960–1980-talet | WP | [14.5338, 13.0979] | Afrika | ny | ✓ |
| 11 | Cuyahogafloden brinner i Cleveland ([en](https://en.wikipedia.org/wiki/Cuyahoga_River)) | Q1146724 (floden) | inget datum för branden i Wikidata; WP: 1969-06-22 | WP | [−81.7122, 41.5036] (flodens mynning, region) | Amerika | ny | ✓ |
| 12 | Chipko: byborna i Mandal stoppar fällningen ([en](https://en.wikipedia.org/wiki/Chipko_movement)) | Q1074585 | inget datum i Wikidata; WP: 1973-04-24 | WP | [79.3192, 30.4097] (Chamoli Gopeshwar, Q861169, region) | Asien | ny | ✓ |
| 13 | Sevesoolyckan ([en](https://en.wikipedia.org/wiki/Seveso_disaster)) | Q8190 | 1976-07-10 | 11 | [9.1483, 45.6541] | Europa | ny | ✓ |
| 14 | Konventionen om långväga luftföroreningar ([en](https://en.wikipedia.org/wiki/Convention_on_Long-Range_Transboundary_Air_Pollution)) | Q331611 | inget datum i Wikidata; WP: undertecknad 1979-11-13, i kraft 1983-03-16 | WP | saknas (plats inte belagd) | Europa | ny | |
| 15 | Ozonhålet över Antarktis rapporteras ([en](https://en.wikipedia.org/wiki/Ozone_depletion)) | Q183140 (ozonnedbrytning) | Wikidata bara "1950-talet, sekel" (P580); WP: Farman, Gardiner och Shanklin i Nature, maj 1985 | 7 / WP | [−25.467, −75.5735] (Halley, Q1571679, region) | Antarktis | ny | ✓ |
| 16 | Montrealprotokollet skyddar ozonlagret | – | händelse: 1987-09-16 | – | – | Amerika | **finns** (`montrealprotokollet`, two-sources) | |
| 17 | James Hansen vittnar om global uppvärmning i senaten ([en](https://en.wikipedia.org/wiki/James_Hansen)) | Q724095 (personen) | inget datum för vittnesmålet i Wikidata; WP: 1988-06-23 | WP | [−77.0367, 38.895] (Washington, Q61) | Amerika | ny | ✓ |
| 18 | Chico Mendes mördas i Xapuri ([en](https://en.wikipedia.org/wiki/Chico_Mendes)) | Q550176 | 1988-12-22 (P570) | 11 | [−68.5039, −10.6519] (Xapuri, Q1012531) | Amerika | ny | ✓ |
| 19 | Guldpaddan ses för sista gången, Monteverde ([en](https://en.wikipedia.org/wiki/Golden_toad)) | Q320632 | 1989 (P746, försvinnande); WP: sista iakttagelsen 1989-05-15, förklarad utdöd av IUCN 2004 | 9 | [−84.7877, 10.3034] (Monteverde, Q864538) | Amerika | ny | ✓ |
| 20 | Kuwaits oljebränder ([en](https://en.wikipedia.org/wiki/Kuwaiti_oil_fires)) | Q4115156 | 1991-01 till 1991-11-06 | 10 / 11 | [47.9667, 29.1108] (Burganfältet, Q1014779) | Asien | ny | |
| 21 | Pinatubos utbrott ([en](https://en.wikipedia.org/wiki/1991_eruption_of_Mount_Pinatubo), ej öppnad, 429) | Q31191031 | 1991-04-02 till 1991-09-02 | 11 | [120.35, 15.1417] | Asien | ny | |
| 22 | Torskfisket vid Newfoundland stängs ([en](https://en.wikipedia.org/wiki/Collapse_of_the_Atlantic_northwest_cod_fishery)) | Q4462461 | inget datum i Wikidata; WP: 1992 | WP | [−50.9892, 45.2369] (Newfoundlandsbankarna, Q913793, region) | Amerika | ny | ✓ |
| 23 | Mesopotamiens träskmarker töms ([en](https://en.wikipedia.org/wiki/Draining_of_the_Mesopotamian_Marshes)) | Q5305560 | 1950-talet till 2003 | 8 / 9 | [47.025, 31.04] | Asien | ny | ✓ |
| 24 | De tre ravinernas damm byggs ([en](https://en.wikipedia.org/wiki/Three_Gorges_Dam)) | Q12514 | påbörjad 1994 (P571), i drift 2003 (P1619). WP: bygget började 1994-12-14, dammkroppen klar 2006 | 9 | [111.0037, 30.8239] | Asien | ny | ✓ |
| 25 | Afrikanska unionen antar Gröna muren ([en](https://en.wikipedia.org/wiki/Great_Green_Wall_(Africa))) | Q387790 | inget datum i Wikidata; WP: antagen 2007 (idén i Ouagadougou 2005) | WP | [10.0, 17.0] (region) | Afrika | ny | ✓ |
| 26 | Deepwater Horizon ([en](https://en.wikipedia.org/wiki/Deepwater_Horizon_oil_spill)) | Q4735638 | start 2010-04-20 (P580); P585 säger 2010-04-15 | 11 | [−88.3872, 28.7367] | Amerika | ny | |
| 27 | Västafrikansk svart noshörning förklaras utdöd ([en](https://en.wikipedia.org/wiki/Western_black_rhinoceros)) | Q2089396 | inget datum i Wikidata; WP: IUCN 2011, ingen hittad sedan 2006 | WP | [12.65, 5.1333] (Kamerun, Q1009, region) | Afrika | ny | ✓ |
| 28 | Kigalitillägget till Montrealprotokollet ([en](https://en.wikipedia.org/wiki/Kigali_Amendment)) | Q28499112 | i kraft 2019-01-01 (P7588); WP: antaget 2016-10-15 i Kigali | 11 / WP | [30.115, −1.9525] (Kigali, Q3859) | Afrika | ny | ✓ |
| 29 | Black Summer: bränderna i Australien ([en](https://en.wikipedia.org/wiki/2019%E2%80%9320_Australian_bushfire_season)) | Q77924746 | inget start- eller slutdatum i Wikidata; WP: juni 2019 till 2020-03-31 | WP | saknas för händelsen; Wikidata P276 Tasmanien och Kangaroo Island (se nedan) | Oceanien | ny | ✓ |
| 30 | 2024 blir första kalenderåret över 1,5 °C | – (Copernicus) | Copernicus: 2024, 1,60 °C över 1850–1900 i ERA5; andra dataserier 1,51–1,55 °C; WMO 1,55 ± 0,13 °C | – | saknas, global (se fråga 3) | global | finns: `forsta-kalenderaret-over-1-5-grader-2024`, `scope: "global"` (#3386) | ✓ |

**Batch 1 (20 nya):** nr 2, 5, 7, 8, 10, 11, 12, 13, 15, 17, 18, 19, 22, 23, 24, 25, 27, 28, 29 och 30. De fem befintliga (nr 1, 3, 6, 9 och 16) ingår i temat utan nytt arbete. Batch 2 blir nr 4, 14, 20, 21 och 26.

| Världsdel | Batch 1 (nya) | Alla 30 |
|---|---:|---:|
| Afrika | 5 | 6 |
| Asien | 4 | 7 |
| Europa | 2 | 3 |
| Amerika | 5 | 9 |
| Oceanien | 2 | 3 |
| Antarktis | 1 | 1 |
| global | 1 | 1 |

Europa är lågt i batch 1 med avsikt. Europa har redan Tjernobyl, Laki, garfågeln, uroxen, Stockholmskonferensen, Parisavtalet och nationalparkerna, och de kan visas i temat utan nytt arbete.

## Befintliga händelser som kan ingå (utan nytt arbete)

Utöver nr 1, 3, 6, 9 och 16 finns dessa i `data/events.json` och passar temat. Alla är minst `source-checked`.

- **Utdöda djur:** `moafaglarna-dor-ut`, `elefantfaglarna-dor-ut`, `den-sista-uroxen-dor-1627`, `rodriguessolitaren-dor-ut`, `stellers-sjokor-1741-1768`, `blabocken-utrotas`, `garfagelns-sista-pa-eldey`, `kvaggan-dor-ut`, `den-sista-pungvargen-dor`, `baijin-forklaras-funktionellt-utdod`, `ensamme-george-dor-2012`, `bramble-cay-melomys-dor-ut-2016`, `sista-silfiumstjalken`.
- **Klimat och svält:** `stora-svalten-1315`, `huaynaputina-1600`, `stora-kylan-1709`, `laki-utbrottet`, `tambora-1815`, `hungersnoden-i-indien-1876`, `dust-bowl`, `torkan-i-sahel`, `europeiska-varmeboljan-2003`, `oversvamningarna-i-pakistan-2022`, `massblekning-stora-barriarrevet-2016`.
- **Klimatforskning och avtal:** `arrhenius-koldioxid-och-temperatur`, `stockholmskonferensen-1972`, `ipcc-bildas`, `klimatkonventionen-rio-1992`, `kyotoprotokollet`, `parisavtalet`.
- **Gifter och olyckor:** `minamatasjukan-1956`, `bhopalolyckan-1984`, `tjernobylkatastrofen`.
- **Skydd och återplantering:** `yellowstone-nationalpark`, `royal-national-park`, `sveriges-forsta-nationalparker`, `krugerparken`, `ramsarkonventionen`, `cites-washingtonkonventionen`, `grona-baltet-maathai`, `stora-barriarrevets-marinpark`.
- **Vatten och dammar:** `hoga-dammen-vid-assuan`, `zuiderzee-bildas-1170`.
- **Naturen påverkar människan** (från #473): `vesuvius-79`, `jordbavningen-i-lissabon-1755`, `krakatau-1883`, `jogan-tsunamin-869`, `tsunamin-i-indiska-oceanen-2004`, `eyjafjallajokull-2010`.

Temat bör inte ta med allt. Förslaget är att temat får de 25 nya och högst 25 av de befintliga, så att listan går att läsa. Se fråga 1.

## Där källorna skiljer sig, är osäkra eller omstridda

- **Londonsmogen (nr 5):** regeringens uppskattning 1952 var omkring 4 000 döda. Senare forskning anger 10 000–12 000 (engelska Wikipedia, som hänvisar till Bell m.fl. 2004). Båda ska stå, som spann. Wikidatas koordinat ligger öster om London (0,1167 E). Förslaget är att använda Londons koordinat (Q84) och skriva varför.
- **Karibadammen (nr 8):** Wikidata har två grundandeår (1955 och 1960) och öppning 1959. Wikipedia säger byggd 1955–1959 och invigd 17 maj 1960. Det är förenligt som spann 1955–1960, men ska stå öppet. Omkring 57 000 tonga fick flytta (Wikipedia, som hänvisar till Terminski 2013).
- **Tchadsjön (nr 10):** engelska Wikipedia säger att den öppna vattenytan minskade från 25 000 km² 1960 till 2 000 km² 1980, och att ytan enligt UNEP minskat med 90 procent sedan början av 1960-talet. Samma sida säger att sjön enligt nyare forskning inte längre krymper. Orsaken anges som både klimat och bevattning. Det ska stå som spann och med båda orsakerna. UNEP-sidan är inte öppnad.
- **Ozonhålet (nr 15):** Wikidatas post gäller ozonnedbrytning i allmänhet, inte upptäckten. Året 1985 kommer från Wikipedia, som citerar Farman m.fl. i Nature 315. Mätningarna gjordes vid Halley Bay. Koordinaten i Wikidata gäller dagens station Halley VI på ett rörligt shelfis, så platsen ska vara på regionnivå.
- **Guldpaddan (nr 19):** orsaken är omstridd. Wikipedia nämner både klimat och svampsjukdomen chytridiomykos, och ett test på bevarade exemplar som var negativt för svampen. Temat ska inte påstå att klimatet orsakade utdöendet. Året skiljer sig beroende på vad som avses: sista iakttagelse 1989, IUCN:s beslut 2004.
- **Huian (nr 2):** sista bekräftade iakttagelse 1907, men en trovärdig iakttagelse 1924. Båda ska stå.
- **Kampanjen mot de fyra skadedjuren (nr 7):** Wikipedia säger att utrotningen av sparvar var en av orsakerna till den stora svälten 1959–1961. Det är en av flera orsaker och ska inte stå som den enda. Händelsen hör ihop med `stora-spranget`.
- **De tre ravinernas damm (nr 24):** antalet flyttade anges till 1,13–1,4 miljoner. Wikidata säger i drift 2003, Wikipedia säger dammkroppen klar 2006 och kraftverket fullt i drift 2012. Spannet 1994–2006 föreslås.
- **Mesopotamiens träskmarker (nr 23):** Wikipedia säger att 90 procent var borta år 2000. Tömningen pågick i omgångar från 1950-talet, med politiska skäl på 1990-talet. Det ska stå som spann.
- **Deepwater Horizon (nr 26):** Wikidata har två datum (15 och 20 april 2010). Explosionen var 20 april enligt Wikipedia. Utsläppet anges till 4,9 miljoner fat ± 10 procent.
- **2024 över 1,5 °C (nr 30):** Copernicus anger 1,60 °C i ERA5 och 1,51–1,55 °C i fyra andra dataserier. WMO anger 1,55 ± 0,13 °C. Copernicus skriver också att ett enskilt år över 1,5 °C inte betyder att Parisavtalets mål är brutet. Allt detta ska stå i texten.
- **Black Summer (nr 29):** Wikidatas platser (Tasmanien och Kangaroo Island) stämmer dåligt med Wikipedia, som säger att bränderna främst var i sydöstra Australien. Platsen behöver en andra källa innan den sätts.

## Luckor och reserv

- **Fler öppnade kandidater, utanför de 30:** Exxon Valdez (Q1196587, 1989-03-24, [−146.8625, 60.84], över 10 miljoner gallon olja enligt Wikipedia), Love Canal (Q1872409, 1978–2004 enligt Wikidata), Tyst vår av Rachel Carson (Q591623, utgiven 1962-09-27, plats saknas), Jordens dag (Q124473; Wikidata säger grundad 1969, Wikipedia säger att den hölls första gången 22 april 1970, så källorna skiljer sig) och Wienkonventionen om ozonskiktet (Q686455, 1985-03-22, Wien).
- **Reserv utan öppnad källa** (inget år anges): avskogningen av Amazonas som händelse med datum, surt regn och fiskdöd i Skandinavien, återplanteringen i Sydkorea, fosfatbrytningen på Nauru, smogen i Delhi och skyddsskogsbälten mot sandstormar i norra Kina.
- **Oceanien** har bara tre kandidater, och ingen före 1900 bland de nya. Moa, pungvarg och Bramble Cay finns redan.
- **Amerika före 1900** saknas bland de nya; vandringsduvan och Yellowstone finns redan.

## Källplan för bygget

1. Wikidata-posten (öppnad, Q-id i tabellen) och engelska Wikipedia (öppnad för alla rader utom nr 21). Wikipedia räknas inte som oberoende av Wikidata när årtalet kommer därifrån (beslut 2026-12-07, #2977). Högst `source-checked`.
2. Siffror ska helst kontrolleras mot den forskning Wikipedia hänvisar till: Farman m.fl. 1985 (ozon), Bell m.fl. 2004 (smog), IUCN:s rödlista (guldpadda, noshörning), UNEP (Tchadsjön), Copernicus och WMO (2024; Copernicus-sidan är öppnad, WMO:s rapport inte).
3. Svenska skrivs och kontrolleras först. `en`, `de`, `es` och `fr` görs i samma pull request och ändrar aldrig fakta.

## Begränsningar

- Wikidatas sök-API och Wikipedias `api.php` gav 429 hela körningen. Q-id hittades i stället via `Special:ItemByTitle/enwiki/…`, och posterna hämtades via `Special:EntityData`.
- Sidan om Pinatubo (nr 21) gav 429 i Wikipedia. Den raden bygger bara på Wikidata.
- Copernicus användarvillkor är inte öppnade i den här körningen. De ska kontrolleras innan rad 30 byggs.

## Frågor till DasKrokodil

1. **Godkänner du batch 1 (20 nya) och att temat får högst omkring 50 händelser, varav de 25 nya och ett urval av de befintliga?** *Rekommendation:* ja. Batch 1 täcker fem världsdelar, Antarktis och en global händelse, och de befintliga ger temat bredd utan nytt arbete.
2. **Kategori för olyckor och utsläpp (Seveso, Kuwait, Deepwater Horizon):** `natur` eller `katastrofer`? *Rekommendation:* `katastrofer`, som Tjernobyl och Bhopal redan är. Temat visar alla sina händelser oavsett kategori, så det påverkar bara färgen.
3. **Var ska globala händelser och händelser utan plats stå (nr 7 Kina, nr 30 hela jorden)?** *Rekommendation:* sätt nr 7 i Peking på landsnivå som `stora-spranget`. Vänta med nr 30 tills du har bestämt en regel för globala händelser, och bygg den sist i batch 1.
4. **Ska omstridda orsaker (guldpaddan, sparvarna och svälten) vara med?** *Rekommendation:* ja, med oenigheten öppet i noten och utan att temat pekar ut en enda orsak.

**Rekommendation till DasKrokodil:** Godkänn batch 1 med de 20 nya händelserna och låt de befintliga klimat- och naturhändelserna ingå i temat, med siffror som spann och oenigheter öppet i noterna.
