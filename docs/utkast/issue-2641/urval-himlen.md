# Himlen: förslag på urval och källplan (#2641, del av #479)

**Status:** FÖRSLAG till DasKrokodil. Inget är skrivet i data/, och filen läses inte av appen. Gjord av Claude Code 2026-12-11.

## Kort sammanfattning

- **30 kandidater** (förmörkelser, kometer, supernovor, meteoriter och en venuspassage) från **fem världsdelar**, med ett förslag på **första batch om 14**. Issuet ber om cirka 10. Jag föreslår 14 så att alla fem världsdelar och alla fyra sorters fenomen kommer med.
- **Källsökningen i #2640 är gjord som en del av urvalet.** Jag öppnade själv NASA:s förmörkelsekataloger (Fred Espenak, NASA/GSFC), NASA:s venuspassagekatalog, JPL:s databaser för småkroppar och eldklot, NASA-sidor om Halleys komet, Krabbnebulosan och Tunguska samt Chandras sidor om supernovaresterna. Alla är fria att använda (NASA anger att materialet inte är upphovsrättsskyddat; Chandra hävdar ingen upphovsrätt). Licens per källa står i källtabellen.
- **Två sorters källor per händelse.** Varje rad har en astronomisk källa (beräkning eller modern identifiering) och en historisk källa (vem som såg det, var). Där en av dem saknas står det i tabellen.
- **Där källorna skiljer sig** står det öppet. De viktigaste: Caesars komet (Wikidata ger 43 f.Kr. enligt vår regel, Wikipedia och JPL 44 f.Kr.), Columbus månförmörkelse (29 februari eller 1 mars 1504), supernovan 1054 (femte eller sjunde månmånaden i de kinesiska källorna) och stora kometen 1577 (första iakttagelse 1 eller 13 november).
- **Wikidatas koordinat för en förmörkelse är inte platsen där någon såg den.** Den är punkten för största förmörkelse (jag jämförde med NASA-katalogen för 1806 och 1882, där de stämmer, och för 1879, där ett av Wikidatas två värden stämmer). Ofta ligger den i ett hav. Förslaget sätter i stället händelsen där vittnet fanns, med en koordinat från ortens egen Wikidata-post.
- Sex befintliga händelser tas med i temat utan nytt arbete (se "Finns redan"). Två kandidater tangerar befintliga slag (Hastings och Isandlwana).

## Hur tabellen ska läsas

- **År** står som astronomiskt år (0 = 1 f.Kr.). 1 är tillagt på år före vår tideräkning vid läsningen ur Wikidata.
- **Prec.** är Wikidatas precision: 11 = dag, 10 = månad, 9 = år.
- **Koordinat** är den föreslagna punkten för händelsen, tagen ur ortens Wikidata-post (Q-id i källtabellen längre ner). Står det "regionnivå" är platsen inte säker på orten, bara i området.
- **Kategori:** `rymden` för alla, enligt #479.
- **Datum före 15 oktober 1582** är julianska. NASA:s katalog anger också julianska datum före det. Krönikors egna kalendrar (månmånader, hidjra) är inte omräknade av mig; där en öppnad källa har räknat om står det.

## Källorna (källsökningen i #2640)

Öppnade 2026-12-11. Inget är kopierat; allt ska skrivas med egna ord.

| Källa | Vad den bär | Licens | Används för |
|---|---|---|---|
| NASA, Fred Espenak: [Solar Eclipses of Historical Interest](https://eclipse.gsfc.nasa.gov/SEhistory/SEhistory.html) | Datum, typ, saros och längsta förmörkelse för historiskt kända solförmörkelser, med citat ur källorna | Inte upphovsrättsskyddat enligt [NASA:s villkor för sajten](https://eclipse.gsfc.nasa.gov/SEpubs/copyright.html). Krediteras "courtesy of Fred Espenak, NASA/Goddard Space Flight Center, from eclipse.gsfc.nasa.gov" | Nr 1, 2, 6, 16, 19, 21, 25, 26 |
| NASA, Fred Espenak: [Lunar Eclipses of Historical Interest](https://eclipse.gsfc.nasa.gov/LEhistory/LEhistory.html) | Samma för månförmörkelser | Som ovan | Nr 12 |
| NASA, Fred Espenak: [Solförmörkelser 1801–1900](https://eclipse.gsfc.nasa.gov/SEcat5/SE1801-1900.html) (Five Millennium Catalog) | Tid, typ och punkt för största förmörkelse | Som ovan | Nr 19, 21, 22 |
| NASA, Fred Espenak: [Venuspassager, katalog](https://eclipse.gsfc.nasa.gov/transit/catalog/VenusCatalog.html) | Passagen 3 juni 1769 med kontakttider (UT) | Som ovan | Nr 18 |
| NASA/JPL: [Small-Body Database API](https://ssd-api.jpl.nasa.gov/sbdb.api) | Banor och observationsspann för 1P/Halley, C/1577 V1, C/1910 A1 och C/−43 K1; upptäckt 1758-12-25 av Palitzsch | NASA/JPL, inte upphovsrättsskyddat (NASA:s riktlinjer) | Nr 5, 14, 17, 23 |
| NASA/JPL: [Fireball Data API](https://ssd-api.jpl.nasa.gov/fireball.api) | Eldklotet 2013-02-15 03:20:26 UT, 54,8° N 61,1° O | Som ovan | Nr 30 |
| NASA Science: [1P/Halley](https://science.nasa.gov/solar-system/comets/1p-halley/) | Halleys förutsägelse av återkomsten 1758, Bayeuxtapeten 1066, närmaste passagen 837 | NASA, enligt [NASA:s riktlinjer för media](https://www.nasa.gov/nasa-brand-center/images-and-media/) | Nr 3, 4, 9, 17 |
| NASA Science (Hubble): [Messier 1](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-1/) | Kinesiska astronomer såg en gäststjärna 1054 som syntes i dagsljus i nästan en månad | Text NASA; bilden har egna krediter och ska inte användas utan kontroll | Nr 8 |
| NASA: [115 Years Ago: The Tunguska Asteroid Impact Event](https://www.nasa.gov/history/115-years-ago-the-tunguska-asteroid-impact-event/) (John Uri, 2023) | 30 juni 1908, ögonvittnen, första expeditionen 1927 | NASA | Nr 24 |
| Chandra (NASA/SAO): [SN 1006](https://chandra.harvard.edu/photo/2013/sn1006/), [Tychos supernovarest](https://chandra.harvard.edu/photo/2011/tycho2/), [Keplers supernovarest](https://chandra.harvard.edu/photo/2013/kepler/) | Modern identifiering av resterna efter 1006, 1572 och 1604 | "No claim to copyright" för Chandras eget material ([villkor](https://chandra.harvard.edu/photo/image_use.html)); bilder med annan data har egna villkor | Nr 7, 13, 15 |
| Wikidata, `Special:EntityData` | Datum, precision, koordinat för händelser och orter | CC0 | Alla rader med Q-id |
| Engelska Wikipedia (`action=raw`) | Vem som såg vad och var, sammanfattat ur sekundärlitteratur | CC BY-SA 4.0, bara egna sammanfattningar | Alla rader |
| Wikisource: [Anglosaxiska krönikan, Giles utgåva, s. 137](https://en.wikisource.org/wiki/Page:The_Anglo-Saxon_Chronicle_(Giles).djvu/155) och [s. 138](https://en.wikisource.org/wiki/Page:The_Anglo-Saxon_Chronicle_(Giles).djvu/156) | Årsnotisen 1066: tecknet sågs "över hela England", först kvällen före Litania major, i sju nätter | Public domain | Nr 9 |
| Wikisource: [Song shi, bok 56](https://zh.wikisource.org/wiki/宋史/卷056), avsnittet 客星 | Notisen för Zhihe år 1, femte månaden, dagen jichou: gäststjärnan sydost om Tianguan, syntes drygt ett år | Originalet är public domain; den moderna transkriptionen kopieras inte (som i #2640) | Nr 8 |

**Kunde inte öppnas:** Meteoritical Bulletin Database (LPI) gav 403 (Cloudflare) och NASA:s datamängd "Meteorite Landings" på data.nasa.gov gav 404. Meteoriterna (nr 10, 11, 27, 28, 29) har därför ingen astronomisk katalogkälla öppnad, bara Wikidata och Wikipedia. Wikidatas `wbsearchentities` gav 429; Q-id hittades i stället via `Special:ItemByTitle/enwiki/…`.

**Skuggband:** NASA:s bantabeller (som den för 1919 i #2640) finns för flera förmörkelser i tabellen ("Link to Path Table" på historiksidan). Jag har inte hämtat fler. Förslaget är punkter i batch 1 (se fråga 3).

## Kandidaterna (30)

| Nr | Namn | Wikidata | År enligt Wikidata | Prec. | Koordinat [lon, lat] | Världsdel | Status | Batch 1 |
|---:|---|---|---|---|---|---|---|:-:|
| 1 | Assyriska solförmörkelsen (Bur-Sagale), [en.wp](https://en.wikipedia.org/wiki/Assyrian_eclipse) | Q1571353 | −762-06-15 | 11 | [43.263, 35.457] Assur | Asien | ny | ✓ |
| 2 | Thales förmörkelse, [en.wp](https://en.wikipedia.org/wiki/Eclipse_of_Thales) | Q537110 | −584-05-28 | 11 | – (platsen anges inte av Herodotos) | Asien | ny | |
| 3 | Halleys komet i Kina 240 f.Kr. (Shiji), [en.wp](https://en.wikipedia.org/wiki/Halley%27s_Comet) | Q23054 | −239 (P575) | 9 | – (ort anges inte) | Asien | ny | |
| 4 | Halleys komet i Babylon 164 f.Kr. | Q23054 | −163 (P575) | 9 | [44.421, 32.542] Babylon | Asien | ny | ✓ |
| 5 | Caesars komet, [en.wp](https://en.wikipedia.org/wiki/Caesar%27s_Comet) | Q1247098 | −42-05-18 (P575 −0043). **Källorna skiljer sig**, se nedan | 11 | [12.483, 41.893] Rom | Europa | ny | |
| 6 | Solförmörkelsen när Muhammeds son Ibrahim dog, [en.wp](https://en.wikipedia.org/wiki/Muhammad%27s_eclipse) | Q56370564 | 632-01-27 | 11 | [39.61, 24.47] Medina | Asien | ny | |
| 7 | Supernovan 1006 ses i Egypten, [en.wp](https://en.wikipedia.org/wiki/SN_1006) | Q934700 | 1006 (P575) | 9 | [31.238, 30.005] Fustat, regionnivå | Afrika | ny | ✓ |
| 8 | Gäststjärnan 1054 (Krabbnebulosans supernova), [en.wp](https://en.wikipedia.org/wiki/SN_1054) | Q32037 | 1054 (P575) | 9 | [114.345, 34.795] Kaifeng, regionnivå | Asien | ny | ✓ |
| 9 | Halleys komet över England 1066 | Q23054 (kometen; uppenbarelsen har ingen egen post) | – | – | [−0.133, 51.499] Westminster, regionnivå | Europa | ny. Tangerar `slaget-vid-hastings` | ✓ |
| 10 | Meteoriten i Nōgata, [en.wp](https://en.wikipedia.org/wiki/N%C5%8Dgata_meteorite) | Q1995438 | 861 (P585) | 9 | [130.732, 33.742] | Asien | ny | |
| 11 | Meteoriten i Ensisheim, [en.wp](https://en.wikipedia.org/wiki/Ensisheim_meteorite) | Q1344365 | 1492-11-07 | 11 | [7.376, 47.853] | Europa | ny | |
| 12 | Columbus månförmörkelse på Jamaica, [en.wp](https://en.wikipedia.org/wiki/March_1504_lunar_eclipse) | Q6756695 | 1504-03-01 | 11 | [−77.202, 18.435] Saint Ann's Bay, regionnivå (orten är inte belagd, se nedan) | Amerika | ny | ✓ |
| 13 | Tycho Brahe ser den nya stjärnan vid Herrevad, [en.wp](https://en.wikipedia.org/wiki/SN_1572) | Q554280 | 1572-11-11 (P575) | 11 | [13.232, 56.088] Herrevads kloster | Europa | ny | ✓ |
| 14 | Stora kometen 1577 ses från observatoriet i Istanbul, [en.wp](https://en.wikipedia.org/wiki/Great_Comet_of_1577) | Q1194959 | 1577 (P585) | 9 | [28.983, 41.03] Taqi al-Dins observatorium | Europa (Istanbuls europeiska sida) | ny | ✓ |
| 15 | Keplers supernova 1604, [en.wp](https://en.wikipedia.org/wiki/Kepler%27s_Supernova) | Q320670 | 1604-10-08 (P575) | 11 | [14.421, 50.087] Prag | Europa | ny | |
| 16 | Halleys förmörkelse över London, [en.wp](https://en.wikipedia.org/wiki/Solar_eclipse_of_May_3,_1715) | Q7556539 | 1715-05-03 | 11 | [−0.128, 51.507] London | Europa | ny | |
| 17 | Palitzsch hittar Halleys komet på juldagen 1758 | Q23054 | 1758-12-25 (P575) | 11 | [13.738, 51.049] Dresden (Prohlis), regionnivå | Europa | ny | |
| 18 | Venuspassagen 1769 observeras på Tahiti, [en.wp](https://en.wikipedia.org/wiki/1769_transit_of_Venus_observed_from_Tahiti) | Q4553059 | 1769-06-03 till 1769-06-04 (P580/P582) | 11 | [−149.494, −17.496] Point Venus | Oceanien | ny | ✓ |
| 19 | Tenskwatawas förmörkelse, [en.wp](https://en.wikipedia.org/wiki/Solar_eclipse_of_June_16,_1806) | Q7556427 | 1806-06-16 | 11 | [−84.628, 40.102] Greenville, Ohio, regionnivå | Amerika | ny | ✓ |
| 20 | Leoniderna 1833, "året då stjärnorna föll", [en.wp](https://en.wikipedia.org/wiki/Leonids) | Q189698 (meteorskuren, inget datum) | – | – | – (prärien; ingen punkt belagd) | Amerika | ny | |
| 21 | Solförmörkelsen under slaget vid Isandlwana, [en.wp](https://en.wikipedia.org/wiki/Battle_of_Isandlwana) | Q7556351 | 1879-01-22 | 11 | [30.653, −28.359] Isandlwana | Afrika | ny. Tangerar `slaget-vid-isandlwana` | |
| 22 | Förmörkelsen i Sohag och kometen som bara syntes då, [en.wp](https://en.wikipedia.org/wiki/X/1882_K1_(Tewfik)) | Q7556514 (kometen: Q2377304) | 1882-05-17 | 11 | [31.692, 26.561] Sohag | Afrika | ny | ✓ |
| 23 | Stora januarikometen 1910 ses i Transvaal, [en.wp](https://en.wikipedia.org/wiki/Great_January_Comet_of_1910) | Q1472640 | 1910-01-12 (P575) | 11 | [28.074, −26.184] Transvaalobservatoriet (Union Observatory) | Afrika | ny | |
| 24 | Tunguskaexplosionen, [en.wp](https://en.wikipedia.org/wiki/Tunguska_event) | Q125953 | 1908-06-30 | 11 | [101.95, 60.917] | Asien | ny | ✓ |
| 25 | Eddingtons förmörkelse på Príncipe, [en.wp](https://en.wikipedia.org/wiki/Eddington_experiment) | Q65041294 (förmörkelsen: Q2035756) | 1919-05-29 | 11 | [7.4, 1.617] Príncipe | Afrika | ny | ✓ |
| 26 | Samma förmörkelse i Sobral, Brasilien | Q65041294 | 1919-05-29 | 11 | [−40.344, −3.686] Sobral | Amerika | ny | |
| 27 | Meteoritregnet i Sichote-Alin, [en.wp](https://en.wikipedia.org/wiki/Sikhote-Alin_meteorite) | Q652204 | 1947 (P575) | 9 | [134.653, 46.16] | Asien | ny | |
| 28 | Allendemeteoriten faller i Chihuahua, [en.wp](https://en.wikipedia.org/wiki/Allende_meteorite) | Q1930079 | 1969 | 9 | [−105.317, 26.967] | Amerika | ny | |
| 29 | Murchisonmeteoriten faller i Victoria, [en.wp](https://en.wikipedia.org/wiki/Murchison_meteorite) | Q1164183 | 1969 (P575) | 9 | [145.2, −36.617] | Oceanien | ny | ✓ |
| 30 | Meteoren över Tjeljabinsk, [en.wp](https://en.wikipedia.org/wiki/Chelyabinsk_meteor) | Q4661508 | 2013-02-15 | 11 | [61.38, 55.155] Tjeljabinsk (JPL: 61,1° O, 54,8° N) | Asien | ny | |

**Batch 1 (14):** nr 1, 4, 7, 8, 9, 12, 13, 14, 18, 19, 22, 24, 25 och 29. Fem förmörkelser och en venuspassage, fyra kometer (räknat med kometen i Sohag), tre supernovor och två nedslag.

| Världsdel | Batch 1 | Alla 30 |
|---|---:|---:|
| Asien | 4 | 10 |
| Afrika | 3 | 5 |
| Europa | 3 | 8 |
| Amerika | 2 | 5 |
| Oceanien | 2 | 2 |

### Finns redan (tas med i temat utan nytt arbete)

| Händelse | id | År | Nivå |
|---|---|---|---|
| Kinesiska astronomer ser en gäststjärna (SN 185) | `gaststjarnan-sn-185` | 185–186 | source-checked |
| Kung Mongkut förutsäger solförmörkelsen 1868 | `mongkut-forutsager-solformorkelsen-1868` | 1868 | source-checked |
| John Tebbutt upptäcker den stora kometen 1861 | `tebbutts-komet-1861` | 1861 | source-checked |
| Venuspassagen 1761 i Tobolsk, 1874 från Asien och från Afrika | `venuspassagen-1761-i-tobolsk`, `venuspassagen-1874-i-asien`, `venuspassagen-1874-i-afrika` | 1761, 1874 | source-checked |

Dessutom finns `janssen-ser-heliumlinjen-i-guntur` (1868), `gill-fotograferar-kometen-1882` och `herschel-kartlagger-sodra-himlen-1834` (där Halleys återkomst 1835 nämns) i `vetenskap` och `rymden`. Kaali, Morasko, Boxhole och Henbury är nedslag utan vittnen och hör inte till temat om det som människor såg.

## Två källor per kandidat

"Astronomisk" är beräkning, katalog eller modern identifiering. "Historisk" är vem som såg och var.

| Nr | Astronomisk källa | Historisk källa (vem, var) | Att skriva öppet |
|---:|---|---|---|
| 1 | NASA SEhistory: −0762 jun 15 (763 f.Kr.), total | Assyriska eponymlistor: året för Bur-Sagale, revolt i Assur, solen förmörkades i månaden Simanu (en.wp, NASA citerar) | Wikipedia säger också att förmörkelsen gick över Nineve. Var iakttagelsen gjordes står inte; regionnivå. |
| 2 | NASA SEhistory: −0584 maj 28 (585 f.Kr.), total | Herodotos, Historia I:74: slaget mellan meder och lyder avbröts, Thales hade förutsagt det (citat hos NASA) | **Omstridd.** Wikipedia: forskare tvivlar på berättelsen och andra datum har föreslagits. Herodotos nämner inte platsen. Wikidatas koordinat [−45, 38] ligger i Atlanten. |
| 3 | Wikidata P575; en.wp tabell (perihelium 30 mars, synlig maj–juni) | Shiji: en komet i öster som rörde sig norrut (en.wp) | Ort i Kina saknar källa. Med i temat först när en plats är belagd. |
| 4 | Wikidata P575; en.wp tabell (synlig oktober–november, perihelium "17 november?") | Två babyloniska lertavlor i British Museum, återfunna 1984; iakttagelsen daterad 22–28 september 164 f.Kr. i Babylon (en.wp, bildtext) | **Källorna skiljer sig** inom samma sida: tavlans september mot tabellens oktober–november. Skriv "hösten 164 f.Kr.". |
| 5 | JPL SBDB: C/−43 K1, observerad −43-05-30 till −43-07-23 (astronomiskt år −43 = 44 f.Kr.) | Rom: tolkades som tecken på att Caesar blivit gud; Kina: Chang'an (en.wp, Ramsey och Licht 1997) | **Källorna skiljer sig.** Wikidatas −0043 ger med vår regel 43 f.Kr.; JPL och Wikipedia säger 44 f.Kr. Troligen ett fel i Wikidata. Kinesiskt datum 18 maj (Ramsey och Licht) eller 30 maj (Wikipedias ingress). |
| 6 | NASA SEhistory: 0632 jan 27, ringformig | Ibn Kathir: Ibrahim dog och samma dag förmörkades solen; Muhammed sa att sol och måne inte förmörkas för någons död (en.wp) | Bara i sira och hadith. Wikidatas koordinat [70.5, 22.7] är inte Medina. Hidjradatumet (10 rabi al-awwal år 10) har jag inte räknat om. |
| 7 | Chandra: SN 1006, "ny stjärna" år 1006 som blev ljusare än Venus | Ali ibn Ridwan i Egypten; munkarna i Sankt Gallen (Annales Sangallenses maiores, [9.377, 47.423]); Ibn Sina i Iran; Song shi i Kina (en.wp) | Först sedd 15 april–1 maj (julianskt), Song shi 1 maj. Var i Egypten Ali ibn Ridwan såg den står inte; därför regionnivå vid Fustat. Hällristningar i Arizona och New Mexico är omstridda och nämns bara som "tolkas av vissa". |
| 8 | NASA (Hubble, M1): gäststjärnan 1054 blev Krabbnebulosan; synlig i dagsljus nästan en månad | Song shi bok 56 (öppnad): sydost om Tianguan, syntes drygt ett år. Song huiyao: Yang Weides rapport. Meigetsuki (Fujiwara no Teika, Japan). Ibn Butlan (en.wp) | **Källorna skiljer sig** i månad (femte i Song shi, sjunde i Song huiyao; Wikipedia kallar det ett fel i månmånaderna). Datum "cirka 4 juli 1054". Kaifeng som huvudstad, inte som säker observationsort. Hällmålningen vid Peñasco Blanco är omstridd. |
| 9 | en.wp tabell: perihelium 23 mars 1066, synlig 3 april–7 juni; NASA 1P/Halley (Bayeuxtapeten) | Anglosaxiska krönikan (Wikisource, öppnad): "över hela England", först kvällen före Litania major, i sju nätter; samma notis nämner Harold i Westminster vid påsk | Krönikan ger ingen observationsort (som #2640 skrev). Westminster är bara en regionpunkt. Bör kopplas till `slaget-vid-hastings` med en fun fact snarare än att upprepa slaget. |
| 10 | Wikidata (meteoritpost); Meteoritical Society godkände namnet 1979 (en.wp) | En pojke såg nedslaget 19 maj 861 och ledde andra till platsen; stenen förvaras i en shintohelgedom i Nōgata (en.wp) | Ingen katalogkälla öppnad (MetBull blockerad). "Äldsta kända iakttagna fall" står i en.wp som "believed to be", inte som fakta. |
| 11 | Wikidata | Eldklotet sågs på upp till 150 km avstånd; Sebastian Brants flygblad (en.wp) | Ingen katalogkälla öppnad. |
| 12 | NASA LEhistory: 1504 mar 01, total, "Columbus' Eclipse" | Columbus förutsade förmörkelsen för att få mat av invånarna på Jamaica (en.wp, två sidor) | **Källorna skiljer sig, förklarat:** Christopher Columbus-sidan säger 29 februari, förmörkelsesidan 1 mars (UT) och att den syntes kvällen 29 februari i Amerika. Saint Ann's Bay som plats står inte i någon öppnad källa; före bygget behövs en källa för var på Jamaica de låg. |
| 13 | Chandra: Tychos supernovarest, sedd från jorden 1572 | Tycho Brahe vid Herrevad natten 11 november 1572 (en.wp Herrevad Abbey); i Mingkina varnades Wanli-kejsaren (en.wp SN 1572) | En.wp SN 1572: stjärnan blossade upp strax efter 2 november. Wikidatas 11 november är Tychos datum, inte första iakttagelsen. |
| 14 | JPL SBDB: C/1577 V1, observerad 1577-11-13 till 1578-01-26 | Taqi al-Din i Istanbul (sultan Murad III såg det som ett dåligt omen); Tycho på Ven; först sedd i Peru 1 november; Japan 8 november (en.wp) | **Källorna skiljer sig:** JPL:s första observation 13 november mot Wikipedias 1 november (Peru). JPL:s spann är banans mätdata, inte första synen. |
| 15 | Chandra: Keplers supernovarest, sedd 1604 | Lodovico delle Colombe i norra Italien 9 oktober; Kepler i Prag från 17 oktober; även kinesiska, koreanska och arabiska uppgifter (en.wp) | **Källorna skiljer sig:** Wikidata 8 oktober, Wikipedia första europeiska iakttagelsen 9 oktober. |
| 16 | NASA SEhistory: 1715 maj 03, total, "Edmund Halley's Eclipse" | Halley förutsade banan, ritade en karta och såg förmörkelsen från London (en.wp) | Wikidatas koordinat [17.9, 59.4] ligger vid Stockholm och är inte London. |
| 17 | JPL SBDB: 1P/Halley upptäckt 1758-12-25 av Johann Georg Palitzsch; NASA 1P/Halley: Halley hade förutsagt återkomsten 1758 | Palitzsch, en bonde i Prohlis vid Dresden som läste astronomi på egen hand (en.wp) | Prohlis har ingen egen Wikidata-koordinat hämtad; Dresden som regionpunkt. |
| 18 | NASA venuspassagekatalog: 1769 jun 03, 19:15–01:35 UT | James Cook, Charles Green, Joseph Banks och Daniel Solander vid Fort Venus, Tahiti (en.wp, två sidor) | Wikidata anger 3–4 juni eftersom passagen pågick över midnatt UT. |
| 19 | NASA SEcat5: 1806 jun 16, total, 4 min 55 s; SEhistory "Tecumseh's Eclipse" | Tenskwatawa förutsade förmörkelsen och stärkte sin ställning mot Harrison (en.wp) | Var han var den dagen står inte; Greenville är där hans samfund låg i början av 1800-talet. NASA:s anteckning för 1806 handlar av misstag om Kepler. |
| 20 | Wikidata: meteorskuren kopplad till kometen Tempel–Tuttle (beskrivningen) | Lakotafolkets vinterräkningar: "året då stjärnorna föll", 12–13 november 1833 (en.wp Winter count, Leonids) | Ingen punkt och ingen astronomisk datumkälla öppnad. Smithsonians sida om vinterräkningarna är nere. |
| 21 | NASA SEhistory och SEcat5: 1879 jan 22, ringformig, "Zulu War Eclipse" | En brittisk officer såg lägret mörkna vid tretiden (en.wp Battle of Isandlwana) | Hur stor förmörkelsen var vid Isandlwana står inte i de öppnade källorna. Föreslås som rad i noten till `slaget-vid-isandlwana` eller en fun fact, inte en egen händelse. |
| 22 | NASA SEcat5: 1882 maj 17, total, 1 min 50 s | Arthur Schuster och M. Trépied i Sohag fotograferade en okänd komet nära solen; den sågs bara under förmörkelsen (en.wp, två sidor) | Kometens namn Tewfik efter khediven; det är ett tillnamn, inte en upptäckare. |
| 23 | JPL SBDB: C/1910 A1, observerad 1910-01-19 till 1910-04-11 | Diamantgruvarbetare i Transvaal före gryningen 12 januari; Robert Innes vid Transvaalobservatoriet 17 januari (en.wp) | **Källorna skiljer sig:** JPL:s första mätning 19 januari, Wikidata 12 januari. Gruvarbetarnas plats är inte känd; observatoriet är punkten. |
| 24 | NASA (Tunguska-artikeln): 30 juni 1908, en asteroid exploderade över Sibirien | Ögonvittnen i trakten såg ett eldklot och hörde en smäll; första expeditionen 1927 (NASA, en.wp) | Inga särskilda vittnen namngivna i de öppnade källorna. |
| 25 | NASA SEhistory: 1919 maj 29, total, 6 min 51 s, "Einstein's Eclipse" | Eddington och Cottingham på Príncipe (en.wp Eddington experiment) | Wikidatas koordinat för förmörkelsen [−16.7, 4.4] ligger i Atlanten. |
| 26 | Som 25 | Crommelin och Davidson från Greenwich i Sobral (en.wp) | Samma förmörkelse som 25. Se fråga 2. |
| 27 | Wikidata | Ögonvittnen såg ett eldklot ljusare än solen vid 10.30 den 12 februari 1947 (en.wp) | Ingen katalogkälla öppnad. |
| 28 | Wikidata | Eldklotet sågs 01.05 den 8 februari 1969 över Chihuahua; över 2 ton hittades (en.wp) | Ingen katalogkälla öppnad. |
| 29 | Wikidata | Fallet sågs 28 september 1969 nära Murchison, Victoria (en.wp) | Ingen katalogkälla öppnad. Påståendet om 7 miljarder år gamla korn ska inte med utan att den studien öppnas. |
| 30 | JPL Fireball API: 2013-02-15 03:20:26 UT | Ljuset sågs upp till 100 km bort, vittnen kände värme (en.wp) | Wikidatas punkt är staden, JPL:s är explosionen. Välj JPL:s punkt för nedslaget eller stadens för vittnena. |

## Reservlista (inte i tabellen)

Har en öppnad källa men får vänta: solförmörkelsen över England 1133 (NASA SEhistory, Anglosaxiska krönikan; Europa är redan stort), månförmörkelsen före Gaugamela (NASA LEhistory), "dubbla gryningen" i Bambuannalerna och den tidiga kinesiska förmörkelsen från Shang (bara NASA:s citat, ingen plats), SN 1181 (en.wp, ingen ort), stora kometerna 1680 (Kirch i Coburg), 1811 och 1843, solstormen 1859 (Carrington) och förmörkelsen 1878 i Nordamerika.

Utan öppnad källa för år och plats, därför bara som idéer: förmörkelser i afrikanska muntliga traditioner, polynesiska och aboriginska iakttagelser av kometer och nya stjärnor, och Halleys komet i Mayaområdet.

## Luckor

- **Oceanien** har bara två kandidater, båda sena (1769 och 1969). Ingen öppnad källa beskriver en iakttagelse före 1769. Det skrivs öppet i temat.
- **Meteoriterna** saknar katalogkälla. MetBull nås inte från molnet. Det kan hämtas hemifrån (`tools/hamta_lokalt.py`) om du vill ha den som andra källa.
- **Före 1000-talet** finns observationsplatserna sällan i källorna (240 f.Kr., Thales). De står kvar utan punkt.

## Källplan för bygget

1. Per händelse i `sources`: den astronomiska källan (NASA-katalogsidan, JPL eller Chandra) och den historiska (Wikisource eller engelska Wikipedia). Wikidata som tredje, för datum och koordinat. Högst `source-checked`; `two-sources` bara där NASA och den historiska källan är oberoende och stämmer på dag.
2. NASA:s förmörkelsesajt, JPL och Chandra är nya datakällor. De läggs i `data/sources.json` och README:ns licensavsnitt när du har godkänt dem (fråga 1).
3. Svenska skrivs och kontrolleras först. `en`, `de`, `es` och `fr` görs i samma pull request och ändrar aldrig fakta.
4. Bilder görs i ett eget steg. Bayeuxtapeten, Tychos stjärnkarta och NASA:s bilder har egna villkor och kontrolleras då.

## Frågor till DasKrokodil

1. **Godkänner du NASA:s förmörkelsesajt (Fred Espenak, NASA/GSFC), JPL:s databaser och Chandras sidor som nya källor?** *Rekommendation:* ja. NASA anger att materialet inte är upphovsrättsskyddat och ber bara om en kreditrad, och Chandra hävdar ingen upphovsrätt för eget material.
2. **Ett fenomen som sågs på flera håll: en händelse per vittne eller en per fenomen?** (Till exempel 1919 på Príncipe och i Sobral, eller supernovan 1006 i Egypten och Sankt Gallen.) *Rekommendation:* en händelse per vittne och plats, men bara en i batch 1. Det är så samtidigheten syns på globen, och fler vittnen kan läggas i senare batchar.
3. **Skuggband som linje eller område?** *Rekommendation:* bara punkter i batch 1. Skuggbandet för 1919 (NASA:s bantabell, se #2640) prövas i ett eget issue, eftersom det kräver ett beslut om lagertyp.
4. **Godkänner du batch 1 med 14 händelser i stället för cirka 10?** *Rekommendation:* ja. Med 14 kommer alla fem världsdelar och alla fyra sorters fenomen med, och det är under taket om 20.

**Rekommendation till DasKrokodil:** Godkänn NASA, JPL och Chandra som källor och batch 1 med 14 händelser som punkter, med en händelse per vittne och plats.
