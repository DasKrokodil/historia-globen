# Källor och granskning

Inget påhittat ska hamna på globen. Den här sidan beskriver hur uppgifter kontrolleras, vilka källor som får användas och hur du kan bidra. De bindande reglerna står i [CLAUDE.md](../CLAUDE.md#källpolicy--viktigast-av-allt).

## Grundregler

1. **Ingen uppgift utan källa.** Varje händelse, fun fact, rike och bild pekar på minst en post i `data/sources.json`, med titel, länk, licens och datum då källan kontrollerades.
2. **Inget ur minnet.** En ny uppgift är ett utkast tills någon har öppnat källsidan och sett att årtal, plats och påståenden stämmer.
3. **Osäkerhet visas öppet.** Skriv "cirka", "troligen" eller ett spann i stället för en falskt exakt siffra. Om källorna är oense skrivs det ut.
4. **Egna ord.** Texterna är egna korta sammanfattningar. Text kopieras aldrig från källan.
5. **Jämförelser kan räknas fram.** En siffra i en fun fact, till exempel "229 år", ska gå att räkna fram ur händelsernas årtal.

## Granskningsnivåer

| Nivå (`review`) | Betydelse | Syns på globen |
|---|---|---|
| `draft` (utkast) | Inlagd men inte kontrollerad | Nej |
| `source-checked` (källa kontrollerad) | Källsidan är öppnad, och årtal, plats och påståenden stämmer | Ja |
| `two-sources` (två källor stämmer) | Årtal och plats stämmer också med en andra, oberoende källa, till exempel Wikidata. Båda står i `sources`. | Ja |

Det är källkontrollen som gäller. Ingen människa granskar uppgifterna i efterhand; vi litar på det källorna säger (beslut 2026-10-30, #252). Är källorna oense skrivs det öppet, till exempel i händelsens `note` ("Källorna skiljer sig"), och nivån höjs inte till `two-sources`.

Nivån syns i faktarutan och under Om källorna, inte som eget märke på globen. Statusraden säger bara källnivån, till exempel "Händelsen: två källor stämmer" eller, på Visste du?-kortet, bara "Källkontrollerad" (#3499).

## Källor vi använder

| Källa | Till vad | Licens | Hur |
|---|---|---|---|
| Wikipedia | Händelser, krigens berättelse, religioner | CC BY-SA (vi skriver egna texter och länkar) | Sekundärkälla. Den duger för prototypen, men källan Wikipedia själv hänvisar till är bättre. |
| Wikidata | Andra källa för årtal och plats | CC0 | Används för nivån `two-sources` |
| Cliopatria (Seshat), version 0.2.1 ([Zenodo](https://zenodo.org/records/23128623)) | Rikenas och religionslagrets gränser | CC BY 4.0 | Används som den är, utan egen granskning (se [beslut.md](beslut.md)) |
| GEBCO_2026 (GEBCO/Nippon Foundation) | Höjddata för terrängskivor i landskapens kartor (`images/karta/terrang-skane.webp` m.fl., #3019); skuggad av `tools/terrang.py --hojd` | Public domain (får bearbetas och användas kommersiellt, källan anges) | Källangivelse i README:s licensavsnitt och i `data/sources.json` (`gebco-2026`) |
| Natural Earth | Grundkarta, dagens gränser och ortnamn för regionvyn (`data/ortnamn/`, #1643) | Public domain | Ortnamnen är Natural Earths egna namn på fem språk; saknas ett språk används engelska och språket står i `fallback` |
| Wikimedia Commons | Historiska bilder | Public domain, CC0, CC BY eller CC BY-SA | Licensen kontrolleras på filsidan, och filsidan läggs i källregistret |
| Library of Congress, Prints & Photographs (loc.gov/pictures) | Historiska bilder, till exempel fotografier och fotokromer från 1800-talet och tidigt 1900-tal | "No known restrictions on publication" | Bara poster med den rättighetstexten i fältet Rights Advisory, inte "Rights status not evaluated". Arkivposten läggs i källregistret. |
| Wikisource: Encyclopædia Britannica 1911, Dictionary of National Biography (1885–1900) och andra äldre verk | Andra källa för årtal och plats | Public domain | Äldre uppslagsverk kan vara föråldrade, så de används som jämförelse, inte ensamma |
| World History Encyclopedia (worldhistory.org) | Andra källa för årtal och plats | CC BY-NC-SA (artikeltexten) | Bara länkad källa för fakta som årtal och plats. Text kopieras aldrig. |
| Historical Conflict Event Dataset (HCED, Charles Miller 2022) via World Historical Gazetteer | Utkast om slag och andra stridshändelser (#24) | CC0 1.0 (WHG:s tillägg CC BY 4.0) | Massimport till `data/utkast/hced.json`, alltid `draft`. Varje utkast källkontrolleras mot en annan källa innan det flyttas till `events.json` (se nedan). |
| UNESCO:s världsarvslista (whc.unesco.org) | Andra källa för världsarv, till exempel L'Anse aux Meadows (#42) | © UNESCO | Bara länkad källa för årtal och plats. Text kopieras aldrig. |
| FN:s digitala bibliotek (digitallibrary.un.org) | FN-resolutioner och rapporter, till exempel generalförsamlingens resolution ES-11/1 (#223) | FN-dokument | Primärkälla som länkas. Text kopieras inte. |
| Uppsala Conflict Data Program (UCDP, ucdp.uu.se) | Dödssiffror i krigens berättelse för krig från 1989, till exempel Gulfkriget och Rysslands invasion av Ukraina (#222, #223) | CC BY 4.0 (alla dataset, enligt nedladdningssidan) | Citera datasetets publikation och version. Siffrorna gäller stridsrelaterade dödsfall, inte våld mot civila utanför strid eller indirekta dödsfall, så det skrivs ut i texten. |
| UCDP/PRIO Armed Conflict Dataset (ucdp.uu.se) | Start, slut och intensitet för krig från 1946, när dödssiffror per år saknas, till exempel Algeriet och Biafra (#257) | CC BY 4.0 (alla dataset, enligt nedladdningssidan) | Datasetet anger bara om konflikten ett år hade 25–999 eller minst 1 000 stridsrelaterade dödsfall, inga exakta siffror, så det skrivs ut i texten. |
| Historiska museet (historiska.se) | Nordens forntid: urval, årtal och plats för fynd och fornlämningar (#1339), och åldrarnas årtal i `data/perioder.json` | Museets webbplats (bara länkad) | Bara länkad källa. Text kopieras aldrig. Föremålsbilderna är CC BY 4.0 men används inte. |
| Forskningsartiklar i PubMed Central (PMC) | Andra källa, till exempel för förhistoriska dateringar | Oftast CC BY (kontrolleras per artikel) | Licensen står i artikeln |

Vid Olivenza/Olivença följer Spaniens landskort gränsen i Cliopatria v0.2.1. Spanien förvaltar området. Portugal erkänner inte spansk suveränitet där. Projektet hittade ingen uttrycklig svensk hållning vid kontrollen den 29 november 2026. [Beslut och källa](omstridda-granser.md#olivenzaolivença-vid-spaniens-gräns-mot-portugal-1828)

### Cliopatrias årtal före vår tideräkning (#1989, kontrollerat 2026-11-20)

Cliopatria skriver N f.Kr. som `-N`, inte som astronomiskt år. README:n på [GitHub](https://github.com/Seshat-Global-History-Databank/cliopatria) och artikeln i Scientific Data ([doi:10.1038/s41597-025-04516-9](https://doi.org/10.1038/s41597-025-04516-9), fulltext i [Europe PMC, PMC11822181](https://europepmc.org/article/PMC/PMC11822181)) säger "Years are recorded as integers, negative for BCE, positive for CE" och att datan går "from 3400BCE to 2024CE", och den första posten har `FromYear -3400`. Ändringsåren stämmer också med kända årtal: Persiska och Makedoniska riket ändras `-333` och `-331` (Wikidata: Issos 333 f.Kr., Q201526; Gaugamela 331 f.Kr., Q179670) och Romarriket börjar `-31` (Actium 31 f.Kr., Q160387). Med astronomisk läsning hade alla tre legat ett år före slaget. År 0 finns bara som slutår (`ToYear 0`, sex poster) direkt före en post som börjar år 1, och inget år `-1` finns; projektets öppna issues tar inte upp frågan.

`tools/cliopatria_ar.py` räknar därför om vid läsningen: `-N` blir `1 - N`, år 0 och år efter Kristus är oförändrade. Det används av `tools/riken.py`, `tools/religioner.py`, `tools/religioner_riken.py` och `tools/tackning_riken.py`. Före #1989 lästes talen som astronomiska år, så alla riken före år 0 låg ett år för tidigt (Egyptens gamla rike visades från 2501 f.Kr. i stället för 2500 f.Kr.). Beslut: [docs/beslut/2026-11-20-cliopatria-artalskonvention-1989.md](beslut/2026-11-20-cliopatria-artalskonvention-1989.md).

### Källposten `wikidata` och fältet `wikidata` (#2489, 2026-11-29)

Många händelser med `two-sources` har `wikidata` som andra källa. Källposten `wikidata` i `data/sources.json` pekar medvetet bara på rotsidan (`https://www.wikidata.org/`): den står för "en post per händelse", och posten som gäller är den som händelsens fält `wikidata` (Q-nummer) pekar på. En läsare hittar alltså jämförelsen på `https://www.wikidata.org/wiki/<Q-nummer>`, inte via källposten. Det är en känd begränsning, inte ett fel som rättas post för post: att ändra datamodellen (en källpost per Q-nummer) kräver DasKrokodils ok. Källan som visas i detaljvyn och under Om källorna ska läsas så. Wikidata öppnades inte av någon expert under release 6.6.2 (429); där ingen öppnad post finns har `two-sources` bara Wikipedia och en källa som bekräftar, och nivån bör granskas om en händelse bygger på Wikidata ensam. Exempel som hittats: `champlainhavet` har `wikidata` som andra källa, men posten (Q1061490) har ingen start- eller slutdatering ("somevalue"), så den bekräftar inte spannet; nivån är `source-checked`, vilket är rätt.

### Bildstilarnas tidsspann i `data/styles.json` (#2489, kontrollerat 2026-11-29)

Spannet (`from`–`to`) för en regional bildstil ska gå att belägga i en öppnad källa. Utfallet för de tre västafrikanska stilarna från #2441:

- **Yoruba (1000–1899):** Ogundiran i *African Studies Review* ([källan](https://www.cambridge.org/core/journals/african-studies-review/article/mosaic-of-yoruba-ontology-and-materiality-of-pleasure-since-ad-1000/3B9C6340E2B0286F64F350C58220BA7B)) skriver att glaspärlor tillverkades i Ife "ca. AD 1000–1400" och att pärlorna användes "in the ninth through the early fifteenth centuries". Efter det säger källan bara att "related traditions" fortsatte "in the seventeenth through the nineteenth centuries", alltså inte uttryckligen glaspärlor. **Starten 1000 är belagd. Slutåret 1899 är vårt eget val** (slutet av 1800-talet, så att stilen också täcker Oyo); det står inte i källan. Det tidigare slutåret 1826 stod inte heller där. Stilen är en ram för bilder, inget påstående om att glaspärlor tillverkades hela tiden.
- **Sahel (1280–1899):** Siriman och Wang ([källan](https://www.scirp.org/html/6-1150529_107535.htm)) anger Djennés första moské till **1238** på ett ställe och Koi Komboros omvändelse och moské till **1280** på ett annat; källan är alltså oense med sig själv. Vi behåller 1280 eftersom det är det årtal som källan kopplar till moskén och omvändelsen, men 1238 är lika belagt. Källan nämner 1896 (restaurering) och 1906–1907 (dagens moské) men säger inget om hur länge lerarkitekturen varade, och inget "1900". **Slutåret 1899 är en ramavgränsning (som de andra stilarna), inte ett belägg.**
- **Akan (1500–1899):** The Mets öppna API (`collectionapi.metmuseum.org/public/collection/v1/objects/<id>`; själva museisidorna svarar 429) ger objekt 317676 "16th–17th century" och 317673 "18th–19th century", båda "Akan peoples" (landet står som Côte d'Ivoire). Spannet bärs av de två posterna, men det är bara två föremål; det är en bildstil, inte ett påstående om guldvikternas kronologi.

### Muntlig tradition som källa (#4308, 2026-12-21)

En öppet publicerad muntlig tradition (en utgiven inspelning, en publicerad transkription, ett arkiv eller en bok som återger traditionen med folkets medverkan) redovisas med de fält som redan finns, utan nytt fält:

- **Egen källpost** i `sources.json` för utgåvan själv. `title` börjar med `Muntlig tradition (<folk>):` och säger vem som berättade, när och var den gavs ut. `license` som vanligt (public domain, CC0 eller CC BY; en NC-utgåva bara som länk för år och plats). `note` säger vad som öppnades, vem traditionen tillhör och vilka av folkets egna öppna riktlinjer som kontrollerades (till exempel AIATSIS Code of Ethics eller ett kulturarvsinstituts policy).
- **Minst en annan källa bredvid** (arkeologi, geologi, Wikidata eller en skriftlig källa) för år och plats.
- **I texten** står vems tradition det är, med egna ord och bara huvuddragen. Skiljer sig traditionen från den andra källan: `note` med `kind: "disagreement"` ("Källorna skiljer sig"), och nivån stannar på `source-checked`. Stämmer de: `kind: "sources"` med hur traditionen fördes vidare och daterades.
- Bara öppet publicerat material, ingen text om hemligt eller heligt material, och folkets öppna riktlinjer kontrolleras när de finns. Fältet `sensitivity` finns bara på religionernas kort; för händelser följs principen för hand.

Genomgång och exempel: [granskningar/2026-12-21-faktabalans/muntlig-historia.md](granskningar/2026-12-21-faktabalans/muntlig-historia.md).

### Källor som går att nå från molnmiljön

Molnmiljöns nätverk släpper bara fram vissa sajter. Läget 2026-10-29 (#143):

- **Går att nå:** Wikipedia, Wikidata, Wikimedia Commons, en.wikisource.org, www.worldhistory.org, pmc.ncbi.nlm.nih.gov (ibland en robotkontroll; då fungerar PMC:s OAI-gränssnitt `pmc.ncbi.nlm.nih.gov/api/oai/v1/mh/`), www.bl.uk, www.nasa.gov, home.cern, www.nobelprize.org, www.raa.se, www.pewresearch.org och seshat-db.com. whc.unesco.org svarade 403 tidigare men gick att läsa med projektets User-Agent 2026-10-31 (#42).
- **Library of Congress i JSON:** arkivposter går att läsa som `https://www.loc.gov/pictures/item/<id>/?fo=json` (fältet `item.rights_information` är rättighetstexten), och bilderna hämtas från länkarna i `resources` (cdn.loc.gov och tile.loc.gov) (#127).
- **Svarar men stoppar oss:** www.loc.gov:s vanliga sidor (robotkontroll, 403), Britannica och Smithsonian (403), Met Museum (429). Wikisources API och sökning kan svara 429 om man frågar för ofta; vänta då en stund.
- **World Historical Gazetteer:** whgazetteer.org svarar. Platslistan (`/mapdata/datasets/<id>/`) och enskilda platser (`/api/db/?id=<plats>`) går att läsa utan inloggning; den fullständiga nedladdningen kräver inloggning (#24).
- **Går att nå sedan 2026-10-30:** ucdp.uu.se (nedladdningar) och digitallibrary.un.org (#223). FN:s digitala bibliotek visar en robotkontroll på vanliga sidor, men sökningen går att läsa som MARCXML (`https://digitallibrary.un.org/search?p=<dokumentnummer>&of=xm`) och PDF:erna via länken `nanna/record/…` som filsidan skickar vidare till.
- **Släppta 2026-10-31 (Rikard lade till dem i miljöns nätverksinställning):** historiagloben.se och dev.historiagloben.se (för att kontrollera den publicerade sidan), cdn.jsdelivr.net (three.js), riksarkivet.se, runeberg.org, www.gutenberg.org och mathshistory.st-andrews.ac.uk. www.un.org och www.loc.gov svarade också 200 samma dag. www.smithsonianmag.com svarar 403 även när domänen är tillagd (sajtens egen spärr).
- **Går att nå sedan 2026-11-06:** www.regeringen.se (UD:s landsidor, uttalanden och reseavrådan, #644). Den engelska www.government.se svarar fortfarande 403.
- **Läget 2026-11-13 (#1338, #1427):** Europe PMC:s REST-API går att nå (`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=PMCID:<PMC-id>&resultType=core&format=json` ger titel och sammanfattning, `…/rest/<PMC-id>/fullTextXML` fulltext för öppna artiklar). Det fungerar också för artiklar som bara finns i PubMed (`query=EXT_ID:<PMID> AND SRC:MED`). pubmed.ncbi.nlm.nih.gov svarar men visar en robotkontroll, och www.nature.com, doi.org och eutils.ncbi.nlm.nih.gov stoppas av proxyn trots att de lagts till i miljöns nätverksinställning (troligen gäller ändringen först i en ny session). whc.unesco.org svarade 403 samma dag.
- **Läget 2026-11-14 (#1339):** historiska.se, lex.dk och snl.no går att nå. Samma dag släppte DasKrokodil fram natmus.dk (Nationalmuseet), kulturarvsdata.se (K-samsök med Riksantikvarieämbetets fornlämningsregister), www.kyppi.fi (Museiverkets fornlämningsregister) och www.kulturminnesok.no. Kulturminnesøks sökresultat laddas med JavaScript och syns inte i hämtad HTML. fornsok.raa.se svarar 502; fornlämningarna går i stället att läsa som `https://kulturarvsdata.se/raa/lamning/<id>`. Riksantikvaren, Kulturhistorisk museum och museovirasto.fi stoppas fortfarande av proxyn.
- **Spärrade:** bland annat press.un.org, news.un.org och www.ohchr.org (#223), acleddata.com, dataverse.harvard.edu (#24), cudl.lib.cam.ac.uk, english-heritage.org.uk, kungahuset.se, www.government.se, journals.plos.org, patents.google.com, www.nma.gov.au (National Museum of Australia) och wwwnc.cdc.gov (tidskriften Emerging Infectious Diseases, som i stället går att läsa via PMC) (#330).

## Utkast från massimport

Stora öppna dataset kan ge tusentals händelser på en gång. De läggs inte direkt i `events.json`, eftersom ingen har kontrollerat dem och appen läser filen vid start. I stället sparas de som utkast i `data/utkast/`, i samma format som `events.json` och alltid med `review: "draft"`. Appen läser inte katalogen (beslut 2026-10-29).

Första källan är Historical Conflict Event Dataset (#24). `python3 tools/hced.py` hämtar platserna från World Historical Gazetteer och skriver ett urval på cirka 150 utkast, spridda över världsdelar och tidsåldrar, till `data/utkast/hced.json` (`--alla` gör om hela datasetet, `--lpf` läser en nedladdad fil). Datasetet har en post per plats, och varje beskrivning av platsen ("Trojan War (-1184)") blir ett utkast. Negativa år i datasetet är år f.Kr. utan år 0 (`-0605` är slaget vid Karkemish 605 f.Kr.), så de räknas om till `1 - N`. Skriptet listar också utkast som troligen redan finns i `events.json` (samma år ±1 och inom 25 km eller samma namn) i fältet `duplicates`, och varnar i `hced.check` när datasetets punkt verkar fel.

Så lyfts ett utkast till händelserna (`data/handelser/<period>.json`, #394):

1. Kontrollera i `duplicates` att slaget inte redan finns.
2. Öppna en källa om slaget (till exempel Wikipedia eller Wikidata) och jämför år, plats och konflikt. Datasetet har fel ibland, till exempel en plats som fått fel koordinat eller fel konflikt.
3. Skriv svensk titel (till exempel "Slaget vid …") och en egen sammanfattning ur källan, med `precision` och `edtf` som visar osäkerheten. Koppla slaget till sitt krig med `partOf` om kriget finns.
4. Lägg källan i `sources.json`, behåll `whg-hced` i `sources` och sätt `review` till `source-checked` (eller `two-sources`). Ta bort fältet `hced` och flytta posten till periodfilen för slagets startår i `data/handelser/`, och kör `python3 tools/dela_data.py`. Ta bort utkastet ur `data/utkast/hced.json` så att det inte finns två gånger.

**Massimport per världsdel (#61, beslut 2026-11-05):** Wikidata används som lista över tänkbara händelser i alla kategorier och HCED för slag. Varje batch har högst 20 händelser, väljs ur den tommaste cellen i `python3 tools/tackning.py` och får ha högst en fjärdedel krig. En period är klar när varje världsdel har minst hälften så många händelser som den största världsdelen i samma period. Varje händelse kontrolleras som ovan: öppnad källa, Wikidata som andra källa för år och plats, och "Källorna skiljer sig" i `note` när de inte stämmer.

**Faktapipelinen (#2583, beslut 2026-11-30, [docs/beslut/2026-11-30-faktapipeline.md](beslut/2026-11-30-faktapipeline.md)):** `python3 tools/faktakandidater.py --period <period> --region <världsdel>` (eller `--land <Wikidata-id>`) skriver kandidater ur Wikidata till `data/utkast/fakta/<namn>.json`. Det tar poster med koordinat och tidpunkt (P585) eller start (P580), och med `--grundade` också P571. De sorteras efter antal språkversioner och sorteras bort om de redan finns (samma Wikidata-id i `data/events.json` eller i ett annat faktautkast). Troliga dubbletter (år ±1 och inom 25 km, eller namnet i titeln) listas i `duplicates` men tas inte med i urvalet. Taket är 25 % krig. Årtalen läses ur Wikidatas JSON, där N f.Kr. räknas om till `1 - N`. Varje kandidat är `draft`, har `sources: ["wikidata"]` och saknar `summary` och `category`. `kandidat.kategoriForslag` är bara en gissning ur klassen (P31), och `kandidat.kontroll` säger när dateringen är grov.

Så lyfts en faktakandidat:

1. Öppna en källa om händelsen, till exempel Wikipedia-sidan i `kandidat.wikipedia`, och jämför år och plats med Wikidata-posten. Stämmer de inte: "Källorna skiljer sig" i `note`, och nivån stannar på `source-checked`.
2. Avgör om kandidaten alls hör hemma på globen (urval och balans) och välj `category` själv.
3. Skriv svensk titel och egen sammanfattning, med `precision` och `edtf` som visar osäkerheten, och översätt enligt [docs/referens/sprak.md](referens/sprak.md). Ge posten ett läsbart `id`.
4. Lägg källan i `sources.json`, behåll `wikidata` i `sources` om Wikidata-posten bekräftar år och plats, ta bort fältet `kandidat`, flytta posten till periodfilen i `data/handelser/` och kör `python3 tools/dela_data.py`. Ta bort kandidaten ur utkastfilen.

Hämtningen kan köras i GitHub Actions (arbetsflödet "Hämta faktakandidater", `.github/workflows/faktakandidater.yml`), som väntar på Wikidata utan agent och lägger resultatet på en gren `fakta/<namn>-<körning>` utan pull request. Kända begränsningar: Wikidata har slagsida mot Europa, och med `--land` används P17 (land), som för äldre händelser ofta är en historisk stat och inte dagens land, så kandidaterna för ett land blir färre.

## Pågående krig: hålla uppgifterna aktuella (#223)

Ett pågående krig (`ongoing: true`) har uppgifter som åldras: läget i dag (`story.outcome`), dödssiffrorna (`story.casualties`) och nya händelser. Därför står kontrolldatumet i `story.asOf` och syns i kortet "Läget i dag (kontrollerat …)".

1. Gå igenom kriget ungefär en gång i kvartalet, och när något stort händer (till exempel vapenvila eller fred).
2. Öppna källorna igen. För civila offer är FN:s människorättskontor (OHCHR och dess övervakningsmission i Ukraina, HRMMU) bäst; siffran skrivs med datum och "enligt FN". Soldatförluster skrivs som spann med vem som uppskattat dem, eftersom parterna överdriver motpartens förluster.
3. Uppdatera texten, `story.asOf`, `end` (året för kontrollen) och `checked` i `sources.json`.
4. Är kriget slut: ta bort `ongoing`, sätt slutdatum i `edtf` och `end`, skriv `outcome` som hur kriget slutade och ta bort `asOf`.

## Sidan Om källorna

Under Om källorna (knappen Källor under Mer uppe till höger) finns källpolicyn, läget för hela granskningen och källregistret. Källregistret är grupperat efter vad källorna används till: händelser och fun facts, riken, religioner, kartdata och bilder. Grupperna räknas fram ur datan (vilka uppgifter i `events.json`, `funfacts.json`, `empires/index.json`, `religions.json`, `land.json`, `borders.json` och fältet `image.source` som pekar på varje källa), så en ny källa hamnar rätt av sig själv. En källa kan höra till flera grupper, till exempel Cliopatria (riken och religioner). En källa som ingen uppgift pekar på visas under Övriga källor.

Registret är långt (över 9 000 källor och drygt 10 000 rader, eftersom en källa kan stå i flera grupper), så listan visar bara de första fem raderna och en knapp **Visa fler (N)** under den (#3529). Varje tryck ritar lika många rader till som redan visas (minst 40, högst 1 000), så hela registret nås på ett femtontal tryck; fokus flyttas till den första nya raden, och raden över listan ("9310 källor. Listan visar 45 av 10948 rader.") läses upp av skärmläsare. Sökrutan, gruppkorten och statusfiltret söker i hela registret och ger alltid en ny första vy. När Om källorna öppnas från ett kort, en fun fact eller ett steg i en tur visas bara de källorna, alla på en gång, och Visa alla källor ger registret igen.

Varje grupp visar hur många källor och uppgifter den har och hur många uppgifter som har nivån källkontrollerad och två källor (och utkast, om det finns). Kartdata och bilder har ingen granskningsnivå per uppgift.

Gruppen Bilder (#195) listar varje bild på globen, inte bara de med `image.source`: en rad per bild med händelse, sort (illustration eller historisk bild), kredit, licens och märket Platshållare, och en hopfälld Prompt för illustrationer. Gruppkortet visar antal per sort, till exempel "26 illustrationer". Illustrationer har ingen extern källa och finns därför inte i källtabellen. Historiska bilder får dessutom sin filsida som källa där. Sökrutan hittar bilder på händelse, kredit, licens och stil. Tryck på en grupp för att bara visa den. Sökrutan filtrerar på källans namn, licens och vad den används till (till exempel en händelses titel eller "kartdata"), och visar vilka uppgifter som matchar.

## Licenser

- Data får bara komma från källor med licensen CC0, CC BY, public domain eller GPL (för gränsdata). Inte CC BY-NC, inte "alla rättigheter förbehållna" och inte data med oklara villkor. Källor med NC-licens får däremot användas som länkade källor för fakta (årtal och plats), utan att text eller data kopieras (beslut 2026-10-29).
- Undantag: historiska bildfiler får vara CC BY-SA och behåller sin egen licens.
- Undantag: enskilda ljudfiler får vara CC BY-SA och behåller sin egen licens (beslut 2026-12-01, `docs/beslut/2026-12-01-ljudfiler-cc-by-sa.md`).
- Nya datakällor läggs i `data/sources.json` och i README:ns licensavsnitt när de används.

Licenskontroller som redan är gjorda står i respektive issue, till exempel GPlates (#51), ROAD (#50), OWTRAD och CLIWOC (#39) och Black Marble (#9).

### OWTRAD och CLIWOC (#39, kontrollerat 2026-10-30)

| Källa | Vad | Resultat | Får användas? |
|---|---|---|---|
| OWTRAD (Old World Trade Routes, ciolek.com) | Handelsvägar i Asien och Europa | Webbplatsen går inte att nå från molnmiljön (anslutningen bryts), så villkoren kunde inte läsas. Inga villkor hittades på Zenodo. | **Nej, inte nu:** villkoren är oklara. Används inte förrän en öppen licens (CC0, CC BY, public domain) har setts på källsidan. |
| CLIWOC (Climatological Database for the World's Oceans 1750–1850) | Positioner och väder ur skeppsloggar | Officiella sidor (KNMI) visar inga villkor, och NOAA:s ICOADS, där CLIWOC-datan ingår, går inte att nå från molnmiljön. På Zenodo finns bara härledd data med CC BY-SA 4.0, som inte är tillåtet för data här (bara för bildfiler). | **Nej, inte nu:** villkoren är oklara, och den tillgängliga kopian är CC BY-SA. |

Vägarna och resorna i version 4 bygger i stället på uppslagsverk och artiklar med källa per etapp (`data/routes/`, #38). För att pröva OWTRAD och CLIWOC igen behöver molnmiljön släppa på `www.ciolek.com`, `icoads.noaa.gov` och `www.ncei.noaa.gov`.

### Slave Voyages (#330, kontrollerat 2026-10-31)

| Källa | Vad | Resultat | Får användas? |
|---|---|---|---|
| Slave Voyages (slavevoyages.org), Trans-Atlantic Slave Trade Database | Resor, hamnar och antal förslavade i den transatlantiska slavhandeln | Webbplatsen går inte att nå från molnmiljön (både `www.slavevoyages.org` och `slavevoyages.org` stoppas), så villkoren kunde inte läsas. | **Nej, inte nu:** villkoren är okända. Används inte förrän en öppen licens (CC0, CC BY, public domain) har setts på källsidan. Siffror som Wikipedia citerar ur databasen används bara med Wikipedia som källa, och det står i texten. |

Slavhandelns vägar i `data/routes/slavhandeln.json` bygger därför på Wikipedia, med typiska vägar i stället för enskilda resor. För att pröva databasen behöver molnmiljön släppa på `www.slavevoyages.org`.

### Källsökning för version 9 och luckorna (#2585, kontrollerat 2026-11-30)

Fullständig rapport med vad som öppnades och vad som inte gick: [docs/granskningar/2026-11-30-kallsokning-version-9-och-luckor.md](granskningar/2026-11-30-kallsokning-version-9-och-luckor.md). Inget av detta är inlagt i `data/sources.json` eller README:ns licensavsnitt, eftersom ingen källa används än (regeln i [versionsplanen](referens/versionsplan.md)).

| Källa | Till vad | Licens enligt den öppnade sidan | Får användas? |
|---|---|---|---|
| Köppen-Geiger-kartor, Beck m.fl. (figshare 21789074 v2, nyare version med 30-årsperioder 1901–2020 och scenarier 2041–2100) och äldre version 2018 (figshare 6396959, *Scientific Data* 5:180214) | Klimatzoner (#55) | CC BY 4.0 (figshares poster; 2018-artikeln också) | **Ja**, men experterna (2026-12-02) rekommenderar inte ett lager i huvudflödet: se rapporten. Före 1901 finns inget |
| HYDE 3.2, Klein Goldewijk 2017 (DANS, doi 10.17026/DANS-25G-GEZ3) | Odlingsmark, bete och befolkning över tid (#8) | CC0-1.0 på dataposten, CC BY 3.0 på artikeln. Citera enligt CC BY | **Ja**, märkt som modellerad uppskattning. 77,8 GB uppackat, förberäknas med skript. **Inlagd 2026-12-12 (#3451):** källposterna `hyde-3-2-1` och `klein-goldewijk-2017-essd` i `data/sources.json`, rutnäten i `data/hyde/`. **Bildlager 2026-12-12 (#3452):** raden `odlad-mark` i `data/bildlager.json` med PNG-bilder i `images/lager/` |
| USGS Mineral Resources Data System (mrdata.usgs.gov/mrds) | Mineralfyndigheter (#8) | USGS-skapad data är U.S. Public Domain (USGS Copyrights and Credits) | **Ja**, som statiskt lager. Ej uppdaterad sedan 2011 |
| Library of Congress, Waldseemüllers världskarta 1507 (loc.gov/item/2003626426) | Historisk världskarta (#249) | "Free to use and reuse unless a Rights Advisory statement is present"; ingen finns på posten | **Ja** |
| Allmaps (georeferering) | Georeferering av historiska kartor (#249) | Georeferensdata CC0, kod MIT och GPL-3.0 (README). Värdtjänsternas villkor inte lästa | **Ja** för georeferensdata, enligt README |
| Census TIGER/Line, AIANNH 2024 (www2.census.gov/geo/tiger/TIGER2024/AIANNH) | Nuvarande reservat och statistiska områden i USA (#2544) | "Not copyrighted … free to use … acknowledgement must be given to the U.S. Census Bureau" | **Ja**, bara som nutida lager med öppen förklaring: gränserna är för statistik och avgör inte suveränitet |
| Native Land Digital (native-land.ca) | Urfolksterritorier (#2544) | Utbildning, forskning och icke-kommersiellt bruk; "not … for monetary gain or commercial purposes" | **Nej**, bara länkad källa (inte CC BY-förenlig) |
| IMF PortWatch (portwatch.imf.org) | Fartygstrafik (#58) | IMF Copyright and Usage: personligt, icke-kommersiellt bruk, ingen vidareutdelning eller bearbetning | **Nej**, bara länkad källa |
| Global Energy Monitor, NOAA/BOEM Marine Cadastre, Global Fishing Watch, EMODnet, danska sjöfartsverket, ESA WorldCover, David Rumsey | Olja och gas (#8), sjöfart (#58), markanvändning, historiska kartor (#249) | **Licens inte läst eller sidan nåddes inte** | **Nej, inte nu** |

## Så kontrollerar du en uppgift

1. Öppna källsidan. Läs det som faktiskt står, inte det du minns.
2. Jämför årtal, plats och varje påstående i texten med källan.
3. Skriv årtalet i astronomisk form (`1 - N` för N f.Kr.), med `edtf` och `precision` som visar osäkerheten.
4. Lägg källan i `sources.json` med dagens datum i `checked`.
5. Sätt `review` till `source-checked`. Har du jämfört med en andra, oberoende källa sätter du `two-sources` och lägger båda källorna i `sources`.

## Bidra

Hittar du ett fel, öppna ett issue med mallen "Faktafel" och ange vilken uppgift det gäller och en källa som visar det rätta. Nya händelser tas emot på samma sätt: med källa, plats och årtal.
