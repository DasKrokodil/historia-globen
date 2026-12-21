# Tvåkällsomgång för Afrika och Asien (#4311)

Del av faktabalansgranskningen 2026-12-21 ([rapport.md](rapport.md), H3). Här står varje händelse som höjdes till `two-sources` i omgången, med den andra källan som öppnades, och de avvikelser som hittades. Kontrollerat 2026-12-21.

## Andel `two-sources` per världsdel

Räknat som `tools/tackningsrapport.py` (världsdel efter händelsens punkt, `region()`), efter sammanslagningen med main 2026-12-21 ("Före" är main vid samma tillfälle).

| Världsdel | Före | Efter |
| --- | ---: | ---: |
| Afrika | 80 av 563 (14,2 %) | 173 av 563 (30,7 %) |
| Asien | 192 av 865 (22,2 %) | 258 av 865 (29,8 %) |
| Europa | 393 av 1 271 (30,9 %) | oförändrat |
| Amerika | 134 av 537 (25,0 %) | oförändrat |
| Oceanien | 60 av 293 (20,5 %) | oförändrat |

## Hur jämförelsen gjordes

Bara `review`, `sources`, `wikidata` och `note` ändrades. Inga årtal eller platser ändrades. Händelser som redan hade en anteckning om att källorna skiljer sig (`disagreement`) eller att det bara finns en källa (`single-source`) höjdes inte, och inte heller händelser vars anteckning säger att uppgifterna inte har jämförts med en andra källa (den texten skulle bli fel) eller som redan beskriver en datumskillnad mellan källorna.

1. **Wikidata som andra källa** (omgång 1, händelser med Wikipedia som källa). Wikidata-posten är händelsens fält `wikidata`, eller posten för Wikipedia-artikeln i händelsens `sources`. Wikidatas API (`wbgetentities`) svarade 429 hela dagen, så posterna lästes med Wikidatas frågetjänst (query.wikidata.org, SPARQL), som ger samma påståenden. Frågetjänsten ger år enligt XSD 1.1 (år 0 = 1 f.Kr.), alltså redan astronomiskt år; ingen +1-rättning behövs. Varje träff lästes för hand: händelser där posten handlar om något annat än händelsen (en stad, ett land, ett större skeende, var ett manuskript förvaras i dag) höjdes inte. Källan `wikidata` och fältet `wikidata` står på händelsen.
2. **Wikipedia som andra källa** (omgång 2, händelser som bara hade Wikidata som källa). Den engelska Wikipedia-artikel som Wikidata-posten länkar till lästes (artikeltext och koordinat); årtalet söktes upp i texten och raden lästes. Källan läggs till i `data/sources.json` som `wp-…`.

**Tolerans.** Årtal: samma år. Har händelsen grövre precision än år (`precision` 8, 7, 6) får det skilja 5, 50 respektive 500 år. Har Wikidatas värde grövre precision (decennium, sekel) räcker det att vårt år ligger inom det decenniet eller seklet. Slutår jämförs när källan har ett; saknar källan slutår och händelsen varar mer än ett år höjs den inte. Plats: inom 0,5 grader i både longitud och latitud från källans koordinat (eller, om posten saknar egen koordinat, koordinaten för dess plats, P276, säte, P159, eller förvaltningsområde, P131). Är händelsens plats bara ungefärlig (`locationPrecision` `region` eller `country`) räcker det att vår punkt och källans plats ligger i samma nutida land (landgränserna i `data/platser/gransen/`), eller att källan anger det landet (P17, P495). För personer jämförs inte platsen, så inga personer höjdes. Vid mästerskap och liknande räcker det att Wikipedias faktaruta anger samma stad som händelsen.

## Omgång 1: Wikidata som andra källa (99 händelser)

| Händelse | Världsdel | Wikidata |
| --- | --- | --- |
| `afrikaspelen-brazzaville-1965` | Afrika | [Q1210658](https://www.wikidata.org/wiki/Q1210658) (1965 All-Africa Games) |
| `agadez-mosken` | Afrika | [Q3440333](https://www.wikidata.org/wiki/Q3440333) (Great Mosque of Agadez) |
| `albert-nationalpark-1925` | Afrika | [Q223589](https://www.wikidata.org/wiki/Q223589) (Virunga National Park) |
| `albert-nationalparken-1925` | Afrika | [Q223589](https://www.wikidata.org/wiki/Q223589) (Virunga National Park) |
| `amfiteatern-i-el-jem` | Afrika | [Q2914326](https://www.wikidata.org/wiki/Q2914326) (Roman amphitheatre of El Jem) |
| `ancs-ungdomsforbund-grundas-1944` | Afrika | [Q295642](https://www.wikidata.org/wiki/Q295642) (African National Congress Youth League) |
| `antoniusklostret` | Afrika | [Q2088356](https://www.wikidata.org/wiki/Q2088356) (Monastery of Saint Anthony) |
| `arushadeklarationen-1967` | Afrika | [Q716791](https://www.wikidata.org/wiki/Q716791) (Arusha Declaration) |
| `belagringen-av-khartoum-1884` | Afrika | [Q815159](https://www.wikidata.org/wiki/Q815159) (Siege of Khartoum) |
| `castle-of-good-hope-byggstart` | Afrika | [Q1049562](https://www.wikidata.org/wiki/Q1049562) (Castle of Good Hope) |
| `comrades-marathon-forsta-1921` | Afrika | [Q868645](https://www.wikidata.org/wiki/Q868645) (Comrades Marathon) |
| `cykel-vm-kigali-2025` | Afrika | [Q60967592](https://www.wikidata.org/wiki/Q60967592) (2025 UCI Road World Championships) |
| `east-african-coronation-safari-1953` | Afrika | [Q281772](https://www.wikidata.org/wiki/Q281772) (Safari Rally) |
| `ebolaepidemin-i-vastafrika` | Afrika | [Q15989108](https://www.wikidata.org/wiki/Q15989108) (Western African Ebola virus epidemic) |
| `egyptiska-museet-i-kairo-oppnar-1902` | Afrika | [Q201219](https://www.wikidata.org/wiki/Q201219) (Egyptian Museum) |
| `egyptiska-revolutionen-1952` | Afrika | [Q1780431](https://www.wikidata.org/wiki/Q1780431) (1952 Egyptian revolution) |
| `ethiopian-airlines-grundas-1945` | Afrika | [Q245233](https://www.wikidata.org/wiki/Q245233) (Ethiopian Airlines) |
| `fourah-bay-college-grundas` | Afrika | [Q1506926](https://www.wikidata.org/wiki/Q1506926) (Fourah Bay College) |
| `gashaka-gumti-blir-nationalpark-1991` | Afrika | [Q1495137](https://www.wikidata.org/wiki/Q1495137) (Gashaka Gumti National Park) |
| `guldstolskriget-kumasi-1900` | Afrika | [Q356920](https://www.wikidata.org/wiki/Q356920) (War of the Golden Stool) |
| `johannesburg-och-guldrushen-1886` | Afrika | [Q2604396](https://www.wikidata.org/wiki/Q2604396) (Witwatersrand Gold Rush) |
| `la-noire-sembene-1966` | Afrika | [Q3211102](https://www.wikidata.org/wiki/Q3211102) (Black Girl) |
| `leopoldville-grundas-1881` | Afrika | [Q3838](https://www.wikidata.org/wiki/Q3838) (Kinshasa) |
| `liberia-blir-sjalvstandigt` | Afrika | [Q6541120](https://www.wikidata.org/wiki/Q6541120) (Liberian Declaration of Independence) |
| `medelhavsspelen-alexandria-1951` | Afrika | [Q195337](https://www.wikidata.org/wiki/Q195337) (1951 Mediterranean Games) |
| `mulago-sjukhuset-1913` | Afrika | [Q14956750](https://www.wikidata.org/wiki/Q14956750) (Mulago Hospital) |
| `pietersburg-grundas-1886` | Afrika | [Q131662](https://www.wikidata.org/wiki/Q131662) (Polokwane) |
| `rumble-in-the-jungle-kinshasa-1974` | Afrika | [Q939560](https://www.wikidata.org/wiki/Q939560) (The Rumble in the Jungle) |
| `sirleaf-valjs-i-liberia` | Afrika | [Q839191](https://www.wikidata.org/wiki/Q839191) (2005 Liberian general election) |
| `slaget-om-gao-2012` | Afrika | [Q3181123](https://www.wikidata.org/wiki/Q3181123) (Battle of Gao) |
| `slaget-vid-isly-1844` | Afrika | [Q348998](https://www.wikidata.org/wiki/Q348998) (Battle of Isly) |
| `slaget-vid-magersfontein-1899` | Afrika | [Q1388058](https://www.wikidata.org/wiki/Q1388058) (Battle of Magersfontein) |
| `slaget-vid-omdurman-1898` | Afrika | [Q1137302](https://www.wikidata.org/wiki/Q1137302) (Battle of Omdurman) |
| `slaget-vid-tel-el-kebir-1882` | Afrika | [Q1420382](https://www.wikidata.org/wiki/Q1420382) (Battle of Tel el-Kebir) |
| `south-african-college-1829` | Afrika | [Q951305](https://www.wikidata.org/wiki/Q951305) (University of Cape Town) |
| `stora-mosken-i-touba-invigs-1963` | Afrika | [Q3114987](https://www.wikidata.org/wiki/Q3114987) (Great Mosque of Touba) |
| `svalten-i-etiopien-1983-1985` | Afrika | [Q1637896](https://www.wikidata.org/wiki/Q1637896) (1983–1985 famine in Ethiopia) |
| `sydsudan-blir-sjalvstandigt` | Afrika | [Q958](https://www.wikidata.org/wiki/Q958) (South Sudan) |
| `varldsfestivalen-for-svart-konst-dakar-1966` | Afrika | [Q1069508](https://www.wikidata.org/wiki/Q1069508) (World Festival of Black Arts) |
| `akinchi-forsta-azerbajdzjanska-tidningen-1875` | Asien | [Q2656631](https://www.wikidata.org/wiki/Q2656631) (Akinchi) |
| `aktenskap-for-par-av-samma-kon` | Asien | [Q7409176](https://www.wikidata.org/wiki/Q7409176) (same-sex marriage in Taiwan) |
| `antiokia-jordbavningen-115` | Asien | [Q4547511](https://www.wikidata.org/wiki/Q4547511) (Antioch earthquake of 115) |
| `armeniska-alfabetet` | Asien | [Q11932](https://www.wikidata.org/wiki/Q11932) (Armenian alphabet) |
| `assurbanipals-bibliotek-hittas` | Asien | [Q856544](https://www.wikidata.org/wiki/Q856544) (Library of Ashurbanipal) |
| `basho-oku-no-hosomichi-1689` | Asien | [Q1287971](https://www.wikidata.org/wiki/Q1287971) (Oku no Hosomichi) |
| `belagringen-av-petropavlovsk-1854` | Asien | [Q815197](https://www.wikidata.org/wiki/Q815197) (Siege of Petropavlovsk) |
| `byodo-in-blir-tempel` | Asien | [Q61094](https://www.wikidata.org/wiki/Q61094) (Byōdō-in Temple) |
| `champaransatyagraha-1917` | Asien | [Q2723841](https://www.wikidata.org/wiki/Q2723841) (Champaran Satyagraha) |
| `folkmaktsrevolutionen-i-filippinerna-1986` | Asien | [Q1274389](https://www.wikidata.org/wiki/Q1274389) (People Power Revolution) |
| `forsta-direkta-presidentvalet` | Asien | [Q431657](https://www.wikidata.org/wiki/Q431657) (1996 Taiwanese presidential election) |
| `fotbolls-vm-2002-sydkorea-japan` | Asien | [Q47735](https://www.wikidata.org/wiki/Q47735) (2002 FIFA World Cup) |
| `gevorgianska-seminariet-oppnar-1874` | Asien | [Q3077925](https://www.wikidata.org/wiki/Q3077925) (Gevorkian Theological Seminary) |
| `godzilla-har-premiar-1954` | Asien | [Q860461](https://www.wikidata.org/wiki/Q860461) (Godzilla) |
| `gwanggaetostelen` | Asien | [Q701096](https://www.wikidata.org/wiki/Q701096) (Gwanggaeto Stele) |
| `hebreiska-universitetet-grundas-1918` | Asien | [Q174158](https://www.wikidata.org/wiki/Q174158) (Hebrew University of Jerusalem) |
| `indian-museum-grundas` | Asien | [Q1364900](https://www.wikidata.org/wiki/Q1364900) (Indian Museum) |
| `indiens-konstitution-1950` | Asien | [Q477108](https://www.wikidata.org/wiki/Q477108) (Constitution of India) |
| `indiska-upproret-1857` | Asien | [Q129864](https://www.wikidata.org/wiki/Q129864) (Indian Mutiny of 1857) |
| `javamannen-hittas-vid-trinil` | Asien | [Q1318724](https://www.wikidata.org/wiki/Q1318724) (Trinil) |
| `jordbavningarna-i-galileen-363` | Asien | [Q5518608](https://www.wikidata.org/wiki/Q5518608) (Galilee earthquake of 363) |
| `jordbavningen-i-assam-1897` | Asien | [Q738843](https://www.wikidata.org/wiki/Q738843) (1897 Assam earthquake) |
| `kana-vaxer-fram` | Asien | [Q187659](https://www.wikidata.org/wiki/Q187659) (kana) |
| `kanto-jordbavningen-1923` | Asien | [Q274498](https://www.wikidata.org/wiki/Q274498) (1923 Great Kantō Earthquake) |
| `kartarpurkorridoren-oppnas-2019` | Asien | [Q56279524](https://www.wikidata.org/wiki/Q56279524) (Kartarpur Corridor) |
| `kerala-skolan-matematik-1300-1600` | Asien | [Q1765138](https://www.wikidata.org/wiki/Q1765138) (Kerala school of astronomy and mathematics) |
| `mesopotamiens-traskmarker-toms` | Asien | [Q5305560](https://www.wikidata.org/wiki/Q5305560) (Draining of the Mesopotamian Marshes) |
| `mukden-palace-byggs-1625` | Asien | [Q852429](https://www.wikidata.org/wiki/Q852429) (Mukden Palace) |
| `mukdenincidenten-1931` | Asien | [Q242099](https://www.wikidata.org/wiki/Q242099) (Mukden incident) |
| `nanjing-yangtzebron-oppnas-1968` | Asien | [Q3082765](https://www.wikidata.org/wiki/Q3082765) (Nanjing Yangtze River Bridge) |
| `nertjinskfordraget-1689` | Asien | [Q696094](https://www.wikidata.org/wiki/Q696094) (Treaty of Nerchinsk) |
| `nevali-cori-kultbyggnad` | Asien | [Q1151606](https://www.wikidata.org/wiki/Q1151606) (Nevalı Çori) |
| `nineves-fall-612-fkr` | Asien | [Q612286](https://www.wikidata.org/wiki/Q612286) (Fall of Nineveh) |
| `nur-al-din-bimaristan-damaskus-1154` | Asien | [Q632127](https://www.wikidata.org/wiki/Q632127) (Nur al-Din Bimaristan) |
| `observatoriet-i-maragheh` | Asien | [Q2461462](https://www.wikidata.org/wiki/Q2461462) (Maragheh Observatory) |
| `olympiska-spelen-tokyo-1964` | Asien | [Q8420](https://www.wikidata.org/wiki/Q8420) (1964 Summer Olympics) |
| `operan-i-tbilisi-oppnar-1851` | Asien | [Q2596393](https://www.wikidata.org/wiki/Q2596393) (Tbilisi Opera and Ballet Theatre) |
| `pather-panchali-har-premiar-1955` | Asien | [Q622380](https://www.wikidata.org/wiki/Q622380) (Pather Panchali) |
| `pinatubos-utbrott-1991` | Asien | [Q31191031](https://www.wikidata.org/wiki/Q31191031) (1991 eruption of Mount Pinatubo) |
| `samalas-utbrottet-1257` | Asien | [Q2535354](https://www.wikidata.org/wiki/Q2535354) (1257 Samalas eruption) |
| `singapores-botaniska-tradgard-grundas` | Asien | [Q3046409](https://www.wikidata.org/wiki/Q3046409) (Singapore Botanic Gardens) |
| `sjuttonartikelsforfattningen-604` | Asien | [Q197248](https://www.wikidata.org/wiki/Q197248) (Seventeen-article constitution) |
| `slaget-om-hue-1968` | Asien | [Q697053](https://www.wikidata.org/wiki/Q697053) (Battle of Hue) |
| `slaget-vid-miani-1843` | Asien | [Q3246392](https://www.wikidata.org/wiki/Q3246392) (Battle of Miani) |
| `slaget-vid-shiroyama-1877` | Asien | [Q1788393](https://www.wikidata.org/wiki/Q1788393) (Battle of Shiroyama) |
| `soltemplet-i-konark` | Asien | [Q752091](https://www.wikidata.org/wiki/Q752091) (Konark Sun Temple) |
| `space-invaders-taito` | Asien | [Q220665](https://www.wikidata.org/wiki/Q220665) (Space Invaders) |
| `stora-buddha-i-kamakura` | Asien | [Q672056](https://www.wikidata.org/wiki/Q672056) (Kōtoku-in Temple) |
| `sumo-vid-hovet-642` | Asien | [Q40561](https://www.wikidata.org/wiki/Q40561) (sumo) |
| `syrian-protestant-college-oppnar-1866` | Asien | [Q469482](https://www.wikidata.org/wiki/Q469482) (American University of Beirut) |
| `teherankonferensen-1943` | Asien | [Q150974](https://www.wikidata.org/wiki/Q150974) (Tehran Conference) |
| `tenmei-svalten` | Asien | [Q9030108](https://www.wikidata.org/wiki/Q9030108) (Tenmei famine) |
| `tianyi-ge-byggs` | Asien | [Q2066117](https://www.wikidata.org/wiki/Q2066117) (Tian Yi Ge) |
| `tjeljabinskmeteoren-2013` | Asien | [Q4661508](https://www.wikidata.org/wiki/Q4661508) (Chelyabinsk meteor) |
| `tokyos-nationalmuseum-1872` | Asien | [Q653433](https://www.wikidata.org/wiki/Q653433) (Tokyo National Museum) |
| `tsingtao-bryggeri-grundas-1903` | Asien | [Q313542](https://www.wikidata.org/wiki/Q313542) (Tsingtao Brewery) |
| `vinter-os-i-nagano-1998` | Asien | [Q9664](https://www.wikidata.org/wiki/Q9664) (1998 Winter Olympics) |
| `vita-hastens-tempel` | Asien | [Q1264618](https://www.wikidata.org/wiki/Q1264618) (White Horse Temple) |
| `yasawi-mausoleet-timur-1389` | Asien | [Q46069](https://www.wikidata.org/wiki/Q46069) (Mausoleum of Khoja Ahmed Yasawi) |
| `yuelu-akademin-976` | Asien | [Q2037593](https://www.wikidata.org/wiki/Q2037593) (Yuelu Academy) |

## Omgång 2: Wikipedia som andra källa (60 händelser)

| Händelse | Världsdel | Första källan (Wikidata) | Andra källan (Wikipedia) |
| --- | --- | --- | --- |
| `abuko-naturreservat` | Afrika | [Q335818](https://www.wikidata.org/wiki/Q335818) | [Abuko Nature Reserve](https://en.wikipedia.org/wiki/Abuko_Nature_Reserve) |
| `afrikanska-masterskapet-final-1984` | Afrika | [Q28448261](https://www.wikidata.org/wiki/Q28448261) | [1984 African Cup of Nations final](https://en.wikipedia.org/wiki/1984_African_Cup_of_Nations_final) |
| `afrikanska-masterskapet-final-2012` | Afrika | [Q4624642](https://www.wikidata.org/wiki/Q4624642) | [2012 Africa Cup of Nations final](https://en.wikipedia.org/wiki/2012_Africa_Cup_of_Nations_final) |
| `bangui-grundas` | Afrika | [Q3832](https://www.wikidata.org/wiki/Q3832) | [Bangui](https://en.wikipedia.org/wiki/Bangui) |
| `banjul-grundas` | Afrika | [Q3726](https://www.wikidata.org/wiki/Q3726) | [Banjul](https://en.wikipedia.org/wiki/Banjul) |
| `brazzaville-grundas` | Afrika | [Q3844](https://www.wikidata.org/wiki/Q3844) | [Brazzaville](https://en.wikipedia.org/wiki/Brazzaville) |
| `chilembwe-upproret` | Afrika | [Q16056284](https://www.wikidata.org/wiki/Q16056284) | [Chilembwe uprising](https://en.wikipedia.org/wiki/Chilembwe_uprising) |
| `dantokpamarknaden` | Afrika | [Q3015740](https://www.wikidata.org/wiki/Q3015740) | [Dantokpa Market](https://en.wikipedia.org/wiki/Dantokpa_Market) |
| `day-nationalpark` | Afrika | [Q141549](https://www.wikidata.org/wiki/Q141549) | [Day Forest National Park](https://en.wikipedia.org/wiki/Day_Forest_National_Park) |
| `dockanema-filmfestival` | Afrika | [Q1135256](https://www.wikidata.org/wiki/Q1135256) | [Dockanema](https://en.wikipedia.org/wiki/Dockanema) |
| `donkasjukhuset` | Afrika | [Q5296214](https://www.wikidata.org/wiki/Q5296214) | [Donka Hospital](https://en.wikipedia.org/wiki/Donka_Hospital) |
| `ekvatorialguineas-nationella-universitet` | Afrika | [Q3291919](https://www.wikidata.org/wiki/Q3291919) | [National University of Equatorial Guinea](https://en.wikipedia.org/wiki/National_University_of_Equatorial_Guinea) |
| `farim-grundas` | Afrika | [Q1022984](https://www.wikidata.org/wiki/Q1022984) | [Farim](https://en.wikipedia.org/wiki/Farim) |
| `fazao-mafakassa-nationalpark` | Afrika | [Q144029](https://www.wikidata.org/wiki/Q144029) | [Fazao Malfakassa National Park](https://en.wikipedia.org/wiki/Fazao_Malfakassa_National_Park) |
| `forsta-afrikanska-mastarskapet-i-fotboll` | Afrika | [Q389642](https://www.wikidata.org/wiki/Q389642) | [1957 African Cup of Nations](https://en.wikipedia.org/wiki/1957_African_Cup_of_Nations) |
| `gitega-grundas` | Afrika | [Q167551](https://www.wikidata.org/wiki/Q167551) | [Gitega](https://en.wikipedia.org/wiki/Gitega) |
| `gola-nationalpark` | Afrika | [Q1512159](https://www.wikidata.org/wiki/Q1512159) | [Gola Rainforest National Park](https://en.wikipedia.org/wiki/Gola_Rainforest_National_Park) |
| `grand-bassam-varldsarv` | Afrika | [Q17990623](https://www.wikidata.org/wiki/Q17990623) | [Historic Town of Grand-Bassam](https://en.wikipedia.org/wiki/Historic_Town_of_Grand-Bassam) |
| `jubas-fotbollsstadion` | Afrika | [Q2718479](https://www.wikidata.org/wiki/Q2718479) | [Juba National Stadium](https://en.wikipedia.org/wiki/Juba_National_Stadium) |
| `katedralen-i-lome` | Afrika | [Q766138](https://www.wikidata.org/wiki/Q766138) | [Sacred Heart Cathedral, Lomé](https://en.wikipedia.org/wiki/Sacred_Heart_Cathedral,_Lom%C3%A9) |
| `katedralen-i-victoria` | Afrika | [Q16507143](https://www.wikidata.org/wiki/Q16507143) | [Immaculate Conception Cathedral, Seychelles](https://en.wikipedia.org/wiki/Immaculate_Conception_Cathedral,_Seychelles) |
| `komorernas-universitet` | Afrika | [Q3551727](https://www.wikidata.org/wiki/Q3551727) | [University of the Comoros](https://en.wikipedia.org/wiki/University_of_the_Comoros) |
| `koutammakou-varldsarv` | Afrika | [Q508040](https://www.wikidata.org/wiki/Q508040) | [Koutammakou](https://en.wikipedia.org/wiki/Koutammakou) |
| `lesothos-nationella-universitet` | Afrika | [Q1410332](https://www.wikidata.org/wiki/Q1410332) | [National University of Lesotho](https://en.wikipedia.org/wiki/National_University_of_Lesotho) |
| `madagaskar-bildas-1960` | Afrika | [Q1019](https://www.wikidata.org/wiki/Q1019) | [Madagascar](https://en.wikipedia.org/wiki/Madagascar) |
| `manovo-gounda-varldsarv` | Afrika | [Q503835](https://www.wikidata.org/wiki/Q503835) | [Manovo-Gounda St. Floris National Park](https://en.wikipedia.org/wiki/Manovo-Gounda_St._Floris_National_Park) |
| `monte-alen-nationalpark` | Afrika | [Q6904640](https://www.wikidata.org/wiki/Q6904640) | [Monte Alén National Park](https://en.wikipedia.org/wiki/Monte_Al%C3%A9n_National_Park) |
| `museu-da-tabanka` | Afrika | [Q2686462](https://www.wikidata.org/wiki/Q2686462) | [Museu da Tabanca](https://en.wikipedia.org/wiki/Museu_da_Tabanca) |
| `nationalbiblioteket-bissau` | Afrika | [Q1665221](https://www.wikidata.org/wiki/Q1665221) | [National Library of Guinea-Bissau](https://en.wikipedia.org/wiki/National_Library_of_Guinea-Bissau) |
| `nationalmuseet-i-gitega` | Afrika | [Q2688645](https://www.wikidata.org/wiki/Q2688645) | [National Museum of Gitega](https://en.wikipedia.org/wiki/National_Museum_of_Gitega) |
| `odzala-nationalpark` | Afrika | [Q263883](https://www.wikidata.org/wiki/Q263883) | [Odzala-Kokoua National Park](https://en.wikipedia.org/wiki/Odzala-Kokoua_National_Park) |
| `rivoniarattegangen` | Afrika | [Q1639868](https://www.wikidata.org/wiki/Q1639868) | [Rivonia Trial](https://en.wikipedia.org/wiki/Rivonia_Trial) |
| `rosenkyrkan-cidade-velha` | Afrika | [Q28921361](https://www.wikidata.org/wiki/Q28921361) | [Nossa Senhora do Rosário church (Cidade Velha)](https://en.wikipedia.org/wiki/Nossa_Senhora_do_Ros%C3%A1rio_church_(Cidade_Velha)) |
| `ruvubu-nationalpark` | Afrika | [Q3695993](https://www.wikidata.org/wiki/Q3695993) | [Ruvubu National Park](https://en.wikipedia.org/wiki/Ruvubu_National_Park) |
| `sainte-anne-marinpark` | Afrika | [Q965672](https://www.wikidata.org/wiki/Q965672) | [Sainte Anne Marine National Park](https://en.wikipedia.org/wiki/Sainte_Anne_Marine_National_Park) |
| `sehlabathebe-nationalpark` | Afrika | [Q284817](https://www.wikidata.org/wiki/Q284817) | [Sehlabathebe National Park](https://en.wikipedia.org/wiki/Sehlabathebe_National_Park) |
| `seychellerna-bildas-1976` | Afrika | [Q1042](https://www.wikidata.org/wiki/Q1042) | [Seychelles](https://en.wikipedia.org/wiki/Seychelles) |
| `sharpevillemassakern` | Afrika | [Q518753](https://www.wikidata.org/wiki/Q518753) | [Sharpeville massacre](https://en.wikipedia.org/wiki/Sharpeville_massacre) |
| `sjukhuset-i-lambarene` | Afrika | [Q1751117](https://www.wikidata.org/wiki/Q1751117) | [Hôpital Albert Schweitzer](https://en.wikipedia.org/wiki/H%C3%B4pital_Albert_Schweitzer) |
| `somalias-nationalteater` | Afrika | [Q17068907](https://www.wikidata.org/wiki/Q17068907) | [National Theatre of Somalia](https://en.wikipedia.org/wiki/National_Theatre_of_Somalia) |
| `staden-djibouti` | Afrika | [Q3604](https://www.wikidata.org/wiki/Q3604) | [Djibouti City](https://en.wikipedia.org/wiki/Djibouti_City) |
| `staden-juba` | Afrika | [Q1947](https://www.wikidata.org/wiki/Q1947) | [Juba](https://en.wikipedia.org/wiki/Juba) |
| `staden-libreville` | Afrika | [Q3825](https://www.wikidata.org/wiki/Q3825) | [Libreville](https://en.wikipedia.org/wiki/Libreville) |
| `staden-malabo` | Afrika | [Q3818](https://www.wikidata.org/wiki/Q3818) | [Malabo](https://en.wikipedia.org/wiki/Malabo) |
| `staden-maseru` | Afrika | [Q3909](https://www.wikidata.org/wiki/Q3909) | [Maseru](https://en.wikipedia.org/wiki/Maseru) |
| `staden-mbabane` | Afrika | [Q3904](https://www.wikidata.org/wiki/Q3904) | [Mbabane](https://en.wikipedia.org/wiki/Mbabane) |
| `staden-mutsamudu` | Afrika | [Q691016](https://www.wikidata.org/wiki/Q691016) | [Mutsamudu](https://en.wikipedia.org/wiki/Mutsamudu) |
| `staden-sao-tome` | Afrika | [Q3932](https://www.wikidata.org/wiki/Q3932) | [São Tomé](https://en.wikipedia.org/wiki/S%C3%A3o_Tom%C3%A9) |
| `sydafrikanska-unionen-bildas` | Afrika | [Q193619](https://www.wikidata.org/wiki/Q193619) | [Union of South Africa](https://en.wikipedia.org/wiki/Union_of_South_Africa) |
| `tai-nationalpark` | Afrika | [Q328577](https://www.wikidata.org/wiki/Q328577) | [Taï National Park](https://en.wikipedia.org/wiki/Ta%C3%AF_National_Park) |
| `universitetet-i-bangui` | Afrika | [Q1638914](https://www.wikidata.org/wiki/Q1638914) | [University of Bangui](https://en.wikipedia.org/wiki/University_of_Bangui) |
| `universitetet-i-djibouti` | Afrika | [Q3551582](https://www.wikidata.org/wiki/Q3551582) | [University of Djibouti](https://en.wikipedia.org/wiki/University_of_Djibouti) |
| `universitetet-i-eswatini` | Afrika | [Q1570483](https://www.wikidata.org/wiki/Q1570483) | [University of Eswatini](https://en.wikipedia.org/wiki/University_of_Eswatini) |
| `zambia-bildas-1964` | Afrika | [Q953](https://www.wikidata.org/wiki/Q953) | [Zambia](https://en.wikipedia.org/wiki/Zambia) |
| `bibi-khanym-moskeen-i-samarkand` | Asien | [Q679218](https://www.wikidata.org/wiki/Q679218) | [Bibi-Khanym Mosque](https://en.wikipedia.org/wiki/Bibi-Khanym_Mosque) |
| `forsta-asiatiska-spelen-1951` | Asien | [Q29267](https://www.wikidata.org/wiki/Q29267) | [1951 Asian Games](https://en.wikipedia.org/wiki/1951_Asian_Games) |
| `forsta-damfotbolls-vm-1991` | Asien | [Q459419](https://www.wikidata.org/wiki/Q459419) | [1991 FIFA Women's World Cup](https://en.wikipedia.org/wiki/1991_FIFA_Women's_World_Cup) |
| `joseon-grundas` | Asien | [Q28179](https://www.wikidata.org/wiki/Q28179) | [Joseon](https://en.wikipedia.org/wiki/Joseon) |
| `olympiska-spelen-i-peking-2008` | Asien | [Q8567](https://www.wikidata.org/wiki/Q8567) | [2008 Summer Olympics](https://en.wikipedia.org/wiki/2008_Summer_Olympics) |
| `olympiska-spelen-i-seoul-1988` | Asien | [Q8470](https://www.wikidata.org/wiki/Q8470) | [1988 Summer Olympics](https://en.wikipedia.org/wiki/1988_Summer_Olympics) |

## Avvikelser

### Källorna skiljer sig: anteckning skriven, nivån inte höjd

| Händelse | Vår uppgift | Den andra källan |
| --- | --- | --- |
| `basra-grundas-636` | 636 (Wikipedia) | Wikidata [Q48195](https://www.wikidata.org/wiki/Q48195): 638 |
| `lan-xang-grundas-1353` | 1353 (Wikipedia) | Wikidata [Q853477](https://www.wikidata.org/wiki/Q853477): 1354 (befintlig anteckning utökad och märkt som oenighet) |
| `studio-misr-invigs-1935` | Giza (Wikipedia) | Wikidata [Q3501076](https://www.wikidata.org/wiki/Q3501076): säte och grundplats Kairo (rättat vid sammanslagningen med main; först höjd) |
| `lagoas-de-cufada-naturpark` | 1 augusti 2000 (Wikidata) | Wikipedia [Lagoas Cufada Natural Park](https://en.wikipedia.org/wiki/Lagoas_Cufada_Natural_Park): 1 december 2000 |

### Avvikelser som inte fick någon ny anteckning (händelsen har redan en anteckning om dateringen eller platsen)

| Händelse | Vår uppgift | Den andra källan |
| --- | --- | --- |
| `kyrene-grundas` | cirka 631 f.Kr. | Wikidata [Q44112](https://www.wikidata.org/wiki/Q44112): 630 f.Kr. |
| `kalinga-erovras` | omkring 261 f.Kr. | Wikidata [Q714557](https://www.wikidata.org/wiki/Q714557) (Kalinga War): 262 f.Kr. Anteckningen säger att händelsen saknar Wikidata-post; posten finns. |
| `eridu-grundas` | cirka 5400 f.Kr. | Wikidata [Q210065](https://www.wikidata.org/wiki/Q210065): 4901 f.Kr. |
| `badarikulturen` | slut cirka 4000 f.Kr. | Wikidata [Q798844](https://www.wikidata.org/wiki/Q798844): slut 3801 f.Kr. |
| `slaget-vid-ankara-1402` | 20 juli 1402 | Wikipedia [Battle of Ankara](https://en.wikipedia.org/wiki/Battle_of_Ankara): 28 juli 1402 |
| `giyantifordraget-1755` | punkt 110,95° O, 7,60° S | Wikidata [Q2978493](https://www.wikidata.org/wiki/Q2978493): 109,46° O, 7,56° S |
| `irakkriget`, `andra-kongokriget`, `forsta-slaget-vid-panipat`, `generalskuppen-1961`, `biafrakriget` | år och plats stämmer | Anteckningen beskriver redan en skillnad i dag eller kalender mellan källorna; inte höjda |

### Olika definition, ingen oenighet (inte höjda)

Wikidata-posten gäller något annat än själva händelsen, till exempel hela riket i stället för grundandet (`mamlukerna-tar-makten-i-egypten-1250`, `vijayanagarariket-grundas`, `rifrepubliken-utropas`, `kubariket-enas-ca-1625`), jordbävningens centrum på Kreta i stället för skadorna i Alexandria (`tsunamin-365-alexandria`, `jordbavningen-1303-alexandria`), dagens plats för något som flyttats (`tata-institutet-grundas-1945`: grundat i Bangalore, Wikidata anger Mumbai; `rosettastenen-hittas`, `jikji`, `david-vaserna-1351`: var föremålet finns i dag), eller båda mongoliska invasionerna av Japan (`mongolerna-landar-pa-tsushima-1274`).

## Misstänkta fel att titta på (inte ändrade här)

- `khediveoperan-i-kairo`: fältet `wikidata` pekar på [Q597617](https://www.wikidata.org/wiki/Q597617), det nya operahuset i Kairo från 1988, inte Khediveoperan från 1869.
- `albert-nationalparken-1925` och `albert-nationalpark-1925` är samma händelse två gånger.
- `sehlabathebe-nationalpark`: `edtf` är `1969-01-01` men `precision` 9 (år); Wikipedia anger 8 maj 1969. Året stämmer, men dagen i `edtf` ser ut att komma från ett årtal i Wikidata.
- `lagoas-de-cufada-naturpark`: dagen 1 augusti 2000 kan på samma sätt komma från Wikidata; Wikipedia anger 1 december 2000.
- `malawi-adventist-university`: Wikipedias koordinatmall saknar S (ger 13,95° N), vår punkt 13,95° S är rimlig; inte höjd.
