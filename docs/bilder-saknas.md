# Händelser som saknar bild efter omgång 1 (#299)

Omgång 1 gav historiska bilder från Wikimedia Commons till krigens viktigaste händelse (`"top": true`) och till händelser som inte är krig eller slag. De här händelserna fick ingen bild, eftersom det inte fanns någon fri historisk bild som visar händelsen. De kan få en illustration i AI-omgången (märkt "Illustration", se [bildpromptar.md](bildpromptar.md)).

| Händelse (id) | Varför ingen bild |
|---|---|
| `slaget-vid-gaixia` | Ingen avbildning av slaget på Commons, bara en karta och porträtt av Xiang Yu där det är oklart vem som avbildas. |
| `qi-ger-upp-221-fkr` | Ingen avbildning av händelsen hittades. |
| `kalinga-erovras` | Bara kartor, nutida foton av monument vid Dhauli och en nutida relief (2024). Ingen historisk bild. |
| `sjoslaget-vid-noryang` | Wikidatas bild är en karta (CC BY-SA 3.0/GFDL). Ingen historisk avbildning av slaget hittades. |
| `eviansavtalen` | Wikidatas bild är ett nutida minnesmärke. Fotot av FLN:s delegation i Évian har en osäker licens på Commons (hämtat från en bildbyrå, "PD US not renewed"), så det användes inte. |
| `slaget-vid-nuuanu` | Bara ett nutida foto av klippan Nuʻuanu Pali. |
| `nanjing-blir-tianjing-1853` | Ingen bild av intagandet. Det finns väggmålningar från Taipingriket och en gravyr av HMS Hermes utanför Nanjing 1853, men de visar inte händelsen. |
| `bougainville-utropar-sjalvstandighet` | Bara kartor. |
| `sista-giljotinen` | Ingen fri bild av händelsen. |
| `upproret-i-goma-1998` | Bara kartor och foton från Goma 2013. |

**AI-omgången (2026-10-30):** `slaget-vid-gaixia`, `qi-ger-upp-221-fkr`, `sjoslaget-vid-noryang`, `kalinga-erovras`, `eviansavtalen`, `slaget-vid-nuuanu`, `sista-giljotinen`, `nanjing-blir-tianjing-1853`, `bougainville-utropar-sjalvstandighet` och `upproret-i-goma-1998` har fått illustrationer gjorda med promptarna i [bildpromptar-299.md](bildpromptar-299.md). Bougainville och Goma gjordes om utan flaggor, eftersom de första versionerna hade flaggor som inte stämde (en påhittad flagga för Bougainville och Rwandas flagga från 2001 i Goma 1998).

## Turerna och lektionerna (#1875): klart

Alla åtta tursteg har bild. De två som väntade på en AI-illustration, `al-bakri-beskriver-ghana` och `slaget-vid-tondibi`, har fått den (gjord av en människa i ChatGPT enligt [bilder-ai-illustrationer.md](bilder-ai-illustrationer.md), kontrollerat på `main` 2026-11-27). Promptarna ligger kvar i [bildpromptar-1875.md](bildpromptar-1875.md). Skälen till att ingen fri bild hittades står i den här filens historik (före 2026-11-27).

## Bilder att se över

Några händelser fick en bild som fungerar men som AI-omgången kan ersätta om Rikard vill:

- `ibn-battuta-resa`: en fantasiteckning av Ibn Battuta ur en egyptisk bok från 1961 (public domain enligt Commons). Bildtexten säger att den inte visar hur han såg ut.
- `muhammeds-forsta-uppenbarelse`: ett nutida foto av berget Jabal an-Nur (CC BY 2.0). Wikidatas bild användes inte, eftersom profeten aldrig avbildas.
- `nintendo`: Nintendos hanafuda-kort från 1926–1945, flera decennier efter grundandet 1889.
- `mexikos-grundlag-1917`, `haitis-sjalvstandighet` och `sjalvstandighetsforklaringen`: bilder av dokumentet, inte av händelsen.

## Andra världskriget i lektionen (#1874, 2026-11-20)

Alla tolv händelser i turen `andra-varldskriget` som saknade bild fick ett historiskt fotografi från Wikimedia Commons (public domain eller CC BY-SA 3.0 DE, filsidorna öppnade 2026-11-20). Ingen AI-illustration behövdes, och ingen prompt togs fram. Bilden ligger på händelsen (`images/events/<id>.webp`), så den syns i faktarutan som steget öppnar, i lektionen och på globen. Värda att se över:

- `auschwitz-befrias`: en hög glasögon i Auschwitz (Bundesarchiv, Bild 183-R69919, Zentralbild, CC BY-SA 3.0 DE). Bildarkivets text kallar högen vittnen om massmordet och daterar fotot till januari–februari 1945; bildtexten säger det och inget mer. Inga människor syns. Lärarfältet i lektionen säger att stegen visar bilder från Förintelsen och atombombningarna. Tre andra bilder valdes bort: fotot av fångar bakom taggtråd (licensen PD-Polish med okänd fotograf, och det visar offer), Stanisław Muchas foto av Birkenaus port (filsidan säger själv att rättigheterna är oklara) och en flygbild från februari 1945 (märkt PD-USGov men med en tysk stämpel, så licensen är osäker).
- `atombomberna-hiroshima-nagasaki`: atommolnen över båda städerna, fotograferade från amerikanska flygplan (PD-USGov-DOE). Inga skadade människor syns.
- `anfallet-pa-polen`: foto från ett tyskt propagandakompani (Bundesarchiv, PK 637), och bildtexten säger det. `frankrikes-fall`: Bundesarchiv, okänd fotograf; filsidan nämner inget propagandakompani, så bildtexten gör det inte heller.
- `slaget-om-storbritannien` och `andra-slaget-vid-el-alamein` (IWM): Commons-taggen är PD-UKGov, men filsidan citerar också IWM Non Commercial Licence. Motsägelsen står i källornas `note`, och bildtexten säger bara "public domain enligt Wikimedia Commons".

## Asien, omgång 2 (#773, 2026-11-20)

Sju händelser i Asien fick en riktig bild. Licensen kontrollerades i varje filsidas wikitext på Wikimedia Commons (öppnad med `action=raw`) och i Library of Congress katalogpost (`?fo=json`) 2026-11-20:

- `jikji`: två sidor ur boken, digitaliserade av Frankrikes nationalbibliotek (PD-scan).
- `tripitaka-koreana`: träblocken på hyllorna i Haeinsa, foto 2022 (CC0).
- `lothal`: bassängen som tolkas som en docka, foto 2012 (CC BY-SA 4.0). Bildtexten säger "kan ha varit en docka", som händelsens källa.
- `jarnpelaren-i-delhi`: pelaren i Qutbkomplexet, foto 2007 (CC BY-SA 3.0; filsidan erbjuder också GFDL och äldre CC BY-SA-versioner, och säger själv att filnamnet är felaktigt).
- `slaget-vid-issos`: Alexandermosaiken från Pompeji, omkring 100 f.Kr. Filsidan har mallen Licensed-PD: mosaiken är public domain och fotot har CC BY-SA 3.0, som vi anger. Bildtexten säger att mosaiken är romersk och gjord mer än 200 år efter slaget.
- `tiangong-kaiwu-1637`: illustrationen av vattendrivna stamphammare, fotograferad ur en engelsk översättning från 1966 (PD-Art, PD-old-100). Bildtexten säger det. Händelsen ligger i den fullt indenterade `data/handelser/1500-1799.json`, där `tools/bilder_in.py` inte hittar platsen, så `image` fylldes i för hand med verktygets `image_field`.
- `xinhairevolutionen`: kinesiskt färgträsnitt av stormningen av Nanjing, tryckt 1911–1915 (Library of Congress, "No known restrictions on publication"). Titeln är satt av biblioteket, och bildtexten säger att det är en samtida folklig bild, inte en ögonvittnesbild.

Andelen händelser med bild i Asien gick från 19 till 21 % (`python3 tools/tackning.py`).

Värda att se över: `tiangong-kaiwu-1637` (ett foto av en boksida, gråblå ton) och `slaget-vid-issos` (mosaiken visar Alexander och Dareios, men om den föreställer just Issos bygger på Commons namn).

**Licensen kontrollerad, men bilden kunde inte hämtas** (upload.wikimedia.org svarade 429 i mer än en timme 2026-11-20). De är förslag till nästa omgång, inte händelser utan fri bild, och behöver ingen AI-illustration:

| Händelse (id) | Fil på Commons och licens enligt filsidan |
|---|---|
| `slaget-vid-chosinreservoaren` | `Marines engage during the Korean War.jpg`, sergeant Frank C. Kerr, U.S. Marine Corps (PD-USGov-Military-Marines). Filsidan säger inte själv "Chosin", men källan är marinkårens sida med foton från Chosin och kategorin är Battle of Chosin Reservoir. |
| `egyptisk-hettitiska-fredsfordraget` | `Treaty of Kadesh.jpg`, den mindre lertavlan från Boğazköy i Istanbul (GFDL och CC BY 3.0, Iocanus 2009). |
| `incidenten-i-tonkinbukten` | `North Vietnamese P-4 under fire from USS Maddox (2 August 1964).jpg`, U.S. Navy USN 711524 (PD-USGov-Military-Navy). Originalet är bara 744 × 582 pixlar, så det måste skalas upp något. |
| `manilagaleonerna` | `GoodsManilaGalleonSanDiego.JPG`, varor från galeonerna i museet i Fuerte de San Diego i Acapulco, 2010 (GFDL och CC BY-SA, alla versioner). Boxerkodexens bild av en galeon vid Marianerna (PD) är bara 937 × 298 pixlar och valdes bort. |
| `gwanggaetostelen` | `Gwanggaeto Stele 1903.jpg` (foto publicerat 1903, PD-old-70-expired) eller `Haotai wang stele outside 2011 07 24.jpg` (licensen inte läst). Ett foto från 2023 (`Gwanggaeto Stele 1.jpg`, CC BY-SA 4.0) hämtades men valdes bort: stenen syns knappt bakom paviljongens glas. |

## Afrika, tidigmodern tid (#772, 2026-11-20)

Tolv händelser i Afrika 1501–1799 fick en bild från Wikimedia Commons (licensen kontrollerad i varje filsidas wikitext 2026-11-20): `agadez-mosken`, `fort-jesus-byggs`, `gondar-blir-etiopiens-huvudstad`, `harar-adals-huvudstad`, `rosettastenen-hittas` (nutida foton), `larda-i-timbuktu-sankore` (Fortiers vykort, början av 1900-talet), `tarikh-al-sudan` (handskriften i BnF), `nzinga-drottning-av-ndongo` (Devérias litografi, 1830-talet), `kapkolonin-1652` (Bells målning, före 1851), `freetown-grundas` (kopparstick 1803), `blabocken-utrotas` (plansch ur Buffons naturhistoria) och `rodriguessolitaren-dor-ut` (Leguat 1708). Fem bilder ligger hela på en bakgrund i bildens egen färg i stället för att beskäras till 4:3: Nzinga, blåbocken, solitären och Freetown på papperston och Rosettastenen på svart. Värda att se över:

- `kapkolonin-1652`: Charles Davidson Bells målning är en europeisk tolkning från 1800-talet, två sekel efter händelsen. Bildtexten säger att den inte är en samtida bild.
- `nzinga-drottning-av-ndongo`: en europeisk litografi gjord långt efter hennes död; bildtexten säger att den inte visar hur hon såg ut.
- `tarikh-al-sudan`: filsidan anger både public domain (handskriften) och CC BY-SA 4.0 (fotot). Vi anger CC BY-SA 4.0, och motsägelsen står i källans `note`.
- `blabocken-utrotas`: filnamnet säger "Allamand, 1778", men filsidan daterar planschen till 1700–1880 och planschens rubrik är "Le Tzeiran". Bildtexten nämner inget år; motsägelsen står i källans `note`.
- `harar-adals-huvudstad`: muren i Harar fotograferad 2018. Ett foto av porten Asma'adin valdes bort, eftersom filsidan inte säger när porten fick sin nuvarande form och bilden lätt kan tas för en port från 1500-talet.

| Händelse (id) | Varför ingen bild |
|---|---|
| `slaget-vid-ridaniya` | Bland bilderna i Wikipedias artikel om kriget 1516–1517 finns ingen av slaget: en flygskrift tryckt i Basel 1518 (om Aleppo, Damaskus och Jerusalem), Seyyid Lokmans miniatyr 1584 där Kansu Gavris avhuggna huvud visas för Selim I (Kansu Gavri, inte Tumanbay II som ledde mamlukerna vid Ridaniya, och för våldsam för kortet) och ett nutida foto av en rustning. Prompt i [bildpromptar-772.md](bildpromptar-772.md). |
| `hatata-1668` | Den enda bilden är en lokal fil på engelska Wikipedia (BnF, Éthiopien d'Abbadie 215) med licensen "PD" men utan upphovsuppgifter, så licensen går inte att kontrollera. Prompt i [bildpromptar-772.md](bildpromptar-772.md). Stilen blir `islamisk` enligt `data/styles.json`, men prompten säger "no human figures", så den visar landskap och arkitektur. |

**Väntar på AI-illustration (görs av en människa i ChatGPT):** `slaget-vid-ridaniya`, `hatata-1668`. Prompter: [bildpromptar-772.md](bildpromptar-772.md), gren `claude/issue-772-bilder-afrika`.

## Krig och slag i Europa, Amerika och Oceanien, omgång 2 (#299, 2026-11-20)

Tolv krigshändelser fick en historisk bild: sju ur Library of Congress (katalogposterna öppnade 2026-11-20, rättighetstexten "No known restrictions on publication") och fem från Wikimedia Commons (licensen kontrollerad i varje filsidas wikitext 2026-11-20). Krigens viktigaste händelse (`"top": true`) och krigen själva (`"kind": "war"`) togs först: `slaget-vid-lund`, `skanska-kriget`, `amerikanska-frihetskriget`, `amerikanska-inbordeskriget`, `mexikansk-amerikanska-kriget`, `nya-zeelandkrigen`, och sedan slagen `slaget-vid-narva-1700`, `slaget-vid-austerlitz`, `slaget-vid-saratoga`, `belagringen-av-yorktown`, `slaget-vid-fort-sumter` och `kapitulationen-vid-appomattox`. Två bilder ligger hela på en bakgrund i bildens egen papperston i stället för att beskäras till 4:3: Fort Sumter och Palo Alto (mexikansk-amerikanska kriget). Värda att se över:

- `slaget-vid-saratoga` och `belagringen-av-yorktown`: François Godefroys laverade teckningar (troligen 1784) finns bara i 640 pixlars bredd hos Library of Congress och har skalats upp något. Rättighetstexten gäller publicering i USA; teckningarna är över 200 år gamla och upphovsmannen dog 1819, vilket står i källornas `note`.
- `kapitulationen-vid-appomattox`: katalogposten säger att villkoren skrevs under den 8 april 1865, händelsen säger den 9 april. Bildtexten nämner inget datum för kapitulationen; motsägelsen står i källans `note`.
- `slaget-vid-fort-sumter`: tidningsbilden i Harper's Weekly visar en man som ligger på marken. Bildtexten säger att det är en tecknares bild, inte ett fotografi.
- `amerikanska-frihetskriget`, `slaget-vid-narva-1700` och `slaget-vid-lund`: målningar och gravyrer gjorda år eller sekel efter händelsen; bildtexten säger när.
- `mexikansk-amerikanska-kriget`: en amerikansk litografi från 1846 om slaget vid Palo Alto. Library of Congress titel är avkortad, så bildtexten återger inte texten under bilden.
- `slaget-vid-narva-1700`: att målningen visar ryssarna som lägger ner fanorna inför Karl XII efter slaget kommer från svenska Wikipedia (Narva (målning)), som hänvisar till Nationalmuseum; det står i källans `note`.
- `nya-zeelandkrigen`: litografin är dubbelt så bred som hög och ligger på en grå bakgrund; en beskärning till 4:3 skulle ta bort flaggstången till vänster. Bildtexten säger att den visar Kororāreka morgonen före anfallet.
- `skanska-kriget`: filsidan säger inte vem som intog Kristianstad, så bildtexten säger det inte heller.

Prövade men inte tagna i den här omgången (ingen illustration behövs, bara en annan bild):

| Händelse (id) | Varför ingen bild nu |
|---|---|
| `haitiska-revolutionen` | Wikidatas bild, January Suchodolskis målning från 1845 (public domain), visar en man som håller upp ett avhugget huvud. För våldsam för kortet när bättre kan finnas. |
| `slaget-vid-tours` | Carl von Steubens målning från 1837 (public domain) är en romantisk tolkning med en stereotyp bild av den umayyadiska armén. Tas inte utan ett ja från DasKrokodil. |
| `slaget-vid-riachuelo` | Victor Meirelles studie (omkring 1870, public domain) har döda och skadade i blodigt vatten i förgrunden, som inte går att beskära bort i 4:3. Andra bilder av slaget finns på Commons och kan prövas. |
| `paraguaykriget` | Wikidatas bild (Bate y Cía, 1866) har en filbeskrivning som inte går att lita på ("kangaroo forces"), så bildtexten skulle inte kunna bygga på filsidan. |
| `slaget-vid-borodino` | Filsidan till Wikidatas bild (Desarnod) saknar konstnär, titel och datum i beskrivningen. |

| Händelse (id) | Varför ingen bild |
|---|---|
| `slaget-vid-parramatta` | Wikidata har ingen bild, och en sökning på Commons efter Pemulwuy gav bara nutida foton av förorten med samma namn. Prompt i [bildpromptar-299-omgang-2.md](bildpromptar-299-omgang-2.md). Stilen blir `barock` enligt `data/styles.json`. |

**Väntar på AI-illustration (görs av en människa i ChatGPT):** `slaget-vid-parramatta`. Prompt: [bildpromptar-299-omgang-2.md](bildpromptar-299-omgang-2.md), gren `claude/issue-299-bilder-krig-omgang-2`.

## Europa 1677–1807, pilot #2086

Kontrollerat 2026-11-21.

| Händelse (id) | Skäl |
|---|---|
| `freden-i-lund` | Fotot av Kungshuset visar byggnaden 2005. För silvermedaljen från 1679 anger Commons med gravörens namn och PD-old-100 varför själva medaljen är fri. Rättigheten till auktionsfotot av medaljen är oklar. |
| `skanes-generalguvernement-upphor` | Kandidatlistan och sökningen på Commons gav ingen bild av förvaltningsändringen 1719. Library of Congress bildsökning svarade HTTP 403. |

### Ej hämtad, prövas igen

Den 21 november 2026 gav reservsökningarna i Library of Congress bildkatalog HTTP 403.

| Händelse (id) | Hinder |
|---|---|
| `slaget-vid-landskrona` | Lemkes målning, upload.wikimedia.org: HTTP 429 vid två försök i skilda granskningsrundor. |
| `kapitulationen-vid-perevolotjna` | Kartor i kandidatlistan. Alternativsökning på Commons: HTTP 429. |
| `stavnsbandet-upphavs` | Tom kandidatlista. Alternativsökning på Commons: HTTP 429. |
| `slaget-vid-jena-auerstedt` | En senare karta i kandidatlistan. Alternativsökning på Commons: HTTP 429. |
| `slavhandeln-forbjuds-1807` | Kandidaten visar ett riksvapen. Alternativsökning på Commons: HTTP 429. |

## Afrika 41–1000, del 4 av 9 (#2106, pilot steg B, 2026-11-22)

Kontrollerat 2026-11-22 med granskningslistan `data/utkast/bildbatch/2106.md` och högst en kort sökning på Commons per händelse utan kandidat.

| Händelse (id) | Skäl |
|---|---|
| `suetonius-paulinus-over-atlasbergen` | Tom kandidatlista. Sökningen gav bara historiska atlaser över Romarriket, ingen bild av fälttåget eller platsen. |
| `byn-kirikongo-vaxer-fram` | Tom kandidatlista, och sökningen efter Kirikongo gav inga träffar. |
| `skogen-oppnas-pa-laikipiaplatan` | Det enda landskapsfotot (File:The-laikipia-plateau-1.jpg, CC0) är en ny uppladdning från september 2026 utan kategorier, ett proffsigt flygfoto som anges som eget verk. Det går inte att bedöma, så det användes inte. |
| `tsunamin-365-alexandria` | Tom kandidatlista. Sökningen gav bara orelaterade PDF-filer. |
| `arabiska-erovringen-av-egypten` | Wikidatas bild är en arabisk karta från 1986 som Commons märker {{PD-Egypt}} med motiveringen att verk som inte är skapande och publicerades före 1987 är fria. En karta kan vara ett skapande verk, och filsidan saknar uppgift om status i USA, så licensen är osäker. |
| `sungbos-eredo` | Wikidatas bild anges som eget verk (CC BY-SA 4.0), men datumfältet säger "culled from nigeria's national monuments", alltså hämtad ur en annan källa. Uppgifterna motsäger varandra. |
| `mapungubwe-riket` | Möjlig bild: File:MapungubweHill.jpg har GFDL med migration=relicense, alltså också CC BY-SA 3.0; prövas i nästa omgång (2026-11-22). |
| `fuktigare-klimat-vid-limpopo` | Möjlig bild: File:LSConfluence.jpg har GFDL med migration=relicense, alltså också CC BY-SA 3.0; prövas i nästa omgång (2026-11-22). |

`sista-silfiumstjalken` och `burakulturen`, som först inte gick att hämta (HTTP 429), hämtades i Actions och har bild sedan 2026-11-22.

## Afrika 1970–2018, pilot #2111 (2026-11-22)

Granskningslistan `data/utkast/bildbatch/2111.md` och högst en kort sökning på Wikimedia Commons per händelse, 2026-11-22.

| Händelse (id) | Varför ingen bild |
|---|---|
| `operation-tail-wind` | Kandidaten är en gravyr från 1850 av ett kulthus vid Biafrabukten, inte händelsen. Sökningen gav ett foto av en tidningssida från 7 januari 1970 i Aart Rietvelds samling (CC BY-SA 4.0 för fotot), men licensen täcker inte tidningens egna bilder och text, så den användes inte. |
| `angolas-inbordeskrig` | Kandidaten (kubansk stridsvagnsbesättning i Angola, 1976) har okänd upphovsperson men mallen PD-USGov-Military, som förutsätter att en amerikansk statsanställd tog bilden. Filsidan visar inte det: bilden är hämtad ur en CIA-skrift från 1982. Den är också bara 616 px bred. |
| `sowetoupproret` | Sam Nzimas foto är public domain bara i USA. Filsidan säger att den sydafrikanska upphovsrätten upphör i slutet av 2026, så bilden kan prövas igen från 2027. |
| `grona-baltet-maathai` | Tom kandidatlista. Sökningen gav bara bilder från senare år (bland annat Nobelpriset 2004), inget från 1977. |
| `operation-kitona` | Tom kandidatlista. Sökningen gav bara ett diagram och en karta. |
| `mordet-pa-laurent-desire-kabila` | Kandidaten är ett porträtt från ett besök hos EG 1998 med licensmallen EC-Audiovisual Center, som verktygen inte känner igen; vi avstår enligt docs/bilder-riktiga.md. Bilden visar inte heller händelsen. |
| `afrikanska-unionen-bildas` | Kandidaterna är en mudderpråm ur Britannica 1911 och två foton med licensen GODL-India från andra möten i Durban (2006 och 2013), inte händelsen. Sökningen gav inget från 2002. |
| `kongos-overgangsregering-2003` | Tom kandidatlista. Sökningen gav bara dokument (PDF). |
| `sydsudan-blir-sjalvstandigt` | Filsidans licensmall (PD-USGov-POTUS) stämmer inte med upphovet (USAID), och Flickr-sidans licens gick inte att kontrollera (2026-11-22). |

## Afrika 1826–1905, pilot #2109 (bildpipelinen #2183)

Kontrollerat 2026-11-22 med granskningslistan `data/utkast/bildbatch/2109.md`.

| Händelse (id) | Skäl |
|---|---|
| `slaget-vid-dodowa` | Ingen kandidat i listan. En kort sökning på Commons gav bara en bild av ett annat slag mot Ashanti (1824). |
| `anglo-zuluiska-kriget` | Den enda kandidaten är ett utsnitt av samma målning av Alphonse de Neuville som nu visas för `slaget-vid-rorkes-drift`. Krigets viktigaste händelse, `slaget-vid-isandlwana`, har redan en bild. |
| `invasionen-av-zululand` | Den enda kandidaten är en kartsida ur Appleton's annual cyclopedia med Commons-etiketten "No restrictions" utan licensmall, som inte godkänns, och kartan visar inte invasionen. |
| `slaget-vid-hlobane` | Den enda kandidaten är 300 × 389 px och en senare avbildning. En kort sökning gav bara ett porträtt av Piet Uys, som inte visar slaget. |

### Ej hämtad, prövas igen

Den 22 november 2026 svarade Commons HTTP 429 (Retry-After 600 s) och loc.gov svarade inte inom 30 sekunder.

| Händelse (id) | Hinder |
|---|---|
| `slaget-vid-gingindlovu` | Gravyren "Inside the laager at Ginghilovo during the Zulu attack" (The Illustrated London News 1879, PD-art) är vald och kontrollerad, men miniatyren på upload.wikimedia.org gav HTTP 429 i tre körningar. |
| `kongofristaten` | Kandidaten är en modern karta över Belgiska Kongos järnvägar före 1960. Egen sökning: HTTP 429. |
| `freden-i-addis-abeba-1896` | Kandidaterna är nutida konferensfoton från Addis Abeba. Egen sökning: HTTP 429. |
| `liberia-blir-sjalvstandigt` | Sökningen gav ett foto av ett självständighetståg i Monrovia utan känt datum. Metadata: HTTP 429. |
| `boskapspesten-i-afrika` | Sökningen gav filen "Rinderpest 1896-CN.jpg". Metadata: HTTP 429. |

## Afrika och Egypten 1000–1347, pilot #2107

Kontrollerat 2026-11-22 med granskningslistan `data/utkast/bildbatch/2107.md`.

| Händelse (id) | Skäl |
|---|---|
| `swahilikustens-afrikanska-och-asiatiska-rotter` | Ingen kandidat i listan, och händelsen är en DNA-studie utan motiv som en historisk bild kan visa. Ingen egen sökning. |
| `banu-hilal-flyttar-till-maghreb` | Ingen kandidat i listan. Egen sökning gav nutida kartor; den närmaste (NBelazi 2014, CC BY-SA 3.0) visar stammarnas rörelser på Arabiska halvön på 900-talet, inte flytten till Maghreb, och ett manuskript från 1849 av den muntliga eposdiktningen om Banu Hilal visar inte händelsen. |
| `war-jabi-infor-sharia-i-takrur` | Ingen kandidat i listan. Egen sökning gav bara en spansk karta från 1876 ("Parte del Sudan ó Takrur") och foton av berget El-Dakrur vid Siwa, som inte visar händelsen. |
| `almoraviderna-och-ghanariket` | Ingen kandidat i listan. Egen sökning gav almoravidiska dinarer präglade av senare härskare (Yusuf ibn Tashfin, Ali ibn Yusuf), som inte visar den omstridda erövringen. |
| `svalten-i-egypten-1200` | Ingen kandidat i listan. Egen sökning gav bara PDF-skanningar av senare översättningar av Abd al-Latif al-Baghdadis bok (1800 och 1810), ingen bild. |
| `slaget-vid-kirina` | Listans enda kandidat (Wikidatas bild, 2019) visar enligt filsidans kategorier Kurukan Fuga och Mandékans stadga, inte slaget. |
| `digerdoden-i-egypten` | Listans kandidater ur sökning är en gatubild från Kairo 1870 och utgrävningsfoton från Heliopolis 1903–1906, som inte visar pesten. |
| `salomoniska-dynastin-tar-makten` | Listans kandidat (File:Yekuno Amlak.jpg): ursprung och datering saknas på filsidan (bara ett diskussionsforum som källa), så licensen går inte att belägga. Borttagen efter granskning av PR #2188. |

## Afrika 1921–1968, del 8 av 9 (#2110, 2026-11-22)

Sökt i kandidatlistan `data/utkast/bildkandidater.json` och på Wikimedia Commons 2026-11-22, licensen läst i filsidans wikitext (`action=raw`).

| Händelse (id) | Skäl |
|---|---|
| `kimbangu-predikar-1921` | Det enda samtida fotot av Simon Kimbangu på Commons är 400 px brett och har mallen PD-US-expired utan någon källa (bara "Simon Kimbangu in the early 20th century"). Övriga träffar är nutida foton av museet i Nkamba och målningar från 2025. Library of Congress svarade HTTP 429. |
| `brazzavillekonferensen-1944` | Fotot av Charles de Gaulle som öppnar konferensen ([filsidan](https://commons.wikimedia.org/wiki/File:Charles_de_Gaulle_opening_the_Brazzaville_Conference,_1944.jpg)) har PD-US-not renewed för ett franskt foto från 1944; filsidan visar inte att bilden först publicerades i USA och anger ingen status i Frankrike. |
| `ethiopian-airlines-grundas-1945` | Bilderna av bolagets Douglas DC-3 på Commons har bara GFDL, som inte är tillåten. Wikidatas bild är ett nutida flygplan (2025). Library of Congress svarade inte inom 30 sekunder. |
| `afrikas-ar-1960` | Möjlig bild, prövas i nästa omgång. Wikidatas bild ([File:Africa independence dates.svg](https://commons.wikimedia.org/wiki/File:Africa_independence_dates.svg)) är en nutida karta med självständighetsår. Filsidans licensmall är `{{GFDL|migration=relicense}}` (läst med action=raw 2026-11-22), och en sådan fil är också licensierad under CC BY-SA 3.0, som API:et anger. Ingen fri bild från 1960 hittades, bara små frimärken. |
| `biafra-utropas` | Inga samtida foton av Ojukwu eller utropandet. Det enda fotot av Ojukwu från 1969 är märkt som uppladdarens eget verk (CC0) och är 328 px brett, så ursprunget är oklart. Library of Congress gav inga träffar. |
| `enugu-faller-1967` | Bara nutida foton från delstaten Enugu (djur, landskap). |
| `massakern-i-asaba` | Ingen bild av händelsen eller av Asaba vid den tiden. |
| `port-harcourt-1968` | Bara nutida foton av staden (2023, 2024). |
| `torkan-i-sahel` | Wikidatas bild är en karta över regnmängden 2007, inte torkan 1968–1973. Ingen fri bild av torkan hittades. |

### Ej hämtad, prövas igen

| Händelse (id) | Hinder |
|---|---|
| `jordbavningen-1303-alexandria` | Vald bild: [File:Book of Wonders folio 36a.jpg](https://commons.wikimedia.org/wiki/File:Book_of_Wonders_folio_36a.jpg) (fyren i Alexandria i handskriften Kitab al-bulhan, 1390–1450, Bodleian Library, CC BY 4.0, licensmallen läst 2026-11-22). upload.wikimedia.org svarade HTTP 429 med Retry-After 600 s vid tre körningar av `tools/bild_hamta.py`. |

## Afrika 1390–1816, pilot #2108 (2026-11-22)

Tio av 18 händelser fick en bild från Wikimedia Commons (licensen kontrollerad i filsidans wikitext 2026-11-22). Valen och skälen står i granskningslistan [data/utkast/bildbatch/2108.md](../data/utkast/bildbatch/2108.md). Värda att se över:

- `etiopisk-adalska-kriget`: en fransk miniatyr från 1400-talet av Yagbea Sion mot sultanen av Adal, alltså ett tidigare krig. Bildtexten säger det.
- `afonso-i-kung-av-kongo`: en modern vektorteckning (2017) av Kongos vapen omkring 1528–1541, lagd hel på svart bakgrund.
- `bartolomeu-dias-rundar-afrika`, `askia-muhammad-tar-makten`, `rozviriket`: foton av platser och monument från långt senare tid; bildtexterna säger det.

| Händelse (id) | Varför ingen bild |
|---|---|
| `ewuare-oba-i-benin` | Den enda kandidaten är ett suddigt foto (2016) av en liten träbyst i ett hem; filsidan säger inte när eller av vem bysten gjordes, och beskärningen till 4:3 skär av huvudet. |
| `mutapariket` | Ingen kandidat i listan. En kort sökning på Commons gav kartor från 1740-talet, ett vapen och bilder ur europeiska verk från 1700-talet (till exempel "Uomo e donna del Monomotapa", 1765), som inte visar riket när det växte fram. Filsidorna öppnades inte. |
| `slaget-vid-shimbra-kure` | Listans nr 1 är samma miniatyr som kriget fick, och den visar inte slaget. Nr 2 ("Illustration of Ahmad Gragn at war") är märkt CC0 med Richard Pankhurst som upphovsperson och hans bok från 1997 som källa; filsidan säger inte vem som gjorde bilden eller när, så licensen går inte att kontrollera. |
| `slaget-vid-antukyah` | Den enda kandidaten är en modern, smal karta över Adal omkring 1500, inte av slaget. |
| `slaget-vid-amba-sel` | Ingen kandidat i listan, och en kort sökning på Commons gav ingen träff. |
| `oyoriket` | Den enda kandidaten är ett foto av palatset i Oyo från "mitten av 1900-talet", hämtat från en webbplats, med mallen PD-old (upphovspersonen död för mer än 70 år sedan). Det går inte att kontrollera för ett foto från 1900-talet utan känd fotograf. Bilden är dessutom smal (500 px). |
| `asanteriket-grundas` | Den enda kandidaten är en liten karta (428 px) ur en engelsk atlas från 1800-talet, utan uppgift om källa, upphov eller år. |
| `shaka-bygger-zuluriket` | Kandidaten är ett foto av monumentet Spirit of eMakhosini, ett monument från 2003. Sydafrika saknar frihet för panorama för konstverk enligt Commons (Commons:Copyright rules by territory/South Africa), och filsidan har varken NoFoP-mall eller konstnärens tillstånd. Bilden lades först in i #2190 och togs bort efter granskningen. |

| `ancs-ungdomsforbund-grundas-1944` | Vald bild: [Sisulu wedding with mandela and lembede.JPG](https://commons.wikimedia.org/wiki/File:Sisulu_wedding_with_mandela_and_lembede.JPG) (1944, PD-South-Africa enligt filsidan, okänd fotograf), Walter och Albertina Sisulus bröllop med Nelson Mandela och Anton Lembede. Licensen är läst, men själva filen på upload.wikimedia.org gav HTTP 429 med Retry-After 600 s vid två körningar (08:04 och 08:11 UTC). |

## Afrika 12600 f.Kr.–14 e.Kr., #2104 och #2105 (bildpipelinen, 2026-11-22)

Kontrollerat 2026-11-22 med granskningslistan `data/utkast/bildbatch/2104-2105.md`, licensen läst i filsidans wikitext (`action=raw`).

| Händelse (id) | Skäl |
|---|---|
| `dufunakanoten` | Listans enda kandidat är märkt CC0, men filsidan anger okänd upphovsperson och webbplatsen theafricanhistory.com som källa, så licensen går inte att belägga. |
| `lag-nil-och-svalt-2150-fkr` | Listans kandidater är nutida foton av Assuandammen (2012), som inte visar händelsen. |
| `kyrene-grundas` | Möjlig bild, prövas i nästa omgång. Wikidatas bilder är UNESCO-foton (2003) av Kyrenes ruiner med licensmallen `{{cc-by-sa-3.0-igo}}`, som verktygen inte känner igen; enligt beslutet 2026-11-22 godkänns den inte av ett program, och en människa får bedöma den. |
| `djenne-djenno` | Listans enda kandidat är Djennés stora moské, en annan plats från långt senare tid. |
| `eratosthenes-mater-jordens-omkrets` | Listans enda kandidat är ett porträtt med bara `{{PD-art}}` och ett webbgalleri som källa. Filsidan anger varken konstnär, år eller verk, så licensen och motivet går inte att belägga. |

### Ingen kandidat, egen sökning gav HTTP 429 (prövas igen)

Kandidatlistan hade ingen bild till de här händelserna. En kort sökning per händelse på Commons den 22 november 2026 gav HTTP 429 på varje anrop.

`kremeringen-vid-hora`, `snackor-fran-roda-havet-i-gebel-ramlah`, `uan-muhuggiag-mumien`, `kintampokulturen`, `parlhirs-tams-i-norra-mali`, `vulkanutbrottet-vid-deriba`, `herdarnas-boplats-luxmanda`, `afrikanskt-ris-odlas-i-nigerdeltat`, `koppar-vid-akjoujt`, `bananer-i-nkang`, `urewekulturen`, `tamfar-vid-spoegrivier`, `rickettsia-felis-vid-ballito`.

De sex bilder som först inte gick att hämta (HTTP 429), `ounjougou-keramik`, `simmarnas-grotta`, `dhar-tichitt`, `nok-kulturen`, `piye-erovrar-egypten` och `kungapyramiderna-i-nuri`, hämtades i Actions och har bild sedan 2026-11-22.

## Oceanien och övrigt: förhistoria (#2112, 2026-11-22)

13 av 19 händelser fick bilder. Följande sex lämnas utan bild efter sökning; sökningar och bildval finns i `data/utkast/bildbatch/2112.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas.

| Händelse (id) | Varför ingen bild |
|---|---|
| `madjedbebe` | 2026-11-22: Prövat Commons-sökningarna Madjedbebe och Malakunanja samt kategorin Madjedbebe. Inga relevanta bilder av fyndplatsen eller fynden hittades. Kandidatlistans skolmuseum, migrationskarta och Makedonienkarta valdes bort som fel motiv. |
| `cloggsgrottans-ritualeldar` | 2026-11-22: Prövat Commons-sökningarna Cloggs Cave och Cloggs (utan PDF) samt kategorin Cloggs Cave. Inga relevanta bilder av grottan, eldarna eller fynden hittades; träskor och äldre bokskanningar valdes bort. |
| `budj-bim-alfallor` | 2026-11-22: Prövat Commons-sökningarna Budj Bim channel, Budj Bim trap, Lake Condah eel traps och Tae Rak aquaculture samt kategorierna Budj Bim Cultural Landscape och Lake Condah. Inget verifierat foto av ålfällor eller kanaler hittades. Sjöfotot som används för vulkanutbrottet visar inte ålfällorna. |
| `el-nino-och-elden-vid-girraween` | 2026-11-22: Prövat Commons-sökningarna Girraween lagoon och Girraween Northern Territory samt kategorin Girraween, Northern Territory. Inget relevant foto av lagunen eller sedimentproverna hittades. Bilder av en skola och en färglöpning valdes bort. |
| `fisken-forsvinner-ur-tasmaniernas-kost` | 2026-11-22: Prövat Commons-sökningarna Tasmania fish midden och Tasmania midden samt kategorierna Shell middens in Tasmania och Fishing in Tasmania. Fotografier av skal- och stenrester vid Rupert Point och Monster Creek saknar på filsidorna koppling till fiskben eller kostförändringen; de används inte som belägg för denna händelse. |
| `gabarnmung` | 2026-11-22: Bilden [Gabarnmang Cave - 1.jpg](https://commons.wikimedia.org/wiki/File:Gabarnmang_Cave_-_1.jpg) valdes bort efter separat granskning 2026-11-22. Commons anger CC BY-SA 4.0, men originalet är figur 11.3 i [ANU-publikationens kapitel 11](https://press-files.anu.edu.au/downloads/press/n3991/html/ch11.xhtml?referer=3991&page=17). [Imprint](https://press-files.anu.edu.au/downloads/press/n3991/html/imprint.xhtml?referer=3991&page=2) anger att återgivning kräver skriftligt tillstånd; ingen särskild fri bildlicens styrktes. ANU Press [villkor](https://press.anu.edu.au/faqs/conditions-use) (kontrollerade 2026-11-22): böcker före 2018 publicerades under "all rights reserved" och får inte läggas ut på annan server utan tillstånd; boken är från 2017. Commons licensuppgift saknar alltså stöd i källan, så bilden används inte. |

## Oceanien och övrigt 1200 f.Kr.–1814 (#2113 och #2114, 2026-11-26)

18 av 38 händelser fick bild direkt. Efter [Actions-körningen](https://github.com/DasKrokodil/historia-globen/actions/runs/45827026571) fick även `polynesier-pa-raoul` och `rangitoto-bildas` bild. För `ambryms-kaldera` skymmer molnen kalderan (se tillägget nedan). Följande 17 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/2113-2114.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Urfolkens kulturarv, kvarlevor, gravplatser och bilder med personer har avståtts i väntan på en mänsklig bedömning (CLAUDE.md, Bilder).

| Händelse (id) | Varför ingen bild |
|---|---|
| `gravfaltet-i-teouma` | 2026-11-26: Händelsen handlar om begravda människor; ingen kandidat föreslogs och bilder av kvarlevor eller gravar avstås. |
| `melanesisk-invandring-till-fiji` | 2026-11-26: Kandidaterna var en snäckskrift från Internet Archive, ett foto av morgondimma i Nya Zeeland och en stående bokplansch med licensen "No restrictions" (flaggad, godkänns aldrig av program). Inget visar händelsen. |
| `lapitafolket-jagar-landskoldpaddor` | 2026-11-26: Prövat Commons-sökningen Meiolania skeleton. Fria foton visar Meiolania platyceps (en annan art, med horn), medan händelsen gäller en sköldpadda utan horn på Vanuatu och Fiji; ett sådant foto skulle vilseleda. |
| `kosten-pa-uripiv` | 2026-11-26: Prövat Commons-sökningen Uripiv island. Inga relevanta bilder hittades. |
| `andra-invandringen-till-vanuatu` | 2026-11-26: Inga kandidater. Fotot PortVilaLapita.jpg (CC BY-SA 3.0, Vanuatu Cultural Centre) valdes bort: den franska beskrivningen på filsidan säger att fatet låg som lock på en kruka med en människoskalle (gravsammanhang). |
| `polynesisk-kultur-i-tonga` | 2026-11-26: Inga kandidater och ingen relevant bild hittades. |
| `kost-och-halsa-vid-sigatoka` | 2026-11-26: Händelsen gäller ett gravfält; ingen kandidat föreslogs och bilder av gravplatser och kvarlevor avstås. |
| `utbrott-tommer-sodra-taveuni` | 2026-11-26: Prövat Commons-sökningen Taveuni volcano. Enda användbara fria bild var rymdfärjefotot TaveuniNASA.jpg (public domain) på bara 640 × 429 px, för litet för kortet (blir suddigt). |
| `pulemelei` | 2026-11-26: Fotot [View from Pulemelei Mound - Samoa.jpg](https://commons.wikimedia.org/wiki/File:View_from_Pulemelei_Mound_-_Samoa.jpg) (CC BY 2.0, licens kontrollerad) hämtades men används inte: det visar en turist med ansiktet tydligt i förgrunden, och högen är Samoas kulturarv. Kan användas om en människa godkänner det. |
| `wairau-bar` | 2026-11-26: Det enda fotot (Wairau Bar PA01.jpg, CC0, flygfoto 2026) visar en maoriskt kulturarvsplats med gravar; avstått i väntan på mänsklig bedömning. |
| `tui-tonga-riket` | 2026-11-26: Inga kandidater. Prövat Commons-sökningarna Haʻamonga trilithon och Muʻa Tongatapu; filsidorna kopplar inte monumenten till kungadömets början 950 och Langi-gravarna är kungagravar, så inget används. |
| `tui-haatakalaua` | 2026-11-26: Inga kandidater och ingen relevant bild hittades. |
| `moriori-pa-chathamoarna` | 2026-11-26: Inga kandidater; moriori-motiv (till exempel trädristningar) är urfolkskulturarv och avstås utan mänsklig bedömning. |
| `kaharoautbrottet` | 2026-11-26: Enda kandidaten (Okataina.jpg, USGS, public domain) visar sprickan från Taraweras utbrott 1886, inte Kaharoautbrottet 1314, och är bara 640 px bred; används inte. |
| `kuwae-utbrottet` | 2026-11-26: Kandidaten ShepherdIslandsMap.png är en liten stående karta med dubbellicens (GFDL och CC BY-SA 3.0). Fotot [1971 Kuwae Volcano Ephemeral Island.jpg](https://commons.wikimedia.org/wiki/File:1971_Kuwae_Volcano_Ephemeral_Island.jpg) är märkt CC0 av uppladdaren, men fotografen är New Hebrides Geological Survey och källan Smithsonian GVP, och filsidan visar inget stöd för att CC0 gäller; oklar licens, används inte. Kartan Kuwae Caldera Map.jpg (CC BY-SA 4.0, 2026) är gjord av en privatperson utan källa. |
| `australiska-granskrigen` | 2026-11-26: Kandidaterna var teckningar av aboriginer och en massaker (Lumholtz 1888, Gill 1865) samt ett nutida foto av en vaka. Aboriginska motiv och bilder av våld mot urfolk avstås i väntan på mänsklig bedömning; licenserna (public domain) var kontrollerade i listan. |
| `muskotkrigen` | 2026-11-26: Enda kandidaten (MaoriWardanceKahuroa.jpg, Merrett, cirka 1845, public domain) visar en maoriskt krigsdans med personer; avstått i väntan på mänsklig bedömning. |

Tillägg 2026-11-26 (#2113): `ambryms-kaldera`. Bilden [Ambrym ali 2012348 lrg.jpg](https://commons.wikimedia.org/wiki/File:Ambrym_ali_2012348_lrg.jpg) (NASA, public domain) hämtades i Actions, men både 4:3-utsnittet och hela bilden visar mest moln och en askplym; kalderan syns inte. Den används därför inte. De andra kandidaterna (Sentinel-2-bilden ESA380358 har licensen CC BY-SA 3.0 IGO, som inte är med på listan över tillåtna licenser, och MODIS-bilderna visar vulkanrök över ön) har inte prövats vidare.

## Oceanien och övrigt 1928–2022 (#2116 och #2117, 2026-11-26)

17 av 35 händelser fick bild direkt. Efter [Actions-körningen](https://github.com/DasKrokodil/historia-globen/actions/runs/45831239023) fick även `den-sista-pungvargen-dor`, `os-i-melbourne-1956` och `black-saturday-branderna-2009` bild. Följande 15 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/2116-2117.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Urfolksmotiv, gravar och bilder med oklart ursprung har avståtts.

| Händelse (id) | Varför ingen bild |
|---|---|
| `coniston-massakern` | 2026-11-26: Enda kandidaten (Dowling 145.jpg, CC BY-SA 4.0) visar Frederick Brooks grav och är ett stående foto; gravar och bilder kopplade till våld mot aboriginer avstås i väntan på mänsklig bedömning. |
| `ostgronlandsmalet` | 2026-11-26: Kandidaterna visar Lindberghs flygplan och en kokkärl från hans flygningar, inte målet eller platsen. En Commons-sökning på målet i Permanent Court gav bara skannade böcker. |
| `caledon-bay-krisen` | 2026-11-26: Enda kandidaten är en användargjord topografisk skiss av Arnhem Land utan angiven källa; fel motiv. |
| `emukriget` | 2026-11-26: Kandidaten är en collage gjord av en användare. Commons-sökningen Great Emu War gav arkivfoton med okänd fotograf, märkta PD-AustraliaGov men med källor som en säljare av arkivfilm (Wazee Digital) och en hembygdsförenings sida; ursprunget är oklart, så de används inte. |
| `black-friday-skogsbranderna-1939` | 2026-11-26: Fotot [Black Friday 1939.jpg](https://commons.wikimedia.org/wiki/File:Black_Friday_1939.jpg) har motsägande licensuppgifter: filsidan har både cc-by-sa-4.0 och PD-Australia och bara en uppgift om att en förening "gave permission to use", med okänd fotograf. Går inte att avgöra, används inte. |
| `westminsterstadgan-antas-i-australien-1942` | 2026-11-26: Inga kandidater; händelsen är en lag och ingen relevant bild hittades. |
| `westminsterstadgan-antas-1947` | 2026-11-26: Inga kandidater; händelsen är en lag och ingen relevant bild hittades. |
| `fiji-blir-sjalvstandigt` | 2026-11-26: Enda kandidaten är ett foto från 2019 av en gata i Nadi utan koppling till självständigheten; Commons-sökningen Fiji independence 1970 gav bara skannade tidskrifter. |
| `waitangitribunalen-inrattas` | 2026-11-26: Inga kandidater och ingen relevant bild hittades. |
| `constitution-act-1986` | 2026-11-26: Inga kandidater; händelsen är en lag och ingen relevant bild hittades. |
| `maori-officiellt-sprak` | 2026-11-26: Kandidaterna var vulkanfoton (Whakaari, Taranaki) och en handling om det nyzeeländska teckenspråket; fel motiv. |
| `mabodomen` | 2026-11-26: Inga kandidater och ingen relevant bild hittades; urfolkens markrätt avstås i väntan på mänsklig bedömning. |
| `waikato-tainui-uppgorelsen` | 2026-11-26: Inga kandidater och ingen relevant bild hittades. |
| `fredssamtalen-i-nya-zeeland` | 2026-11-26: Inga kandidater och ingen relevant bild hittades. |
| `samoa-hoppar-over-en-dag-2011` | 2026-11-26: Inga kandidater. En Commons-sökning (Samoa International Date Line) nekades med HTTP 429 och hann inte upprepas; ingen bild har valts. |

## Afrika (förhistoria) och Oceanien 1830–1907 (#2103 och #2115, 2026-11-26)

16 av 37 händelser fick bild direkt. Efter [Actions-körningen](https://github.com/DasKrokodil/historia-globen/actions/runs/45840521891) fick även `florisbad` och `blombosgrottan` bild. Följande 19 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/2115-2103.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Urfolksmotiv, gravar och kvarlevor har avståtts i väntan på mänsklig bedömning.

| Händelse (id) | Varför ingen bild |
|---|---|
| `panga-ya-saidi-grav` | 2026-11-26: Kandidaterna var en kyrkogård i Arkansas och en dogonskulptur; fel motiv. Händelsen gäller en barngrav, och bilder av gravar och kvarlevor avstås. |
| `dar-es-soltan-benkniv` | 2026-11-26: Inga kandidater och ingen relevant bild hittades. |
| `katanda-benharpuner` | 2026-11-26: Inga kandidater. En Commons-sökning (Katanda bone harpoon) nekades med HTTP 429 och hann inte upprepas; ingen bild har valts. |
| `obsidian-i-porc-epicgrottan` | 2026-11-26: Inga kandidater och ingen relevant bild hittades. |
| `lebombobenet` | 2026-11-26: Inga kandidater. Commons-sökningen Lebombo bone gav bara ljudfiler och en bok; ingen relevant bild. |
| `enkapune-ya-muto-parlor` | 2026-11-26: Inga kandidater. Commons-sökningen Enkapune Ya Muto ostrich eggshell beads gav inga träffar. |
| `apollo-11-stenarna` | 2026-11-26: Inga kandidater. Commons-sökningen Apollo 11 Cave painted stones Namibia gav inga träffar. |
| `jebel-sahaba` | 2026-11-26: Enda kandidaten är en figur ur en vetenskaplig artikel (CC BY 4.0, 685 × 606 px) med karta över gravfältet och gravarna; händelsen gäller våld mot människor vars kvarlevor hittats, och bilden är för liten, så den avstås. |
| `victoriasjon-fylls-pa-nytt` | 2026-11-26: Kandidaterna var en nordamerikansk karta från 1848 och en park i Leicester; fel motiv. |
| `svarta-linjen` | 2026-11-26: Kandidaterna var en ångare med guvernörer (1927), en järnvägskarta från 1880 och en fågelbok med licensen "No restrictions" (flaggad, godkänns aldrig av program). Commons-sökningen Black Line Tasmania 1830 gav bara skannade böcker. |
| `pinjarramassakern` | 2026-11-26: Enda kandidaten är ett nutida foto av platsen för massakern (CC BY-SA 4.0, 2020); en plats för våld mot aboriginer avstås i väntan på mänsklig bedömning. |
| `nya-zeeland-egen-kronkoloni` | 2026-11-26: Enda kandidaten (New Zealand Becomes a Dominion) gäller 1907, inte 1841. |
| `krigsutbrottet-i-waitara` | 2026-11-26: Inga kandidater och ingen relevant bild hittades. |
| `kingitanga-forsta-maorikungen` | 2026-11-26: Enda kandidaten är ett foto (1939, public domain) av en snidad dörr med maorikungarnas vapen vid Tūrangawaewae marae; maoriskt kulturarv på en marae avstås i väntan på mänsklig bedömning. |
| `konstitutionen-1852` | 2026-11-26: Inga kandidater; händelsen är en lag och ingen relevant bild hittades. |
| `te-kooti-far-skydd` | 2026-11-26: Inga kandidater; porträtt av avlidna maoriska personer avstås. |
| `fiji-blir-brittisk-koloni` | 2026-11-26: Inga kandidater. Commons-sökningen Fiji cession 1874 deed gav inga träffar. |
| `forsta-testmatchen-i-cricket` | 2026-11-26: Kandidaterna var foton från 1925, 2015 och 1932, inte från 1877. Commons-sökningen Melbourne Cricket Ground 1877 Test match gav bara skannade böcker. |
| `nya-zeeland-blir-dominion` | 2026-11-26: Filen [New Zealand Becomes a Dominion (15149497056).jpg](https://commons.wikimedia.org/wiki/File:New_Zealand_Becomes_a_Dominion_(15149497056).jpg) (CC BY-SA 2.0, Archives New Zealand) hämtades men är en nutida rubrikgrafik ("Archive of the Moment") och inte ett historiskt dokument eller foto; används inte. |

## Amerika 3600 f.Kr.–1 (#2092 och #2093, 2026-11-26)

18 av 40 händelser fick bild i den här omgången. Följande 22 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/2092-2093.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Mumier, skallar, kvarlevor och bilder med oklar licens har avståtts. Flera Commons-sökningar nekades med HTTP 429 och hann inte upprepas.

| Händelse (id) | Varför ingen bild |
|---|---|
| `huvudloss-hos-chinchorrofolket` | 2026-11-26: Inga kandidater; händelsen gäller undersökningar av mumier, och bilder av kvarlevor avstås. |
| `chinchorro-tatuering` | 2026-11-26: Kandidaterna var ett foto av en rappare (2025) och en bok med licensen "No restrictions" (flaggad, godkänns aldrig av program); händelsen gäller en mumie, och bilder av kvarlevor avstås. |
| `saqqaqkulturen` | 2026-11-26: Enda kandidaten ([Artefact saqqaquien baie Disko 3.jpg](https://commons.wikimedia.org/wiki/File:Artefact_saqqaquien_baie_Disko_3.jpg), CC BY-SA 4.0) är en teckning från 1843 av Christian Pingel som en användare lagt upp med en CC BY-SA-licens "to be checked"; licensen är oklar, så bilden används inte. |
| `cerro-blanco-utbrottet` | 2026-11-26: Inga kandidater och ingen relevant bild hittades. |
| `torka-och-glaciarer-i-nordamerika-4-2` | 2026-11-26: Inga kandidater och ingen relevant bild hittades. |
| `ortoiroiderna-nar-antillerna` | 2026-11-26: Inga kandidater och ingen relevant bild hittades. |
| `el-manati-offermossen` | 2026-11-26: Enda kandidaten (Olmec Heartland Overview 4.svg, CC BY 3.0) är en övergripande karta över olmekernas kärnområde som inte visar El Manatí och som saknar uppgift om datum och upphov. |
| `olmekerna-san-lorenzo` | 2026-11-26: Kandidaten [CabezaColosal1 MuseoXalapa v1.1.jpg](https://commons.wikimedia.org/wiki/File:CabezaColosal1_MuseoXalapa_v1.1.jpg) saknar fotograf och källa på filsidan (bara en relicensmall för GFDL) och är en redigerad kopia av en annan fil; licensen går inte att styrka, så bilden används inte. |
| `paso-de-la-amada-bollplan` | 2026-11-26: Enda kandidaten (Paso de la amada figurine.PNG) är en 160 × 211 px stor bild av en figur med licensflagga; för liten och osäker. |
| `kotoshtraditionen` | 2026-11-26: Inga kandidater. Commons-sökningarna Kotosh Temple of the Crossed Hands och Kotosh Peru archaeological gav inga användbara träffar eller nekades med 429. |
| `nortontraditionen` | 2026-11-26: Inga kandidater. Commons-sökningen Norton tradition Alaska pottery oil lamp gav bara en tidskrift. |
| `cascajalblocket` | 2026-11-26: Enda kandidaten är en användarritad teckning ("based loosely on" blocket) och inte själva föremålet. |
| `izapas-stelar` | 2026-11-26: Inga kandidater och ingen relevant bild hittades. |
| `paracaskulturen` | 2026-11-26: Enda kandidaten (ParacasSkullsIcaMuseum.jpg, CC BY 2.0) visar skallar på Museo Regional de Ica; bilder av kvarlevor avstås. |
| `trepanation-i-paracaskulturen` | 2026-11-26: Kandidaterna visar skallar på museum; bilder av kvarlevor avstås. |
| `el-mirador` | 2026-11-26: Enda kandidaten (Elmiradortigre.jpg, CC BY-SA 2.5) är bara 400 × 300 px; för liten för kortet. En sökning på La Danta nekades med 429. |
| `monte-alban-grundas` | 2026-11-26: Enda kandidaten (Monte Albán archeological site, Oaxaca.jpg, CC BY-SA 3.0) är 640 × 480 px och saknar upphovsperson och säkert datum; för liten. Commons-sökningen Monte Alban Oaxaca nekades med 429. |
| `dorsetkulturen` | 2026-11-26: Kandidaterna var moderna ekoregionskartor över Grönland; fel motiv. |
| `saladoider-nar-antillerna` | 2026-11-26: Enda kandidaten är ett litet schema (570 × 388 px) av en ristad sten på Guadeloupe, ritat 2019; inget som visar saladoidernas ankomst. |
| `mount-meager-bridge-river-utbrottet` | 2026-11-26: Kandidater saknas; Commons-sökningen Mount Meager gav bara diagram (liten storlek). |
| `chankillo-tretton-torn` | 2026-11-26: Enda kandidaten ([Chanquillo Fortaleza (remains).jpg](https://commons.wikimedia.org/wiki/File:Chanquillo_Fortaleza_(remains).jpg), CC BY-SA 3.0) visar fästningen vid Chankillo och inte de tretton tornen; en sökning på tornen gav inga träffar. |
| `san-bartolos-vaggmalningar` | 2026-11-26: Enda kandidaten (SBmural.jpg, CC BY-SA 2.5) är bara 293 × 433 px; för liten. |

## Amerika 1200–1520 (#2096, 2026-11-26)

18 av 20 händelser i #2096 fick bild. Följande 2 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/2095-2096.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas.

| Händelse (id) | Varför ingen bild |
|---|---|
| `gronland-under-norge` | 2026-11-26: Kandidaterna visar inte händelsen: ett foto från Spetsbergen (CC0), Blaeus karta över Norge från 1662 och Vinlandkartan (av omstridd äkthet). Sökningar på Håkon Håkonsson och norska Grönland gav ingen användbar bild (flera nekades med 429). |
| `vasterbygden-overges` | 2026-11-26: Kandidaterna var fel motiv (ett moshav i Galileen, en by i Makedonien, en ikon). Enda träffen efter egen sökning är en karta över Västerbygden (Western-settlement-eng.png, CC BY-SA 3.0) på 638 × 443 px; för liten för kortet. |

## Amerika 1775–1808 (#2098, 2026-11-26)

Följande händelser i #2098 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/2098.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas.

| Händelse (id) | Varför ingen bild |
|---|---|
| `kgh-far-handelsmonopol` | 2026-11-26: Ingen kandidat i listan; sökningar på Den Kongelige Grønlandske Handel gav ingen användbar bild (flera nekades med HTTP 429). |
| `slaget-vid-vertieres` | 2026-11-26: Enda kandidaten i listan var samma Raffet-gravyr som visar Crête-à-Pierrot (används där). Egen sökning gav tre bilder under 800 px ([Bataille de Vertières.jpg](https://commons.wikimedia.org/wiki/File:Bataille_de_Verti%C3%A8res.jpg), 600 × 438 px, PD; en CC BY-SA 4.0-bild på 620 × 458 px; ett monument på 566 × 382 px): för små för kortet. |

## Amerika 1810–1865 (#2099, 2026-11-26)

19 av 20 händelser i #2099 fick bild. Följande lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/2099.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas.

| Händelse (id) | Varför ingen bild |
|---|---|
| `marques-de-olinda-1864` | 2026-11-26: Ingen kandidat i listan; Commons-sökningar på fartyget Marquês de Olinda, det paraguayanska kriget och ångbåtar på Paraguayfloden gav bara böcker (PDF) utan användbar bild. |

## Amerika 1915–1958 (#2101, 2026-11-26)

13 av 20 händelser i #2101 fick bild. Följande 7 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/2101.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas.

| Händelse (id) | Varför ingen bild |
|---|---|
| `slaget-vid-celaya` | 2026-11-26: Enda kandidaten ([Batalla celaya.jpg](https://commons.wikimedia.org/wiki/File:Batalla_celaya.jpg), PD) är 425 × 259 px; för liten för kortet. Commons-sökningen på slaget gav bara böcker. |
| `hubbles-lag` | 2026-11-26: Ingen kandidat; sökningar på Hubbles diagram från 1929 gav bara rapporter (PDF). |
| `kauffmannavtalet` | 2026-11-26: Händelsen saknades i granskningslistan. Enda träffen är en filmjournal (video, ogv, 400 × 300 px) om undertecknandet; en video är inte en bild. |
| `brasiliens-arbetsratt-clt-1943` | 2026-11-26: Ingen kandidat; sökningen på Vargas och CLT gav inga träffar. |
| `lattes-chacaltaya-1947` | 2026-11-26: Kandidaterna är porträtt av César Lattes (1949 och 1954) ur Arquivo Nacional, Fundo Correio da Manhã. Licensmallen ("Arquivo Nacional PD-license") kunde inte tolkas av programmet (API: Public domain) och används inte utan en människas bedömning; bilderna visar dessutom inte händelsen. |
| `gabriela-mistral-nobelpris-1945` | 2026-11-26: Enda kandidaten ([Gabriela Mistral 1945.jpg](https://commons.wikimedia.org/wiki/File:Gabriela_Mistral_1945.jpg), Anna Riwkin-Brick) är 280 × 396 px och fotografen dog 1970 enligt Wikimedia; filsidans skäl till public domain är inte kontrollerat. |
| `gronland-upphor-vara-koloni` | 2026-11-26: Enda kandidaten är en bokbild från 1911 med licensen "No restrictions", som programmet inte kan avgöra och som inte visar händelsen. |

## Asien 178000 f.Kr.–7071 f.Kr. (#2056 och #2057, 2026-11-26)

14 av 40 händelser fick bild i den här omgången. Ytterligare 5 har en utsedd kandidat som inte kunde hämtas (HTTP 429) och står i `data/utkast/bildbatch/asien-1-ej-hamtade.txt`. Följande 21 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/asien-1.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas.

| Händelse (id) | Varför ingen bild |
|---|---|
| `baishiya-denisovaner` | 2026-11-26: Enda kandidaten är ett diagram ur en artikel (Deep Tibetan admixture graph modeling) och visar inte platsen; en egen sökning på grottan gav inga träffar. |
| `sodra-kina-tidiga-tander` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `denisova-11` | 2026-11-26: Fotona av Denisovagrottan på Commons har licensmallen Wikimapia, som programmet inte kan tolka; de används inte utan en människas bedömning (ett annat foto av grottan används för `denisovaner`). |
| `neandertalare` | 2026-11-26: Händelsen saknades i granskningslistan; ingen egen sökning hann göras. |
| `al-wusta` | 2026-11-26: Ingen kandidat; sökningen på Al Wusta och fyndet gav inga träffar. |
| `tam-pa-ling` | 2026-11-26: Kandidaterna (figurer ur en vetenskaplig artikel, CC BY 4.0, och en tafonomibild) öppnades inte och bedömdes inte i den här omgången. |
| `gua-dagang-arkaisk-manniska` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `utbrottet-som-skapade-maninjausjon` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `pil-och-bage-i-fa-hien-lena` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `mammutkalven-ljuba` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `tonfisk-i-jerimalai` | 2026-11-26: Ingen kandidat i listan; en sökning på grottan nekades med HTTP 429. |
| `kilugrottan` | 2026-11-26: Händelsen saknades i granskningslistan; ingen egen sökning hann göras. |
| `amputationen-i-liang-tebo` | 2026-11-26: Ingen kandidat i listan; sökningen på Liang Tebo gav bara orelaterade böcker. |
| `obsidian-fran-nya-britannien` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `kuskusen-till-nya-irland` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `havet-dranker-sundaland` | 2026-11-26: Enda träffarna är kartor under 800 px (Sunda shelf.jpg, 638 × 416 px) eller regionala kartor; ingen lämplig bild. |
| `sutlej-lamnar-sin-gamla-dal` | 2026-11-26: Enda träffen är en modern karta över flodlopp (Sarasvati river.jpg); ämnet är omstritt och kartan visar inte händelsen, så den används inte utan bedömning. |
| `noshorning-i-vargvalpens-mage` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `torressundet-bildas` | 2026-11-26: Kandidaterna var fel motiv (en gammal karta över Kaukasus, en satellitbild av hela Australien) eller hade en otillåten licens; en egen sökning gav bara en bild på 444 × 446 px. |
| `vaxtresterna-i-spirit-cave` | 2026-11-26: Sökningen på Spirit Cave gav bara bilder av en annan grotta (Spirit Well Cave); ingen lämplig bild. |
| `keramiken-i-gosan-ri` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |

## Asien 7051 f.Kr.–1275 f.Kr. (#2058 och #2059, 2026-11-26)

13 av 40 händelser fick bild i den här omgången. Följande 27 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/asien-2.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Många står som "ingen egen sökning hann göras": Wikimedia nekade upprepat med HTTP 429, och de kan tas om i en senare omgång.

| Händelse (id) | Varför ingen bild |
|---|---|
| `kuk-jordbruk` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `lacket-i-kakinoshima` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `jiahu-jast-dryck` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `ris-i-lahuradewa` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `elsjankakulturens-lerkarl` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `kurilsjons-kaldera-bildas` | 2026-11-26: Ingen kandidat i listan; sökningen på Kurilsjön gav inga träffar. |
| `skidfragment-vid-sindorsjon` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `vassbatar-vid-h3-i-kuwait` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `eridu-grundas` | 2026-11-26: Ingen kandidat i listan; sökningarna på Eridu gav inga träffar. |
| `mustatilerna-i-arabien` | 2026-11-26: Ingen kandidat i listan; sökningen på mustatiler nekades med HTTP 429. |
| `aitapeskallen-och-tsunamin` | 2026-11-26: Händelsen gäller en skalle (mänskliga kvarlevor); bilder av kvarlevor avstås i den här omgången och ingen sökning gjordes. |
| `naqadakulturen` | 2026-11-26: Händelsen saknades i granskningslistan; ingen egen sökning hann göras. |
| `boplatsen-i-amsa-dong` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `botai-hastar` | 2026-11-26: Ingen kandidat i listan; sökningen gav bara en artikel och en figur (inte bilder av platsen eller hästarna). |
| `pesten-vid-angara` | 2026-11-26: Händelsen gäller en gravplats med människor som dog av pest (kvarlevor); bilder av kvarlevor avstås och ingen sökning gjordes. |
| `niuheliang-gudinnans-tempel` | 2026-11-26: Kandidaterna är museiföremål ur gravar (jadeföremål) och en keramikfigur på 1000 × 1138 px, samt vägstationer med platsens namn; ingen bild visar templet. Gravföremål avstås. |
| `bhirrana` | 2026-11-26: Händelsen saknades i granskningslistan; ingen egen sökning hann göras. |
| `kopparbrytning-i-kargaly` | 2026-11-26: Ingen kandidat i listan; sökningen på Kargaly gav inga träffar (nekades delvis med HTTP 429). |
| `flankskred-pa-piton-de-la-fournaise` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `spetalska-i-balathal` | 2026-11-26: Händelsen gäller ett skelett med tecken på spetälska (mänskliga kvarlevor); bilder av kvarlevor avstås och ingen sökning gjordes. |
| `torka-vid-mare-aux-songes` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `dilmun-handelsplats` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `mumierna-i-xiaohe` | 2026-11-26: Händelsen gäller mumier (mänskliga kvarlevor och gravar); bilder av kvarlevor avstås. |
| `lapitakulturen-i-bismarckarkipelagen` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `ambumstenen` | 2026-11-26: Händelsen saknades i granskningslistan; ingen egen sökning hann göras. |
| `stort-utbrott-i-witori` | 2026-11-26: Ingen kandidat i listan; sökningen på Witori gav bara orelaterade träffar. |

## Asien 1269 f.Kr.–205 f.Kr. (#2060 och #2061, 2026-11-26)

16 av 40 händelser fick bild i den här omgången. Följande 24 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/asien-3.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Många står som "ingen egen sökning hann göras": Wikimedia nekade upprepat med HTTP 429, och de kan tas om i en senare omgång.

| Händelse (id) | Varför ingen bild |
|---|---|
| `nauru-befolkas` | 2026-11-26: Kandidaterna är krigsfoton och vapen/flaggor från 1943 och senare; inget visar platsen eller befolkningen. Ingen lämplig bild. |
| `risodlingen-nar-japan` | 2026-11-26: Ingen kandidat i listan; sökningen på Toro-lämningarna gav inga träffar. |
| `arvsmassa-fran-palau` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `lapitafolket-pa-taumako` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `stora-dammen-i-marib` | 2026-11-26: Enda träffarna visar den moderna dammen (1986) eller är otydliga; ingen bild som säkert visar den forntida dammen. |
| `arvsmassa-fran-watom` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `paninis-grammatik` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `mahavira` | 2026-11-26: Händelsen saknades i granskningslistan; sökningen på statyer av Mahavira gav inga träffar. |
| `skylax-seglar-nerfor-indus` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `kungsvagen-susa-sardes` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `belagringen-av-tyros` | 2026-11-26: Enda kandidaten är en karta på 738 × 563 px (Siege tryre.gif); en egen sökning gav bara böcker utan användbar bild. |
| `nearchos-flotta-fran-indus` | 2026-11-26: Enda kandidaten är en bokbild med licensen "No restrictions", som programmet inte kan avgöra. |
| `cuju-bollspel-i-kina` | 2026-11-26: Enda kandidaten är ett kinesiskt fotbollsamulett (mynt) av oklar datering och upphov ("Unknown authorship"); används inte. |
| `qins-enandekrig` | 2026-11-26: Enda kandidaten är en karta (Hou Xuanxuan, CC BY-SA 4.0); en karta visar inte händelsen och används inte när något bättre kan finnas. |
| `qin-erovrar-han` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `handan-faller-228-fkr` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `qin-intar-ji` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `daliang-satts-under-vatten` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `qin-erovrar-chu` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `chu-han-kriget` | 2026-11-26: Enda kandidaten är en modern karta (Chu-Han Contention.png); används inte. |
| `slaget-vid-pengcheng` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |

## Asien 205 f.Kr.–637 (#2062 och #2063, 2026-11-26)

12 av 40 händelser fick bild i den här omgången. Följande 28 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/asien-4.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Många står som "ingen egen sökning hann göras": Wikimedia nekade upprepat med HTTP 429, och de kan tas om i en senare omgång.

| Händelse (id) | Varför ingen bild |
|---|---|
| `slaget-vid-jingxing` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `slaget-vid-weifloden` | 2026-11-26: Enda kandidaten (Battle at the Wei River (Weihe).jpg) visar enligt filsidan en scen ur Dunganupproret (1862–1877) och inte slaget 204 f.Kr.; den används inte. |
| `liu-bang-blir-kejsare` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `jordbavningen-i-judeen-31-fkr` | 2026-11-26: Kandidaterna visar Tiberias (David Roberts, 1855) och en bokbild; ingen koppling till jordbävningen. Ingen lämplig bild. |
| `handelshamnen-adulis` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `han-folkrakningen-ar-2` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `gula-floden-byter-lopp-ar-11` | 2026-11-26: Enda träffen ("Old Course of the Yellow River", foto 2012) anger inte vilken flodfåra eller vilken ändring den visar och kan gälla ett senare lopp; används inte utan säker koppling. |
| `vita-hastens-tempel` | 2026-11-26: Kandidaterna visar det thailändska templet i Vita hästens tempelområde, inte det ursprungliga templet; används inte utan säker koppling. |
| `gan-ying-mot-rom` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `rabatakinskriften` | 2026-11-26: Enda träffen (RabatakInscription.jpg) har en filbeskrivning som själv säger att identifieringen är omstridd ("however, this is disputed"); används inte. |
| `sandebud-fran-rom-via-rinan` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `gaststjarnan-sn-185` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `slaget-vid-vita-vargens-berg` | 2026-11-26: Enda kandidaten är en modern karta (End of Han Dynasty Warlords.png); används inte. |
| `aksums-mynt` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `antoniusklostret` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `aksums-stora-steler` | 2026-11-26: Kandidaten (Aksum, stele 3, Sailko, CC BY 3.0) kunde inte öppnas på Commons med den angivna filnamnsskrivningen (HTTP 404 på filsidan) och användes därför inte. |
| `slakten-i-imdang-och-joyeong` | 2026-11-26: Händelsen gäller släktband bland människor begravda i gravar (kvarlevor och gravar); bilder avstås och ingen sökning gjordes. |
| `loulan-overges` | 2026-11-26: Enda träffen är en karta (The Ruins of Lou-lan, 1935); används inte. |
| `ge-hongs-handbok-mot-feber` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `offerpalarna-i-kutai` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `jordbavningarna-i-galileen-363` | 2026-11-26: Kandidaterna är synagogan vid Nevoraya i Biriyaskogen och Nabratein-synagogan; filsidorna kopplar dem inte till jordbävningarna år 363, så de används inte. |
| `torka-i-sasanidernas-persien` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `aryabhatiya` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `arabiska-erovringarna` | 2026-11-26: Enda kandidaten är en karta (Map of expansion of Caliphate.svg); används inte. |
| `jerusalem-intas-637` | 2026-11-26: Enda kandidaten visar Al-Aqsa-moskén (foto 1982, dubbellicens); kopplingen till kapitulationen är otydlig och platsen helig, så den används inte utan bedömning. |

## Asien 637–1521 (#2064 och #2065, 2026-11-26)

20 av 40 händelser fick bild i den här omgången. Följande 20 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/asien-5.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Flera står som "ingen egen sökning hann göras": Wikimedia nekade upprepat med HTTP 429, och de kan tas om i en senare omgång.

| Händelse (id) | Varför ingen bild |
|---|---|
| `slaget-vid-jalula` | 2026-11-26: Enda kandidaterna är två stridsdiagram ritade av en Wikimedia-användare (BATTLE DISPOSITION 1-jalula.JPG, Phase Ijalula.JPG) utan angiven källa för uppställningen; används inte. |
| `jiaozi-statliga-sedlar` | 2026-11-26: Enda träffen (Jiao zi.jpg, PD) är bara 308 px bred och blir suddig i kortet; en större bild på en jiaozi-sedel eller ett tryckblock återstår att söka. |
| `nizamiyya-i-bagdad` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `kutadgu-bilig` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `jalalikalendern` | 2026-11-26: Händelsen saknades i den automatiska listan (verktyget hoppade över den); ingen egen sökning hann göras. |
| `shen-kuo-magnetkompassen` | 2026-11-26: Träffarna är bara skannade bokvolymer (PDF) av Mengxi bitan; ingen bild som visar kompassen eller Shen Kuo, så ingen används. |
| `zagwedynastin` | 2026-11-26: Händelsen saknades i den automatiska listan. Egen sökning gav en karta (ZagweMap.jpg, CC0 för en karta ur en bok från 1972, osäker licens) och foton på levande kyrkor i Lalibela; ingen används utan närmare bedömning. |
| `slaget-vid-uji-1180` | 2026-11-26: Enda kandidaten (Fenixhallen i Byōdō-in) används i stället för händelsen `byodo-in-blir-tempel`; samma fil används inte för två händelser. En bild som visar slaget återstår att söka. |
| `mongolerna-anfaller-vastra-xia` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `mongolerna-intar-buchara` | 2026-11-26: Ingen kandidat i listan; sökningen efter Kalyanminareten stoppades av HTTP 429. |
| `sukhothairiket-grundas` | 2026-11-26: Kandidaterna är ett foto (Sukhothai, Wat, Thailand.jpg) vars licens verktyget flaggade (ingen igenkänd licensmall) och en karta från 1901; används inte. |
| `observatoriet-i-maragheh` | 2026-11-26: Foto utsett (Maragheh observatory 1.JPG, Elmju, CC BY-SA 3.0, nutida foto av skyddshallen på platsen) men ryms inte i den här omgångens tak på 20 bilder; kan tas i nästa omgång. |
| `forsta-slaget-i-hakatabukten` | 2026-11-26: Kandidaten (Mooko-HakataWall.jpg, försvarsmuren vid Hakata ur Mōko Shūrai Ekotoba) visar enligt filsidan muren under invasionerna; filsidan säger inte att muren fanns 1274, så den används inte här. |
| `mongolerna-landar-pa-tsushima-1274` | 2026-11-26: Kandidaten är en kinesisk provinskarta från Qingtiden (Da Qing fen sheng yu tu); den visar inte händelsen och används inte. |
| `jordbavningen-i-hongdong-1303` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `pesten-vid-issyk-kul` | 2026-11-26: Händelsen gäller pestgravar (mänskliga kvarlevor och gravar); bilder avstås och ingen sökning gjordes. |
| `malacka-grundas` | 2026-11-26: Kandidaterna är portugisiska tennmynt från Malacka (1500-talet) och har ingen koppling till sultanatets grundande; används inte. |
| `safaviderna-tar-makten-1501` | 2026-11-26: Träffarna är porträtt av Ismail I (Behzad, Altissimo m.fl.) men alla är mindre än 800 px och skulle bli suddiga i kortet; en större bild återstår att söka. |
| `funjsultanatet-grundas` | 2026-11-26: Sökningen gav inga träffar; ingen egen vidare sökning hann göras. |

## Asien 1526–1853 (#2066 och #2067, 2026-11-26)

14 av 40 händelser fick bild i den här omgången. Följande 26 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/asien-6.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Flera står som "ingen egen sökning hann göras": Wikimedia nekade upprepat med HTTP 429, och de kan tas om i en senare omgång.

| Händelse (id) | Varför ingen bild |
|---|---|
| `saavedra-over-stilla-havet` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `portugiserna-landstiger-i-massawa` | 2026-11-26: Egen sökning gav en gravyr av Cristóvão da Gama (Cristovao da Gama in Abyssinia.jpg) vars filsida anger "source: unknown" och okänd upphovsperson; licensen (PD-old-70) vilar på ett antagande och används inte. |
| `slaget-vid-wofla` | 2026-11-26: Kandidaten (Burning of churches by the Adalites..., konstnär verksam cirka 1900) har licensmallen CC0 satt av uppladdaren för ett verk av en konstnär verksam 1900, vilket är osäkert; används inte. Övriga träffar är små eller en karta. |
| `jordbavningen-i-shaanxi-1556` | 2026-11-26: Kandidaterna är nutida foton av Daci'en-templet i Xi'an och en liten karta; filsidorna kopplar inte templet till jordbävningen, så de används inte. |
| `mendana-nar-salomonoarna` | 2026-11-26: Enda kandidaten är en liten karta (495 px); används inte. Sökning efter samtida bilder gav bara bokskanningar (PDF). |
| `slaget-vid-komaki-nagakute` | 2026-11-26: Enda kandidaten (nutida foto av slagfältet, CC BY-SA 3.0) flaggades för licensen; används inte utan närmare kontroll. |
| `slaget-vid-chungju-1592` | 2026-11-26: Enda kandidaten är en japansk bild (588 px bred) som blir suddig i kortet; en större bild återstår att söka. |
| `sjoslaget-vid-hansan` | 2026-11-26: Kandidaten (Documentary painting of the Battle of Hansan Island) har licensen KOGL Type 1, som inte ingår i de tillåtna licenserna; används inte. En annan träff (Битва при Хансандо) saknar tydlig källa. |
| `farden-till-vastern-1592` | 2026-11-26: Kandidaterna är foton av ett tåg (fel motiv); ingen bild som visar boken eller händelsen hann sökas. |
| `belagringen-av-pyongyang-1593` | 2026-11-26: Enda träffarna (Chinapyongyangimjin.jpg, Battle of Pyongyang 1593.JPG) är mindre än 800 px; en större bild återstår att söka. |
| `slaget-vid-haengju` | 2026-11-26: Enda kandidaten är ett nutida foto av ett monument (Haengjudaecheopbi); modernt konstverk och stående bild, används inte. |
| `sjoslaget-vid-myeongnyang` | 2026-11-26: Enda kandidaten (Navalzhugenu2.jpg) visar ett kinesiskt fartyg och är bara 464 px bred; används inte. |
| `adi-granth-i-gyllene-templet` | 2026-11-26: Kandidaterna är nutida foton av Gyllene templet i Amritsar, en aktiv helig plats där pilgrimer ofta syns; avstås tills en människa bedömt det. Ingen egen vidare sökning hann göras. |
| `torres-seglar-genom-torressundet` | 2026-11-26: Enda kandidaten (Torres Strait.jpg) är en liten stående bild (444 px); används inte. |
| `spansk-chamorriska-krigen` | 2026-11-26: Enda kandidaten (kvinnor som sköter trädgårdar vid regeringscentret på Guam, 1800-tal) är liten (604 px) och visar inte krigen; urfolkets kulturarv, används inte. |
| `khalsa-grundas` | 2026-11-26: Egen sökning gav en 1800-talsmålning av Khalsas grundande (PD-art, upphovsperson okänd, källa Instagram) och en fresk; religiösa bilder av Guru Gobind Singh och svag proveniens, så de avstås tills en människa bedömt dem. |
| `sirhind-1758` | 2026-11-26: Kandidaterna är små brev (Marathi letter references…, cirka 525 px); används inte. |
| `slaget-vid-barari-ghat` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `marathas-tar-delhi-1760` | 2026-11-26: Kandidaterna är en karta från 1768 och små brevbilder; används inte. |
| `slaget-vid-kunjpura` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `svalten-i-bengalen-1770` | 2026-11-26: Enda kandidaten (Distressed Natives Going to the Relief Works, The Graphic 1874) hör enligt titeln till en senare hungersnöd (1874), inte till 1770; används inte. |
| `tenmei-svalten` | 2026-11-26: Kandidaten (Great Tenmei famine.jpg) visar enligt filsidan människor som äter hästar och människokött och har licensen CC BY-SA 4.0 för ett verk från 1790-talet utan känd upphovsperson; osäker licens och mycket obehaglig bild, används inte. |
| `skarmytslingen-vid-kowloon-1839` | 2026-11-26: Kandidaten (Hong-kong, from Kow-loon, 1841–1842) visar en senare vy och inte skärmytslingen 1839; används inte. |
| `andra-slaget-vid-chuanbi` | 2026-11-26: Kandidaterna (Attack and Capture of Chuenpee, Nemesis in Anson's Bay) hör enligt bildtexterna till striderna i januari 1841 och är inte uttryckligen kopplade till det andra slaget; används inte utan säker koppling. |
| `bab-framtrader-1844` | 2026-11-26: Ingen kandidat i listan; Báb avbildas inte (bilder av Báb behandlas med vördnad inom bahá'í) och ingen sökning gjordes. |
| `norra-expeditionen-taiping` | 2026-11-26: Enda träffen är ett foto av Chiang Kai-shek vid en grav (fel motiv); används inte. |

## Asien 1856–1950 (#2068 och #2069, 2026-11-26)

10 av 40 händelser fick bild i den här omgången. Följande 30 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/asien-7.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Flera står som "ingen egen sökning hann göras": Wikimedia nekade upprepat med HTTP 429, och de kan tas om i en senare omgång.

| Händelse (id) | Varför ingen bild |
|---|---|
| `tianjingincidenten` | 2026-11-26: Händelsen saknades i den automatiska listan (verktyget hoppade över den); ingen egen sökning hann göras. |
| `indiska-upproret-1857` | 2026-11-26: Enda kandidaten är en karta (Indian Rebellion of 1857.jpg, 1912) med licensflagga; används inte. |
| `belagringen-av-cawnpore` | 2026-11-26: Enda kandidaten (gravyr ur The History of the Indian Mutiny, 1858, CC0 enligt British Library) visar mord på kvinnor och barn i båtar vid Satichaura Ghat och är en brittisk propagandabild; avstås tills en människa bedömt det. |
| `belagringen-av-lucknow` | 2026-11-26: Enda kandidaten ("The Relief of Lucknow", cirka 1914) är 777 × 394 px och ett senare konstverk; används inte. |
| `slaget-vid-gwalior-1858` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `slaget-vid-shanghai-1861` | 2026-11-26: Träffarna är kartor och diagram från 1937 ("Why the Fighting in Shanghai"); de hör inte till striderna 1861 och används inte. |
| `tredje-slaget-vid-nanjing` | 2026-11-26: Enda kandidaten (Third Battle of Nanking.jpg) är bara 538 px bred; används inte. |
| `muhammad-ahmad-utropar-sig-till-mahdi` | 2026-11-26: Enda kandidaten är ett porträtt (724 × 928 px) utan känt datum eller källa; används inte. |
| `bac-ninh-falttaget` | 2026-11-26: Enda kandidaten (Prise de Bac-Ninh.jpg, 1884) är bara 416 px bred; används inte. |
| `forsta-italiensk-etiopiska-kriget` | 2026-11-26: Enda kandidaten är ett nutida foto (stående, filsidan oklar); används inte. |
| `slaget-vid-coatit` | 2026-11-26: Enda kandidaten är ett porträtt av en italiensk kapten (Federico Ciccodicola, 1889), inte striden; används inte. |
| `slaget-vid-amba-alagi-1895` | 2026-11-26: Enda kandidaten (Ras Mekonnen Amba Alage-2.jpg) har oklart ursprung och stående format; används inte utan närmare kontroll. |
| `belagringen-av-mekelle` | 2026-11-26: Enda kandidaten (Mekele 1896.jpg) är bara 687 px bred; används inte. |
| `ross-malaria-myggan` | 2026-11-26: Kandidat utsedd (Major Ronald Ross ur A practical study of malaria, 1909, Internet Archive Book Images) men verktyget kunde inte avgöra licensen (API: "No restrictions", ingen igenkänd mall); används inte. |
| `slaget-vid-quingua` | 2026-11-26: Enda kandidaten (Battle of Quingua.jpg) har licensrisk och är troligen en modern målning; används inte. |
| `boxarupproret` | 2026-11-26: Händelsen saknades i den automatiska listan och sökningen efter belägringen av legationerna gav inga träffar; ingen egen vidare sökning hann göras. |
| `rysk-japanska-kriget` | 2026-11-26: Enda kandidaten är liten (655 × 916 px, stående); används inte. |
| `raja-harishchandra-har-premiar` | 2026-11-26: Enda kandidaten (affisch för filmen, 256 × 390 px) är för liten; används inte. |
| `bose-statistiken` | 2026-11-26: Kandidat utsedd (Satyendra-nath-bose.jpg, foto från 1915, PD-India, okänd upphovsperson, källa en webbplats) men inte hämtad (HTTP 429) och proveniensen är svag; används inte. |
| `ramaneffekten` | 2026-11-26: Händelsen saknades i den automatiska listan; ingen egen sökning hann göras. |
| `andra-kinesisk-japanska-kriget` | 2026-11-26: Enda kandidaten är en karta (Japanese Occupation of China 1940); används inte. |
| `nanjingmassakern` | 2026-11-26: Händelsen gäller ett massmord; bilder av offer avstås och ingen sökning gjordes. |
| `lahoreresolutionen-1940` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `svalten-i-henan-1942` | 2026-11-26: Enda kandidaten är ett pressfoto av hungrande människor (Agsphoto 11239 full.jpg); avstås tills en människa bedömt om en värdig bild finns. |
| `svalten-i-bengalen-1943` | 2026-11-26: Kandidaterna är foton av utsvultna människor (Calcutta 1943); avstås tills en människa bedömt om en värdig bild finns. |
| `arabisk-israeliska-kriget-1948` | 2026-11-26: Enda kandidaten är en karta (1948 Arab Israeli War, May 15–June 10); används inte. |
| `lydda-och-ramle-1948` | 2026-11-26: Kandidaterna är en israelisk soldatbild och en bild av palestinier i Ramle (liten) med oklar koppling till fördrivningen; avstås tills en människa bedömt urvalet av perspektiv. |
| `operation-uvda` | 2026-11-26: Enda kandidaten (Raising the Ink Flag at Umm Rashrash) har licensflagga och är ett senare, uppsatt foto; används inte. |
| `operation-yoav` | 2026-11-26: Kandidaten (Beersheba 1948.jpg, Israels statliga presskontor, PD-Israel) är fri enligt israelisk lag men fotot från 1948 kan fortfarande vara upphovsrättsskyddat i USA (URAA); används inte tills en människa bedömt det. |

## Asien 1950–1975 (#2070 och #2071, 2026-11-26)

13 av 40 händelser fick bild i den här omgången. Följande 27 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/asien-8.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Flera står som "ingen egen sökning hann göras": Wikimedia nekade upprepat med HTTP 429, och de kan tas om i en senare omgång.

| Händelse (id) | Varför ingen bild |
|---|---|
| `nordkoreas-anfall-1950` | 2026-11-26: Kandidaterna ("Korean War, train attack", en kinesisk krigsfartygsbild, en övning 2020-talet) hör inte till anfallet i juni 1950 eller är nutida; används inte. Ingen egen vidare sökning hann göras. |
| `slaget-vid-onjong` | 2026-11-26: Enda kandidaten är en karta (Map Chinese intervention.jpg); används inte. |
| `tredje-slaget-om-seoul` | 2026-11-26: Enda kandidaten (UK 29th Brigade Prisoner.jpg) är bara 450 px bred; används inte. |
| `ambedkar-blir-buddhist` | 2026-11-26: Ingen kandidat i listan; egen sökning gav bara bilder under 500 px (460 × 275 px m.fl.), som blir suddiga i kortet; används inte. |
| `stora-spranget` | 2026-11-26: Enda kandidaten (People's commune canteen) är 400 × 416 px; används inte. |
| `sexdagarskriget` | 2026-11-26: Händelsen saknades i den automatiska listan. Egen sökning gav foton av Boris Carmi (CC BY 4.0) som verktyget flaggade (ingen igenkänd licensmall) och israeliska GPO-bilder från 1967 med oklar USA-status; används inte utan närmare kontroll. |
| `slaget-vid-abu-ageila-1967` | 2026-11-26: Enda kandidaten (GPO, Centurion Tanks, CC BY-SA 3.0) har licensflagga; används inte utan närmare kontroll. |
| `golanhojderna-1967` | 2026-11-26: Kandidaten (Israeli tanks advancing on the Golan Heights, D327-098) har CC BY-SA 4.0 enligt API:et men ingen igenkänd licensmall på filsidan; verktyget flaggade den, så den används inte. |
| `belagringen-av-khe-sanh` | 2026-11-26: Enda kandidaten (Tquad.jpg) är bara 699 × 344 px; används inte. |
| `faltaget-i-kambodja-1970` | 2026-11-26: Enda kandidaten är en karta (Map Cambodian Incursion May 70); används inte. |
| `ohsumi-japans-forsta-satellit` | 2026-11-26: Kandidaten (Ohsumi.jpg, CC BY-SA 3.0) är en montage av en satellitbild och en NASA-bild där delbildens licens inte är kontrollerad; används inte. |
| `bangladeshs-befrielsekrig` | 2026-11-26: Enda kandidaten är en karta (Bangladesh 1971 Liberation.jpg); används inte. |
| `operation-searchlight` | 2026-11-26: Kandidaterna är ett diagram, en montage och ett modernt verk med oklar proveniens; används inte. |
| `bangladeshs-sjalvstandighet-utropas` | 2026-11-26: Kandidaterna är foton från 2026 av ministrar och minnesceremonier, inte utropandet 1971; används inte. |
| `mujibnagarregeringen` | 2026-11-26: Händelsen saknades i den automatiska listan; ingen egen sökning hann göras. |
| `slaget-vid-hilli` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `operation-lam-son-719` | 2026-11-26: Enda kandidaten är en karta (Map Lam Son 719); används inte. |
| `saljut-1` | 2026-11-26: Enda kandidaten (frimärke från 1972, PD-RU-exempt) visar en rymdstation med ett rymdskepp men filsidan nämner inte Saljut 1 och licensen för frimärken är osäker; används inte. |
| `ramsarkonventionen` | 2026-11-26: Händelsen saknades i den automatiska listan; ingen egen sökning hann göras. |
| `jom-kippurkriget` | 2026-11-26: Enda kandidaten (Yom Kippur War. XXXVI, CC BY-SA 3.0) har licensflagga; används inte utan närmare kontroll. Händelsen "slaget om Suez" har fått en egen bild. |
| `tararnas-dal-1973` | 2026-11-26: Enda kandidaten är en karta (Golan heights theater); används inte. |
| `slaget-vid-kinesiska-farmen` | 2026-11-26: Enda kandidaten är en karta (1973 Sinai war maps); används inte. |
| `saigons-fall` | 2026-11-26: Enda kandidaten är en karta (HCMCampaign.svg); används inte. |
| `papua-nya-guinea-blir-sjalvstandigt` | 2026-11-26: Kandidaterna är kartor; används inte. |
| `aryabhata-indiens-forsta-satellit` | 2026-11-26: Enda kandidaten (Aryabhata Satellite.jpg) är bara 484 × 381 px; används inte. |
| `folkmordet-i-kambodja` | 2026-11-26: Enda kandidaten visar skallar från "killing fields" (mänskliga kvarlevor); bilder av kvarlevor avstås. |

## Asien 1978–2021 (#2072 och #2073, 2026-11-26)

13 av 38 händelser fick bild i den här omgången. Följande 25 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/asien-9.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Flera står som "ingen egen sökning hann göras": Wikimedia nekade upprepat med HTTP 429, och de kan tas om i en senare omgång.

| Händelse (id) | Varför ingen bild |
|---|---|
| `iranska-revolutionen` | 2026-11-26: Kandidaterna (demonstrationsbilder 1979) är under 800 px eller har oklar licens (GFDL ensamt, okänd fotograf); används inte. |
| `iran-irak-kriget` | 2026-11-26: Enda kandidaten är en montage (380 px); används inte. |
| `tankerkriget` | 2026-11-26: Händelsen saknades i den automatiska listan; egen sökning gav inga lämpliga bilder. |
| `operation-ramadan` | 2026-11-26: Enda kandidaten är en liten karta (328 px); används inte. |
| `svalten-i-etiopien-1983-1985` | 2026-11-26: Enda kandidaten (Opbushel.jpg) är bara 500 px bred och har licensflagga; bilder av hungersnöden avstås tills en människa bedömt om en värdig bild finns. |
| `forsta-slaget-om-al-faw` | 2026-11-26: Enda kandidaten (Al-faw.jpg) är bara 495 px bred; används inte. |
| `halabja-1988` | 2026-11-26: Enda kandidaten visar familjegravar för offren (gravar); bilder av gravar avstås. |
| `vapenvilan-iran-irak-1988` | 2026-11-26: Enda kandidaten är en liten montage (572 px); används inte. |
| `bougainvillekonflikten` | 2026-11-26: Händelsen saknades i den automatiska listan; egen sökning efter Panguna gav inga träffar. |
| `upproret-vid-panguna` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `panguna-gruvan-stangs` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `himmelska-fridens-torg-1989` | 2026-11-26: Enda kandidaten (CC BY 2.5, 550 × 749 px) är liten och stående; används inte. Pressbilder från protesterna är inte fria. |
| `irak-invaderar-kuwait` | 2026-11-26: Enda kandidaten visar ett övergivet irakiskt stridsvagn på vägen till Kuwait City i februari 1991, alltså efter befrielsen och inte invasionen 1990; används inte. |
| `slaget-vid-khafji` | 2026-11-26: Kandidaterna är en bred bild (1000 × 442) och en bild (Cleaning up Khafji.jpg) som efter konvertering ser konstgjord ut; används inte utan närmare kontroll. |
| `slaget-vid-73-easting` | 2026-11-26: Enda kandidaten (Type 69 Operation Desert Storm.jpg) visar enligt filsidan en irakisk stridsvagn som brinner efter en attack av brittiska 1:a pansardivisionen och hör inte till slaget vid 73 Easting; används inte. |
| `vapenvila-i-gulfkriget` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `arawa-aterintas` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `sandlineaffaren` | 2026-11-26: Händelsen saknades i den automatiska listan; ingen egen sökning hann göras. |
| `asienkrisen-1997` | 2026-11-26: Enda kandidaten är en karta (PIIGS Mk 4 map.png) och hör inte till Asienkrisen; används inte. |
| `kriget-i-afghanistan-2001` | 2026-11-26: Enda kandidaten är en collage (926 px); används inte. |
| `slaget-vid-tora-bora` | 2026-11-26: Enda kandidaten är en liten karta (450 px) med licensflagga; används inte. |
| `operation-anaconda` | 2026-11-26: Enda kandidaten är en karta (AnacondaAreaOfOperations.jpg); används inte. |
| `saddam-hussein-tillfangatas` | 2026-11-26: Enda kandidaten (SaddamSpiderHole.jpg) är 640 × 480 px och blir suddig i kortet; används inte. |
| `folkomrostning-om-bougainvilles-sjalvstandighet` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `talibanerna-intar-kabul-2021` | 2026-11-26: Enda kandidaten (Crowds in front of Kabul International Airport) har licensflagga; används inte. |

## Amerika 21500 f.Kr.–600 (#2091 och #2094, 2026-11-26)

14 av 40 händelser fick bild i den här omgången. Följande 26 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/amerika-1.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Flera står som "ingen egen sökning hann göras": Wikimedia nekade upprepat med HTTP 429, och de kan tas om i en senare omgång.

| Händelse (id) | Varför ingen bild |
|---|---|
| `bonnevillefloden` | 2026-11-26: Händelsen saknades i den automatiska listan; ingen egen sökning hann göras. |
| `monte-verde` | 2026-11-26: Enda kandidaten (Monte Verde 3.JPG, CC BY-SA 3.0) visar enligt filsidan "ett nationalmonument i Chile" men bilden är en park med en vattenspegel utan synliga lämningar; kopplingen till boplatsen är oklar och bilden används inte. |
| `havet-bryter-igenom-vid-berings-sund` | 2026-11-26: Kandidaterna är kartor och en satellitbild med licensen CC BY-SA 3.0 IGO (inte en tillåten licens); används inte. |
| `pumpan-tams-i-guila-naquitz` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `lapa-do-santo-begravningar` | 2026-11-26: Enda kandidaten visar en utgrävd begravning med skelett (mänskliga kvarlevor); bilder av kvarlevor avstås. |
| `potatisen-tams` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `koster-hundgravar` | 2026-11-26: Enda kandidaten (utgrävningen vid Koster 1973, NARA/EPA) visar enligt sin titel en utgrävning av en indiansk gravplats; gravplats och urfolkets kulturarv, bilden avstås. |
| `obsidian-fran-oregon-under-huronsjon` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `majsen-tams-i-balsasdalen` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `kopparkulturen-vid-stora-sjoarna` | 2026-11-26: Enda kandidaten är en holländsk atlas från cirka 1685 ("Aangezicht op het pavilioen") som inte hör till kopparkulturen; används inte. |
| `agassizsjon-toms` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `windover-gravarna` | 2026-11-26: Händelsen gäller gravar med människoben; bilder av kvarlevor och gravar avstås och ingen sökning gjordes. |
| `chinchorromumier` | 2026-11-26: Händelsen gäller mumier (mänskliga kvarlevor); bilder avstås och ingen sökning gjordes. |
| `indigo-i-huaca-prieta` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `la-tolita-storhetstid` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `moche-kulturen` | 2026-11-26: Kandidaterna ("Tomb of Lord of Sipán", Museo-rekonstruktioner av en grav) ligger nära en gravplats och har inte granskats för kvarlevor; används inte utan närmare kontroll. |
| `torka-pa-yucatan-150-250` | 2026-11-26: Kandidaterna är moderna satellitbilder av bränder (2020); de visar inte torkan och används inte. |
| `la-mojarra-stele-1` | 2026-11-26: Enda kandidaten (Harvestermountainlord.jpg) är 286 × 473 px och visar inte stelen; används inte. |
| `pachacamac` | 2026-11-26: Händelsen saknades i den automatiska listan. Egen sökning gav Flickr-bilder av platsen, men den bild som hämtades visar hästar i dis och inte lämningarna; används inte. |
| `nya-grodor-hos-hohokam` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `el-mollekulturen` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `havsytan-star-nastan-still-i-franska-polynesien` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `casarabekulturen` | 2026-11-26: Händelsen saknades i den automatiska listan; ingen egen sökning hann göras. |
| `tainofolk-nar-bahamas` | 2026-11-26: Enda kandidaten ("The merchant vessel", 1884) hör inte till Taínofolkets färder och har licensflagga; används inte. |
| `wari-riket` | 2026-11-26: Ingen kandidat i listan; sökningen efter Pikillacta gav inga träffar. |

## Amerika 1520–1914 (#2097 och #2100, 2026-11-26)

13 av 40 händelser fick bild i den här omgången. Följande 27 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/amerika-2.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Flera står som "ingen egen sökning hann göras": Wikimedia nekade upprepat med HTTP 429, och de kan tas om i en senare omgång.

| Händelse (id) | Varför ingen bild |
|---|---|
| `smittkoppor-i-tenochtitlan-1520` | 2026-11-26: Ingen kandidat i listan; bilder av sjuka och döda avstås tills en människa bedömt dem; ingen egen sökning hann göras. |
| `atahualpa-avrattas` | 2026-11-26: Enda kandidaten (porträtt, 355 × 458 px) är för liten; används inte. |
| `cocoliztli-1545` | 2026-11-26: Ingen kandidat i listan; bilder av sjuka och döda avstås; ingen egen sökning hann göras. |
| `san-marcos-universitet-1551` | 2026-11-26: Enda kandidaten (UNMSM sedes principales.png, CC BY-SA 4.0) är en sammanställning av moderna byggnader; används inte. |
| `vilcabamba-intas-1572` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `mita-i-potosi-1573` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `cocoliztli-1576` | 2026-11-26: Ingen kandidat i listan; bilder av sjuka och döda avstås; ingen egen sökning hann göras. |
| `palmares-quilombo` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `sor-juana-respuesta-1691` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `godthab-grundas` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `sjuarskriget` | 2026-11-26: Händelsen saknades i den automatiska listan; ingen egen sökning hann göras. |
| `stand-watie-kapitulerar` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `trippelalliansfordraget` | 2026-11-26: Händelsen saknades i den automatiska listan; ingen egen sökning hann göras. |
| `slaget-vid-curupayty` | 2026-11-26: Enda kandidaten (Batalhacurupaiti.jpg) är bara 400 × 285 px; används inte. |
| `humaita-faller-1868` | 2026-11-26: Enda kandidaten är en liten karta (532 px); används inte. |
| `slaget-vid-acosta-nu` | 2026-11-26: Enda kandidaten (Batalha de Campo Grande, 1871) är bara 620 × 387 px och visar enligt titeln en annan strid; används inte. |
| `finlay-gula-febern` | 2026-11-26: Enda kandidaten (Walter Reeds brev till Truby, museifoto) hör inte till Finlays upptäckt; används inte. |
| `slaget-vid-palonegro` | 2026-11-26: Enda kandidaten (Visperas batalla palonegro.jpg) är bara 709 × 432 px; används inte. |
| `mont-pelee-1902` | 2026-11-26: Enda kandidaten (plansch ur National Geographic 1902, "No restrictions") har licensflagga: verktyget kunde inte avgöra licensen; används inte. |
| `chagas-ny-parasit-1909` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `mexikanska-revolutionen` | 2026-11-26: Enda kandidaten är en karta (Revolución mexicana 1915.svg); används inte. |
| `fordraget-i-ciudad-juarez` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `bingham-vid-machu-picchu` | 2026-11-26: Kandidaterna visar ett tåg som bär Binghams namn (Perurail) och en karta; de visar inte händelsen och används inte. |
| `decena-tragica` | 2026-11-26: Kandidaten (Decena trágica.JPG: 1913 års foto av Osuna) har enligt filsidan licensen GFDL/CC BY-SA 3.0 satt av uppladdaren på ett foto från 1913; licensen är overifierad och bilden används inte. |
| `slaget-vid-zacatecas-1914` | 2026-11-26: Enda kandidaten (TakingofZacatecas.JPG) är ett verk från 1965 (en senare avbildning, troligen ett modernt konstverk); används inte. |
| `vandringsduvan-dor-ut` | 2026-11-26: Enda kandidaten (Martha, den sista vandringsduvan, 1912) har licensrisk (PD-US); verktyget flaggade att fotot kanske bara är fritt i USA; används inte utan närmare kontroll. |

## Europa 208000 f.Kr.–3600 f.Kr. (#2074 och #2076, 2026-11-26)

11 av 40 händelser fick bild i den här omgången. Följande 29 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/europa-1.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Flera står som "ingen egen sökning hann göras": Wikimedia nekade upprepat med HTTP 429, och de kan tas om i en senare omgång.

| Händelse (id) | Varför ingen bild |
|---|---|
| `apidima` | 2026-11-26: Händelsen saknades i den automatiska listan; ingen egen sökning hann göras (gäller fossil av människoarter: riktiga fynd först, ingen rekonstruktion). |
| `ranis-zlaty-kun` | 2026-11-26: Ingen kandidat i listan; gäller människoben; ingen egen sökning hann göras. |
| `kampanska-ignimbriten` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `lascaux` | 2026-11-26: Händelsen saknades i den automatiska listan; sökningen efter repliker av Lascaux stoppades av HTTP 429. |
| `tandingreppet-i-villabruna` | 2026-11-26: Händelsen gäller en människas tänder och begravning (mänskliga kvarlevor); bilder avstås och ingen sökning gjordes. |
| `yngre-dryas` | 2026-11-26: Enda kandidaten är en liten karta (582 px); används inte. |
| `baltiska-issjon-tappas-ut` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `pessekanoten` | 2026-11-26: Kandidaten (Drents Museum, prehistoriska rummet) visar kanoten bara som en liten del längst ned i en mörk museisal med besökare; används inte. En bättre bild (Boomstamkano van Pesse, 730 × 430 px) är för liten. |
| `doggerland-drankes` | 2026-11-26: Enda kandidaten är en karta (Doggerland.svg) med licensflagga; används inte. |
| `akermyrapaddeln` | 2026-11-26: Händelsen saknades i den automatiska listan; ingen egen sökning hann göras. |
| `barumkvinnan` | 2026-11-26: Händelsen gäller en kvinnas grav (mänskliga kvarlevor); bilder avstås och ingen sökning gjordes. |
| `ladoga-blir-en-egen-sjo` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `storeggaskredet` | 2026-11-26: Händelsen saknades i den automatiska listan; ingen egen sökning hann göras. |
| `bar-och-fisk-i-zamostje` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `tybrind-vig` | 2026-11-26: Kandidaten (Tybrind Vig bow tips, CC BY 3.0) är en bearbetad bild med en vit effekt över fotot; används inte. |
| `ilumetsakratrarna` | 2026-11-26: Händelsen saknades i den automatiska listan; ingen egen sökning hann göras. |
| `rodockragraven-i-manjarv` | 2026-11-26: Händelsen gäller en grav; bilder av gravar och kvarlevor avstås och ingen sökning gjordes. |
| `koppargruvan-i-rudna-glava` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `gravfaltet-i-naltjik` | 2026-11-26: Enda kandidaten (NalchikJewishCemetery.jpg) är en modern judisk kyrkogård och hör inte till gravfältet; används inte. |
| `hepatit-b-i-sachtysj` | 2026-11-26: Händelsen gäller gravar och människoben; bilder av kvarlevor avstås och ingen sökning gjordes. |
| `varna-gravfaltet` | 2026-11-26: Enda kandidaten (Or de Varna - Nécropole.jpg, CC BY-SA 3.0) visar en rekonstruerad grav med ett skelett (mänskliga kvarlevor); avstås. |
| `variscitgruvorna-i-gava` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `kamkeramikernas-byteshandel` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `saimen-bryter-igenom-salpausselka` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `hallmalningarna-i-astuvansalmi` | 2026-11-26: Enda kandidaten (Astuvansalmen kalliolippa.jpg) är bara 768 px bred och datumet är osäkert; används inte. |
| `trypillias-jatteboplatser` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `lillberget` | 2026-11-26: Händelsen saknades i den automatiska listan; ingen egen sökning hann göras. |
| `majkopkurganen` | 2026-11-26: Händelsen saknades i den automatiska listan; gäller en gravhög; ingen egen sökning hann göras. |
| `ggantija` | 2026-11-26: Händelsen saknades i den automatiska listan; sökningen gav inga träffar. |

## Europa 3500 f.Kr.–800 f.Kr. (#2077 och #2078, 2026-11-26)

13 av 40 händelser fick bild i den här omgången. Följande 27 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/europa-2.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Flera står som "ingen egen sökning hann göras": Wikimedia nekade upprepat med HTTP 429, och de kan tas om i en senare omgång.

| Händelse (id) | Varför ingen bild |
|---|---|
| `vagnshjulen-i-novokorsunskaja` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `otzi` | 2026-11-26: Händelsen saknades i den automatiska listan och gäller en mumifierad människa (mänskliga kvarlevor); bilder avstås och ingen sökning gjordes. |
| `newgrange` | 2026-11-26: Händelsen saknades i den automatiska listan; sökningen efter Newgrange gav inga träffar; ingen egen vidare sökning hann göras. |
| `meteoritkratrarna-i-morasko` | 2026-11-26: Enda kandidaten (Morasko krater zima.jpg) saknar fotograf och beskrivning på filsidan (GFDL/CC BY-SA 3.0 utan angiven upphovsperson); används inte. |
| `tumlarna-blir-farre-i-ostra-ostersjon` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `elfenbensdamen-i-valencina` | 2026-11-26: Enda kandidaten (Gold foil with four oculi, CC BY 4.0, 2025) visar ett guldfolieföremål och inte elfenbensfiguren; används inte. |
| `meningokocker-pa-ajvide` | 2026-11-26: Ingen kandidat i listan; gäller gravfynd; ingen egen sökning hann göras. |
| `kalenderkarlet-fran-vinkovci` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `mjolk-i-lerkarlen-i-kyrkslatt` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `kyla-i-alperna-4-2` | 2026-11-26: Kandidaterna är ett klimatdiagram (2025) och en svampbild; används inte. |
| `torka-i-mesopotamien-4-2` | 2026-11-26: Enda kandidaten är ett diagram (2025); används inte. |
| `pest-i-bronsalderns-britannien` | 2026-11-26: Enda kandidaterna (en karikatyr från 1819 och en gravbild) hör inte till händelsen; pest och gravar, bilder avstås. |
| `metallen-till-sydskandinavien-byter-vag` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `kopparbrytning-pa-great-orme` | 2026-11-26: Kandidaterna (geograph-foton av Great Orme Copper Mines, CC BY-SA 2.0) har licensflagga; används inte utan närmare kontroll. |
| `kastelli-jattekyrka` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `megalitgravarna-vid-trafalgar` | 2026-11-26: Ingen kandidat i listan; gäller gravar; ingen egen sökning hann göras. |
| `nebra-himmelsskivan` | 2026-11-26: Enda kandidaten (foto av skivan av Anagoria, PD enligt filsidan) har licensflagga; används inte utan närmare kontroll. |
| `bete-vid-mortensnes` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `hirs-i-pielgrzymowice` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `solvagnen-fran-trundholm` | 2026-11-26: Kandidaten (Solvognen DO-6865 2000.jpg) har motstridiga licensuppgifter (filsidans mall CC BY-SA 2.5, API:et CC BY-SA 3.0) och flaggades av verktyget; används inte. |
| `egtvedflickan` | 2026-11-26: Händelsen saknades i den automatiska listan och gäller en begravning med kvarlevor; bilder avstås och ingen sökning gjordes. |
| `bronsalderns-kollaps` | 2026-11-26: Kandidaterna är fynd av en depå i England (Portable Antiquities Scheme) som inte hör till kollapsen; används inte. |
| `terramarebyarna-overges` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `befasta-kullar-i-ostra-litauen` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `hastutrustningen-fran-eskelhem` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `faltnabbmus-i-aalborg` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `barnsten-och-brons-i-kukuliskiai` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |

## Europa 748 f.Kr.–1 (#2079 och #2080, 2026-11-26)

12 av 40 händelser fick bild i den här omgången. Följande 28 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/europa-3.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Flera står som "ingen egen sökning hann göras": Wikimedia nekade upprepat med HTTP 429, och de kan tas om i en senare omgång.

| Händelse (id) | Varför ingen bild |
|---|---|
| `biskupin-byggs` | 2026-11-26: Ingen kandidat i listan; sökningen efter den rekonstruerade byn gav inga träffar; ingen egen vidare sökning hann göras. |
| `mjolkproteiner-i-skyternas-tandsten` | 2026-11-26: Ingen kandidat i listan; gäller tandsten från människor (kvarlevor); ingen egen sökning hann göras. |
| `hannos-resa-langs-afrika` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `offerplatsen-skedemosse` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `alkmaion-fran-kroton` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `perserkrigen` | 2026-11-26: Händelsen saknades i den automatiska listan; sökningen efter målningar av sjöslaget vid Salamis gav inga träffar (HTTP 429); ingen egen vidare sökning hann göras. Slagen vid Marathon, Plataiai och Lade har egna händelser. |
| `joniska-upproret` | 2026-11-26: Enda kandidaten är en karta (Map Anatolia ancient regions); används inte. |
| `slaget-vid-lade` | 2026-11-26: Enda kandidaten är en liten karta (366 px); används inte. |
| `kalliasfreden` | 2026-11-26: Händelsen saknades i den automatiska listan; ingen egen sökning hann göras. |
| `tollundmannen` | 2026-11-26: Händelsen saknades i den automatiska listan och gäller en välbevarad människa (mänskliga kvarlevor); bilder avstås och ingen sökning gjordes. |
| `medracen` | 2026-11-26: Händelsen saknades i den automatiska listan; sökningen gav foton av Medghacen-mausoleet men filnamnet kunde inte öppnas inom tiden (HTTP 429); gäller en kunglig grav; ingen egen vidare sökning hann göras. |
| `slaget-vid-allia` | 2026-11-26: Enda kandidaten (Paul Jamin, Le Brenn et sa part de butin, 1893) är bara 709 px bred och är en senare målning av en annan scen; används inte. |
| `pytheas-seglar-norrut` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `handelsstaden-tanais-grundas` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `arkimedes-i-syrakusa` | 2026-11-26: Kandidaterna (Syracuse University, en judisk museibyggnad) har inget med Arkimedes att göra; en egen sökning gav bara en montage av 25 greker; används inte. |
| `puniska-krigen` | 2026-11-26: Enda kandidaten är en karta; används inte. |
| `slaget-vid-mylae` | 2026-11-26: Enda kandidaten (plansch ur "The story of the greatest nations", "No restrictions") har licensflagga: verktyget kunde inte avgöra licensen; används inte. |
| `slaget-vid-egadiska-oarna` | 2026-11-26: Enda kandidaten är en liten karta; används inte. |
| `hannibal-over-alperna` | 2026-11-26: Enda kandidaten är en karta med licensflagga; används inte. |
| `slaget-vid-cannae` | 2026-11-26: Enda kandidaten är ett litet diagram (737 px); används inte. |
| `corlea-vagen-byggs` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `karthago-forstors` | 2026-11-26: Enda kandidaten (Carthage villas-romaines 1950.jpg, PD-Tunisia) saknar upphovsperson och beskrivning och visar romerska villor; används inte. |
| `uppakra` | 2026-11-26: Händelsen saknades i den automatiska listan; ingen egen sökning hann göras. |
| `biatec-mynten` | 2026-11-26: Kandidaterna är en informationstavla vid en skulptur i Bratislava och en liten bild med licensrisk; används inte. |
| `antikytheravraket` | 2026-11-26: Händelsen saknades i den automatiska listan. Kandidat utsedd (Logg Tandys foto av fragment A av Antikytheramekanismen, CC BY 4.0, 2025) men verktyget flaggade den (ingen igenkänd licensmall); används inte utan närmare kontroll. |
| `slaget-vid-gindarus` | 2026-11-26: Kandidaterna är kartor; används inte. |
| `damhjortar-fors-till-britannien` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `gravar-av-estnisk-typ-vid-kroggardsmalmen` | 2026-11-26: Ingen kandidat i listan; gäller gravar; ingen egen sökning hann göras. |

## Europa 1–670 (#2081 och #2082, 2026-11-26)

10 av 40 händelser fick bild i den här omgången. Följande 30 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/europa-4.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Flera står som "ingen egen sökning hann göras": Wikimedia nekade upprepat med HTTP 429, och de kan tas om i en senare omgång.

| Händelse (id) | Varför ingen bild |
|---|---|
| `romerska-fynd-vid-drumanagh` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `kalendern-fran-coligny` | 2026-11-26: Ingen kandidat i listan; sökningen efter museifoton gav inga träffar; ingen egen vidare sökning hann göras. |
| `gravfaltet-vid-driffield-terrace` | 2026-11-26: Enda kandidaten är en karta (Bell Beaker Culture.png); gäller ett gravfält med kvarlevor; används inte. |
| `tjerniachovkulturen` | 2026-11-26: Händelsen saknades i den automatiska listan; ingen egen sökning hann göras. |
| `antiokia-jordbavningen-115` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `torka-i-romerska-nordafrika-under-hadrianus` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `vaxtavlan-fran-alburnus-maior` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `runorna-fran-vimose` | 2026-11-26: Kandidaterna (Nationalmuseets foto av kammen med runor, DO-4148) har licensflagga; används inte utan närmare kontroll. |
| `guldet-i-timra` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `handelsplatsen-pa-helgo` | 2026-11-26: Ingen kandidat i listan; sökningen efter Helgö gav inga träffar; ingen egen vidare sökning hann göras. |
| `fynden-pa-fjallens-isfalt-okar` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `hastarna-i-litauens-gravar` | 2026-11-26: Ingen kandidat i listan; gäller gravar med hästben; ingen egen sökning hann göras. |
| `baiae-sjunker-i-havet` | 2026-11-26: Ingen kandidat i listan; sökningen gav bara bokskanningar (PDF); ingen egen vidare sökning hann göras. |
| `kyla-i-syditalien-245-275` | 2026-11-26: Kandidaterna är en satellitbild av saharadamm och en väderkarta från 2024 som inte hör till händelsen; används inte. |
| `cyprianus-pest` | 2026-11-26: Kandidaterna är porträtt av helgonet Cyprianus (liten och stående); de visar inte pesten och används inte; pest och död, bilder avstås. |
| `aldsta-hona-i-finland-pa-aland` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `vattengraven-i-levanluhta` | 2026-11-26: Kandidaterna visar människoben (mänskliga kvarlevor) och en modern skulptur; kvarlevor och gravar avstås. |
| `goternas-gravar-i-bulgarien` | 2026-11-26: Ingen kandidat i listan; gäller gravar; ingen egen sökning hann göras. |
| `jordbavningen-i-nicomedia-358` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `hovdingagravarna-i-snartemo` | 2026-11-26: Ingen kandidat i listan; gäller gravar; ingen egen sökning hann göras. |
| `augustinus-skriver-bekannelser` | 2026-11-26: Enda träffen (Augustine Confessiones.jpg) är bara 227 × 350 px; används inte. |
| `guldhornen-fran-gallehus` | 2026-11-26: Enda kandidaten (Guldhornene.jpg) är bara 650 × 384 px och har licensflagga; används inte. |
| `caelius-aurelianus-oversatter-soranos` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `martianus-capella-och-de-sju-fria-konsterna` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `spetalska-i-great-chesterford` | 2026-11-26: Ingen kandidat i listan; gäller människoben (kvarlevor); bilder avstås. |
| `spetalska-i-fallward` | 2026-11-26: Ingen kandidat i listan; gäller en grav med kvarlevor; bilder avstås. |
| `malaria-i-barngravarna-vid-lugnano` | 2026-11-26: Ingen kandidat i listan; gäller barngravar; bilder avstås. |
| `vesuvius-472` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras (sökningen efter Vesuvius gav bara bokskanningar). |
| `justinianska-pesten-541` | 2026-11-26: Kandidaterna (Barberinidiptyken och en bild av pestbakterien, 600 × 441 px) hör inte till pestens förlopp eller är för små; pest, bilder avstås tills en människa bedömt dem. |
| `kairouan-grundas` | 2026-11-26: Enda kandidaten (vy över Kairouan från 1899) är bara 600 × 443 px; används inte. |

## Europa 705–1494 (#2083 och #2084, 2026-11-26)

20 av 40 händelser fick bild i den här omgången. Följande 20 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/europa-5.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas. Flera står som "ingen egen sökning hann göras": Wikimedia nekade upprepat med HTTP 429, och de kan tas om i en senare omgång.

| Händelse (id) | Varför ingen bild |
|---|---|
| `ribe-handelsplats` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `slaget-vid-zab` | 2026-11-26: Enda kandidaten (Battle of Al-Zāb.jpg, 1962, PD-Lebanon) är en tecknad serieliknande illustration från 1962 utan känd upphovsperson; svag proveniens, används inte. |
| `skane-namns-forsta-gangen` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `ansgar-i-birka` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `knut-blir-kung-av-england` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `slaget-vid-hastings` | 2026-11-26: Enda kandidaten (Bayeux Tapestry scene 57, Harolds död, foto av Myrabella) flaggades av verktyget: filsidan anger "eget verk" av en bild från 1070-talet; används inte tills en människa kontrollerat licensen. |
| `uppsala-blir-arkebiskopssate` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `absalons-borg-kopenhamn` | 2026-11-26: Ingen kandidat i listan; sökningen efter Absalonstatyn i Köpenhamn gav inga träffar (HTTP 429). |
| `tornet-i-pisa-grundlaggs` | 2026-11-26: Kandidaten (Pisatornet, Chabe01, CC BY-SA 4.0) är en mycket hög och smal bild (2601 × 5767 px) som blir liten i kortet; används inte. |
| `gerard-av-cremona-almagest` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `jyske-lov` | 2026-11-26: Enda kandidaten (Codex Holmiensis) är bara 385 px; används inte. |
| `stockholm-namns-1252` | 2026-11-26: Kandidaterna är brev från 1900-talet utan koppling till händelsen och med licensflagga; används inte. |
| `florinen-praglas` | 2026-11-26: Enda kandidaten (Fiorino d'oro, CC BY-SA 2.0) har licensflagga; används inte utan närmare kontroll. |
| `stora-svalten-1315` | 2026-11-26: Enda kandidaten (Great famine.jpg) har licensrisk (PD-US) och visar svält; bilder av hungrande människor avstås tills en människa bedömt dem. |
| `skane-under-magnus-eriksson` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `karantan-i-ragusa-1377` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `brunelleschis-kupol` | 2026-11-26: Ingen kandidat i listan; sökningen efter Florens domkyrka gav inga träffar; ingen egen vidare sökning hann göras. |
| `tordesillasfordraget` | 2026-11-26: Händelsen saknades i den automatiska listan; sökningen gav bara bokskanningar och ett gränsmärke; används inte. |

## Europa 1508–1676 och 1809–1871 (#2085 och #2087, 2026-11-26)

20 av 40 händelser fick bild i den här omgången. Följande 20 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/europa-6.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas.

| Händelse (id) | Varför ingen bild |
|---|---|
| `slaget-vid-nordlingen-1634` | 2026-11-26: Enda kandidaten (Jacques Courtois, Battle of Nordlingen) är bara 620 × 308 px; för liten, används inte. |
| `slaget-vid-rocroi` | 2026-11-26: Enda kandidaten (La Bataille de Rocroi.jpg) är bara 593 px bred; för liten, används inte. |
| `slaget-vid-jankau` | 2026-11-26: Enda kandidaten (kopparstick av slaget) är bara 460 px bred; för liten, används inte. |
| `freden-i-kopenhamn-1660` | 2026-11-26: Enda kandidaten (en sida ur "Sju böcker om konung Carl X Gustafs bragder", 1915 års tryck) har enligt verktyget osäkert datum och kontrollerades inte vidare; ingen bild vald. |
| `lunds-universitet-grundas` | 2026-11-26: Enda kandidaten (Universitetsbyggnaden, Lund.JPG) är bara 640 × 480 px och har osäkert datum; för liten, används inte. |
| `slaget-vid-leipzig` | 2026-11-26: Enda kandidaten är en karta ur Meyers Konversations-Lexikon (1890) i närmast kvadratiskt format; används inte som bild för slaget. |
| `slaget-vid-vitoria` | 2026-11-26: Enda kandidaten flaggades av verktyget som nutida foto (Museo de Armería i Vitoria) och visar inte slaget; används inte. |
| `andra-parisfreden` | 2026-11-26: Kandidaterna är en karta över Frankrikes östra gräns och ett tidningsurklipp från Parisfredskonferensen 1919; det senare gäller en annan händelse, kartan bedömdes inte som en bild av händelsen. Ingen vald. |
| `gota-kanal-invigs` | 2026-11-26: Enda kandidaten (Göta kanal, KMB) är bara 768 × 504 px och har okänt datum; används inte. |
| `grundloven-1849` | 2026-11-26: Enda kandidaten (Alaska Statehood, 2009) gäller en annan händelse; används inte. |
| `reformationen-i-danmark` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `reformationen-i-skane` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `trohetseden-i-malmo` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `friskyttar-och-snapphanar` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `freden-i-fredrikshamn` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `kielfreden-gronland` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `orsted-elektromagnetism` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `rodding-folkhogskola` | 2026-11-26: Ingen kandidat i listan; ingen egen sökning hann göras. |
| `wienkongressen` | 2026-11-26: Verktyget `tools/bildbatch.py` hoppar över händelser med `start` i stället för `year`; ingen kandidatlista togs fram och ingen egen sökning hann göras. |
| `representationsreformen` | 2026-11-26: Verktyget `tools/bildbatch.py` hoppar över händelser med `start` i stället för `year`; ingen kandidatlista togs fram och ingen egen sökning hann göras. |

## Europa 1896–1936 och 1938–1993 (#2088 och #2089, 2026-11-26)

13 av 40 händelser fick bild i den här omgången och 2 har en utsedd bild som inte kunde hämtas. Följande 27 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/europa-7.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas.

| Händelse (id) | Varför ingen bild |
|---|---|
| `de-forsta-nobelprisen` | 2026-11-26: Enda kandidaterna gäller Ig Nobel-ceremonin och senare Nobelpris (2011–2013), inte 1901 års utdelning; den egna sökningen gav inga träffar. Ingen bild vald. |
| `einsteins-artiklar-1905` | 2026-11-26: Enda träffarna var innehållsförteckningen för Annalen der Physik, juni 1905 (CC0, bara 397 × 544 px, för liten) och digitaliserade artiklar som inte är bilder. Ingen bild vald. |
| `sveriges-forsta-nationalparker` | 2026-11-26: Kandidaterna i listan gäller litauiska nationalparker; den egna sökningen gav bara en karta (181 × 364 px). Ingen bild vald. |
| `allman-rostratt-for-man-1911` | 2026-11-26: Ingen kandidat i listan; sökningen gav inga användbara träffar eller avbröts av HTTP 429 (Wikimedia-gränsen). |
| `kvinnlig-rostratt-danmark-1915` | 2026-11-26: Ingen kandidat i listan; sökningen gav inga användbara träffar eller avbröts av HTTP 429 (Wikimedia-gränsen). |
| `armeniska-folkmordet` | 2026-11-26: Enda kandidaten (Ambassador Morgenthau's Story p314.jpg) visar enligt filsidan dödade armenier längs en väg; bilder av döda lämnas utan vidare granskning av en människa (värdighet). Ingen bild vald. |
| `turkiska-frihetskriget` | 2026-11-26: Enda kandidaten är en collage på 404 × 404 px; för liten, används inte. |
| `massakern-vid-monte-arruit` | 2026-11-26: Enda kandidaten (Guerra del Rif 1922 - 2.jpg, 711 × 607 px) är liten och gäller läget efter slaget vid Annual enligt filsidan; bilder från platsen kan visa dödade och bedömdes inte som värdiga utan granskning. Ingen bild vald. |
| `kvinnor-rostar-1921` | 2026-11-26: Ingen kandidat i listan; sökningen gav inga användbara träffar eller avbröts av HTTP 429 (Wikimedia-gränsen). |
| `abd-el-krim-ger-upp` | 2026-11-26: Porträttet av Abd el-Krim används redan för `rifrepubliken-utropas`; ingen annan bild hittades. |
| `holodomor` | 2026-11-26: Träffarna är nutida minnesmärken (skulpturer) i flera länder, med oklar upphovsrätt för skulpturerna, och bilder av offer lämnas av värdighetsskäl. Ingen bild vald. |
| `lego-grundas` | 2026-11-26: Enda kandidaten (Legoland Miniland London) visar inte LEGO:s början; den egna sökningen gav inga träffar. Ingen bild vald. |
| `jordbavningen-i-erzincan-1939` | 2026-11-26: Kandidaterna är en karta över internationell hjälp, en collage över 1939 och en staty av İnönü i Erzincan (nutida skulptur); ingen visar jordbävningen. Ingen bild vald. |
| `algeriska-frihetskriget` | 2026-11-26: Enda kandidaten är en collage (960 × 960 px) gjord av en Commons-användare av skärmbilder; används inte. |
| `toussaint-rouge` | 2026-11-26: Ingen kandidat i listan; sökningen gav inga användbara träffar eller avbröts av HTTP 429 (Wikimedia-gränsen). |
| `philippeville-1955` | 2026-11-26: Ingen kandidat i listan; sökningen gav inga användbara träffar eller avbröts av HTTP 429 (Wikimedia-gränsen). |
| `slaget-om-alger` | 2026-11-26: Kandidaterna är ett foto av en gömma i Casbah (licensrisk enligt verktyget), ett foto av Ali la Pointe efter hans död och ett litet porträtt; bilder av döda lämnas utan granskning av en människa. Ingen bild vald. |
| `majkrisen-1958` | 2026-11-26: Ingen kandidat i listan; sökningen efter de Gaulle i Alger gav bara en collage och tidskrifts-PDF:er. Ingen bild vald. |
| `generalskuppen-1961` | 2026-11-26: Enda kandidaten är en karta över Alger från 1830 (Boutin), som inte visar kuppen. Ingen bild vald. |
| `pragvaren` | 2026-11-26: Ingen kandidat i listan; sökningen gav inga användbara träffar eller avbröts av HTTP 429 (Wikimedia-gränsen). |
| `stockholmskonferensen-1972` | 2026-11-26: Kandidaten UN-environment-in-Stockholm-1972.jpg är ett anonymt pressfoto från 1972 med licensmallen PD-Sweden; skyddstiden, särskilt i USA, är osäker för ett foto från 1972, så bilden används inte tills en människa bedömt licensen. |
| `danmark-gar-med-i-eg` | 2026-11-26: Kandidaterna är foton från toppmöten 2024–2025, inte från 1973. Ingen bild vald. |
| `esa-bildas` | 2026-11-26: Enda kandidaten (ESA Headquarters in Paris.jpg, CC BY-SA 3.0 IGO) flaggades av verktyget; licensen bedöms av en människa innan bilden används. Ingen bild vald. |
| `ipcc-bildas` | 2026-11-26: Ingen kandidat i listan; sökningen gav inga användbara träffar eller avbröts av HTTP 429 (Wikimedia-gränsen). |
| `sametinget-inrattas` | 2026-11-26: Ingen kandidat i listan; sökningen gav inga användbara träffar eller avbröts av HTTP 429 (Wikimedia-gränsen). |

## Europa 1995–2024 och Amerika 1960–2022 (#2090 och #2102, 2026-11-26)

9 av 31 händelser fick bild i den här omgången och 1 har en utsedd bild som inte kunde hämtas. Följande 22 lämnas utan bild; granskningslistan och valen finns i `data/utkast/bildbatch/slut-1.md`. Det här är sökningens resultat, inte ett påstående att fria bilder inte kan finnas.

| Händelse (id) | Varför ingen bild |
|---|---|
| `sverige-gar-med-i-eu` | 2026-11-26: Enda kandidaten är en karta över EU:s utvidgning (680 × 520 px); används inte. |
| `skane-lan-bildas` | 2026-11-26: Enda kandidaten (radhus vid Stora Torg i Kristianstad) visar inte länets bildande; ingen bild vald. |
| `euron-infors` | 2026-11-26: Kandidaterna (euromynt och eurosedlar) har osäker licens eftersom designen på mynt och sedlar kan vara skyddad; ingen bild vald tills en människa bedömt licensen. |
| `pavevalet-2013` | 2026-11-26: Enda kandidaten (Casa Rosada, CC-AR-Presidency) flaggades av verktyget för oklar licens; bedöms av en människa innan den används. |
| `massakern-i-butja` | 2026-11-26: Kandidaterna visar enligt filtitlarna avrättade människor och staden efter befrielsen (licensflagga); bilder av offer lämnas av värdighetsskäl. Ingen bild vald. |
| `belagringen-av-mariupol` | 2026-11-26: Kandidaterna (Ukrainas inrikesministerium via Facebook, licensmall mvs.gov.ua) flaggades av verktyget för oklar licens; ingen bild vald tills en människa bedömt licensen. |
| `charkivoffensiven-2022` | 2026-11-26: Enda kandidaten är en flagga i Balakliia (604 × 1047 px, licensflagga); för liten, används inte. |
| `chersons-befrielse` | 2026-11-26: Kandidaterna är bilder från Ukrainas försvarsdepartement via Facebook och Twitter med osäker licens (CC BY-SA enligt uppladdaren, PD-UA-exempt för den andra); ingen bild vald tills en människa bedömt licensen. |
| `slaget-om-bachmut` | 2026-11-26: Enda kandidaten kommer från Armyinform (flaggad licens) och visar enligt filsidan ett hus efter bombning med människor under rasmassorna; ingen bild vald. |
| `ukrainas-offensiv-2023` | 2026-11-26: Enda kandidaten är en karta över invasionen; används inte. |
| `medellinkonferensen-1968` | 2026-11-26: Ingen kandidat i listan; sökningen gav inga användbara träffar eller avbröts av HTTP 429 (Wikimedia-gränsen). |
| `cites-washingtonkonventionen` | 2026-11-26: Kandidaterna är ett foto av leopardskinn (licensflagga) och en liten etikett (480 × 360 px); används inte. |
| `operation-condor` | 2026-11-26: Enda kandidaten är en liten karta (363 × 353 px); används inte. |
| `gronlands-hemstyre` | 2026-11-26: Ingen kandidat i listan; sökningen gav inga användbara träffar eller avbröts av HTTP 429 (Wikimedia-gränsen). |
| `gronland-lamnar-eg` | 2026-11-26: Enda kandidaten är en liten karta (262 × 160 px); används inte. |
| `klimatkonventionen-rio-1992` | 2026-11-26: Enda kandidaten (en byggnad i Bonn, licensflagga) hör inte till Rio-mötet; ingen bild vald. |
| `obama-valjs-till-president` | 2026-11-26: Kandidaterna visar personal som skålar för Obama och ett möte med Trump 2016 (annan händelse); ingen visar valet. Ingen bild vald. |
| `gronlands-sjalvstyre` | 2026-11-26: Ingen kandidat i listan; sökningen gav inga användbara träffar eller avbröts av HTTP 429 (Wikimedia-gränsen). |
| `fredsavtalet-med-farc` | 2026-11-26: Ingen kandidat i listan; sökningen gav inga användbara träffar eller avbröts av HTTP 429 (Wikimedia-gränsen). |
| `os-i-rio-2016` | 2026-11-26: Enda kandidaten är ett foto av Rios kandidaturkommitté i Genève 2009 (licensflagga) och visar inte spelen; ingen bild vald. |
| `fn-resolution-es-11-1` | 2026-11-26: Enda kandidaten är ett diagram över omröstningen (SVG, flaggad som karta); ingen bild vald. |

## Hämtade i efterhand (2026-11-27)

Bilder som först gav HTTP 429 hämtades i Actions (arbetsflödet `bild-ej-hamtade.yml`, körningarna [45905221527](https://github.com/DasKrokodil/historia-globen/actions/runs/45905221527) och [45958547779](https://github.com/DasKrokodil/historia-globen/actions/runs/45958547779)) och har bild sedan den här omgången. Raderna om dem i tabellerna ovan är borttagna.

| Händelse (id) | Bild |
|---|---|
| `slaveriet-avskaffas-1793` | Sonthonax.jpg (PD-Art-old-100) |
| `belagringen-av-cusco-1536` | POMA0402v.jpg (pd-art) |
| `hundarna-pa-zjochovon` | Zhokhov - Landsat.jpg (PD, NASA/USGS) |
| `salfangst-vid-bajkalsjon` | Ushkany-sälar (CC BY-SA 4.0) |
| `persiska-viken-fylls` | PersianGulf vue satellite du golfe persique.jpg (PD, NASA) |
| `ulleungdos-kaldera-bildas` | Ulleung Island ISS064.jpg (PD, NASA) |
| `altaifloden` | Katun AltaiRepublicBoundary 013 1368.jpg (CC BY-SA 4.0) |
| `myteriet-i-meerut` | The death of Colonel Finnis on the parade ground at Meerut.jpg (PD-Art) |
| `vietnamkriget` | Beach activity at Da Nang … March of 1965.jpg (PD-USGov-Military-Marines) |
| `belagringen-av-edessa-1144` | Urfacastle.jpg (CC BY-SA 3.0) |
| `fibonaccis-liber-abaci` | Liber abbaci magliab f124r.jpg (PD-Art) |
| `saltsjobadsavtalet` | Saltsjobadsavtalet.jpg (PD-Sweden-photo) |
| `gulag` | Gulag drivers licence.jpg (PD-Russia-2008) |
| `kurskoffensiven` | President Vladimir Putin talks with the governor of Kursk in August 2024.jpg (CC BY 4.0) |
| `justinianska-pesten-nar-egypten` | Yersinia pestis wayson.jpg (PD, CDC) |
| `slaget-vid-qadisiyya` | Shahnameh-miniatyr, British Library (PD-Art) |

Avstämning av de 14 ursprungslistorna i [#2342](https://github.com/DasKrokodil/historia-globen/issues/2342): 31 av 32 unika händelser har bild. För `ambryms-kaldera` kvarstår skälet i tillägget för #2113: satellitbilden visar mest moln och en askplym som skymmer kalderan.

## Språk och skrift i Afrika, #2462 (2026-11-30)

Narmerpaletten och en krukskärva med meroitisk skrift har fått bilder. Två händelser lämnas utan bild i denna omgång; ingen slutsats dras om att en lämplig fri bild saknas överallt.

| Händelse | Vad som återstår |
|---|---|
| `vai-skriften` | Commons-sökningarna gav främst irrelevanta manuskript och en teckentabell (File:Vai-script.jpg) med antagen upphovsperson och bara ursprungligt uppladdningsdatum i metadata. Inget historiskt dokument med tillräckligt kontrollerat underlag valdes. Ny sökning behövs. |
| `silbo-gomero-kulturarv` | Sökningen gav en minnessten och foton av personer som visslar. Personernas medgivande kunde inte styrkas i det lästa underlaget, och minnesstenens separata verksskydd är inte utrett. Lämnas till mänsklig bedömning eller ett annat motiv. |

## Språk och skrift, bildomgång #2463–#2467 (2026-12-03)

Commons svarade ofta 429 (Retry-After 600 s) från sessionen. Händelser där det står "söktes inte klart" är alltså inte avgjorda: ny sökning behövs, och ingen slutsats dras om att en fri bild saknas. Cascajalblocket, Runorna från Vimose och Maori officiellt språk prövades 2026-11-26 (se ovan) och prövades inte igen.

| Händelse (id) | Varför ingen bild i den här omgången |
|---|---|
| `ogham-inskrifterna` | 2026-12-03: Enda kontrollerade kandidaten (File:Churchclara Church ogham stone.jpg, CC BY-SA 4.0) visar en sten under ett fönsterkarm där inga oghamskåror syns; fel motiv. Andra kandidater var nutida foton av andra stenar och söktes inte klart. |
| `kyrilliska-skriften` | 2026-12-03: Inskriften från Rundkyrkan i Preslav (File:Round Church Preslav Chartophylax Paul inscription.png, PD-Art) är en reproduktion ur en bok från 1977; ursprunget är för osäkert för att användas utan mänsklig bedömning. |
| `linear-b-tydd` | 2026-12-03: Enda kandidaten, ett dödsruneföto av Michael Ventris (File:Michael Ventris obituary photo.jpg), är bara public domain i USA (PD-US-not renewed) och brittiskt i ursprung; används inte. Linear B-tavlor söktes inte klart. |
| `zapotekisk-skrift` | 2026-12-03: Kandidaterna var ett museirelief från Monte Albán (CC0, inte inskriften från San José Mogote) och Monument 3 (CC BY 2.5, bara 309 × 391 px). Fel motiv respektive för liten. |
| `tibetansk-skrift` | 2026-12-03: Kandidaterna var nutida foton av tibetansk text på en vägg i Shangri-La; inte kopplat till skriftens tillkomst. |
| `hangul-skapas` | 2026-12-03: Kandidaterna var moderna teckentabeller och en senare tryckt sida; Hunminjeongeum söktes inte klart (429). |
| `forsta-boktryckeriet-i-amerika` | 2026-12-03: Kandidaterna var ett hus och en affisch från 1900-talet; fel motiv. Tryck från Juan Pablos söktes inte klart (429). Den 11 december 2026 fick kortet en bild från ett tryck från 1544, se #2463. |
| `bibeln-oversatts-till-lettiska` | 2026-12-03: Kandidaterna var Alūksnes vapen; fel motiv. Glücks bibel söktes inte klart (429). |
| `latgaliskan-forbjuds-i-tryck` | 2026-12-03: Söktes inte klart (429). |
| `hawaiianska-forbjuds-som-undervisningssprak` | 2026-12-03: Söktes inte klart (429). |
| `punana-leo-forsta-forskolan` | 2026-12-03: Söktes inte klart (429). Bilder på barn kräver dessutom fri licens och medgivande. |
| `mayaskriften-tydd` | 2026-12-03: Kandidaterna var tidskriftsplanscher utan koppling till tolkningen; Dresdenkodexen och Knorozov söktes inte klart (429). |
| `ned-maddrell-dor` | 2026-12-03: Söktes inte klart (429). En bild av en enskild person kräver fri licens och att fotot inte tagits utan medgivande. |
| `tevfik-esenc-dor` | 2026-12-03: Söktes inte klart (429). En bild av en enskild person kräver fri licens och att fotot inte tagits utan medgivande. |
| `marie-smith-jones-dor` | 2026-12-03: Enda träffen var ett flygfoto över Cordova, Alaska; fel motiv. Foton av henne söktes inte klart (429) och kräver fri licens och medgivande. |

## Oceanien, förhistoria till 1806, omgång 1 av 2 (#3083, 2026-12-09)

Sju av fjorton händelser fick en bild (`gabarnmung`, `kuk-jordbruk`, `lapitakulturen-i-bismarckarkipelagen`, `wairau-bar`, `kaharoautbrottet`, `australiska-granskrigen`, `muskotkrigen`). Kandidatfilerna hämtades hemifrån (`tools/hamta_lokalt.py`) och licensen kontrollerades i varje filsidas wikitext (`action=raw`) 2026-12-09. De sju nedan fick ingen bild, eftersom de två främsta kandidaterna inte visar händelsen eller inte går att använda:

| Händelse (id) | Varför ingen bild |
|---|---|
| `madjedbebe` | Kandidaterna är en karta över människans spridning efter Y-DNA-haplogrupper och ett foto av ett lokalhistoriskt museum vid Murray River i Sydaustralien. Ingen av dem visar Madjedbebe. |
| `torressundet-bildas` | Kandidaterna är en modern satellitbild av Australiens östkust och Stora barriärrevet och en satellitbild av Nya Zeeland. Ingen visar Torressundet eller att det översvämmades. |
| `melanesisk-invandring-till-fiji` | Kandidaterna är ett morgondimfoto och en sida ur ett malakologiskt tidskriftsnummer från 1988. Ingen visar händelsen. |
| `kuwae-utbrottet` | Kandidaten är en modern karta över Shepherdöarna (Vanuatu). Kartor används inte, och den visar inte utbrottet. |
| `mendana-nar-salomonoarna` | Kandidaten är en modern karta över Santa Isabel. Kartor används inte, och den visar inte Mendañas ankomst. |
| `torres-seglar-genom-torressundet` | Kandidaten är ett rymdfoto av Torressundet (NASA, public domain) men bara 444 × 446 px och med oklar upphovsuppgift på filsidan ("transferred from en.wikipedia"). Fotot skulle förstoras kraftigt och visar inte färden 1606, så det valdes bort. |
| `spansk-chamorriska-krigen` | Kandidaten är en gravyr av kvinnor som sköter trädgårdar utanför regeringsbyggnaden på Guam. Titeln visar vardagsliv i trädgårdarna vid regeringsbyggnaden, inte kriget 1670. |

Någon egen sökning på Commons efter andra bilder gjordes inte (Wikimedia svarade 429 på de första anropen); de sju kan prövas i en senare körning.

## Oceanien 1830–1988, omgång 2 av 2 (#3084, 2026-12-09)

Två av tretton händelser fick en bild (`kingitanga-forsta-maorikungen` och `black-friday-skogsbranderna-1939`). Kandidatfilerna hämtades hemifrån (`tools/hamta_lokalt.py`) och licensen kontrollerades i varje filsidas wikitext (`action=raw`) 2026-12-09. De elva nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `svarta-linjen` | Kandidaterna är en karta över Tasmaniens stambana från 1880 och ett foto från 1938 av guvernörer ombord på RMS Ormonde vid ett Australia Day-lunch. Ingen visar operationen 1830. |
| `pinjarramassakern` | Kandidaten är ett nutida foto (2020, CC BY-SA 4.0) av minnesplatsen med en minnessten. Nutida minnesstenar används inte, och fotot visar inte händelsen 1834. |
| `forsta-testmatchen-i-cricket` | Kandidaterna är ett foto från Boxing Day-testet 2015 och kabeltelegram från det andra testet i Bodyline-serien 1932. Ingen visar testmatchen 1877. |
| `nya-zeeland-blir-dominion` | Kandidaterna är en värnpliktsaffisch från första världskriget och ett porträtt av Robin Hyde. Ingen visar att Nya Zeeland blev dominion 1907. |
| `coniston-massakern` | Kandidaten är ett foto från 1938–1948 av Frederick Brooks grav nära Coniston (CC BY-SA 4.0). Det är en minnesvård över den vite dingojägare vars död föregick straffexpeditionerna (händelsens text), inte en bild av massakern, och den lyfter fram bara den ena sidan; den valdes bort. |
| `caledon-bay-krisen` | Kandidaten är en modern topografisk karta över Arnhemland (2009). Kartan visar inte krisen. |
| `emukriget` | **Ej hämtad.** Enda kandidaten är ett collage som en användare gjorde 2021 av sex Commons-filer (bland annat en kulspruta, en död emu och ett bo med ägg); collaget är en egen sammanställning med flera upphov och bildformatet passar inte kortet. De enskilda fotona namnges på collagets filsida men har inte öppnats. Se kommandot nedan. |
| `fiji-blir-sjalvstandigt` | Kandidaten är ett nutida foto (2019, CC BY-SA 4.0) av Queens Road i Nadi. Det visar platsen i dag, inte självständigheten 1970. |
| `papua-nya-guinea-blir-sjalvstandigt` | Kandidaterna är två moderna provinskartor. Kartor används inte här, och ingen av dem visar självständigheten 1975. |
| `maori-officiellt-sprak` | Kandidaterna är ett foto vars titel gäller ett yttrande över lagförslaget om nyzeeländskt teckenspråk och ett foto av vulkanen Whakaari. Ingen visar lagen om maori 1987. |
| `bougainvillekonflikten` | Kandidaten är en karta över Bougainvilles distrikt (SVG). Kartan visar inte konflikten. |

**Karta:** `black-friday-skogsbranderna-1939` fick en karta ändå, eftersom den är den enda bilden som visar just bränderna 1939 och dess egen titel säger det. Upphovsperson och datum är oklara på filsidan (se källpostens `note`); tas inte kartan med av granskaren, är det bara `images/events/black-friday-skogsbranderna-1939.webp`, `image`-fältet och källposten som tas bort.

**Ej hämtad (`emukriget`), kommando för DasKrokodil:** hämta de två enskilda fotona som collaget bygger på (Wikimedia svarar ofta 429 från molnet), kör hemifrån i projektmappen:

```bash
printf 'File:Lewis Gun during Emu War.jpg\temukriget\nFile:Ray Owen during Emu War.jpg\temukriget\n' > emukriget.txt
```

```bash
python3 tools/hamta_lokalt.py --namn emukriget --lista emukriget.txt --push
```

Skriv sedan till Claude Code: "Grenen `inkommande/emukriget` finns". Licensen på varje fil kontrolleras då på filsidan.

## Hämtade hemifrån, äldre "ej hämtade" (2026-12-09)

Sju filer ur de äldre listorna hämtades hemifrån (gren `inkommande/gamla-ej-hamtade`, beslutet 2026-12-09). Fyra fick bild (walesiska-bibeln-1588, agricolas-abc-bok, tryckforbudet-i-litauen, slaget-vid-gingindlovu). Tre lämnas utan bild:

| Händelse | Skäl |
|---|---|
| `ambryms-kaldera` | Kandidaten är en molntäckt satellitbild av Ambrym från 2012 (NASA). Den visar inte kalderan och inte händelsen (kalderan bildades enligt datan omkring år 50). |
| `pulemelei` | Kandidaten är ett turistfoto med en person i förgrunden och utsikt över havet; själva stenhögen syns inte. |
| `nya-zeeland-blir-dominion` | Kandidaten är en reklamgrafik ("Archive of the Moment") med ett litet utkast till vapen; inte en samtida avbildning av händelsen. |

## Oceanien 7700 f.Kr.–2016, nya kandidater (#3109, 2026-12-10)

Åtta av nitton händelser fick en bild (`tiwioarna-bildas`, `tuhuas-utbrott`, `anaweka-kanoten`, `sydneyobservatoriet-1858`, `tebbutts-komet-1861`, `leprakolonin-pa-molokai-1866`, `aboriginskt-cricketlag-i-england-1868`, `varldsungdomsdagen-i-sydney-2008`). Kandidatfilerna hämtades hemifrån (gren `inkommande/nya-oceanien-1`) och licensen kontrollerades i varje filsidas wikitext (`action=raw`) 2026-12-10. De elva nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `rotomakalderans-utbrott` | Kandidaten är en modern geologisk karta (2022) över Okataina-vulkanområdet. Kartor används inte, och den visar inte utbrottet. |
| `stora-barriarrevet-borjar-vaxa` | Kandidaten är en kartsida ur Bulletin of the Geological Society of America (1923) med licensetiketten "No restrictions", som inte är en godkänd licens. |
| `pulemelei` | Samma kandidat som förut: ett turistfoto med en person i förgrunden; själva stenhögen syns inte. |
| `rongorongo` | Kandidaten visar Santiagostaven, men filsidans licens är `PD-script` (gäller skrivtecknen), medan fotot är taget ur en bok från 2008 utan uppgift om fotografens licens. Oklar licens för fotot; användes inte. |
| `merkuriuspassagen-i-mercury-bay-1769` | Kandidaterna är ett foto av Mount Cook ur en bok från 1909 och en gravyr av en pā ur en bok från 1870 med licensetiketten "No restrictions". Ingen visar observationen. |
| `naturforskning-vid-endeavour-river-1770` | Kandidaterna är en karta över Mindre Asien och dess pärm. Fel motiv. |
| `observatoriet-i-dusky-sound-1773` | Kandidaterna har titeln "View in Pickersgill Harbour" (William Hodges), men de nedladdade filerna visar ett hav med isberg, den ena som röntgenbild. De visar inte Pickersgill Harbour eller observatoriet; osäkert motiv. |
| `nya-zeeland-egen-kronkoloni` | Kandidaten är reklamgrafik ("Archive of the Moment") om att Nya Zeeland blev dominion 1907, inte kronkolonin 1841. |
| `hawaiis-annektering-1898` | Kandidaterna är ett nutida foto av en skolmatsal i Honolulu och den tryckta lagen om Hawaiiterritoriets regering från 1900. Ingen visar annekteringen 1898. |
| `bringing-them-home-1997` | Kandidaterna är rökskrift med ordet "Sorry" över Sydney 2008 (inför den nationella ursäkten, inte rapporten 1997) och ett foto ur en rapport från Ontario 1910. Ingen visar rapporten. |
| `bramble-cay-melomys-dor-ut-2016` | Kandidaten är ett foto från en Extinction Rebellion-aktion i Melbourne 2019. Det visar inte gnagaren eller Bramble Cay. |

## Afrika förhistoria till 1600, nya kandidater (#3110, 2026-12-10)

Tio av nitton händelser fick en bild (`ardi-aramis`, `nyos-maarutbrottet`, `bonderna-i-merimde`, `badarikulturen`, `hallristningarna-i-twyfelfontein`, `a-gruppen-i-nedre-nubien`, `djinguereber-moskeen-i-timbuktu`, `sultan-hassan-moskeen-i-kairo`, `elmina-slott-byggs`, `fasil-ghebbi-i-gondar`). Kandidatfilerna hämtades hemifrån (gren `inkommande/nya-afrika-1`) och licensen kontrollerades i varje filsidas wikitext (`action=raw`) 2026-12-10. Två till (`tenoumerkratern` och `kratersjon-i-trou-au-natron`) fick senare en ESA-satellitbild under CC BY-SA 3.0 IGO, efter DasKrokodils ok 2026-12-10. De sju nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `lucy-hadar` | Båda kandidaterna är levande rekonstruktioner av Lucy (Neanderthal-Museum), den ena med en flicka. Rekonstruktioner av människoarter används inte som standard (beslut 2026-11-14). Fotot av avgjutningen av fyndet fanns inte i mappen. |
| `stenverktyg-afar` | Kandidaterna är en sida ur en amerikansk fröhandelskatalog från 1901 och en indisk stenpelare med inskrift. Fel motiv. |
| `capsiska-kulturen` | Båda kandidaterna är moderna kartor. |
| `girafferna-i-dabous` | Ristningen syns, men två personer poserar ovanpå hällen. Bilder med personer som poserar används inte. |
| `tenereanska-boskapsherdar` | Kandidaten är en hällmålning av nötkreatur i Tassili (Algeriet) utan datering eller koppling till den tenereanska kulturen på filsidan. Osäkert motiv. |
| `koptiska-alfabetet` | Kandidaterna är en nutida färgtabell (2013) med förklaringar på arabiska och en liten utskuren bokstav ur en bok från 1679. Ingen är en samtida koptisk text. |
| `sockret-pa-madeira` | Kandidaterna är ett nutida foto av bakelser i en butik och omslaget till en tidskrift från 1951. Ingen visar sockerodlingen. |

## Afrika 1652–2013, nya kandidater (#3111, 2026-12-10)

Fyra av arton händelser fick en bild (`kompaniets-tradgard-1652`, `zemene-mesafint`, `egyptiska-museet-i-kairo-oppnar-1902`, `rivoniarattegangen`). `slaget-vid-gingindlovu` hade redan fått sin bild på `main` (#3106). Kandidatfilerna hämtades hemifrån (gren `inkommande/nya-afrika-1`) och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`) 2026-12-10. De tretton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `fourah-bay-college-grundas` | Fel motiv (ett politiskt möte i Kabala 1968 och en staty i Abeokuta). |
| `herschel-kartlagger-sodra-himlen-1834` | Bara porträtt av Herschel från 1867 där han poserar, inget från kartläggningen. |
| `kasubi-palatset-byggs` | Fel motiv (ett träd i Kyambogo, inte palatset eller gravarna i Kasubi). |
| `addis-abeba-grundas` | Moderna stadsdelskartor. |
| `johannesburg-och-guldrushen-1886` | Nutida minnesskylt i George Harrison Park. |
| `sydafrikanska-unionen-bildas` | Flaggkartor (moderna kartor) och en rugbyaffisch. |
| `levande-kvastfening-hittas-1938` | Utställningsfotot från 1957 har licensmallen WikiAfrica/SIA, som inte står på listan över tillåtna licenser, och visar en senare fisk från Komorerna; den andra filen är en nutida minnesskylt. |
| `zinjanthropus-hittas-i-olduvai-1959` | Museimontern har en ansiktsrekonstruktion ovanför skallen (beslut 2026-11-14: inga rekonstruktioner som standard). |
| `sharpevillemassakern` | AP-fotot från 1960 har bara mallen PD-1978 (public domain i USA), ursprunget är en nyhetsbyrå och statusen i Sydafrika är oklar; den andra filen är nutida gravar. |
| `derg-avsatter-haile-selassie-1974` | Fel motiv (ett foto från Nairobi 2016). |
| `fotsparen-i-laetoli-hittas` | Filen är bara 288 px bred. |
| `egyptiska-revolutionen-2011` | Personer som poserar i ett tält och en affisch. |
| `merers-dagbok-hittas-2013` | Fel motiv (en medeltida bild av Röda havets klyvning). |

## Amerika förhistoria–1746, nya kandidater (#3112, 2026-12-10)

Åtta av sjutton händelser fick en bild (`okenkulturen-i-danger-cave`, `fiberarbeten-i-guitarrerogrottan`, `gravhogen-vid-lanse-amour`, `bollplanerna-i-el-tajin`, `joya-de-ceren-begravs`, `sunset-crater-bildas`, `florentinerkodexen-blir-klar-1569`, `jordbavningen-i-port-royal-1692`). Kandidatfilerna hämtades hemifrån (gren `inkommande/nya-amerika-1`) och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`) 2026-12-10. De nio nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `champlainhavet` | Bara kartor (en modern karta och en karta ur en publikation från U.S. Geological Survey). |
| `las-vegas-kulturen` | Filen med gravfyndet är bara 536 px bred. |
| `mannen-fran-kennewick` | Fel motiv (järnvägsstationen i Kennewick 1908) och bara 298 px bred. |
| `keramiken-i-san-jacinto` | Fel motiv (sidor ur en museiguide från 1939 och 1945). |
| `valdiviakulturen` | Filen med figurinen är bara 362 px bred. |
| `lima-grundas-1535` | En nutida staty av Pizarro och ett nutida foto som mest visar ärkebiskopspalatset; inget av dem visar grundandet. |
| `vicekungadomet-peru-1542` | Ett vapen från 1616 och en tidskriftssida från 1927 om silverföremål; inget av dem visar händelsen. |
| `pueblorevolten-1680` | En väggmålning från 1936 som är så bred (960 × 291) att 4:3-utsnittet bara visar en liten del, och en modern karta. |
| `jordbavningen-i-lima-och-callao-1746` | Målningen visar enligt filsidan skadorna efter jordbävningen 1687 och en händelse 1711, inte 1746; den andra filen är en nutida tsunamiskylt. |

## Asien förhistoria–1206, nya kandidater (#3115, 2026-12-11)

Sexton av tjugo händelser fick en bild (`meteoritkratern-elgygytgyn`, `airakalderan-bildas`, `baxian-grottorna`, `lerkarlen-i-odai-yamamoto`, `schamanens-grav-i-hilazon-tachtit`, `valfangst-vid-ulsan`, `shahr-e-sukhteh-vaxer-fram`, `indusskriften`, `brottare-i-brons-fran-khafajah`, `shuowen-jiezi`, `sigiriya-kassapas-huvudstad`, `bamiyans-buddhastatyer-huggs-ut`, `todai-ji-stora-buddha-752`, `kailasa-templet-i-ellora`, `skeletten-i-roopkund`, `paektus-millennieutbrott-946`). Kandidatfilerna hämtades hemifrån (gren `inkommande/nya-asien-2`) och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`) 2026-12-11. De fyra nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `en-sjo-i-gobioknen` | Bara två moderna kartor över ekoregionen Gobi Lakes Valley, inte sjön vid Arts Bogd. |
| `proto-sinaitisk-skrift` | Teckningen av inskrift 351 (Gardiner, publicerad 1916) har bara mallen PD-1923, som gäller i USA; statusen i ursprungslandet är inte prövad. Den andra filen är en satellitbild med en pil, som fungerar som en karta. |
| `smittkoppor-i-japan-735` | Fel motiv: ett träsnitt från 1890 om Minamoto no Tametomo som driver bort demoner, och ett nutida foto av en tempelhall i Tōdai-ji. |
| `delhisultanatet-bildas` | En modern karta över sultanatet omkring 1320–1330 (inte 1206) och ett foto från ett ministermöte i New Delhi 2014. |

## Asien 1321–1804, nya kandidater (#3116, 2026-12-11)

Fjorton av tjugo händelser fick en bild (`tughlaqabad-fortet-byggs`, `ayutthaya-grundas-1351`, `kinkaku-ji-i-kyoto`, `slaget-vid-ankara-1402`, `gur-e-amir-i-samarkand`, `bibi-khanym-moskeen-i-samarkand`, `grona-moskeen-i-bursa`, `forbjudna-staden-1420`, `ulugh-begs-observatorium`, `vijaya-stambha-i-chittorgarh`, `paradesi-synagogan-i-kochi`, `bencao-gangmu-trycks-1596`, `gujin-tushu-jicheng-1725`, `kaitai-shinsho-1774`). Kandidatfilerna hämtades hemifrån (grenarna `inkommande/nya-asien-1` och `inkommande/nya-asien-2`) och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`) 2026-12-11. De sex nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `joseon-grundas` | Frimärket från 1885 är bara 244 px brett; den andra filen är ett nutida foto av palatset Gyeonghuigung som inte visar grundandet. |
| `fort-zeelandia-byggs` | Filsidan har CC BY-SA 3.0 med ett eget attributionskrav i en användarmall, som verktyget inte känner igen (licens-flagga); enligt beslutet 2026-11-22 avstår vi hellre. Bilden visar dessutom främst ett utsiktstorn, inte det holländska fortet. |
| `kangxi-ordboken-1716` | Bara ett tomt bokomslag utan text eller bild ur ordboken. |
| `forsta-kamtjatkaexpeditionen-1725` | Bara kartor (en karta från expeditionen och en förenklad karta efter Vasilij Berch). |
| `trigonometriska-kartlaggningen-av-indien-1802` | Bara en karta över Punjab och Kashmir och kartans pärmar. |
| `kejsarstaden-i-hue-byggs` | Fotot från kejsarstaden har en person som poserar mitt i bilden; den andra filen är en karta över Kreta (fel motiv). |

## Amerika 1780–1930, nya kandidater (#3113, 2026-12-11)

Nio av sjutton händelser fick en bild (`stora-orkanen-1780`, `jordbavningen-i-caracas-1812`, `sjalvstandigheten-utropas-i-lima-1821`, `konstitutionen-1857`, `transkontinentala-jarnvagen-1869`, `stora-chicagobranden-1871`, `carlisle-indian-industrial-school-1879`, `dawes-act-1887`, `johnstownfloden-1889`). Kandidatfilerna hämtades hemifrån (gren `inkommande/nya-amerika-1`) och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`) 2026-12-11. De åtta nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `alaskakopet-1867` | Fel motiv (tlingitkvinnor som säljer varor i Sitka omkring 1900), och licensen kunde inte avgöras: filsidan har ingen licensmall som verktyget känner igen. |
| `cordobaobservatoriet-grundas-1871` | Nutida foton (2009 och 2011) med en mall om frihet för panorama som inte är bedömd; den ena visar dessutom observatoriet i Bosque Alegre, inte det i staden Córdoba. |
| `marsmanarna-upptacks-1877` | En nutida rymdbild av Phobos och Deimos, bara 398 px bred; den visar inte upptäckten 1877. |
| `ellis-island-oppnar-1892` | Fel motiv (ritningar och foton av karantänstationen Lazaretto i Pennsylvania). |
| `boston-marathon-grundas` | Nutida foton från loppet 2025. |
| `lincoln-memorial-invigs-1922` | Fel motiv (ett minnesmärke över flygare i Leek i England). |
| `indian-citizenship-act-1924` | Personer som poserar med presidenten, och osäkert motiv: filsidan daterar fotot till 1925-02-18 och en annan version av samma foto säger att männen ”möjligen” kom från Platåområdet, inte att de var osage. Den andra filen är ett dollarmynt från 2024. |
| `brittiska-imperiespelen-1930` | Ett porträtt av en enskild idrottare, inte spelen, och en modern karta. |

## Amerika 1935–2015, nya kandidater (#3114, 2026-12-11)

Åtta av sexton händelser fick en bild (`social-security-act-1935`, `natos-grundande-1949`, `lagen-om-rostratt-1965`, `inf-avtalet-1987`, `sipan-graven-upptacks-1987`, `torkan-i-kalifornien-2011`, `ensamme-george-dor-2012`, `gravitationsvagor-observeras-2015`). Kandidatfilerna hämtades hemifrån (gren `inkommande/nya-amerika-1`) och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`) 2026-12-11. De åtta nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `panamerikanska-spelen-1951` | Ett färglagt foto av Perón och Eva Perón som hälsar på laget (färgläggningen är inte från 1951) och ett collage av byggnader i Buenos Aires. |
| `brown-mot-skolstyrelsen-1954` | Det samtida fotot är bara 244 px brett; det andra är ett nutida foto av en ny väggmålning (konstverk utan bedömd upphovsrätt). |
| `olympiska-spelen-i-mexico-city-1968` | Ett nutida foto av en guldmedalj; medaljens formgivning är ett konstverk vars upphovsrätt inte är bedömd. |
| `ockupationen-av-alcatraz-1969` | Nutida foton (2022) av byggnader på Alcatraz, och licensen kunde inte avgöras. |
| `alaska-native-claims-settlement-act-1971` | Personer som poserar (1971) och en modern karta. |
| `jordbavningen-i-mexico-city-1985` | Fel motiv (postpalatsets glastak 2013 och ett konstverk i Christchurch). |
| `zapatistupproret-1994` | Fotot från 1994 har anonym upphovsperson och anonym källa, så licensen går inte att lita på; det andra är ett nutida foto från en minneshögtid 2018. |
| `daytonavtalet-1995` | Ett foto från en konsert 2025 och en karta. |

## Afrika och Oceanien, nya söksätt (#3224, 2026-12-11)

Sju av sexton händelser fick en bild (`faras-katedralens-malningar`, `duff-nar-tahiti-1797`, `laveran-malariaparasiten-1880`, `shembe-grundar-nazaretkyrkan-1913`, `sahelanthropus-hittas-i-tchad`, `torkan-i-vastra-kapprovinsen-2015`, `uluru-uttalandet-fran-hjartat-2017`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`) 2026-12-11. De nio nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `kintampokulturen` | En modern karta över fyndplatserna och en teckning som uppladdaren gjort efter figurer i publicerade böcker (en bearbetning vars upphovsrätt inte är prövad). |
| `lacaille-kartlagger-sodra-himlen-vid-kap` | Bara en nutida stjärnkarta över stjärnbilden Taffelberget (ESO), inte Lacailles arbete; samma fil två gånger. |
| `kapobservatoriet-grundas-1820` | Fel motiv: parlamentet i London och ett teleskopfundament som filsidan inte knyter till Kapstaden. |
| `cricketklubben-i-port-elizabeth-1843` | Fel plats: sidor ur en guidebok om Natal 1911 (byggnader och parker), inte Port Elizabeth. |
| `sista-fangfartyget-nar-australien-1868` | Fel motiv: en färja i Mosman Bay i Sydney omkring 1905, inte Hougoumont i Fremantle. |
| `hungersnoden-i-centrala-kenya-1898` | En satellitbild över torka i Kenya 2009 och ett porträtt från Somalia 2012, inte 1898. |
| `nag-hammadi-biblioteket-hittas-1945` | Fel motiv: sockerrörsskörd vid Nag Hammadi och ett latinskt manuskript från 800-talet, inte kodexarna. |
| `forsta-afrikanska-mastarskapet-i-fotboll` | Bara nutida bilder: en arena 2013 och ett förstadagskuvert från 2019. |
| `uluru-aterlamnas-1985` | Ett nutida foto av startpunkten för klättringen på Uluru, inte överlämnandet 1985. |

## Amerika och Asien före 1800, nya söksätt (#3225, 2026-12-11)

Tre av sjutton händelser fick en bild (`galoppbanan-i-saratoga-1863`, `tangdynastin-grundas`, `kvinnor-forbjuds-i-kabuki-1629`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De fjorton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `torka-pa-yucatan-800` | Bara ett nutida foto av en vägskylt till Uxmal och Kabah, inte sjön eller städerna. |
| `torkan-i-mexiko-1500-talet` | Bara ett diagram över befolkningsminskningen, ingen bild av torkan eller platsen. |
| `jorullo-bildas-1759` | Gravyren från 1891 visar enligt filsidan en ausol vid Ahuachapán i El Salvador, inte Jorullo; den andra är en smal anfang. |
| `ms-st-louis-1939` | Porthålsfotot är enligt filsidan från Haifa på 1950-talet och inte St. Louis; den andra är ett tidningsurklipp om Galveston 1863. |
| `marshallplanen-1948` | Bara en ritning av en järnvägsstation från 1906, fel motiv. |
| `forsta-meddelandet-pa-arpanet-1969` | Bara en nutida symbolgrafik med Wingdings, ingen bild av händelsen. |
| `sanningskommissionen-peru-2003` | Bara ett titelblad från 1585 om Virginia, fel motiv. |
| `person-muhammed` | Båda kandidaterna avbildar Muhammed, vilket aldrig visas. |
| `kejsarkanalen-fullbordas` | Fel plats: Yellowstone och en engelsk kanal. |
| `person-aisha` | Miniatyren avbildar Muhammed, vilket aldrig visas. |
| `jogan-tsunamin-869` | Ett nutida foto av tallarna vid Sue no Matsuyama utan stöd på filsidan för kopplingen till tsunamin, och en modern karta. |
| `spanska-formosa` | Bara kartor. |
| `cricket-vid-cambay-1721` | En tidningssida från Texas 1910 och ett för smalt foto av Bradmans slagträ, fel motiv. |

## Asien 1800–2000, nya söksätt (#3226, 2026-12-11)

Fem av elva händelser fick en bild (`kaghaz-e-akhbar-forsta-tidningen-i-iran-1837`, `operan-i-tbilisi-oppnar-1851`, `akinchi-forsta-azerbajdzjanska-tidningen-1875`, `hungersnoden-i-indien-1876`, `alam-ara-har-premiar-1931`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De sex nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `brahmo-samaj-grundas-1828` | Enda kandidaten är ett porträtt av Har Dayal ur en bok från 1916, fel person och fel tid. |
| `singapores-botaniska-tradgard-grundas` | Bara två konstnärliga foton från 2023 genom en glaskula, där trädgården syns förvrängd och osäkert. |
| `jattepandan-beskrivs-1869` | Enda kandidaten är en rymdbild från James Webb-teleskopet, helt fel motiv. |
| `gevorgianska-seminariet-oppnar-1874` | Bara ett litet foto (640 px) från 2006 som främst visar en nutida port och ett friluftsaltare, inte seminariet tydligt. |
| `gula-flodens-oversvamning-1887` | Bara en satellitbild från 2020 av flodens delta (fel plats) och ett foto av översvämningen 1938, en annan händelse. |
| `forsta-damfotbolls-vm-1991` | Bara en karta över VM-värdländer och ett foto från en kvalmatch 2025 på Rarotonga, fel turnering och plats. |

## Europa före 1500, nya söksätt (#3227, 2026-12-11)

Sex av arton händelser fick en bild (`flimsskredet`, `saltstaden-solnitsata`, `palboplatsen-vid-ploca-micov-grad`, `batavernas-uppror`, `forsaringen`, `wiener-gesera`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De tolv nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `akrotiri-aetokremnos` | Bara bokillustrationer från omkring 1900 av Klippdomen i Jerusalem och Karthago, fel plats. |
| `trapalarna-vid-lin` | Bara nutida foton av staden Ohrid i Nordmakedonien, inte Lin vid Buqezë i Albanien. |
| `skidan-fran-kalvtrask` | Enda kandidaten är bara 146 px bred. |
| `terparna-vid-kusten` | Bara ett nutida foto av ett hus på en kulle i Biesbosch vid Dordrecht, inte en terp i Friesland eller Groningen. |
| `araberna-erovrar-malta` | Bara en satellitbild och en karta över Malta. |
| `stefan-krons-till-kung` | Bara ungerska frimärken från 1928 och 1929. |
| `panteleimonkyrkan-i-gorno-nerezi` | Bara nutida foton av andra Panteleimonkyrkor, i Ohrid och Niš, inte den i Gorno Nerezi. |
| `svenskarna-i-estland-namns` | Bara nutida foton från Viljandi, inte Haapsalu eller estlandssvenskarna. |
| `abo-domkyrka-invigs` | Bara ett foto från 2009 av tre biskopar som poserar, inte Åbo domkyrka. |
| `angra-atlanthamn` | Bara nutida foton från Paraty i Brasilien, fel plats. |
| `spisstaderna-pantsatts-till-polen` | Bara en modern karta över de pantsatta Spišstäderna. |
| `agios-nikolaos-tis-stegis` | Fotot visar ärkeängeln Mikaels kyrka i Pedoulas, en annan av Troodos målade kyrkor, inte Agios Nikolaos tis Stegis; den andra filen är en fresk i Asinou. |

## Europa 1500–1899, nya söksätt (#3228, 2026-12-11)

Fyra av tretton händelser fick en bild (`bessemerstal-i-edsken`, `grundlagen-i-tarnovo`, `zetski-dom-oppnar`, `kongobyn-i-tervuren-1897`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De nio nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `ordonnansen-i-villers-cotterets` | Bara en världskarta från 1794 och en italiensk renässansmålning av de tre vise männen, ingen av dem har med lagen att göra. |
| `den-sista-uroxen-dor-1627` | Bara en etsning från 1889 av en bronsskulptur där en orm angriper en urox, en fantasiscen som inte visar den sista uroxen eller Jaktorówskogen. |
| `halland-blir-svenskt` | Bara ett foto från en bilbana i Roskilde 1958 (dessutom smalare än 600 px) och en karta över nordiska sjuårskriget. |
| `bohuslan-blir-svenskt` | Bara ett foto från 1890 av två barn i folkdräkt i Lysekil, som inte har med freden 1658 att göra. |
| `portvinet-i-alto-douro` | Bara en satellitbild av Azorerna, alltså fel plats. |
| `helvetiska-republiken-utropas` | Bara en modern karta och ett nutida foto av parlamentshuset i Bern. |
| `forsta-angsagen-i-tunadal` | Bara ett foto från Obbola ångsåg 1904, fel plats och smalare än 600 px. |
| `gaa-grundas` | Bara gatubilder från Cashel och Kilmallock, inte Hayes’ Hotel i Thurles. |
| `pasteurs-vaccin-mot-rabies` | Båda porträtten av Joseph Meister är för små (300 och 500 px breda). |

## Europa 1900-talet, del 1, nya söksätt (#3229, 2026-12-11)

Tre av fjorton händelser fick en bild (`aktion-t4-1939`, `deportationerna-fran-saloniki-1943`, `nurnbergrattegangen-1945`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De elva nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `solvaykonferensen-1911` | Båda kandidaterna är från senare konferenser (1913 och 1927), och licensen är tveksam: 1913 bara PD-US för ett belgiskt foto, 1927 PD-because trots att fotografen Couprie dog 1962. |
| `abf-bildas-1912` | Ett nutida foto av ett annat bildningsförbund i Nya Zeeland och en badstrand i Indiana, inget av dem ABF. |
| `attatimmarsdagen-blir-lag-1919` | Två gravyrer ur Illustrated London News 1854 och 1862 om Nilen och ett skeppsbrott, fel motiv. |
| `olympiska-spelen-1920` | Bara två kollage med många händelser från 1920. |
| `lemaitre-universum-vaxer-1927` | Ett nutida foto av en skulptur i Washington och en modern ikon, inget som visar Lemaître eller hans arbete. |
| `skansen-hultet` | Två nutida foton av en snöplog i Norge, fel motiv och plats. |
| `deportationerna-fran-slovakien-1942` | Fotot har okänd källa och upphovsperson och daterat 1941, så det går inte att belägga att det visar deportationerna 1942; den andra kandidaten är ett nutida foto av en minnestavla. |
| `republiken-island-utropas` | Bara ett abchaziskt frimärke med en islandshäst, smalare än 600 px. |
| `llaiko-vima-i-gjirokaster` | En modern karta över walesiska tidningar och en engelskspråkig tidning från 1917, inte Llaiko Vima. |
| `forsta-hennes-butiken` | Två nutida foton från ett bibliotek i Oslo, fel motiv och plats. |
| `folkmordskonventionen-1948` | Ett foto från 1886 av en jakt i Eldslandet, fel motiv för konventionen 1948. |

## Europa 1900-talet, del 2 och 2000-talet, nya söksätt (#3230, 2026-12-11)

Två av fjorton händelser fick en bild (`nationalparken-belavezjskaja-pusjtja`, `chagallmuseet-i-vitsebsk`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De tolv nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `rundabordskonferensen-1949` | Båda kandidaterna är foton från en Nato-ceremoni i Polen 2024, fel händelse och fel plats. |
| `flyktingkonventionen-1951` | Bara två foton från en flyktingdemonstration i Melbourne 2013, inte från konventionen eller Genève. |
| `kol-och-stalgemenskapen-i-luxemburg` | Enda kandidaten är ett nutida foto av bankhuset vid Place de Metz, inte stadshuset; filsidan påstår att första mötet hölls där, vilket strider mot händelsens källa. |
| `cyperns-sjalvstandighet` | Bara två träsnitt om Indien ur Münsters Cosmographia från 1500-talet, fel motiv. |
| `kantonen-jura-bildas` | Bara en modern karta och ett nutida landskapsfoto av byn Montsevelier, som inte visar händelsen eller Delémont. |
| `ses-grundas-i-betzdorf` | Bara produktfoton från 2008 av en parabol och en mottagare, inte Betzdorf eller SES grundande. |
| `valet-i-polen-1989` | Valaffischerna från 1989 är fotograferade och licensierade som eget verk av uppladdaren, men affischernas egen upphovsrätt är oklar (licens-risk). |
| `meankieli-blir-minoritetssprak` | Bara en modern karta och ett nutida foto av en skylt på en förskola i Stockholm. |
| `europeiska-varmeboljan-2003` | Bara två temperaturkartor från värmeböljan 2019, inte 2003. |
| `forsta-ansiktstransplantationen-2005` | Enda kandidaten är en bokillustration av händer från 1917, fel motiv. |
| `nordmakedonien-blir-kandidatland` | Bara två porträtt av Ukrainas president från 2022, fel land och fel motiv. |
| `centralradet-for-sinti-och-romer` | Fotot från 1982 visar erkännandet av folkmordet, inte grundandet, och licensen (PD-user) bygger bara på att uppladdarens konto företräder dokumentationscentrumet; vi avstår hellre. |

## Europa förhistoria, nya kandidater (#3120, 2026-12-11)

Fjorton av tjugo händelser fick en bild. Kandidaterna hämtades hemifrån (grenen `inkommande/nya-europa-5`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De sex nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `samu-i-vertesszolos` | Båda kandidaterna är fel motiv: en rugbyspelare som heter Samu och ett foto från 1967 från byn As-Samu på Västbanken. |
| `venus-fran-moravany` | Enda kandidaten har licensmallen {{attribution}} på filsidan, som inte är någon av de tillåtna licenserna; vi avstår hellre. |
| `gravfaltet-i-zvejnieki` | Enda kandidaten är en rekonstruktion av en grav från sydvästra Sverige på Trelleborgs museum, fel plats. |
| `bagarna-fran-holmegards-mosse` | Den ena filen visar "ett exempel på en båge av Holmegårdstyp" utan att säga om det är fyndet eller en kopia, den andra en monter i Holmegaard Værk där bågen inte syns tydligt; osäkert motiv. |
| `palbyggnader-runt-alperna` | Enda kandidaten är en nutida rekonstruktion av en bronsåldersby ute i vattnet i Unteruhldingen, medan händelsens källa säger att husen oftast stod på sank mark vid stranden och inte ute i vattnet; bilden skulle ge fel bild. |
| `pest-vid-vasiljevskij-kordon` | Bara en karta över Romarriket år 395 och en satellitbild av skogsbränder i Kanada, fel motiv. |

## Afrika förhistoria till 1200-talet, nya söksätt (#3085, 2026-12-11)

Sex av nitton händelser fick en bild (`kyrene-grundas`, `cyprianus-pest`, `antoniusklostret`, `aksums-stora-steler`, `kairouan-grundas`, `zagwedynastin`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De tretton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `panga-ya-saidi-grav` | Fel motiv: en gravsten på en nutida kyrkogård och dogonskulpturer från Mali, inget från Panga ya Saidi. |
| `jebel-sahaba` | Bara en karta över utgrävningen. |
| `victoriasjon-fylls-pa-nytt` | Fel motiv: en karta över Nordamerika och en gravyr av en park i Leicester. |
| `dufunakanoten` | Bara ett collage av två bilder med oklart ursprung från en webbplats. |
| `lag-nil-och-svalt-2150-fkr` | Bara nutida foton av Assuanhöga dammen, som inte har med händelsen att göra. |
| `djenne-djenno` | Fel plats: stora moskén i Djenné, inte utgrävningsplatsen Djenné-Djenno. |
| `eratosthenes-mater-jordens-omkrets` | Porträttgravyren har bara PD-art utan upphovsperson eller datum på filsidan, så åldern går inte att kontrollera. |
| `karthago-forstors` | Flygfotot från 1950 visar romerska villor, alltså byggnader från tiden efter förstörelsen, inte det puniska Karthago. |
| `arabiska-erovringen-av-egypten` | Bara en modern karta från 1986. |
| `sungbos-eredo` | Fotot är enligt filsidan hämtat ur en publikation om Nigerias nationalmonument men laddat upp som eget verk, så licensen är osäker. |
| `mapungubwe-riket` | Bara ett collage av guldföremål från flera riken och en modern symbolgrafik från Kongo. |
| `slaget-vid-kirina` | Fel plats och händelse: en skylt vid Kurukan Fuga, mötesplatsen för Maliförbundet, inte slagfältet vid Kirina. |
| `salomoniska-dynastin-tar-makten` | Målningens datering till 1600-talet och PD-licensen vilar bara på uppladdarens uppgift med ett webbforum som källa; bilden ser dessutom hopfogad ut. |

## Afrika 1347–1921, nya söksätt (#3086, 2026-12-11)

Två av nitton händelser fick en bild (`anglo-zuluiska-kriget`, `slaget-vid-amba-alagi-1895`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De sjutton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `ewuare-oba-i-benin` | Bara ett amatörfoto av en nutida skulptur, uppladdat av användaren utan uppgift om upphov till verket. |
| `slaget-vid-shimbra-kure` | Gragn-illustrationen är ett bokskann där CC0 bara vilar på uppladdarens försäkran, och miniatyren visar ett annat slag (Yagbea Sion mot Adal). |
| `slaget-vid-antukyah` | Bara en modern karta, dessutom smalare än 600 px. |
| `slaget-vid-wofla` | Målningen från omkring 1900 visar händelsen, men CC0 vilar bara på uppladdarens försäkran om en äldre målning med fotorättigheter hos Bridgeman, och den andra versionen är under 600 px bred. |
| `oyoriket` | Fotot av alaafins palats är bara 500 px brett och utan säker upphovsuppgift. |
| `asanteriket-grundas` | Bara en karta, under 600 px bred. |
| `shaka-bygger-zuluriket` | Bara ett nutida foto av ett minnesmonument från 2003. |
| `invasionen-av-zululand` | Bara en översiktskarta över centrala och södra Afrika. |
| `slaget-vid-hlobane` | Gravyren är bara 300 px bred. |
| `muhammad-ahmad-utropar-sig-till-mahdi` | Porträttet saknar upphovsperson, datum och riktig källa; filsidan vet inte ens om det är foto eller teckning, så PD-old är oklart. |
| `kongofristaten` | Bara en modern järnvägskarta över Belgiska Kongo omkring 1960. |
| `forsta-italiensk-etiopiska-kriget` | Bara ett collage av flera bilder. |
| `slaget-vid-coatit` | Fotot visar Asmara 1889, inte Coatit, och licensen vilar på uppladdarens ”fotografia di mia proprietà”. |
| `belagringen-av-mekelle` | Fotot är kategoriserat som Yohannes IV:s palats i Mekelle, inte det italienska fortet, och upphov och källa (ett forum) är oklara. |
| `freden-i-addis-abeba-1896` | Bara nutida foton från Afrikanska unionen 2015 och 2017, inte från freden. |
| `massakern-vid-monte-arruit` | Filsidan säger att fotot visar resterna efter slaget vid Annual, så platsen Monte Arruit är osäker. |
| `digerdoden-i-egypten` | Bara ett gatufoto från Kairo omkring 1870, drygt 500 år efter pesten; det visar staden men inte händelsen. |

## Afrika 1944–2011, nya söksätt (#3087, 2026-12-11)

En av nitton händelser fick en bild (`slaget-om-alger`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De arton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `ancs-ungdomsforbund-grundas-1944` | Bara ett nutida foto av Chris Hani Baragwanath-sjukhuset i Soweto, en annan byggnad än händelsens. |
| `brazzavillekonferensen-1944` | Bara brasilianska frimärken om Brasília och homeopati, fel motiv och för smala. |
| `ethiopian-airlines-grundas-1945` | Bara ett foto av ett flygplan i Peking från 2025, inget från grundandet 1945. |
| `algeriska-frihetskriget` | Bara ett collage av stillbilder gjort 2010. |
| `afrikas-ar-1960` | Bara en modern karta över självständighetsdatum. |
| `generalskuppen-1961` | Bara en karta över Alger från 1830. |
| `enugu-faller-1967` | Bara nutida gatufoton från 2017 med människor, inget samband med Enugu 1967. |
| `port-harcourt-1968` | Bara nutida foton från 2023 och 2024 av en höghusbyggnad och en solnedgång, inget från 1968. |
| `torkan-i-sahel` | Bara en nederbördskarta för 1995–2006. |
| `operation-tail-wind` | Bara en gravyr från 1850 av ett kulthus i Västafrika, fel plats och tid. |
| `slaget-vid-kinesiska-farmen` | Bara en karta över operationen. |
| `angolas-inbordeskrig` | Fotot av en kubansk stridsvagn har okänd fotograf och licensen PD-USGov-Military vilar bara på att det tryckts i en CIA-rapport, så licensen är osäker. |
| `sowetoupproret` | Sam Nzimas foto är public domain bara i USA (PD-US-no notice); enligt filsidan upphör den sydafrikanska upphovsrätten först vid utgången av 2026. |
| `svalten-i-etiopien-1983-1985` | Enda kandidaten, ett flygplan som släpper förnödenheter 1985, är bara 500 px bred. |
| `afrikanska-unionen-bildas` | Bara en mudderpråm från 1911 och ett foto från BRICS-mötet i Durban 2013, fel motiv. |
| `sydsudan-blir-sjalvstandigt` | Bara en topografisk karta. |
| `mordet-pa-laurent-desire-kabila` | Bara ett officiellt porträtt av Kabila från 1998, där han poserar; det visar inte händelsen. |
| `jom-kippurkriget` | Bildverktyget godkände inte filen (('flaggad', ['API:et säger "CC BY-SA 3.0" men ingen licensmall kändes igen på filsidan (inga igenkända licensmallar)'])). |

## Asien 1806–1871, nya söksätt (#3117, 2026-12-11)

Åtta av tjugo händelser fick en bild (`chor-minor-byggs-i-buchara`, `indian-museum-grundas`, `mayon-begraver-cagsawa-1814`, `ajantagrottorna-1819`, `singaporefordraget-1819`, `dar-ul-funun-grundas`, `mouhot-besoker-angkor`, `schliemann-graver-i-hisarlik`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De tolv nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `botaniska-tradgarden-i-bogor-1817` | Bara två växtplanscher ur trädgårdens bulletin från 1918, som visar enskilda växter och inte trädgården. |
| `jordbavningen-i-aleppo-1822` | Bara nutida foton av citadellet i Aleppo (ett smalt panorama och ett av poserande män i dräkt), inget som visar jordbävningen. |
| `den-stora-vagen-vid-kanagawa` | Bara en nutida affisch (remix med reklamtext) av träsnittet, inte själva verket. |
| `assurbanipals-bibliotek-hittas` | Bara en bokteckning från 1905 av en relief från Kuyunjik med ett fälttåg, inte biblioteket eller kilskriftstavlorna; för osäkert som motiv. |
| `forsta-passagerartaget-i-indien` | Bara ett nutida foto av ett tempel vid en annan järnvägsstation, fel motiv. |
| `semjonov-utforskar-tian-shan-1856` | Bara sovjetiska minnesbrevkort med frimärke från 1977. |
| `donghak-grundas-1860` | Bara en nutida staty av Choe Je-u (minnesmonument) och ett foto av cheondoismens tempel i Seoul, en annan byggnad och plats. |
| `forsta-cricketmatchen-i-japan-1863` | Kandidaterna visar fjärilar och en folkmassa ur gamla böcker, inget med cricketmatchen eller Yokohama att göra. |
| `gia-dinh-bao-1865` | Bara andra och senare vietnamesiska tidningar (1926 och 1931), inte Gia Định báo. |
| `syrian-protestant-college-oppnar-1866` | Bara växtplanscher ur en flora från 1896, fel motiv. |
| `forsta-teodlingen-pa-ceylon-1867` | Bara ett nutida foto av en teplantage i Sri Lanka där filsidan inte säger att det är Loolecondera. |
| `afghanistans-forsta-frimarken-1871` | Bara afghanska frimärken från 1965 och 1974, inte de första från 1871. |

## Asien förhistoria till 206 f.Kr., kandidater på disk (#3091, 2026-12-11)

Tre av nitton händelser fick en bild (`den-syriska-elefanten`, `pazyrykgravarna`, `dujiangyan`). Kandidaterna hämtades hemifrån (grenarna `inkommande/kandidater-asien` och `inkommande/kandidater-nya-satt`, som hade samma filer för de här händelserna), och licensen lästes i varje vald filsidas wikitext. De här sexton prövades igen och lämnas:

| Händelse (id) | Varför ingen bild |
|---|---|
| `baishiya-denisovaner` | Enda kandidaten är ett diagram över genetisk härkomst, inte platsen eller fynden. |
| `neandertalare` | Bara foton av nutida museimodeller (rekonstruktioner) i Naturhistorisches Museum i Wien; en modell är ett nutida konstverk och ingen avbildning från tiden. |
| `tam-pa-ling` | En vetenskaplig figur med grottans lagerföljd och ett collage om tafonomi; ingen bild av grottan eller fynden. |
| `havet-bryter-igenom-vid-berings-sund` | Bara en satellitbild med licensen CC BY-SA 3.0 IGO, som inte är tillåten. |
| `torka-i-mesopotamien-4-2` | Bara ett diagram med mätdata från Gol-e-Zard-grottan. |
| `mumierna-i-xiaohe` | Bara två diagram ur en genetisk studie; bilder av kvarlevor avstås. |
| `bronsalderns-kollaps` | En modern karta och ett fynd från England (Portable Antiquities Scheme) som inte hör till kollapsen. |
| `mahavira` | Ett nutida foto av en tempelstaty med besökare i bild (okänd skulptör och ålder) och en härledd teckning; ingen säker eller samtida avbildning. |
| `joniska-upproret` | Bara en karta över Mindre Asien. |
| `perserkrigen` | Bara en modern karta. |
| `slaget-vid-lade` | Bara en liten karta. |
| `belagringen-av-tyros` | Bara en karta. |
| `nearchos-flotta-fran-indus` | Kandidaten är en bokillustration av en festscen vid ett hov, inte flottan, och licensen ("No restrictions") är ingen tillåten licensmall. |
| `cuju-bollspel-i-kina` | Ett amulettmynt från Songdynastin (960–1279), mer än tusen år efter händelsen och med okänt upphov. |
| `qins-enandekrig` | Bara en modern karta. |
| `chu-han-kriget` | Bara en modern karta. |

## Asien 204 f.Kr.–1400, kandidater på disk (#3092, 2026-12-11)

Två av nitton händelser fick en bild (`genpeikriget`, `yingpanmannen`; för den senare ett tygstycke ur dräkten, inga kvarlevor). Kandidaterna hämtades hemifrån (grenarna `inkommande/kandidater-asien` och `inkommande/kandidater-nya-satt`, som hade samma filer för de här händelserna, utom en extra kopia av fotot av Gula flodens gamla lopp), och licensen lästes i varje vald filsidas wikitext. De här sjutton prövades igen och lämnas:

| Händelse (id) | Varför ingen bild |
|---|---|
| `slaget-vid-weifloden` | Målningen visar enligt filsidan Dunganupproret (1862–1877); den andra är ett nutida foto av en staty i Virginia. Fel motiv. |
| `slaget-vid-gindarus` | Bara två atlaskartor från 1900-talets början. |
| `jordbavningen-i-judeen-31-fkr` | En litografi av Tiberias (David Roberts) utan koppling till jordbävningen och en bokbild med licensen "No restrictions", som inte är en tillåten mall. |
| `gula-floden-byter-lopp-ar-11` | En satellitbild av dagens delta och ett foto (2012) av ett gammalt flodlopp där filsidan inte säger vilket. |
| `vita-hastens-tempel` | Bara nutida foton av det thailändska templet i tempelområdet, inte det ursprungliga templet. |
| `rabatakinskriften` | Båda kandidaterna visar inskriften från Surkh Kotal, en annan inskrift. |
| `slaget-vid-vita-vargens-berg` | Bara en modern karta. |
| `jordbavningarna-i-galileen-363` | Foton av två synagogruiner som filsidorna inte kopplar till jordbävningarna. |
| `arabiska-erovringarna` | Bara en modern karta. |
| `jerusalem-intas-637` | Ett foto av Al-Aqsa-moskén (1982) utan stöd för kopplingen till kapitulationen. |
| `slaget-vid-jalula` | Två stridsdiagram ritade av en Wikimedia-användare utan källa. |
| `slaget-vid-zab` | En illustration från 1962 med svag proveniens. |
| `slaget-vid-uji-1180` | Fenixhallen i Byōdō-in visar inte slaget och används redan för `byodo-in-blir-tempel`. |
| `sukhothairiket-grundas` | Fotot av Wat Mahathat (CC BY 4.0 enligt API:et) har licensen i en användarmall (`User:Argenberg/License`) som verktyget inte känner igen och som är föreslagen för radering; enligt rutinen avstås hellre. Templet grundades dessutom på 1300-talet enligt filsidan. Den andra kandidaten är en karta. |
| `forsta-slaget-i-hakatabukten` | Försvarsmuren vid Hakata ur Mōko Shūrai Ekotoba; filsidan säger inte att muren fanns 1274. |
| `mongolerna-landar-pa-tsushima-1274` | Bara en kinesisk karta från 1754. |
| `malacka-grundas` | Portugisiska tennmynt från 1500-talet, utan koppling till grundandet. |

## Asien 1872–1953, nya söksätt (#3118, 2026-12-11)

Fem av tjugo händelser fick en bild (`meijikonstitutionen-1889`, `javamannen-hittas-vid-trinil`, `228-handelsen`, `forsta-asiatiska-spelen-1951`, `babs-helgedom-i-haifa-fardig-1953`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De femton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `jarnvagen-haydarpasa-izmit-1872` | Bara en karta över Osmanska riket, ingen bild av järnvägen. |
| `tokyos-nationalmuseum-1872` | Fel motiv: en japansk rulle från 1300–1400-talet i Cleveland och en dansk landskapsmålning, inget av museet eller utställningen 1872. |
| `hungersnoden-i-norra-kina-1876` | Bara ett collage av flera händelser och en modern världskarta. |
| `transkaspiska-jarnvagen-nar-samarkand-1888` | Bara en karta över järnvägen ur en bok från 1902. |
| `japanskt-styre-pa-taiwan` | Vykortet från 1920-talet har licensmallen PD-old-100-expired trots okänd fotograf, så licensen är oklar, och diplomet vilar bara på uppladdarens eget foto av ett äldre dokument. |
| `republiken-formosa` | Bara en karta över Portugals imperium och ett nutida foto av en minnessten. |
| `jordbavningen-i-assam-1897` | Bara kartor och skisser över förkastningar ur Oldhams rapport från 1899. |
| `solobservatoriet-i-kodaikanal` | Bara nutida foton av en besöksgrupp i en utställningssal och av en modell, inte av observatoriet självt. |
| `lu-xun-en-galnings-dagbok-1918` | Uppladdarens eget foto från 2007 av tidskriften i en monter har bara mallen PD-China för texten, ingen licens för själva fotot. |
| `caodaismen-grundas-1926` | Fel plats: båda fotona visar ett caodaisttempel i Cái Bè, inte Tây Ninh. |
| `kvinnor-rostar-1946` | Fel motiv: ett porträtt från en amerikansk fototävling 2011 och en amerikansk dödsruna från 1959. |
| `japans-konstitution-1947` | Fel motiv: krigsförklaringen från 1941 och en amerikansk blomstertidning. |
| `regeringen-retirerar-till-taiwan` | Bara en modern karta och en målning av den serbiska reträtten 1915. |
| `slaget-vid-chamdo-1950` | Bara en modern karta och ett foto från Lhasa 1938, inte från Chamdo 1950. |
| `forsta-allmanna-valet-i-indien` | Valaffischfotot anges som uppladdarens eget verk trots okänd fotograf 1952, och det andra är ett foto från 2017 av en person som poserar. |

## Asien 1958–2022, nya söksätt (#3119, 2026-12-11)

Tio av arton händelser fick en bild (`eichmannrattegangen-1961`, `rahima-banu-sista-fallet-av-variola-major-1975`, `hsinchu-science-park`, `undantagstillstandet-havs`, `olympiska-spelen-i-seoul-1988`, `jordbavningen-i-kobe-1995`, `olympiska-spelen-i-peking-2008`, `jordbavningen-och-tsunamin-i-tohoku-2011`, `kartarpurkorridoren-oppnas-2019`, `oversvamningarna-i-pakistan-2022`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De åtta nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `andra-sundskrisen-1958` | Båda kandidaterna visar amerikanska styrkor på andra platser (Filippinska sjön och Taoyuan på Taiwan), inte Kinmen. |
| `olympiska-spelen-tokyo-1964` | Båda kandidaterna gäller spelen i Tokyo 2020, inte 1964. |
| `bhopalolyckan-1984` | Bara en minnesstaty och en nutida teckning från 2025, inget foto från olyckan eller fabriken. |
| `jiji-jordbavningen` | Den enda kandidaten är bara 500 px bred. |
| `kinas-wto-medlemskap` | Bara en japansk affisch från 1930-talet och ett amerikanskt diagram, inget som visar inträdet. |
| `skogsrattighetslagen-i-indien` | Bara en paradvagn från 2011 och ett porträtt av en minister, inget som visar lagen. |
| `indien-forklaras-poliofritt` | Bara gatubilder från Delhi 1954 utan koppling till poliofriheten 2014. |
| `aktenskap-for-par-av-samma-kon` | Båda kandidaterna är från Pride i London 2016, alltså fel plats. |
## Amerika förhistoria, omgång 1 av 3 (#3088, 2026-12-11)

Kandidaterna hämtades hemifrån (`inkommande/kandidater-amerika`; samma filer finns i `inkommande/kandidater-nya-satt`). Sju av arton händelser fick bild; `clovis-kulturen` fick sin bild efteråt, när verktyget rättats (#3262). De här tio lämnades:

| Händelse (id) | Varför ingen bild |
|---|---|
| `lapa-do-santo-begravningar` | Licensen är museets egen mall `{{MAE-license}}` (CC BY-SA 4.0 enligt mallen), som verktyget inte känner igen. Bilden är en figur ur en vetenskaplig artikel (flygfoto och skelettet efter ett femårigt barn); vi avstår hellre tills en människa har bedömt den. |
| `kopparkulturen-vid-stora-sjoarna` | Enda kandidaten är ett kopparstick från cirka 1685 av lustparken i Enghien nära Bryssel, fel motiv. |
| `chinchorro-tatuering` | Den ena kandidaten (ett nutida foto av en rappare) gick inte att hämta och är fel motiv; den andra är en sida om Haidakonst ur en amerikansk rapport från 1888, inte Chinchorrokulturen. |
| `el-manati-offermossen` | Bara en modern karta över olmekernas kärnområde. |
| `paso-de-la-amada-bollplan` | Enda kandidaten, en figur av en bollspelare i Walters Art Museum, är bara 160 px bred. |
| `cascajalblocket` | En nutida teckning som enligt filsidan bara är ”löst” baserad på ett lågupplöst pressfoto av blocket, så den återger inte tecknen säkert. |
| `trepanation-i-paracaskulturen` | Kandidaterna är samma foto av avlånga skallar som `paracaskulturen` fick (och ett utsnitt av det); ingen trepanation syns. |
| `el-mirador` | Fotot av pyramiden El Tigre är bara 400 × 300 px. |
| `dorsetkulturen` | Bara två nutida bilder av ekoregioner på Grönland, inte Dorsetkulturen eller Kinngait. |
| `saladoider-nar-antillerna` | En nutida schematisk teckning (570 px) av en hällristning på Martinique; filsidan kopplar den inte till saladoiderna. |

## Amerika 300 f.Kr.–1881, omgång 2 av 3 (#3089, 2026-12-11)

Kandidaterna hämtades hemifrån (`inkommande/kandidater-amerika`; `inkommande/kandidater-nya-satt` hade inga andra kandidater för de här händelserna). En av arton händelser fick bild (`moche-kulturen`). De här sjutton lämnades:

| Händelse (id) | Varför ingen bild |
|---|---|
| `chankillo-tretton-torn` | Kandidaten visar resterna av fästningen i Chankillo, inte de tretton tornen, och den hämtade filen är ett smalt panorama (960 × 226 px). |
| `san-bartolos-vaggmalningar` | Enda kandidaten är 293 px bred. |
| `torka-pa-yucatan-150-250` | Bara satellitbilder av bränder på Yucatán 2005 och 2020, inte torkan på 100- och 200-talen. |
| `la-mojarra-stele-1` | Enda kandidaten är 286 px bred. |
| `pachacamac` | Den hämtade filen är ett smalt panorama (960 × 242 px) där templen bara syns som kullar; ett 4:3-utsnitt blir för suddigt. |
| `tainofolk-nar-bahamas` | Ett fartyg ur en engelsk bok från 1884, fel motiv, och licensen flaggades (”No restrictions”). |
| `gronland-under-norge` | En glaciär på Svalbard, en karta över Norge från 1600-talet och Vinlandskartan, ingen visar Grönland under den norske kungen. |
| `vasterbygden-overges` | Bara bilder från Israel och Grekland, fel motiv. |
| `atahualpa-avrattas` | Enda kandidaten är ett senare porträtt (Cuzcoskolan), 355 px brett, och visar inte avrättningen. |
| `san-marcos-universitet-1551` | Ett nutida collage av universitetets byggnader, inte grundandet. |
| `sjuarskriget` | Bara en modern karta. |
| `slaget-vid-vertieres` | Kandidaten visar striden om Crête-à-Pierrot 1802, ett annat slag. |
| `trippelalliansfordraget` | Bara en modern karta. |
| `slaget-vid-curupayty` | Målningen av slaget är bara 400 × 285 px. |
| `humaita-faller-1868` | Bara en nutida schematisk karta. |
| `slaget-vid-acosta-nu` | Kandidaten är Pedro Américos målning ”Slaget vid Campo Grande” (1871, public domain). Att Campo Grande är samma slag som Acosta Ñu står inte i händelsens text eller på filsidan, och Wikipedia och Wikidata svarade 429 när det skulle kontrolleras. Kan tas i en senare omgång. |
| `finlay-gula-febern` | Ett brev från Walter Reed, inte Finlay. |


## Europa 1051–1290, nya söksätt (#3124, 2026-12-11)

Tretton av tjugo händelser fick en bild (`petjerskaklostret-i-kyiv`, `klostret-i-alcobaca`, `urnes-stavkyrka`, `vaxjo-stift-bildas`, `lapphyttan`, `riseberga-kloster`, `beginerna-i-flandern`, `saltgruvan-i-wieliczka`, `slaget-vid-lyndanise`, `montsegur-1244`, `staronova-synagogan`, `slaget-pa-marchfeld`, `varbergs-fastning`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De sju nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `boris-och-glebs-kyrka-i-hrodna` | Den ena bilden visar församlingsbyggnader, inte kyrkan, och den andra är en annan Boris och Glebs kyrka i Navahrudak. |
| `venderna-branner-kungahalla` | Bara ett nutida foto av en informationsskylt vid Ragnhildsholmen, en annan borg än Kungahälla. |
| `normanderna-landstiger-pa-irland` | Bara nutida gatufoton från Kildare (en pub och en gata), inte Bannow Bay eller landstigningen. |
| `julita-kloster` | Bara ett foto av den senare herrgården Julita gård; inget av klostret syns och det är osäkert vad bilden visar av klosterplatsen. |
| `riga-grundas` | Bara nutida foton av Svarthuvudenas hus fasad och en staty av Barclay de Tolly, inget med Rigas grundande att göra. |
| `kopparberget-i-falun-i-skrift` | Bara ett nutida foto av gruvmuseets byggnad med flaggor, inte gruvan eller Kopparberget. |
| `judarna-fordrivs-ur-england` | Den ena bilden är ett japanskt påbud från 1587 (fel motiv) och den andra ett mynt av Edvard I som inte visar förvisningen. |


## Europa 800–1050, nya söksätt (#3123, 2026-12-11)

Tolv av tjugo händelser fick en bild (`rokstenen`, `osebergskeppet`, `devin-i-stora-mahren`, `pragborgen-grundlaggs`, `fordraget-i-saint-clair-sur-epte`, `eldgja-utbrottet-939`, `polens-dop-966`, `karlevistenen`, `sofiakatedralen-i-kyiv`, `slaget-vid-clontarf`, `frosostenen`, `nastastenen`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). `sigurdsristningen` fick bild i en egen pull request (CC BY 2.5, hel bild utan beskärning). De sju nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `pribinas-kyrka-i-nitra` | Bara ett nutida foto av Peter och Pauls kyrka vid Pribinatorget, en senare kyrka och inte Pribinas kyrka från 828. |
| `vikingarna-i-dublin` | Bara ett nutida foto av Dubh Linn-trädgården vid Dublins slott, som inte visar vikingabasen. |
| `magyarerna-tar-karpaterbackenet` | Bara en animerad modern karta. |
| `motet-i-gniezno-1000` | Bara ett nutida foto av ett minnesmonument (konstverk) i Kołobrzeg. |
| `synagogan-i-worms` | Bara ett nutida foto av en tillbyggnad för kvinnor, inte själva synagogan från 1034. |
| `overhogdalsbonaderna` | Helbilden är ett sammanställt foto av alla fem bonaderna med en upphovsrättsmärkt webbkälla (© Vatla), och detaljbilden har bara GFDL med migration=relicense, så licensen är för osäker. |
| `pannonhalma-grundas` | Bildverktyget godkände inte filen (('flaggad', ['API:et säger "CC BY-SA 2.5" men ingen licensmall kändes igen på filsidan (inga igenkända licensmallar)'])). |


## Europa 1291–1364, nya söksätt (#3125, 2026-12-11)

Elva av tjugo händelser fick en bild (`forbundsbrevet-1291`, `bohus-fastning-byggs`, `nykopings-gastabud`, `klostret-visoki-decani`, `magdalenafloden-1342`, `vadstena-kloster`, `karlsuniversitetet-grundas`, `bockstensmannen`, `hansan-pa-bryggen`, `slaget-vid-visby`, `universitetet-i-krakow-grundas`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De nio nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `pragergroschen` | Båda mynten finns bara i 177 px, för små för att användas. |
| `guldsporreslaget` | Reliefen på Kortrijk-kistan är rätt motiv, men filsidan har bara PD-Art för ett tredimensionellt föremål och anger inte fotografen, så fotots licens är oklar. |
| `judarna-fordrivs-ur-frankrike-1306` | Fel händelser: en målning av fördrivningen ur Spanien 1492 och en miniatyr om fördrivningen ur England 1290. |
| `arbroathdeklarationen` | Filsidan säger Tyninghame-exemplaret (ett enskilt brev), men bilden visar en inbunden handskrift i en monter, så motivet är osäkert. |
| `vilnius-namns-1323` | Bara nutida foton av rådhuset, som nämns först 1432 och inte har med brevet 1323 att göra. |
| `sankt-gorans-natts-uppror` | Fel plats (ett foto från Saint Paul i USA) och en modern karta. |
| `digerdoden-nar-norge` | Två foton från Nansens polarexpedition på 1890-talet, fel motiv. |
| `karlsbron-borjar-byggas` | Fotot har bara Free Art License (FAL), som inte finns bland de tillåtna licenserna. |
| `grote-mandrenke-1362` | Bara kartor från 1600-talet. |


## Europa 1365–1492, nya söksätt (#3126, 2026-12-11)

Tio av tjugo händelser fick en bild (`wiens-universitet-grundas`, `slaget-vid-asle`, `gravstenarna-i-radimlja`, `astronomiska-uret-i-prag`, `slaget-vid-grunwald`, `defenestrationen-1419`, `elisabethfloden-1421`, `belagringen-av-orleans-1429`, `gentaltaret`, `mustafa-pashas-moske-i-skopje`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De tio nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `kilkennystatuterna` | Bara en karta från 1799 och en 1800-talsteckning av en statyett av Lionel av Clarence, som inte visar lagarna eller Kilkenny. |
| `litauen-kristnas` | Bara en karta över Polen och Litauen från omkring 1700. |
| `den-medeltida-fastningen-i-soroca` | Bara ett frimärksark från 2018. |
| `universitetet-i-leuven-grundas` | Två teckningar från 1900-talet av Klein Begijnhof och Kardinaal Mercierplaats, inte av universitetet, och tecknaren dog 1985. |
| `filip-den-gode-tar-luxemburg` | Bara nutida foton av monument på Martyrernas torg i Bryssel, fel plats och fel motiv. |
| `forslavade-afrikaner-i-lagos` | Bara ett nutida foto av ett minnesmärke i Badagry i Nigeria, inte Lagos i Algarve. |
| `motet-i-lezhe` | Bara en modern karta och ett nutida foto av en minnestavla. |
| `gavle-far-stadsprivilegier` | Bara ett nutida foto av rådhuset från 1784–1790, som inte säger något om privilegierna 1446. |
| `basels-universitet-grundas` | Nutida foto vars licens är Commons egen Attribution-mall, som inte finns bland de tillåtna licenserna. |
| `venedig-tar-over-cypern` | Bara en karta ur en bok från 1893. |



## Europa 122–796, nya kandidater (#3122, 2026-12-11)

Fjorton av tjugo händelser fick en bild (`hadrianus-mur`, `marcus-aurelius-i-carnuntum`, `romersk-inskription-i-trencin`, `anundshog`, `musmosaiken-i-vichten`, `bjorkebaten`, `tureholmsskatten`, `nekropolen-i-sopianae`, `fornborgen-pa-rogstaklippen`, `storhogarna-i-hogom`, `klodvig-dops-i-reims`, `clonmacnoise-grundas`, `bjorketorpsstenen`, `klostret-i-echternach`). Kandidaterna hämtades hemifrån (grenarna `inkommande/nya-europa-5` och `inkommande/nya-europa-6`; `inkommande/kandidater-nya-satt` hade inga andra filer för de här händelserna), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De sex nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `judarna-i-koln-321` | Enda kandidaten är stadsvapen från Nottingham och Essex i England, fel motiv. |
| `avarerna-i-karpaterbackenet` | Bara två moderna kartor (en rysk karta från 2007 och uppslag ur en historisk atlas från 1976, vars upphovsrätt dessutom är oklar). |
| `augustinus-mission-till-kent` | Enda kandidaten är ett porträtt av drottning Henrietta Maria, fel motiv. |
| `handelsplatsen-dorestad` | Enda kandidaten är en modern karta över Frisland år 716. |
| `bonifatius-dodas-vid-dokkum` | Enda kandidaten är en gravyr av Cornelis Bloemaert med Bonifatius som stående helgon, varken samtida eller en bild av händelsen. |
| `pfalzkapellet-i-aachen` | Fotot av domen i Aachen har licensen CC BY-SA 3.0 i en mall med eget krav på attribution som verktyget inte kände igen; enligt rutinen avstår vi hellre än godkänner en licensmall för hand. |

## Europa 3470 f.Kr.–89, nya kandidater (#3121, 2026-12-11)

Tretton av tjugo händelser fick en bild. Kandidaterna hämtades hemifrån (grenen `inkommande/nya-europa-5`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De sju nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `hypogeet-i-hal-saflieni` | Båda kandidaterna är nutida foton av museibyggnadens fasad med skylten, inte av hypogeet. |
| `hallristningarna-i-hogsbyn` | Riksantikvarieämbetets foto från 1938 visar ristningarna, men filsidan har bara Flickr-märkningen "No known copyright restrictions", som inte är någon av de tillåtna licenserna (bara Library of Congress-märkningen är godkänd); vi avstår hellre. En människa kan pröva om fotot är fritt på annan grund. |
| `fyndplatsen-la-tene` | Bara ett nutida foto av en informationstavla och en nutida rekonstruktionsteckning av bron vid Cornaux/Les Sauges, en annan plats. |
| `rom-tar-malta` | Bara en fransk porträttmålning från 1780 och en akvarell av Pantheon i Rom, fel motiv. |
| `rom-annekterar-cypern` | Enda kandidaten är en bokillustration från 1894 av en kapplöpning med vagnar, fel motiv, och licensen är bara märkningen "No known copyright restrictions". |
| `tongeren-grundas` | Bara ett nutida foto av torget Grote Markt med parkerade bilar, inga romerska lämningar. |
| `varusslaget` | Fotot av de rekonstruerade vallarna vid Kalkriese har bara licensen GFDL på filsidan (inte CC BY-SA), som inte är tillåten. |

## Europa 1579–1645, nya söksätt (#3128, 2026-12-11)

Åtta av nitton händelser fick en bild (`hudiksvall-grundas`, `slottet-i-njasvizj`, `trinity-college-dublin-grundas`, `ediktet-i-nantes`, `kristianopel-anlaggs`, `sinan-pashas-moske-i-prizren`, `vasteras-gymnasium-1623`, `nattvakten-1642`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De elva nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `vilnius-universitet-grundas` | Bara nutida foton av sentida väggmålningar inne i universitetet, inget som visar grundandet eller den tidiga akademin. |
| `skogsfinnarna-i-varmland` | Bara en nutida flagga för en låtsasrepublik (festival), inte skogsfinnarna eller Finnskogen. |
| `harnosand-grundas` | Bara ett nutida foto av ett skolfartyg och ett foto från 1944 av ett bankhus från 1900-talet, inget som rör grundandet. |
| `voc-grundas-1602` | Foto av VOC-flaggan på en replik; filsidan har bara GFDL-user-de med migration=relicense för en fil uppladdad 2009, så CC BY-SA-licensen är osäker. |
| `sundsvall-grundas` | Ett foto från 1896 av män som poserar i Skön och en målning från 1889 av en tjärn med okänd konstnär och liten upplösning (519 px), inget som rör grundandet. |
| `umea-grundas` | Bara ett collage och ett nutida foto av rådhuset från 1800-talets slut, inget som rör grundandet 1622. |
| `stora-synagogan-i-vilnius` | Bara ett nutida foto av fönster med uppsatta bilder, där motivet inte går att se tydligt. |
| `tartu-universitet-grundas` | Bara en stadskarta från 1914 och en anatomisk plansch från 1864, fel motiv. |
| `nasafjall-silvergruva-1635` | Bara en kartdetalj (från 1646), och kartor lämnas. |
| `kungliga-akademien-i-abo` | Sigillbilden är för liten (337 px bred) och är en tryckt återgivning från 1901. |
| `jamtland-blir-svenskt` | Bara ett nutida naturfoto och ett foto av Gustaf VI Adolf från 1972, fel motiv. |


## Europa 1492–1579, nya söksätt (#3127, 2026-12-11)

Fjorton av tjugo händelser fick en bild (`nederlulea-kyrka-invigs`, `stenkyrkan-i-backen`, `maste-pauls-altare-i-levoca`, `silvret-i-sala`, `slaget-vid-mohacs`, `antwerpens-bors-1531`, `gripsholms-slott-1537`, `osmanerna-intar-buda`, `dackefejden`, `hertigdomet-kurland-bildas`, `brestbibeln`, `lublinunionen`, `warszawakonfederationen`, `utrechtunionen-1579`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De sex nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `klostret-i-curtea-de-arges` | Enda kandidaten visar katedralen i Tjernivtsi i Ukraina, inte kyrkan i Curtea de Argeș. |
| `bretagne-forenas-med-frankrike` | Bellangés bild visar en hyllning i Nantes omkring 1365 och den andra ett karnevalsvykort från 1913, ingen av dem unionen 1532. |
| `ronneby-blodbad` | Bara en närbild av en trädörr med huggmärken som traditionen knyter till blodbadet; motivet säger för lite och är osäkert. |
| `belagringen-av-malta-1565` | Ett nutida nattfoto av Senglea och en målning från 1919–1922 av Stora hamnen med Vallettas senare bastioner; inget visar belägringen säkert. |
| `valletta-grundas` | Bara ett gatufoto från 1980 och ett nutida foto av ett försörjningsfartyg i hamnen. |
| `ostroh-akademin` | Båda kandidaterna visar en kyrklig högskola i Belgrad från 1993, fel plats och fel motiv. |


## Europa 1812–1849, nya söksätt (#3131, 2026-12-11)

Åtta av tjugo händelser fick en bild (`norges-grundlag-1814`, `frankenstein-pa-villa-diodati`, `brukenthalmuseet-i-sibiu`, `motala-verkstad-grundas`, `belgiska-revolutionen`, `stora-svalten-pa-irland`, `neptunus-upptacks-1846`, `kedjebron-oppnas`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De tolv nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `grundlagen-i-cadiz` | Bara nutida foton från 2015 av en modern bro och av minnesmonumentet över grundlagen. |
| `malta-blir-brittiskt` | Kandidaterna visar Världsutställningen 1851 och ett bokband, inte Malta eller Parisfreden 1814. |
| `beethovens-nionde-symfoni` | Notbladet är relevant men filen är bara cirka 500 px bred, för smal. |
| `forsta-kapprodden-oxford-cambridge-1829` | Fel händelse: fotot visar damernas kapprodd i Oxford 1927. |
| `nationalbibliotekets-rotter-i-chisinau` | Bara nutida foton av en annan biblioteksfilial och av en inskription på en husvägg. |
| `kalevala-ges-ut` | Bara nutida foton av en minnessten och dess minnestavla. |
| `haparanda-blir-stad` | Bara ett nutida, mycket brett panoramafoto av stadshotellet som säger lite om 1842 och passar dåligt i formatet. |
| `revolutionen-i-pest-1848` | Kandidaten är ett collage av flera bilder. |
| `schweiz-blir-forbundsstat-1848` | Fel motiv: amerikansk ambassadörsed i Washington 2014. |
| `slaveriet-avskaffas-1848` | Bara ett tryck från 1794 om det första förbudet, inte dekretet 1848. |
| `pilsner-1842` | Bara ett nutida foto av ett ölglas med varumärke, som ligger nära reklam. |
| `nationalforsamlingen-i-frankfurt` | Bara ett foto av en äldre kolorerad bild där konstnär och år saknas, så licensen för förlagan är oklar. |


## Europa 1747–1810, nya söksätt (#3130, 2026-12-11)

Sex av tjugo händelser fick en bild (`korsika-blir-franskt`, `slaget-vid-kvistrum`, `ceres-upptacks-1801`, `borgholms-slott-brinner`, `slaget-vid-savar`, `chopin-fods`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De fjorton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `stora-sillperioden` | Båda kandidaterna är hästmålningar av John Frederick Herring, fel motiv (namnet Herring, inte sill). |
| `johnsons-ordbok` | Bara nutida foton av statyn av Johnsons katt Hodge och en minnesplakett från 1997, inte ordboken. |
| `mozart-fods-i-salzburg` | Båda kandidaterna är nutida foton av minnestavlan på födelsehuset, inte av huset eller händelsen. |
| `bergsakademin-i-banska-stiavnica` | Nutida foton av en minnesbyst och en park i botaniska trädgården; kopplingen till akademin syns inte och är osäker. |
| `polens-delningar` | Chełmońskis målning från 1875 visar Pułaski vid Częstochowa under Barkonfederationen, inte delningarna. |
| `ostersund-grundas` | Bara ett nutida foto av rådhuset från 1912, som inte har med grundandet att göra. |
| `judarna-blir-medborgare-1791` | Fel motiv: en hästannons ur en amerikansk tidskrift från 1898. |
| `napoleon-intar-malta` | Ett nutida foto av en segelbåt och ett porträtt av den brittiske kaptenen Ball, inte av Napoleons intagande. |
| `trollhatte-kanal-oppnas` | Bara nutida foton av järnvägs- och svängbroar från 2025, inte av kanalen från 1800. |
| `unionen-storbritannien-irland-1801` | Bara en karta från 1907 och ett nutida foto av en engelsk landsväg. |
| `universitetet-i-charkiv` | Fel lärosäten: ett foto från ett annat universitet i Charkiv och en skärmbild med text. |
| `kapitulationen-i-kalix` | Adlercreutz bild från 1898 passade, men licensen kunde inte läsas (429). |
| `statskuppen-1809-borjar-i-karlstad` | Etsningen visar arresteringen av kungen i Stockholm och är bara 242 px bred, och upphov och datum saknas på filsidan. |
| `tredje-maj-konstitutionen` | Handskriften finns bara i 554 px bredd, under gränsen på cirka 600 px. |


## Europa 1853–1877, nya söksätt (#3132, 2026-12-11)

Fem av nitton händelser fick en bild (`forstlingen`, `roda-korset-grundas`, `mendels-arftlighetsforsok`, `forsta-landskampen-i-fotboll`, `balastugan`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De fjorton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `uppenbarelserna-i-lourdes-1858` | Bara ett nutida foto (2014) av Mariastatyn i grottan, alltså ett konstverk och inte händelsen. |
| `savojen-och-nice-blir-franska` | Bara en karta ur en bok från 1906. |
| `universitetet-i-iasi` | Bara ett collage och ett nutida foto av en byst vid universitetet. |
| `matica-slovenska-grundas` | Nutida foto av litteraturmuseet i Martin; filsidan kopplar inte byggnaden till Matica slovenská. |
| `hungersnoden-i-finland-1866-1868` | Bara minnesmärken över andra hungersnöder (Finland 1697 och Irland). |
| `forsta-estniska-sangfestivalen` | Bara en minnestavla från 1988 över en annan händelse. |
| `gavle-brinner-1869` | Bara foton av Gävlebocken, fel motiv. |
| `alsace-lorraine-blir-tyskt` | Bara en minnesplatta i Paris om återlämnandet 1918 och en karta. |
| `budapest-bildas` | Bara nutida foton av senare byggnader i Budapest, inte sammanslagningen. |
| `forsta-lettiska-sangfestivalen` | Bara ett foto av jubileumskonserten 1923, inte festivalen 1873. |
| `frans-josefs-land-upptacks-1873` | En karta och en satellitbild från 2011 med delat amerikanskt-japanskt upphov (licensrisk). |
| `jarnvagsstationen-i-mitrovica` | Båda bilderna visar stationen i Sremska Mitrovica i Serbien, fel ort. |
| `forsta-wimbledon-1877` | Bara foton av spelare från 2013. |
| `forsta-vatikankonciliet` | Filsidan anger både PD-old och Free Art License och källan är en blogg, så licensen är oklar. |


## Europa 1658–1742, nya söksätt (#3129, 2026-12-11)

Tolv av tjugo händelser fick en bild (`canal-du-midi-oppnas`, `londons-stora-brand`, `pitea-brinner-1666`, `galtstroms-bruk`, `portugisiska-synagogan-i-amsterdam`, `regalskeppet-kronan-sjunker`, `slaget-vid-halmstad`, `slaget-vid-wien-1683`, `palatset-i-mogosoaia`, `linne-fods-i-rashult`, `rundale-slott-byggs`, `kosta-glasbruk-grundas`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De åtta nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `universitetet-i-lviv` | Båda kandidaterna är samma nutida foto av en 1800-talsbyggnad som inte var jesuitkollegiet 1661, så motivet stöder inte händelsen. |
| `belagringen-av-luxemburg-1684` | Enda kandidaten är en karta (samtida belägringsplan), och kartor lämnas i den här omgången. |
| `unionen-england-skottland-1707` | Enda kandidaten är ett medeltida riddarvapen för Hugh Burnell, fel motiv. |
| `stora-kylan-1709` | Bara ett nutida teaterfoto och en nutida 3D-rendering av slottet i Meudon, inget som visar vintern 1709. |
| `slaget-vid-selanger` | Bara ett nutida foto av en minnessten. |
| `ronneby-brunn` | Bara Direktörsvillan från 1884 i brunnsparken, som inte visar källan från 1705. |
| `trakyrkan-i-bodruzal` | Bildverktyget godkände inte filen (('flaggad', ['licensen är inte tillåten: fair ({{Self|Cc-by-sa-3.0}}, {{Copyrighted free use}}; API: "CC BY-SA 3.0")', 'motsägelse: en tillåten och en otillåten licens anges'])). |
| `karlskrona-grundas` | Bildverktyget godkände inte filen (('flaggad', ['API:et säger "CC BY-SA 3.0" men ingen licensmall kändes igen på filsidan (inga igenkända licensmallar)'])). |


## Europa 1903–1918, nya söksätt (#3134, 2026-12-11)

Nio av tjugo händelser fick en bild (`karlstadskonferensen-1905`, `stora-synagogan-i-hrodna`, `alfabetskongressen-i-bitola`, `sonfjallets-nationalpark`, `synagogan-i-sofia`, `vittoriano-invigs-1911`, `porjus-kraftverk-1915`, `gasattacken-vid-ypern-1915`, `paskupproret`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De elva nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `forsta-tour-de-france-1903` | Bara två nutida foton från Tour de France 2019, inte från det första loppet. |
| `pogromen-i-kisinjov-1903` | Bara ett frankerat brevkort med frimärke från 2003 och ett nutida foto av ett minnesmärke. |
| `unionsupplosningen-1905` | Bara ett museifoto av en hovvagn från 1800-talet utan koppling till unionsupplösningen. |
| `astrid-lindgren-fods` | Bara ett porträtt där hon poserar omkring 1960, inte från födelsen eller gården Näs, och för smalt (402 px). |
| `arbed-1911` | Båda bilderna visar en senare huvudkontorsbyggnad i staden Luxemburg, inte Esch-sur-Alzette eller bolagsbildningen 1911; för osäkert. |
| `albaniens-sjalvstandighet` | Bara ett tackvykort från 1920 och en osmansk karta över Montenegro från 1875. |
| `domowina-grundas` | Bara ett nutida foto av Serbski dom i Bautzen, inte grundandeorten Hoyerswerda. |
| `estlands-sjalvstandighetsforklaring` | Bara nutida foton av ett minnesmonument i Pärnu. |
| `kvinnlig-rostratt-tyskland-1918` | Fel motiv: foton från en amerikansk sångtävling 2008. |
| `lettlands-sjalvstandighetsforklaring` | Fel motiv: nutida foton från Litauen, inte Riga. |
| `litauens-sjalvstandighetsakt` | Bara 1990 års akt om återupprättad självständighet, inte akten från 1918. |


## Europa 1877–1900, nya söksätt (#3133, 2026-12-11)

Tio av tjugo händelser fick en bild (`kristinebergs-havsstation`, `sundsvallsstrejken-1879`, `potatisatarna-1885`, `mesonjetorja-i-korce`, `stadsbranden-i-umea`, `sundsvallsbranden`, `tunnelbanan-i-budapest`, `andrees-ballongfard-1897`, `freuds-dromtydning`, `kiruna-grundas-1900`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De tio nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `gotthardtunneln-oppnas` | Båda kandidaterna är nutida foton från 2015 av en tunnelstump för biltåg i Göschenen med en museivagn, inte av själva järnvägstunneln från 1882. |
| `sjukforsakringslagen-1883` | Bara en sida ur en kalifornisk lantbrukstidning från 1875, fel motiv. |
| `gatubelysning-i-timisoara` | Bara ett nutida foto av en minneslykta med text, smalare än 600 px. |
| `benz-patent-motorwagen` | Bilden är ett pressfoto från DaimlerChrysler med licens som bygger på GFDL-migrering och utan uppgift om det är originalet eller en kopia; för osäkert. |
| `malmtaget-till-lulea` | Bara ett nutida foto av ett malmtåg vid Torneträsk, alltså på en annan sträcka än Gällivare–Luleå. |
| `universitetet-i-sofia` | Båda kandidaterna visar Konstakademin i Sofia, inte universitetet. |
| `folkinitiativet-infors-1891` | Bara ett nutida foto från 2007 av en demonstration med banderoll vid inlämning av ett annat initiativ. |
| `kyivs-polytekniska-institut` | Bara ett nutida foto från 2023 av personer i ett laboratorium. |
| `likhetslagen-1898` | Bara en rysk statsobligation från 1909, fel motiv. |
| `dreyfusaffaren` | Bildverktyget godkände inte filen (('flaggad', ['API:et säger "CC0" men ingen licensmall kändes igen på filsidan (inga igenkända licensmallar)'])). |


## Europa 1944–1955, nya söksätt (#3138, 2026-12-11)

Sju av tjugo händelser fick en bild (`vita-bussarna-1945`, `moldaviens-statliga-universitet`, `judiska-statsteatern-i-bukarest`, `ddr-bildas`, `forbundsrepubliken-bildas`, `tiranastationen-oppnar`, `cern-grundas`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De tretton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `slovakiska-nationalupproret` | Bara ett nutida foto av ett klocktorn och ett nutida foto av upprorets minnesmonument (konstverk). |
| `wallenberg-i-budapest-1944` | Bara nutida foton av en minnestavla och ett minnesmonument (konstverk). |
| `warszawaupproret` | Bra samtida motiv (PD-Polish), men originalet är bara 525 px brett. |
| `fordrivningen-av-tyskarna-ur-tjeckoslovakien` | Bara nutida stadsvyer från Cieszyn i Polen, fel plats och fel motiv. |
| `uddevallavarvet` | Bra motiv från 1961 (PD-Sweden-photo), men originalet är bara 544 px brett. |
| `ungerns-tyskar-fordrivs` | Bara nutida foton av en minnesklocka och en minnestavla. |
| `operation-wisla` | Licensen är osäker: PD-Polish utan uppgift om var och när bilden först publicerades, okänd fotograf och källan är en ukrainsk nyhetssajt. |
| `berlinblockaden-1948` | Licensen är osäker: PD-UKGov förutsätter brittisk krona, men bilderna kommer ur en privat samling (George Buckland) med okänd fotograf, och de visar flygplan i Wunstorf, inte Berlin. |
| `nhs-grundas` | Bara foton från indisk hälsovård, fel motiv. |
| `stormfloden-1953` | Bara ett foto av en minnesceremoni från 1978 och en nutida informationsskylt med karta. |
| `alpina-skid-vm-i-are-1954` | Bara en nutida maskot från VM 2019 och en nutida skidlift, inget från 1954. |
| `osterrikiska-statsfordraget` | Bara en modern karta över ockupationszonerna. |
| `marsdeportationen-estland-1949` | Bara ett nutida foto av en minnesstund 2015, med vattenstämpel. |


## Europa 1918–1929, nya söksätt (#3135, 2026-12-11)

Sex av tjugo händelser fick en bild (`tjeckoslovakien-bildas-1918`, `fredsavtalet-i-tartu-1920`, `forsta-vasaloppet`, `forsta-vinter-os-1924`, `guldmalmen-i-boliden`, `radiostationen-i-grimeton`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De fjorton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `polen-sjalvstandigt-1918` | Bara ett nutida foto av en militärceremoni på självständighetsdagen 2012, inte från händelsen. |
| `republiken-tyskosterrike-1918` | Bara nazistiska propagandabilder från 1938–1945, fel motiv. |
| `rostratt-for-kvinnor-i-storbritannien-1918` | Bara nutida foton från Kairo och en amerikansk tävling, fel motiv. |
| `bauhaus-grundas` | Enda kandidaten är ett nutida foto av Bauhausbyggnaden i Dessau (inte Weimar) med licensen FAL, som inte står på listan över tillåtna licenser. |
| `folkomrostningen-i-karnten-1920` | Bara en nutida minnestavla och en modern karta. |
| `belarus-statliga-universitet` | Bara krigsfoton från en landstigning vid en vik, fel motiv, och licensen ”No restrictions” är flaggad. |
| `burgenland-blir-osterrikiskt` | Bara ett nutida flygfoto av Podersdorf som inte säger något om händelsen. |
| `folkomrostningen-i-ovre-schlesien` | En modern karta och ett pass från folkomröstningen vars licensmall (PD-Polishsymbol) är tveksam eftersom passet utfärdades av den interallierade kommissionen och innehåller ett foto. |
| `nordirland-bildas` | Bara moderna kartor över Kastilien och Toulouse år 1000, fel motiv. |
| `rur-ordet-robot` | Enda kandidaten (en amerikansk uppsättning 1928) är bara 566 px bred, och licensen kunde inte läsas (429). |
| `irlandska-fristaten-bildas` | Bara en 1600-talsgravyr av biskopsvapen och ett nutida foto av meteorologiska institutet, fel motiv. |
| `nationalbiblioteket-i-minsk` | Bara tyska krigsfoton från första världskriget i Minsk, fel motiv. |
| `klaipedaupproret` | Bara nutida foton av vapensköldar i Vilnius, fel motiv. |
| `tintin-i-sovjet-1929` | Omslaget från 1930 är märkt PD-Art utan upphovsperson, men innehåller Hergés verk som inte är fritt i Belgien; licensen är oklar. |


## Europa 1930–1940, nya söksätt (#3136, 2026-12-11)

Elva av tjugo händelser fick en bild (`szent-gyorgyi-och-c-vitaminet`, `adalshandelserna-1931`, `bymuseet-i-bukarest`, `evian-konferensen-1938`, `forsta-wienskiljedomen`, `j-stampeln-1938`, `kindertransport-1938`, `koncentrationslagret-mauthausen`, `sudetlandet-blir-tyskt-1938`, `slovakiska-staten-1939`, `warszawas-getto-stangs-1940`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De nio nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `boykotten-av-judiska-affarer-1933` | Båda fotona är bra motiv men har bara en CC BY-SA 4.0-mall satt av en uppladdare som inte är upphovsperson, och fotografen är okänd, så licensen är oklar. |
| `nurnberglagarna-1935` | Bara ett träsnitt från 1493 och ett lotteritryck från 1788, inget av dem visar lagarna eller 1935. |
| `saab-flyttar-till-linkoping` | Bara ett nutida museifoto av ett brittiskt autogiroplan, fel motiv. |
| `bombningen-av-rotterdam-1940` | Rätt motiv, men mallen PD-USGov-Military för ett foto från 1940 av okänd fotograf är en licens-risk (sannolikt inte ett amerikanskt militärfoto). |
| `novemberpogromen-1938` | Rätt motiv, men licensen är PD-US-alien property, alltså bara fri i USA för ett tyskt foto (licens-risk). |
| `sovjetunionen-ockuperar-estland` | Bara två kartor över Hitlers högkvarter, fel motiv. |
| `sovjetunionen-ockuperar-lettland` | Ett nutida foto från Klaipėda i Litauen och ett foto av balttyskar som flyttar från Riga 1939, inget visar ockupationen 1940. |
| `sovjetunionen-ockuperar-litauen` | Bara en karta över 1600-talets Polen-Litauen och ett nutida foto av en kyrka i Vilnius. |
| `anschluss-1938` | Bundesarchiv-bilden finns bara i cirka 550 px bredd, och den andra kandidaten är bara fri i USA. |


## Europa 1941–1944, nya söksätt (#3137, 2026-12-11)

Tio av tjugo händelser fick en bild (`babyn-jar-1941`, `februaristrejken-1941`, `gettot-i-theresienstadt`, `deportationerna-fran-nederlanderna-1942`, `sajmiste-lagret-vid-belgrad`, `georgskorset-till-malta`, `wannseekonferensen-1942`, `upproret-i-warszawas-getto`, `dodsmarscherna-1944-1945`, `forintelsen-i-ungern`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De tio nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `chelmno-massmordet-borjar` | Bara ett nutida foto av ett minnesmonument vid lägret. |
| `junideportationen-estland-1941` | Bara nutida foton från minnesceremonier 2023 och 2024, inga bilder från deportationen. |
| `massakern-i-paneriai` | Bara nutida foton av minnesmonument från 2006. |
| `rumbulamassakern` | Bara nutida foton av minnesplatsen i Rumbulaskogen. |
| `deportationerna-fran-warszawas-getto-1942` | Fotot ur Stroop-rapporten är från upproret 1943, inte från deportationerna 1942, och den andra kandidaten är en modern karta. |
| `generalstrejken-i-luxemburg-1942` | Fel motiv: båda kandidaterna är foton från en skolstrejk i Tyskland 2025. |
| `lagret-i-lety` | Bara ett nutida foto av ett minnesmonument. |
| `razzian-vid-vel-dhiv` | Bara nutida foton av minnestavlor. |
| `treblinka-forintelselagret` | Ett nutida foto av minnesmonumentet och ett museifoto av en skylt med licens GFDL ensam. |
| `razzian-i-roms-getto-1943` | Bara en nutida minnestavla och en modern karta. |


## Europa 1955–1977, nya söksätt (#3139, 2026-12-11)

Nio av tjugo händelser fick en bild (`warszawapakten-1955`, `gruvolyckan-i-marcinelle`, `universitetet-i-tirana`, `forsta-paralympiska-spelen-1960`, `frankfurter-auschwitzrattegangen-1963`, `vinter-os-i-innsbruck-1964`, `hogskolan-i-lulea-grundas`, `olandsbron-invigs`, `takern-blir-naturreservat`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De elva nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `ikeas-forsta-varuhus` | Bara nutida varuhusfoton: ett från USA (fel plats) och ett från Älmhult 2006 utan angiven upphovsperson och som inte visar det första varuhuset från 1958. |
| `kyivs-tunnelbana-oppnas` | Bara en trolleybuss vid en station och en reklamaffisch, inget som visar tunnelbanan eller öppningen. |
| `rekryteringsavtalet-med-turkiet` | Bara en modern karta. |
| `malta-blir-sjalvstandigt` | Bara en animerad karta över Balkan, inte Malta. |
| `pristinas-flygplats-oppnar` | Bara nutida foton av snabbmatsrestauranger och en flygbuss från 2023, inte flygplatsen som sådan. |
| `irland-gar-med-i-eg` | Fel motiv: ett skolevenemang och en undertecknande från 2000-talet, inget från Irlands inträde 1973. |
| `malta-blir-republik` | Fel motiv: porträtt av politiker från 2000-talet som poserar, inget från Malta 1974. |
| `ringhals-forsta-strom` | Enda kandidaten har bara GFDL-licens (ej omlicensierad), saknar datum och är under 720 px bred. |
| `rubiks-kub` | Bara en generisk vektorteckning av en kub, ingen riktig bild av Rubiks kub från 1970-talet. |
| `charta-77` | Bara två små namnteckningar, långt under 600 px breda. |
| `umea-universitet-invigs` | Bildverktyget godkände inte filen (('flaggad', ['licensmallen (action=raw) kunde inte hämtas, så API:ets licens är inte korskontrollerad'])). |


## Europa 1979–1990, nya söksätt (#3140, 2026-12-11)

Elva av tjugo händelser fick en bild (`almobron-rasar`, `solidaritet-bildas`, `u-137-gar-pa-grund`, `historiska-museet-i-chisinau`, `schengenavtalet`, `den-sjungande-revolutionen`, `ajtte-oppnas-1989`, `baltiska-kedjan`, `maltatoppmotet`, `sametinget-norge-1989`, `sammetsrevolutionen`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De nio nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `bukarests-tunnelbana` | Bara ett nutida gatufoto från Piața Romană 2015, inte av tunnelbanan. |
| `medeltidskonst-i-korce` | Bara foton av inträdesbiljetter till museet. |
| `norra-cypern-utropas` | Bara ett mörkt nutida foto från 2007 av buffertzonen i Nicosia, inte av utropandet eller Norra Nicosia. |
| `luxemburgska-blir-nationalsprak` | Kandidaten är en SS-fana, helt fel motiv. |
| `minsk-far-tunnelbana` | Kandidaten är Minards diagram från 1869 över Napoleons fälttåg, fel motiv. |
| `paneuropeiska-picknicken` | Bara ett nutida foto från 2009 av ett minnesmonument vid gränsövergången. |
| `lettlands-sjalvstandighet-aterstalls` | Bara nutida foton från 2018 av Frihetsmonumentet i Riga (konstverk), inte av omröstningen. |
| `litauen-aterstaller-sjalvstandigheten` | Bara nutida foton av Frihetsmonumentet i Riga i Lettland, fel land. |
| `olympiska-spelen-i-moskva-1980` | Bildverktyget godkände inte filen (('flaggad', ['API:et säger "CC BY 4.0" men ingen licensmall kändes igen på filsidan (inga igenkända licensmallar)'])). |


## Europa 1990–2002, nya söksätt (#3141, 2026-12-11)

Sex av tjugo händelser fick en bild (`tysklands-aterforening`, `visby-blir-varldsarv`, `laponia-varldsarv-1996`, `orlogsstaden-karlskrona-varldsarv`, `falu-gruva-blir-varldsarv`, `dokufest-i-prizren`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De fjorton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `estlands-sjalvstandighet-aterstalls` | Bara ett foto av Frihetsmonumentet i Riga (fel land) och ett foto av Alexander Nevskij-katedralen i Tallinn som inte visar händelsen. |
| `januarihandelserna-i-vilnius` | Bara nutida foton av minnesmärken vid tv-tornet. |
| `olympiska-spelen-i-barcelona-1992` | Bara utsiktsbilder över botaniska trädgården på Montjuïc från 2011 där olympiaanläggningarna knappt syns. |
| `belgien-blir-forbundsstat` | Fel motiv: en belgisk soldat i Sarajevo 1996 och en amerikansk uniformsbroschyrsida om belgiska armén. |
| `slovakien-blir-egen-stat-1993` | Bara en modern karta. |
| `tjeckien-blir-egen-stat-1993` | Fel motiv: Österrikes anslutning 1938 och en flaggkarta över Sovjetunionen. |
| `luxemburgs-fastning-blir-varldsarv` | Fel plats: Korfu och Mada'in Salih, inget från Luxemburg. |
| `bombdadet-i-oberwart-1995` | Bara nutida foton av minnesmärket för romer och sinti, varav ett med en fotograf i bild. |
| `langfredagsavtalet` | Bara foton av poserande politiker vid en minnesceremoni i Europaparlamentet 2023. |
| `hoga-kusten-blir-varldsarv` | Oklart motiv (en klippvägg utan närmare plats) och filsidan har bara GFDL utan genomförd omlicensiering. |
| `sodra-olands-odlingslandskap-varldsarv` | Fel plats: väderkvarnarna i Lerkaka ligger i Borgholms kommun på östra Öland, inte i världsarvet på södra Öland. |
| `samkonade-aktenskap-2001` | Fel land: firande i Spanien och ett bröllop i Seattle, inget från Nederländerna 2001. |
| `moldavien-forklarar-sig-sjalvstandigt` | Bara en banderoll inför en årsdag 2006, inte från självständigheten. |
| `sofias-tunnelbana` | Bara en station på en senare linje (M3), inte den första tunnelbanan. |


## Europa 2004–2012, nya söksätt (#3142, 2026-12-11)

Fem av tjugo händelser fick en bild (`stari-most-ateruppbyggd`, `kosovos-sjalvstandighetsforklaring`, `svalbards-globala-frovalv`, `eyjafjallajokull-2010`, `halsingegardar-blir-varldsarv`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De femton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `cypern-med-i-eu` | Bara en romersk relief utan koppling till händelsen och ett räntediagram. |
| `malta-gar-med-i-eu` | Bara ett engelskt krigsmonument och en liten karta. |
| `slovakien-gar-med-i-eu` | Bara nutida politikerfoton från 2022 och 2024 utan koppling till anslutningen. |
| `slovenien-gar-med-i-eu` | Bara foton från en debatt i Europaparlamentet, inte från anslutningen. |
| `tjeckien-gar-med-i-eu` | Bara en karta över utvidgningen 2004. |
| `ungern-gar-med-i-eu` | Bara en passtämpel från 2003 och ett polismärke från 1970-talet. |
| `eurovision-i-kyiv-2005` | Bara ett smalt porträtt av en artist från 2008, inte från tävlingen. |
| `kasjubiska-blir-regionsprak` | Bara en butiksskylt från 2024, osäkert som bild av lagen om regionalt språk. |
| `montenegro-forklarar-sig-sjalvstandigt` | Bara två mycket små kartor. |
| `bulgarien-gar-med-i-eu` | Bara talarfoton från Europaparlamentet 2022. |
| `rumanien-gar-med-i-eu` | Bara foton av ett amerikanskt besök på en flygbas 2022, fel motiv. |
| `bankkrisen-pa-island-2008` | Bara en karta över skuldkrisen och ett foto från Sibirien, fel plats. |
| `cypern-inforer-euron` | Bara ett gruppfoto från Europeiska rådet 1995 och ett nutida foto av Ukrainas president. |
| `malta-infor-euron` | Bara en hög frimärken och en karta över euroområdet. |
| `judiska-museet-i-belmonte` | Bara museets skylt från 2016, inte byggnaden. |


## Europa 2012–2026, nya söksätt (#3143, 2026-12-11)

Tre av elva händelser fick en bild (`nationalparken-bjeshket-e-nemuna`, `nationalparken-orhei`, `colstonstatyn-rivs-2020`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De åtta nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `richard-iii-hittas-i-leicester` | Bra motiv (skelettet i graven, CC BY 4.0 enligt metadata), men licensen kunde inte läsas (429) efter nytt försök; pröva File:The King In The Car Park - Page 15 - Figure 12.png igen senare. |
| `kroatien-gar-med-i-eu` | Bara foton av Andrej Plenković i Europaparlamentet 2022, inte från anslutningen 2013. |
| `flyktingkrisen-2015-sverige` | Bara ett foto av en demonstration 2019 där personer poserar, inte från 2015. |
| `marubis-fotomuseum-oppnar` | Bara en skylt till det äldre fotoarkivet från 2005, inte det nya museet från 2016. |
| `brexit` | Bara en reklamaffisch i en busskur och ett orelaterat höstfoto från 1940. |
| `gratis-kollektivtrafik-i-luxemburg` | Fel motiv: en brittisk pontonbro omkring 1900 och en klimatdemonstration i Storbritannien. |
| `albaniens-eu-forhandlingar` | Bara foton av politiker i Europaparlamentet 2019, inte från Albaniens förhandlingar 2022. |
| `bulgarien-infor-euron` | Bara en modern karta och ett foto av ett protestläger mot euron 2025, inte av själva övergången. |


## Asien 1556–1857, nya söksätt (#3093, 2026-12-11)

Sju av nitton händelser fick en bild (`belagringen-av-pyongyang-1593`, `adi-granth-i-gyllene-templet`, `khalsa-grundas`, `skarmytslingen-vid-kowloon-1839`, `andra-slaget-vid-chuanbi`, `belagringen-av-cawnpore`, `belagringen-av-lucknow`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De tolv nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `jordbavningen-i-shaanxi-1556` | Bara nutida foton från 2009 av buddhastatyer och interiör i Daci'en-templet i Xi'an, som inte visar jordbävningen eller Huaxian. |
| `slaget-vid-komaki-nagakute` | Bara ett nutida foto av en minnessten på slagfältet i Nagakute. |
| `farden-till-vastern-1592` | Bara nutida foton av ett tåg från 2026, fel motiv. |
| `sjoslaget-vid-hansan` | Enda kandidaten är en nutida fantasimålning med licensen KOGL Typ 1, som inte är en av de tillåtna licenserna. |
| `slaget-vid-chungju-1592` | Enda kandidaten är en skanning ur en nutida koreansk artikel med inklistrad bildtext, 588 px bred, och visar en romanscen ur Ehon Taikōki snarare än slaget. |
| `slaget-vid-haengju` | Bara ett nutida foto av ett minnesmonument. |
| `sjoslaget-vid-myeongnyang` | Enda kandidaten är en propagandamålning från omkring 1941 som enligt filsidan inte visar något bestämt slag, och den är bara 464 px bred. |
| `sirhind-1758` | Bara skanningar av marathiska brev om Ala Singh, som inte visar intagandet av Sirhind. |
| `marathas-tar-delhi-1760` | Bara två kartor över Indien. |
| `svalten-i-bengalen-1770` | Enda kandidaten är en illustration ur The Graphic 1874 av en senare svält i Bengalen, alltså fel händelse. |
| `tenmei-svalten` | Illustrationen från 1790-talet har okänd upphovsperson men är märkt CC BY-SA 4.0, så licensen är oklar; den andra kandidaten är ett nutida foto av minnesstenar. |
| `norra-expeditionen-taiping` | Bara ett foto från 1928 av Chiang Kai-shek, fel motiv. |


## Asien 1857–1950, nya söksätt (#3094, 2026-12-11)

Tre av nitton händelser fick en bild (`slaget-vid-quingua`, `svalten-i-bengalen-1943`, `lydda-och-ramle-1948`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De sexton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `indiska-upproret-1857` | Bara en karta ur en atlas från 1912. |
| `slaget-vid-shanghai-1861` | Båda kandidaterna är foton från striderna i Shanghai 1937, alltså fel händelse. |
| `tredje-slaget-vid-nanjing` | Passande kinesiskt tryck, men filen är bara 538 px bred och licensen är bara antagen (PD-old-assumed) med en webbplats som källa. |
| `bac-ninh-falttaget` | Passande Épinalbild från 1884, men filen är bara 416 px bred. |
| `rysk-japanska-kriget` | Bara ett collage av flera bilder. |
| `raja-harishchandra-har-premiar` | Bara en tidningsannons, och den är bara 256 px bred. |
| `turkiska-frihetskriget` | Bara ett collage av flera bilder. |
| `andra-kinesisk-japanska-kriget` | Bara en modern karta. |
| `jordbavningen-i-erzincan-1939` | Bara en modern världskarta och ett nutida foto av ett monument. |
| `svalten-i-henan-1942` | Licensen är oklar: filsidan anger PD-China för ett foto av den amerikanske fotografen Harrison Forman, utan uppgift om var och när det publicerades. |
| `arabisk-israeliska-kriget-1948` | Bara en modern karta. |
| `nordkoreas-anfall-1950` | Fel motiv: ett amerikanskt anfall mot tåg i Nordkorea och en sydkoreansk torpedbåt, inget från det nordkoreanska anfallet. |
| `boxarupproret` | Stereokortet finns bara i 572 px bredd, under gränsen på cirka 600 px. |
| `nanjingmassakern` | Den enda fria bilden visar döda kroppar; för drastisk för en glob som också används av elever. |
| `operation-yoav` | Fotot är fritt i Israel (PD-Israel) men skyddat i USA (URAA); lämnas tills en människa bedömt det, som tidigare. |
| `operation-uvda` | Bildverktyget godkände inte filen (('flaggad', ['API:et säger "CC BY-SA 3.0" men ingen licensmall kändes igen på filsidan (inga igenkända licensmallar)'])). |


## Amerika 1900–2022, nya söksätt (#3090, 2026-12-11)

Fyra av arton händelser fick en bild (`slaget-vid-palonegro`, `mont-pelee-1902`, `bingham-vid-machu-picchu`, `vandringsduvan-dor-ut`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De fjorton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `mexikanska-revolutionen` | Bara en modern karta från 2010. |
| `decena-tragica` | Fotot från 1913 är taget ur en skolbok och har bara en GFDL-licens från uppladdaren (migrerad till CC BY-SA), som inte kan ha rätt att licensiera det; licensen är oklar. |
| `slaget-vid-zacatecas-1914` | Målningen är från 1965 av Ángel Boliver (död 1993) och fortfarande upphovsrättsskyddad; uppladdarens egen CC BY-SA gäller bara fotot av den. |
| `slaget-vid-celaya` | Mexikanskt foto från 1915 med okänd fotograf och bara mallen PD-old; i Mexiko gäller 100 år efter upphovspersonens död, så licensen i ursprungslandet är osäker. |
| `ostgronlandsmalet` | Bara Lindberghs flygplan på museum och en kokkastrull från hans flygningar, inget som visar Östgrönlandsmålet. |
| `gabriela-mistral-nobelpris-1945` | Porträttet har tillåten licens (PD-Sweden-photo) men filen är bara 280 px bred, för smal. |
| `gronland-upphor-vara-koloni` | Bara en allmän grönländsk byscen ur en bok från 1911, drygt 40 år före händelsen och utan koppling till grundlagen 1953. |
| `cites-washingtonkonventionen` | Bara ett nutida foto av ett leopardskinn med en otydlig stämpel och en italiensk förklaringsskylt om kaviaretiketter, ingenting från avtalet 1973. |
| `operation-condor` | Bara en modern karta. |
| `gronland-lamnar-eg` | Bara en modern animerad karta över EU:s utvidgningar. |
| `klimatkonventionen-rio-1992` | Bara ett nutida foto från 2014 av sekretariatets kontorshus i Bonn, inte Rio 1992. |
| `obama-valjs-till-president` | Bara en gruppbild av anställda som skålar dagen efter valet och ett foto av Obama och Trump från 2016, inget från valet eller segertalet. |
| `os-i-rio-2016` | Bara ett foto från 2009 av politiker som poserar med kandidaturflaggan i Genève, inte från spelen. |
| `fn-resolution-es-11-1` | Bara en modern karta över omröstningen. |


## Asien 204 f.Kr.–1400, nya söksätt (#3092, 2026-12-11)

Två av sjutton händelser fick en bild (`jerusalem-intas-637`, `slaget-vid-uji-1180`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De femton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `slaget-vid-weifloden` | Rullmålningen skildrar enligt filsidan dunganupproret 1862–1877, inte slaget 204 f.Kr., och den andra kandidaten är en amerikansk staty. |
| `slaget-vid-gindarus` | Bara två moderna kartor från 1903 och 1912. |
| `jordbavningen-i-judeen-31-fkr` | Två 1800-talsvyer, Tiberias i Galileen och en oidentifierad stad, som inte visar Judeen eller skalvet. |
| `gula-floden-byter-lopp-ar-11` | Två nutida foton av ett gammalt flodlopp där det inte framgår att det är just kursändringen år 11 eller Wei-kommendanturen. |
| `vita-hastens-tempel` | Bara en nutida hästskulptur och den moderna thailändska hallen vid templet, som ger fel bild av ett kinesiskt tempel från år 68. |
| `rabatakinskriften` | Båda kandidaterna visar Surkh Kotal-inskriften, en annan inskrift, inte Rabatakstenen. |
| `slaget-vid-vita-vargens-berg` | Bara en modern karta över krigsherrarna. |
| `jordbavningarna-i-galileen-363` | Nutida foton av synagogruiner i Galileen där filsidorna inte kopplar ruinerna till skalven 363. |
| `arabiska-erovringarna` | Bara en modern karta. |
| `slaget-vid-jalula` | Bara två moderna schematiska stridsskisser. |
| `slaget-vid-zab` | Serieillustration från 1962 med PD-Lebanon, licensrisk (troligen skyddad i USA) och en sen tolkning. |
| `forsta-slaget-i-hakatabukten` | Rullmålningen visar försvarsmuren vid Hakata, som hör till den andra invasionen 1281, och är dessutom en mycket smal remsa; för osäker för det första slaget. |
| `mongolerna-landar-pa-tsushima-1274` | Bara en karta över Qingriket från 1754 (två versioner av samma fil). |
| `malacka-grundas` | Portugisiska mynt från 1500-talet, inte från sultanatets grundande. |
| `sukhothairiket-grundas` | Bildverktyget godkände inte filen (('flaggad', ['API:et säger "CC BY 4.0" men ingen licensmall kändes igen på filsidan (inga igenkända licensmallar)'])). |


## Amerika 300 f.Kr.–1881, nya söksätt (#3089, 2026-12-11)

En av sexton händelser fick en bild (`slaget-vid-acosta-nu`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De femton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `chankillo-tretton-torn` | Enda kandidaten visar fästningen i Chankillo, inte de tretton tornen, och är ett mycket smalt panorama. |
| `san-bartolos-vaggmalningar` | Rätt motiv, men filen är bara cirka 290 px bred och upphovspersonen anges bara som antagen. |
| `torka-pa-yucatan-150-250` | Bara nutida satellitbilder av bränder 2005 och 2020, som inte visar torkan. |
| `la-mojarra-stele-1` | Rätt motiv, men filen är bara cirka 290 px bred. |
| `pachacamac` | Ett mycket smalt nutida panorama där templen knappt syns som låga kullar i sanden; hellre ingen bild. |
| `tainofolk-nar-bahamas` | Bara en bokillustration från 1884 av ett tropiskt landskap utan koppling till taínofolkets kanotfärder. |
| `gronland-under-norge` | Bara den omstridda Vinlandskartan och ett foto från Spetsbergen 1907, fel motiv. |
| `vasterbygden-overges` | Bara bilder från Israel och Grekland, fel plats. |
| `atahualpa-avrattas` | Senare porträtt av Atahualpa, men filen är bara cirka 355 px bred och visar inte avrättningen. |
| `san-marcos-universitet-1551` | Bara ett collage av nutida foton av universitetsbyggnaderna. |
| `sjuarskriget` | Bara en modern karta. |
| `slaget-vid-vertieres` | Gravyren visar slaget vid Crête-à-Pierrot 1802, inte Vertières, fel motiv. |
| `slaget-vid-curupayty` | Cándido López målning av slaget passar, men filen är bara 400 px bred. |
| `humaita-faller-1868` | Bara en modern schematisk karta över operationerna. |
| `finlay-gula-febern` | Bara ett brev av Walter Reed från 1900, som handlar om bekräftelsen och inte om Finlays teori 1881; tveksamt motiv. |


## Asien 1950–1980, nya söksätt (#3095, 2026-12-11)

En av nitton händelser fick en bild (`belagringen-av-khe-sanh`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De arton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `slaget-vid-onjong` | Bara en modern stabskarta över de kinesiska anfallen. |
| `tredje-slaget-om-seoul` | Fotot av brittiska fångar (PD-China) är bara 450 px brett, för litet. |
| `stora-spranget` | Fotot av folkkommunens matsal är bara 400 px brett och en tidningssida med infälld bild. |
| `sexdagarskriget` | Rubingers foto vid Västmuren är PD i Israel men markerat Not-PD-US-URAA (skyddat i USA), samma licensrisk som operation-yoav; den andra kandidaten är en karta. |
| `slaget-vid-abu-ageila-1967` | Stridsvagnsfotot är från en övning i Negev den 20 maj 1967, alltså fel plats och före slaget. |
| `faltaget-i-kambodja-1970` | Bara en modern karta. |
| `ohsumi-japans-forsta-satellit` | Kandidaten är ett digitalt montage (satellit inklippt på NASA-bakgrund), inte ett riktigt foto. |
| `bangladeshs-befrielsekrig` | Bara en modern karta. |
| `bangladeshs-sjalvstandighet-utropas` | Bara nutida foton från 2026 av politiker vid minnesceremonier. |
| `mujibnagarregeringen` | Bara ett nutida foto av en minnesskulptur (konstverk). |
| `operation-lam-son-719` | Bara en modern karta. |
| `operation-searchlight` | Fel motiv (flygplan på Gibraltar under andra världskriget) och ett diagram. |
| `ramsarkonventionen` | Fel plats (ett Ramsarområde i Guinea-Bissau, inte Ramsar i Iran) och en skärmbild av en karta. |
| `saljut-1` | Bara ett frimärke. |
| `tararnas-dal-1973` | Bara en modern karta. |
| `folkmordet-i-kambodja` | Licensen är oklar: filen laddades upp 2005 av en annan än fotografen (källa justinsomnia.org) med PD-release, nu märkt PD-self, och källsidans villkor kunde inte läsas. |
| `saigons-fall` | Bara en modern karta. |
| `iran-irak-kriget` | Bara ett collage, 380 px brett. |

## Språk och skrift: bildsökning hemifrån (2026-12-11)

Sökningen `--bildsok sprak-skrift` (grenen `inkommande/sprak-skrift`) gav bild till `runorna-fran-vimose`, `linear-b-tydd`, `hangul-skapas`, `tibetansk-skrift`, `vai-skriften` och `cascajalblocket`. Granskningslistan står i `data/utkast/bildbatch/sprak-skrift-lista.txt`. De här fick ingen bild. Att ingen kandidat hittades betyder inte att en fri bild saknas.

| Händelse (id) | Varför ingen bild |
|---|---|
| `zapotekisk-skrift` | Bilden av Monument 3 är en liten linjeteckning (309 × 390 px, liggande) och relieffet från museet i Mexico City är inte från San José Mogote. |
| `ogham-inskrifterna` | Fotona visar stenarna, men inskriften syns inte (Churchclara) eller bilden är mörk och roterad (Oweynagat). Övriga kandidater är nutida ogham-stenar och hämtades inte. |
| `mayaskriften-tydd` | Bara bilder ur Internet Archive-böcker från 1914 och 1933 om ruiner, inte om tydningen, och licensetiketten "No restrictions" kan inte godkännas av ett program. |
| `bibeln-oversatts-till-lettiska` | Bara stadsvapnet för Alūksne; filsidan kopplar det inte till översättningen. |
| `forsta-boktryckeriet-i-amerika`, `maori-officiellt-sprak` | Fel motiv (ett hus i Illinois och en antisemitisk tidning; ett lagförslag om teckenspråk och en satellitbild av en vulkan). |
| `kyrilliska-skriften`, `latgaliskan-forbjuds-i-tryck`, `hawaiianska-forbjuds-som-undervisningssprak`, `ned-maddrell-dor`, `punana-leo-forsta-forskolan`, `tevfik-esenc-dor`, `marie-smith-jones-dor`, `silbo-gomero-kulturarv` | Inga kandidater hittades. |

## Asien 1981–2021, nya söksätt (#3096, 2026-12-11)

Två av fjorton händelser fick en bild (`irak-invaderar-kuwait`, `slaget-vid-khafji`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De tolv nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `tankerkriget` | Bara en modern karta. |
| `operation-ramadan` | Bara en modern lägeskarta över Irak. |
| `forsta-slaget-om-al-faw` | Bara en modern karta över halvön. |
| `halabja-1988` | Bara ett nutida foto (2011) av gravar efter angreppet, i praktiken ett minnesmärke. |
| `vapenvilan-iran-irak-1988` | Bara ett collage, som dessutom visar döda kroppar och inte vapenvilan. |
| `himmelska-fridens-torg-1989` | Licensen är tveksam: CC BY 2.5 bygger på en tweet medan filsidan samtidigt anger Getty Images som rättighetsinnehavare. |
| `slaget-vid-73-easting` | Den brinnande stridsvagnen är från en brittisk attack, inte från 73 Easting, och fotografen är osäker (möjligen brittisk), så PD-USGov-mallen är en licensrisk. |
| `kriget-i-afghanistan-2001` | Bara ett collage. |
| `slaget-vid-tora-bora` | Bara en modern karta. |
| `operation-anaconda` | Bara en karta över operationsområdet. |
| `saddam-hussein-tillfangatas` | Bilden visar en fånge nedtryckt mot marken (olämpligt för elever) och filsidans uppladdningslogg ger motstridiga uppgifter om datum och plats. |
| `talibanerna-intar-kabul-2021` | Bildverktyget godkände inte filen (('flaggad', ['API:et säger "Public domain" men ingen licensmall kändes igen på filsidan (inga igenkända licensmallar)'])). |




## Europa förhistoria, nya söksätt (#3097, 2026-12-11)

Nio av sjutton händelser fick en bild (`pessekanoten`, `barumkvinnan`, `ilumetsakratrarna`, `varna-gravfaltet`, `ggantija`, `otzi`, `newgrange`, `meteoritkratrarna-i-morasko`, `kopparbrytning-i-kargaly`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De åtta nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `lascaux` | Den enda kandidaten visar Lascaux, men filsidans uppgifter verkar felaktiga (konstnär ”EU”, institution ”LIDL”, orimliga mått) och fotografen framgår inte, så licensen kan inte bedömas säkert. |
| `yngre-dryas` | Bara en modern klimatkarta. |
| `doggerland-drankes` | Bara en modern karta. |
| `storeggaskredet` | Bara en modern karta med vågens höjder. |
| `tybrind-vig` | Bara nutida foton av kopierade bågspetsar ”i Tybrind Vig-stil”, inte fynd från boplatsen, och bågar nämns inte i händelsen. |
| `gravfaltet-i-naltjik` | Bara ett nutida foto av den judiska begravningsplatsen i Naltjik, fel motiv. |
| `hallmalningarna-i-astuvansalmi` | Klippan syns men målningarna går inte att urskilja, filsidan saknar datum och licensen är bara GFDL med relicensiering. |
| `elfenbensdamen-i-valencina` | Bara en forskningsfigur med guldfolie från en grop nära graven och jämförelsefynd från andra platser, inte elfenbensdamen eller hennes grav. |


## Europa 2250 f.Kr.–101, nya söksätt (#3098, 2026-12-11)

Två av sjutton händelser fick en bild (`nebra-himmelsskivan`, `tjerniachovkulturen`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De femton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `kyla-i-alperna-4-2` | Bara ett modernt diagram över en annan period (romersk tid) och en klimatkarta över Sydasien. |
| `pest-i-bronsalderns-britannien` | Bara en karikatyr från 1819 om ett annat ämne och en modern karta över Europa 1740. |
| `kalliasfreden` | Bara en modern karta över grekisk-persiska krigen. |
| `tollundmannen` | Bilden är bara 391 px bred, för liten. |
| `slaget-vid-allia` | Målningen från 1893 visar Brennus med byte och nakna fångar, inte slaget, och är en fantasibild; för osäker och olämplig. |
| `arkimedes-i-syrakusa` | Bara ett nutida monument (konstverk) och en byggnad i Syracuse i USA, fel plats. |
| `puniska-krigen` | Bara en modern karta. |
| `slaget-vid-egadiska-oarna` | Bara en modern karta. |
| `hannibal-over-alperna` | Bara en modern karta över Hannibals väg. |
| `slaget-vid-cannae` | Bara ett modernt slagdiagram. |
| `biatec-mynten` | En nutida informationstavla och en sammansatt bild med ett modernt 5-kronorsmynt där det keltiska myntet är för litet (cirka 400 px). |
| `gravfaltet-vid-driffield-terrace` | Bara en modern karta över klockbägarkulturen, fel tid och motiv. |
| `kopparbrytning-pa-great-orme` | Bildverktyget godkände inte filen (('flaggad', ['API:et säger "CC BY-SA 2.0" men ingen licensmall kändes igen på filsidan (inga igenkända licensmallar)'])). |
| `solvagnen-fran-trundholm` | Bildverktyget godkände inte filen (('flaggad', ['motsägelse: filsidans mallar ({{cc-by-sa-2.5}}) och API:et ("CC BY-SA 3.0") anger olika licens'])). |
| `slaget-vid-mylae` | Bildverktyget godkände inte filen (('flaggad', ['licensen kunde inte avgöras (inga igenkända licensmallar; API: "No restrictions")'])). |




## Europa 1677–1939, nya söksätt (#3100, 2026-12-11)

Tre av sjutton händelser fick en bild (`slaget-vid-landskrona`, `wienkongressen`, `gota-kanal-invigs`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De fjorton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `freden-i-lund` | Bara ett nutida foto av Kungshuset i Lund, och filsidan säger inget om att freden har med byggnaden att göra. |
| `kapitulationen-vid-perevolotjna` | Bara två kartor över Perevolotjna. |
| `slaget-vid-jena-auerstedt` | Bara en modern karta över slaget. |
| `slavhandeln-forbjuds-1807` | Bara ett riksvapen, som inte visar händelsen. |
| `slaget-vid-leipzig` | Bara en karta ur ett uppslagsverk från 1890. |
| `slaget-vid-vitoria` | Bara ett nutida foto av en diorama (modell, konstverk) inomhus i ett museum. |
| `andra-parisfreden` | Bara en karta och ett tidningsurklipp om fredskonferensen 1919, alltså fel händelse. |
| `grundloven-1849` | Fel motiv: ett foto från Alaska. |
| `de-forsta-nobelprisen` | Fel motiv: en Ig Nobel-gala 2026 och en medalj som inte är Nobelmedaljen från 1901. |
| `sveriges-forsta-nationalparker` | Fel plats: nutida foton från Palūšė i Litauen. |
| `armeniska-folkmordet` | Enda kandidaten är ett drastiskt foto av döda kroppar, som lämnas enligt uppdraget. |
| `holodomor` | Ett drastiskt foto av döda på gatan (lämnas enligt uppdraget) och en karta. |
| `lego-grundas` | Fel motiv: nutida foto från Legoland i London, inte grundandet. |
| `andra-varldskriget` | Bara ett kollage. |




## Europa 1968–2023, nya söksätt (#3101, 2026-12-11)

En av femton händelser fick en bild (`stockholmskonferensen-1972`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De fjorton nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `pragvaren` | Fotot är märkt PD-USGov-CIA men är troligen taget av en tjeckoslovakisk fotograf och bara återpublicerat av CIA, så det är fritt i USA men inte visat fritt i ursprungslandet (licens-risk). |
| `danmark-gar-med-i-eg` | Bara gruppfoton från ett toppmöte i London 2025, inget med Danmarks inträde 1973 att göra. |
| `aryabhata-indiens-forsta-satellit` | Bilden är ISRO:s men märkt PD-USGov-NASA (bara hämtad från en NASA-sida), så licensen i Indien är inte visad; dessutom bara 484 px bred. |
| `sverige-gar-med-i-eu` | Bara en karta över EU:s utvidgning. |
| `skane-lan-bildas` | Nutida foto av Region Skånes hus i Kristianstad, inte länet eller residensstaden Malmö; för svagt kopplat till händelsen. |
| `euron-infors` | Båda bilderna visar eurosedlar som omfattas av ECB:s återgivningsregler (Money-EU) i stället för en fri licens, och den ena är dessutom en sammanställning av sedelbilder; licensen är oklar. |
| `charkivoffensiven-2022` | Soldater som poserar med flagga på ett tak, smal stående bild; personer som poserar lämnas. |
| `chersons-befrielse` | Båda fotona är från Chersons oblast den 9 oktober 2022, en månad före intåget i staden, och visar en soldat som poserar och en erövrad lastbil, inte Chersons befrielse. |
| `massakern-i-butja` | Båda bilderna visar döda, delvis namngivna civila; för grafiska för globen, och den ena är en smal videobild. |
| `ukrainas-offensiv-2023` | Bara en modern karta över hela invasionen. |
| `pavevalet-2013` | Bara ett porträtt där påven poserar fem dagar efter valet. |
| `esa-bildas` | Bildverktyget godkände inte filen (('flaggad', ['API:et säger "CC BY-SA 3.0 igo" men ingen licensmall kändes igen på filsidan (inga igenkända licensmallar)'])). |
| `belagringen-av-mariupol` | Bildverktyget godkände inte filen (('flaggad', ['API:et säger "CC BY 4.0" men ingen licensmall kändes igen på filsidan (inga igenkända licensmallar)'])). |
| `slaget-om-bachmut` | Bildverktyget godkände inte filen (('flaggad', ['API:et säger "CC BY 4.0" men ingen licensmall kändes igen på filsidan (inga igenkända licensmallar)'])). |



## Europa 160–1666, nya söksätt (#3099, 2026-12-11)

Sex av sjutton händelser fick en bild (`vattengraven-i-levanluhta`, `slaget-vid-hastings`, `tornet-i-pisa-grundlaggs`, `slaget-vid-nordlingen-1634`, `slaget-vid-rocroi`, `freden-i-kopenhamn-1660`). Kandidaterna kom från de nya söksätten (#3197, #3199) och hämtades hemifrån (grenen `inkommande/kandidater-nya-satt`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De elva nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `kyla-i-syditalien-245-275` | Bara ett nutida satellitfoto av ökendamm och en modern väderkarta, inget som visar klimatet 245–275. |
| `justinianska-pesten-541` | Barberinidiptyken visar en kejsare, inte pesten, och mikroskopbilden av pestbakterien är ett nutida laboratoriefoto som inte visar händelsen. |
| `jyske-lov` | Handskriften Codex Holmiensis passar motivmässigt men filen är bara 385 px bred. |
| `stockholm-namns-1252` | Bara ett brev från 1923 som inte har med Stockholms första omnämnande att göra. |
| `tordesillasfordraget` | Fördragssidan är bara 536 px bred och filsidan saknar datum och närmare uppgift om vilket exemplar det är. |
| `slaget-vid-jankau` | Gravyren är bara 460 px bred och filsidan saknar upphov, datum och fungerande källa. |
| `lunds-universitet-grundas` | Nutida lågupplöst foto av universitetshuset (byggt långt senare än 1666), och filsidan anger ingen upphovsperson för CC BY-SA. |
| `stora-svalten-1315` | Indirekt motiv (allegori ur Uppenbarelseboken), inte svälten själv |
| `runorna-fran-vimose` | Bildverktyget godkände inte filen (('flaggad', ['motsägelse: filsidans mallar ({{cc-by-sa-2.5}}) och API:et ("CC BY-SA 3.0") anger olika licens'])). |
| `guldhornen-fran-gallehus` | Bildverktyget godkände inte filen (('flaggad', ['API:et säger "CC BY-SA 3.0" men ingen licensmall kändes igen på filsidan (inga igenkända licensmallar)'])). |
| `florinen-praglas` | Bildverktyget godkände inte filen (('flaggad', ['API:et säger "CC BY-SA 2.5" men ingen licensmall kändes igen på filsidan (inga igenkända licensmallar)'])). |


## Blandade händelser, sökning hemifrån (#3081, 2026-12-11)

Fyra av 26 händelser fick en bild (`akademin-i-gundishapur`, `vikramashila-grundas`, `venuspassagen-1769-pa-tahiti`, `kejsarsnitt-i-kahura-1879`). Kandidaterna söktes och hämtades hemifrån med `--bildsok alla` (grenen `inkommande/bildsok-kvar`), och licensen kontrollerades i varje vald filsidas wikitext (`action=raw`). De 22 nedan fick ingen bild:

| Händelse (id) | Varför ingen bild |
|---|---|
| `tandborrning-i-mehrgarh` | Ruinfotot har bara Wikimapia-mallen och en uppladdare som inte säkert är fotografen, och tänderna syns inte; den andra är en karta. |
| `jarnframstallning-i-nok` | Bara en Nok-terrakotta, som inte visar järnframställningen (indirekt motiv). |
| `assyriska-solformorkelsen` | Bara två bokillustrationer från 1904 och 1916 som inte visar förmörkelsen eller Assur (indirekta motiv). |
| `bakhshalimanuskriptet` | Bara en tryckt tabell över sifferformerna från 1887, en smal remsa och ett diagram, inte manuskriptet. |
| `digerdoden-i-tunis-1348` | Inga kandidater. |
| `slaget-vid-stangebro` | Inga kandidater. |
| `universitetet-i-quito-1620` | Bara ett nutida gatufoto av Universidad Centrals moderna campus, inte jesuiternas universitet (indirekt motiv). |
| `kaffe-planteras-pa-java` | Bara nutida foton av kaffeplantor i Peru, fel plats. |
| `mysores-raketer` | Målning av Charles Hubbell 'efter 1960' med mallen PD-US-not renewed, som är osäker när utgivningsåret inte är känt; dessutom en sen fantasibild. |
| `morses-telegraf-washington-baltimore-1844` | Bara en minnesplakett från 1944 (konstverk) och ett frimärke. |
| `egyptens-forsta-jarnvag` | Ett nutida stationsfoto där filsidan inte anger vilken station, och ett vykort med en utgrävningsbana i Luxor (fel motiv). |
| `panamajarnvagen-1855` | Bara ett ångfartyg ur en bok från 1911 och en karta över Panamakanalen. |
| `ugandabanan-nar-kisumu` | Bara foton från 2010 av järnvägsbroar i Uganda, inte sträckan Mombasa–Kisumu. |
| `hejazbanan-nar-medina-1908` | Bara två osmanska kartor. |
| `eddingtons-formorkelse-pa-principe` | Fotot visar instrumenten i Sobral, inte Príncipe, och har bara PD-1923 (PD i USA) för ett brittiskt foto av C. Davidson. |
| `mesopotamiens-traskmarker-toms` | Bara ett porträtt av en flicka som poserar och en CIA-karta från 1994. |
| `cuyahogafloden-brinner-1969` | Bara ett foto av en familjegrav på en kyrkogård i Cleveland, fel motiv. |
| `sarskilda-ekonomiska-zoner-i-kina` | Inga kandidater. |
| `ozonhalet-over-antarktis-rapporteras-1985` | Bara ett foto från 2017 av Palmerhalvön från NASA:s flygplan, inte Halley eller ozonmätningarna. |
| `grona-muren-antas-2007` | Bara en modern karta över Sahel. |
| `montenegros-eu-forhandlingar` | Inga kandidater. |
| `sn-1006-i-egypten` | Bildverktyget godkände inte filen (('flaggad', ['licensen kunde inte avgöras (inga igenkända licensmallar; API: "No restrictions")'])). |
| `kebra-nagast-skrivs` | #4323: `File:Saba ephiop 02.jpg` (PD-Art) är en målning i kategorin etiopisk-ortodoxa ikoner. Den användes inte, eftersom omgången inte tar med bilder av heligt material. |
| `stora-mosken-i-touba-invigs-1963` | #4323: `File:Touba 034 (45718877585).jpg` (CC BY 2.0) visar moskén som huvudmotiv. Senegal har ingen panoramafrihet för kommersiellt bruk enligt Commons (Copyright rules by territory/Senegal, läst 2026-12-22), och byggnaden är från 1900-talet. Därför användes den inte. |
| `basilikan-yamoussoukro-1985-1990` | #4323: `File:Portail de Basilique notre Dame de la Paix de Yamoussoukro.jpg` (CC0) visar basilikan, byggd 1985–1990, som huvudmotiv. Reglerna om panoramafrihet för Elfenbenskusten på Commons gick inte att läsa 2026-12-22 (Commons svarade 429). Därför användes den inte. |

## Seder, högtider och folktro, omgång A (#4981, 2026-12-25)

108 kandidater från Commons bedömdes (grenen `inkommande/seder-omgang-a`, licensmallarna i `inkommande/seder-omgang-a-licens`). Nio händelser fick bild (Holi 1665 senare samma dag, från Cleveland Museum of Art). Sex fick ingen:

| Händelse (id) | Varför ingen bild |
|---|---|
| `soldansen-forbjuds-1883` | Två kandidater visar ett uppträdande av själva riten och används inte av respekt. Porträtten, kartan och powwow-bilderna visar inte händelsen. |
| `taziye-takiye-dowlat-1868` | Alla foton av Takiye Dowlat anger "okänd källa". Det enda som sägs visa sorgespelet där har en byggnad med raka väggar, fast teatern var rund. |
| `mawlid-i-erbil-1207` | Bara nutida möten på andra håll och en minaret som filsidan inte namnger. |
| `conti-ser-lampfesten-1420` | Fotot av ett tempel i Vijayanagar (1896) har etiketten "No restrictions", som ska bedömas av en människa. Övriga visar andra platser eller senare personer. |
| `wien-varnar-for-krampus-1953` | Vykortets upphovsperson är okänd och dateringen uppskattad, så PD-old är inte belagt. Borttagen efter granskning i #5018. |
| `christkindl-postkontor-1950` | Fotot från 1953 har mallen PD-USGov-USIA, men är taget på uppdrag av en okänd fotograf. Borttagen efter granskning i #5018. Förslag till nästa omgång: `File:Sonderpostamt Christkindl.jpg` (2009, Christoph Waghubinger, CC BY-SA 3.0). |
| `handvavarnas-loner-faller-1806` | Reliefen på Samuel Listers staty heter "Handloom Weaver" på filsidan, men motivet ser ut som en maskinvävstol. Övriga är nutida foton från andra länder. |
| `emma-nutt-telefonist-1878` | Porträttet är bara 183 px brett, och bilden av Emma och Stella Nutt saknar källa och upphov och är märkt som omtvistad på Commons. |
| `benshi-i-japan-1927` | Porträttet av Musei Tokugawa är bara 318 px brett. Ingen annan fri bild hittades. |
| `vackarna-forsvinner-i-storbritannien` | Fotot av en väckare är från Leeuwarden i Nederländerna 1947 och har etiketten "No restrictions", som ska bedömas av en människa. |
| `indiens-sista-telegram-2013` | Ingen fri bild av tjänsten hittades. |

## Filosofi och idéhistoria (#5631, 2026-12-31)

Händelser i ämnet som ännu saknar bild. `hatata-1668` och `sor-juana-respuesta-1691` står längre upp; för den senare gav en ny sökning 2026-12-31 bara titelsidan till en annan skrift.

| Händelse (id) | Varför ingen bild |
|---|---|
| `daodejing-vaxer-fram` | Filen kunde inte hämtas (429 från Wikimedia 2026-12-31). Kandidat: `File:Guodian-laozi.kopi.png` (märkt Public domain, bamburemsor från Guodian). |
| `augustinus-skriver-bekannelser` | Filen kunde inte hämtas (429 från Wikimedia 2026-12-31). Kandidat: `File:Confessiones-UBU Hs. 41-f.001r-Tronende Augustinus met een hart doorboort met pijlen.jpg` (Public domain, omkring 1425–1430). |
| `arendt-totalitarismens-ursprung-1951` | Filen kunde inte hämtas (429 från Wikimedia 2026-12-31). Kandidat: `File:Hannah Arendt auf dem 1. Kulturkritikerkongress, Barbara Niggl Radloff, FM-2019-1-5-9-16 (cropped).jpg` (CC BY-SA 4.0, 1958). |
| `dogen-namnger-eihei-ji-1246` | Filen kunde inte hämtas (429 från Wikimedia 2026-12-31). Kandidater vars licens inte är kontrollerad: `File:Dogen.jpg` och `File:Eihei-ji Temple, Fukui Prefecture; September 2019 (01).jpg`. |
| `thomas-av-aquino-summa-1265` | Filen kunde inte hämtas (429 från Wikimedia 2026-12-31). Kandidat vars licens inte är kontrollerad: `File:SummaTheologiae.jpg` (sida ur en tryckt utgåva, Mainz 1471). |
| `mariategui-sju-essaer-1928` | `File:José Carlos Mariátegui in 1929.jpg` är märkt Public domain, men fotografens (José Malanca) rättigheter går inte att bedöma av filsidan. Används inte. |
| `ubuntu-i-sydafrikas-grundlag-1994` | `File:St John's church tutu (cropped).jpg` visar en väggmålning från 2020 i Washington. Fotot är fritt, men konstverket kan vara skyddat. Används inte. |
| `spinoza-bannlyses-i-amsterdam-1656` | Fotot av protokollsboken (`File:Ban of Baruch Spinoza, Amsterdam, 27 July 1656, 6 Av 5416.jpg`) är märkt Public domain, men filens metadata anger en nutida fotograf med upphovsrätt. Borttaget efter granskning. Kandidat som inte kunde hämtas (429 från Wikimedia 2026-12-31): `File:Spinoza.jpg` (Public domain, omkring 1665). |
| `vivekananda-i-chicago-1893` | `File:Swami Vivekananda 1893 Scanned Image.jpg` är enligt granskningen bara märkt som fri i USA, och fotografens dödsår anges inte. Borttagen efter granskning. |
| `ghazali-filosofernas-inkoherens` | `File:Munqidh min al-dalal (last page).jpg` är hämtad ur en bok från 1980 och handskriftens ålder och ursprung anges inte. Borttagen efter granskning. |
| `gangesha-tankens-juvel` | Commons-sökningen gav 429 två gånger 2026-12-31, så ingen kandidat har bedömts. |
| `nishida-studie-av-det-goda` | Commons-sökningen gav 429 två gånger 2026-12-31, så ingen kandidat har bedömts. |
| `freire-de-fortrycktas-pedagogik` | Commons-sökningen gav 429 två gånger 2026-12-31, så ingen kandidat har bedömts. |
| `amo-disputerar-i-wittenberg` | Commons-sökningen gav 429 två gånger 2026-12-31, så ingen kandidat har bedömts. |
| `im-yunjidangs-skrifter-ges-ut-1796` | Ingen träff vid sökning på Commons 2026-12-31. |
| `stora-freden-haudenosaunee` | Avbildningar av Hiawathabältet från 1885 och 1909 finns på Commons men är inte bedömda. |
| `ahmad-baba-om-slaveri` | Ingen egen sökning gjord i #5631. |
| `negritude-ordet-myntas` | Ingen egen sökning gjord i #5631. |

## Religionernas faktarutor (#5613, 2026-12-31)

| Religion (id) | Varför ingen bild |
|---|---|
| `candomble` | Tre fria foton öppnades (Wikimedia Commons). De visar det inre rummet i Casa Branca med en målning, ett altare med heliga föremål i Ilê Axé Ibalecy och deltagare på nära håll i Ilê Axé Opô Afonjá. En fri bild av en terreiro utifrån behövs. |
