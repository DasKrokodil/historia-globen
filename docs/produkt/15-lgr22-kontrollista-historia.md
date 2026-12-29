# Lgr22, historia: kontrollista mot globens innehåll (åk 4–6 och 7–9, med avsnitt för åk 1–3 och gymnasiet)

**Skapad:** 2026-11-27 (#1342, milstolpe 6.8.0). **Status:** utkast; **delvis inaktuellt sedan 2026-12-06** (se avsnittet "Uppdatering 2026-12-06": tabellerna är inte omräknade). Kontrollistan visar vad kursplanen i historia tar upp och vad globen, turerna, lektionerna, uppdragen och quizet har som svarar mot det i dag. Ingen kod, data eller text i appen är ändrad. Ingen lärare har granskat listan (ingen pilot, beslut 2026-11-07); bedömningarna är dokumentation av vad som finns i repot, inte ett utlåtande om undervisning.

## Uppdatering 2026-12-06 (inför v6.7.0): tabellerna nedan är inte omräknade

**Tabellerna, sammanfattningen och siffrorna längre ned gäller läget 2026-11-27 och är inaktuella på de punkter som listas här. Raderna är inte omräknade i den här genomgången** (det kräver en ny läsning av händelserna mot varje punkt); det som följer är en kontroll mot `main` `61486ea` av det som ändrats sedan listan skrevs. Kursplanen och nyheten om nya kursplaner (#843) har inte öppnats igen 2026-12-06, så raden "Källa och version" är oförändrad och inte omkontrollerad.

| Vad | 2026-11-27 (listan) | 2026-12-06 (läst ur repot) |
|---|---|---|
| Händelser i `data/events.json` | 1 581 | 2 715 (`python3 tools/tackning.py`) |
| Turer | sju, varav fem med lektion | tolv (`data/turer/index.json`), åtta med `lesson` |
| Nya lektioner (alla med `curriculum` mot 7–9 B, "Imperialism och världskrig cirka 1850–1950") | – | `forintelsen` (20 steg, 45 min, tolkar källor och Förintelsen), `forsta-varldskriget` (14 steg, 30 min; fick lektionsfält, var tur utan lektion), `historiebruk-1911-1938` (7 steg, 30 min, historiebruk i perioden) |
| Förintelsen som tema | – | temat `forintelsen` i `data/teman.json` (tema, inte lektion) och lektionsturen ovan |

Sökningarna som låg bakom "inget hittat" upprepades 2026-12-06 i titlar och sammanfattningar (svenska) i `data/events.json`. De rader där något nytt hittades, med det som troligen ändrar bedömningen (ingen ändring gjord i tabellerna, bedömningen är en ny läsning som återstår):

| Punkt | Då | Nu hittat | Troligt utfall (ej avgjort) |
|---|---|---|---|
| 4–6 B1 | Inget om Dackefejden eller Stockholms blodbad | `dackefejden`, `ronneby-blodbad` (ingen händelse om Stockholms blodbad hittades med sökordet "blodbad" annat än Ronneby) | Delvis stärkt |
| 7–9 B2 | Ingen händelse om förföljelsen av judar; Turen `forsta-varldskriget` utan lektion | Förintelsetemat, lektionsturen om Förintelsen, lektion till första världskriget | Troligen **Täcks** |
| 7–9 B4, 7–9 A6 | Lucka (historiebruk) | Lektionsturen `historiebruk-1911-1938` (för perioden 1850–1950, alltså B4; A6 gäller utan årtal och är inte prövad) | B4 troligen **Delvis eller Täcks**; A6 oklar |
| 7–9 C1 | Inget om folkrörelser, nykterhet, välfärd, jämställdhet | `folkhemstalet-1928`, `forsta-jamstalldhetslagen-1980`, `folkomrostningen-om-rusdrycksforbud-1922` (sökordet "folkrörelse" ger fortfarande 0 träffar) | Troligen **Delvis** (som mest) |
| 7–9 C3 | Inget om migration eller flykt 1900–nutid | `flyktingkonventionen-1951`, `sverige-skarper-invandringskontrollen-1938`, `evian-konferensen-1938`, `ms-st-louis-1939`, `ellis-island-oppnar-1892` | Troligen **Delvis** |
| 7–9 A3 | Tre händelser om industrialiseringen | Samma tre träffar på "industrialis", "ångmaskin" och "fabrik" som förut för 1700–1900 | **Oförändrad lucka** |

Commit-texterna för innehållsrundan "Skolan åk 7–9" (#2392, bland annat "femton källkontrollerade händelser om välfärd, kalla kriget, flykt och historiebruk" och "glasnost, flyktingkrisen 2015 och Daytonavtalet") visar att just 7–9 C-luckorna har fyllts på sedan listan skrevs; vilka id:n som hör till vilken punkt har inte räknats. Raderna för åk 4–6 (utom B1) har inte sökts om, så luckorna där är lika osäkra som förut.

**Sammanfattningens siffror (5 täcks, 14 delvis, 11 luckor av 30) gäller 2026-11-27 och ska inte citeras.** Ingen lärare har sett listan (ingen pilot). Att räkna om den är ett eget arbete (förslag: en källläsning av en agent som öppnar `data/events.json` och turfilerna rad för rad, följd av `historiker`).

## Källa och version

| | |
|---|---|
| Källa | Kursplan i historia för grundskolan (GRGRHIS01), Lgr22, Skolverket. Käll-id `skolverket-lgr22-historia` i [data/sources.json](../../data/sources.json). |
| Sidan | https://www.skolverket.se/undervisning/grundskolan/laroplan-lgr22-for-grundskolan-samt-for-forskoleklassen-och-fritidshemmet/curriculums/LGR22/GRGRHIS01 |
| Öppnad | 2026-11-27, via Skolverkets öppna API för läroplaner (`https://api.skolverket.se/syllabus/v1/subjects/GRGRHIS01`), som ger samma kursplanetext som webbsidan. |
| Version | Ämnets version 14, ändrad 2024-02-09 (versionsanteckning hos Skolverket: "Redigering av rubrik för betygskriterier"), gäller från 2022-07-01. Alltså samma centrala innehåll som när perioderna i `data/perioder.json` byggdes (2026-11-08). |
| Nya kursplaner (#843) | Skolverket skickar förslag till nya läro- och kursplaner på remiss 9 november 2026–20 januari 2027 och lämnar omarbetade förslag till regeringen 14 maj 2027 (nyhet från 2026-11-04, öppnad 2026-11-27: https://www.skolverket.se/om-skolverket/nyheter-och-pressmeddelanden/nyheter/nyheter/2026-11-04-manga-forandringar-i-de-nya-laro--och-kursplanerna). Nyheten säger att visst innehåll i förslagen har flyttats mellan stadier och ämnen. **Den här listan gäller alltså gällande Lgr22, inte förslagen**, och ska göras om när nya kursplaner är beslutade (se #843). |

**Så är punkterna återgivna.** Skolverkets sida anger inga villkor för återanvändning (se beslutet [2026-11-08-epoknamn-egna-formuleringar](../beslut/2026-11-08-epoknamn-egna-formuleringar.md) och CLAUDE.md, Licenser). Därför står bara de nio korta områdesrubrikerna som citat, och varje punkt under dem är sammanfattad med egna ord. Issuet #1342 föreslog ordagrann återgivning av punkterna; det gjordes inte här, i linje med regeln att aldrig kopiera text, och DasKrokodil kan besluta om ordagrann återgivning som citat om det önskas. Åk 1–3 och gymnasiet har egna avsnitt längre ned (tillagda 2026-12-13, beslut [2026-12-13-skolnivaer-lagstadiet-och-gymnasiet](../beslut/2026-12-13-skolnivaer-lagstadiet-och-gymnasiet.md)). Kommentarmaterialet till kursplanen finns som `skolverket-kommentar-historia`; hur det tolkar länder och regioner står i [2026-11-14-lgr22-lander-och-platser.md](../granskningar/2026-11-14-lgr22-lander-och-platser.md).

## Så är täckningen bedömd

- **Händelser:** rubriker (och för osäkra fall sammanfattningar) i `data/events.json` (1 581 händelser) lästes mot punkten. Id:n nedan är de som svarar mot punkten enligt den läsningen; det är inte en uttömmande sökning och inte en bedömning av hur väl de förklarar punkten. Där inget hittades står "inget hittat", och sökningen som gjordes står i kolumnen.
- **Turer och lektioner:** `data/turer/`. Sju turer finns, varav fem har lektion (`lesson`): `vikingatiden-och-varlden` (åk 4–6), `hanrikets-fall`, `songhairikets-fall`, `vastroms-fall` och `andra-varldskriget` (alla åk 7–9). `forsta-varldskriget` är en tur utan lektion. Lektionen `egypten-och-pyramiderna` (åk 4–6, 9 steg, 3400 f.Kr.–200 e.Kr., #5284 punkt 6) ligger utanför Lgr22:s centrala innehåll för åk 4–6 (börjar cirka 800) och är en fördjupning om källor och tidsavstånd; den säger det i `lesson.curriculum`. Tre källkritiska turer saknar lektion: `hur-vet-vi-det-har`, `vad-vet-vi-egentligen`, `det-har-har-du-hort`.
- **Uppdrag och quiz:** `data/uppdrag.json` har tre samtidighetsjakter (år 1500, omkring år 1000, år 1945); `data/quiz.json` har tio frågor som jämför två händelser. `data/missuppfattningar.json` har 18 vanliga missuppfattningar.
- **Bedömning:** **Täcks** = händelser och minst en tur eller lektion. **Delvis** = händelser eller en tur men inte hela punkten. **Lucka** = inget i repot som svarar mot punkten, eller bara något som är en tolkning. Luckor är påståenden om repot, inte om världen.

## Åk 4–6

### "Kulturmöten och statsbildning i Norden, cirka 800–1500"

| # | Punkten med egna ord | Händelser | Turer, lektioner, uppdrag, quiz | Bedömning |
|---|---|---|---|---|
| 4–6 A1 | Nordens möten med omvärlden genom vikingars resor och medeltidens handel | `lindisfarne`, `ansgar-i-birka`, `hansan-vaxer-fram`, `hansan-pa-bryggen`, `reval-blir-hansastad`, `riga-blir-hansastad` | Lektionen `vikingatiden-och-varlden` (åk 4–6, 9 steg, 793–1068, kopplad till punkten i `lesson.curriculum`); uppdraget `samtidighetsjakten-ar-1000`; quizparet `lindisfarne-diamantsutran` | **Täcks** |
| 4–6 A2 | Hur stater bildades och kristendomen kom till Norden, och vad det ledde till | `jellingestenen`, `slaget-vid-stiklestad`, `lund-blir-arkebiskopssate`, `uppsala-blir-arkebiskopssate`, `lunds-domkyrka-invigs`, `kalmarunionen-bildas`, `abo-domkyrka-invigs` | Lektionen `kungar-tro-och-riken` (åk 4–6, 9 steg, 965–1225, #4489); uppdraget `samtidighetsjakten-1200` | **Täcks** (sedan 2026-12-23; Norge och Finland har inga egna steg) |
| 4–6 A3 | Likheter och skillnader i levnadsvillkor för barn, kvinnor och män under perioden | Närmast: `osebergskeppet`, `digerdoden-nar-norge`. Ingen händelse som handlar om barns, kvinnors eller mäns villkor hittades i titlarna | Lektionen `kungar-tro-och-riken` har ett steg om döttrars och söners arvsrätt (#4489) | **Delvis** (inget om barns vardag) |
| 4–6 A4 | Vad historiska källor är (fynd, texter, muntliga berättelser, digitalt) och hur de används | Lektionen om vikingatiden tar upp källor i `lesson.curriculum` | Källkritiska turerna `hur-vet-vi-det-har` (inkl. steget `vikingahjalmar`), `vad-vet-vi-egentligen`, `det-har-har-du-hort` (ingen kopplad lektion eller årskurs) | **Delvis** (turer utan lektion) |
| 4–6 A5 | Historiebruk i perioden, till exempel vikingar i populärkulturen | – | Missuppfattningen `vikingar-hade-horn-pa-hjalmen`; steget `vikingahjalmar` i `hur-vet-vi-det-har`. Ingen lektion tar upp historiebruk som begrepp | **Delvis** |

### "Maktförhållanden och levnadsvillkor i Norden, cirka 1500–1800"

| # | Punkten med egna ord | Händelser | Turer, lektioner, uppdrag, quiz | Bedömning |
|---|---|---|---|---|
| 4–6 B1 | Kampen om makten: reformationen, en stark kungamakt i Sverige, uppror och motstånd | `gustav-vasa`, `reformationen-i-skane`, `reformationen-i-danmark`, `friskyttar-och-snapphanar`. Inget hittat om Dackefejden eller Stockholms blodbad (sökt på "dacke" och "blodbad" i titlar och sammanfattningar). Tillagt senare: `dackefejden` och `riksdagen-i-vasteras-1527`. | Lektionsturen `tro-makt-och-fyra-stand` (nio steg, 30 min, #4490, 2026-12-23): Västerås 1527 och Dackefejden | **Täcks** |
| 4–6 B2 | Östersjöväldet: varför det uppstod och föll, och följderna för människor runt Östersjön | `stora-nordiska-kriget`, `slaget-vid-narva-1700`, `slaget-vid-poltava`, `freden-i-nystad`, `trettioariga-kriget`, `slaget-vid-lutzen-1632`, `westfaliska-freden`, `karl-xii-stupar-1718`; baltiska händelser som `hertigdomet-kurland-bildas` och `dagosvenskarna-flyttar` | Steget `karl-xii` i `vad-vet-vi-egentligen`. Ingen lektion | **Delvis** |
| 4–6 B3 | Likheter och skillnader i levnadsvillkor mellan grupper i ståndssamhället | Närmast: `stavnsbandet-upphavs` (Danmark). Inget hittat om det svenska ståndssamhället eller om häxprocesser (sökt på "häx", "stånd"). Tillagt 2026-12-23: `riksdagsordningen-1617` och `kyrkolagen-1686`. | Lektionsturen `tro-makt-och-fyra-stand` (nio steg, 30 min, #4490, 2026-12-23): de fyra stånden, husförhören, samerna vid Nasafjäll. Adelns och borgarnas vardag saknas | **Delvis** |
| 4–6 B4 | Vad källor från perioden (brev, dagböcker, kartor) kan berätta | Närmast: `riccis-varldskarta-1602`. Inget hittat om brev eller dagböcker som svenska källor. Tillagt 2026-12-23: Gustav Vasas brev till Sko kloster och kyrkböckerna är med i lektionen. | Lektionsturen `tro-makt-och-fyra-stand` (nio steg, 30 min, #4490, 2026-12-23) (brev och kyrkböcker). Dagböcker saknas | **Delvis** |
| 4–6 B5 | Historiebruk kopplat till perioden (gatunamn, minnesmärken, reklam) | – | Inget | **Lucka** |

### "Folkökning, ändrade maktförhållanden och emigration, cirka 1800–1900"

| # | Punkten med egna ord | Händelser | Turer, lektioner, uppdrag, quiz | Bedömning |
|---|---|---|---|---|
| 4–6 C1 | Nya maktförhållanden i Sverige och mellan nordiska länder | `freden-i-fredrikshamn`, `regeringsformen-1809`, `lantdagen-i-borga-1809`, `norges-grundlag-1814`, `grundloven-1849`, `representationsreformen`, `stormningen-av-dybbol` | Inget | **Delvis** (bara händelser) |
| 4–6 C2 | Jordbrukets omvandling, folkökningen och tidig industrialisering i Sverige, och följder för barns, kvinnors och mäns villkor | Närmast: `nodaren-1867-1869`, `gota-kanal-invigs`, `jarnvagen-malmo-lund`. Inget hittat om jordbrukets omvandling, skiften eller folkökningen (sökt på "skifte") | Inget | **Delvis** (tunt) |
| 4–6 C3 | Orsaker till och följder av emigrationen från Sverige | `emigrationen-fran-sverige` (1840), `nodaren-1867-1869` | Inget | **Delvis** (en händelse) |
| 4–6 C4 | Vad källor från perioden (kyrkböcker, fotografier, domstolsprotokoll) kan berätta | – | Inget | **Lucka** |
| 4–6 C5 | Historiebruk kopplat till perioden (hur händelser framställs i böcker och på museer) | Möjligt exempel men inte kopplat: `kalevala-ges-ut` (Finland, 1835) | Inget | **Lucka** |

## Åk 7–9

### "Samhällsomvandlingar: framväxten av civilisationer och industrisamhällen" (utan årtal)

| # | Punkten med egna ord | Händelser | Turer, lektioner, uppdrag, quiz | Bedömning |
|---|---|---|---|---|
| 7–9 A1 | Högkulturer i olika delar av världen (till exempel Afrika, Amerika, Asien) och antiken | Många: `cheopspyramiden`, `caral`, mayastäderna (`tikal-vaxer-fram`, `mayastadernas-nedgang`, `pakal-i-palenque`), `spanska-erovringen-av-aztekriket`, `spanska-erovringen-av-inkariket` | Lektionerna `hanrikets-fall` (Kina), `songhairikets-fall` (Västafrika), `vastroms-fall` (antiken); ingen lektion för Amerika | **Täcks** (Amerika bara händelser) |
| 7–9 A2 | Europeisk kolonisation och slavhandel: följder för människor och kulturer och för det globala handelsutbytet | `atlantiska-slavhandeln`, `slavhandeln-forbjuds-1807`, `slavupproret-1791`, `palmares-quilombo`, `goa-1510`, `kapkolonin-1652`, `kongofristaten`, de två spanska erövringarna | Inget | **Delvis** (händelser, ingen tur eller lektion, inget om handelsutbytet som helhet hittat) |
| 7–9 A3 | Industrialiseringen i Europa och Sverige: orsaker och följder för människor och miljö | Bara `watt-separat-kondensor`, `forsta-jarnvagen-mellan-stader`, `jarnvagen-malmo-lund`; i sammanfattningarna nämns industrialisering knappt (3 träffar på "industriell", "industrialis", "fabrik", "ångmaskin" 1700–1900). Epoken `industrialiseringen` finns i `data/perioder.json` men har nästan inga händelser att visa | Inget | **Lucka** (tunnast av punkterna) |
| 7–9 A4 | Revolutioner och nya idéer, samhällsklasser och politiska ideologier | `stormningen-av-bastiljen`, `haitiska-revolutionen`, `kant-vad-ar-upplysning`, `kommunistiska-manifestet`, `revolutionerna-1848`, `oktoberrevolutionen`, `xinhairevolutionen` | Inget | **Delvis** (bara händelser) |
| 7–9 A5 | Tolka och granska källor källkritiskt och värdera deras relevans | – | Källkritiska turerna (tre), `lesson.curriculum` i fyra av lektionerna, källdetektiv (`sourceDetective`) i `andra-varldskriget` och `songhairikets-fall` | **Täcks** |
| 7–9 A6 | Analysera historiebruk, till exempel hur historia används för nationell identitet | – | Missuppfattningarna (18) handlar om myter men inte om historiebruk som begrepp; ingen tur eller lektion | **Lucka** |

### "Imperialism och världskrig, cirka 1850–1950"

| # | Punkten med egna ord | Händelser | Turer, lektioner, uppdrag, quiz | Bedömning |
|---|---|---|---|---|
| 7–9 B1 | Nationalism, imperialism, demokrati och diktatur | `berlinkonferensen`, `kongofristaten`, `indiska-upproret-1857`, `boxarupproret`, `maji-maji-upproret`, `meijirestaurationen`, `oktoberrevolutionen`, `gulag`, `allman-rostratt-for-man-1911` | Inget | **Delvis** (bara händelser) |
| 7–9 B2 | Världskrigen, förtryck, folkfördrivningar och folkmord, Förintelsen och Gulag, motstånd | `forsta-varldskriget`, `slaget-vid-verdun`, `andra-varldskriget`, `armeniska-folkmordet`, `holodomor`, `gulag`, `auschwitz-befrias`, `raddningen-av-de-danska-judarna`. Ingen händelse om själva förföljelsen av judar hittades i titlarna; inget om folkfördrivningar hittat | Turen `forsta-varldskriget` (utan lektion), lektionen `andra-varldskriget` (åk 7–9, 14 steg inkl. `auschwitz`); uppdraget `samtidighetsjakten-1945` | **Täcks** (Förintelsen och motstånd tunt) |
| 7–9 B3 | Tolka och granska källor från perioden | – | Som A5; lektionen `andra-varldskriget` har källdetektiv | **Täcks** |
| 7–9 B4 | Analysera historiebruk i perioden (opinion, legitimitet) | – | Inget | **Lucka** |

### "Demokratisering och ökad globalisering, cirka 1900 till nutid"

| # | Punkten med egna ord | Händelser | Turer, lektioner, uppdrag, quiz | Bedömning |
|---|---|---|---|---|
| 7–9 C1 | Sveriges demokratisering och välfärdssamhälle, partier, folkrörelser, rösträtt, ändrad syn på kön och jämställdhet | `allman-rostratt-for-man-1911`, `kvinnor-rostar-1921`, `saltsjobadsavtalet`; nordiska jämförelser (`kvinnlig-rostratt-norge-1913`). Sedan 2026-12-13 (#3554) även `allman-rostratt-for-man-1911`, `folkpensionen-1913`, `parlamentarismens-genombrott-1917`, `attatimmarsdagen-blir-lag-1919`, `semesterlagen-1938`, `allmant-barnbidrag-1948`, `foraldraforsakringen-infors-1974`. Inget hittat om folkrörelser, nykterhet eller frikyrkor (sökt på "folkrörelse", "nykterhet", "frikyrk") | Lektionen `valfard-och-demokrati` (åk 7–9, 7 steg, 1911–1974, 30 min) med källdetektiv; uppdraget `samtidighetsjakten-1917`; fem quizfrågor med `minGap` (2026-12-13, #3554) | **Delvis** (en tur; partier och folkrörelser saknas) |
| 7–9 C2 | Kalla kriget och nya maktförhållanden efter det | `koreakriget`, `vietnamkriget`, `kubakrisen`, `berlinmuren-byggs`, `berlinmurens-fall`, `sovjetunionens-upplosning`, `sydafrikas-forsta-fria-val`, `attackerna-11-september-2001`, `euron-infors`, `sverige-gar-med-i-eu` | Lektionen `kalla-kriget` (åk 7–9, 7 steg, 1948–1989, 30 min; Berlin, Nato, Korea, Warszawapakten, Kuba) med källdetektiv; uppdraget `samtidighetsjakten-1962` (2026-12-13, #3541). Inget om efterkrigstiden efter 1989 | **Delvis** (en tur; Vietnam, avkolonisering och Sovjets upplösning bara som händelser) |
| 7–9 C3 | Långa linjer i levnadsvillkor, migration och makt | Migration och flykt: `usa-invandringslagen-1924`, `evian-konferensen-1938`, `flyktingkonventionen-1951`, `sverige-tar-emot-ungerska-flyktingar-1956`, `rekryteringsavtalet-med-turkiet`, `genevekonferensen-om-indokinas-flyktingar-1979`, `flyktingkrisen-2015-sverige`. Levnadsvillkor: närmast `spanska-sjukan` | Lektionen `flykt-och-migration` (åk 7–9, 7 steg, 1924–2015, 30 min) med källdetektiv; uppdraget `samtidighetsjakten-1956`; fem quizfrågor med `minGap` (2026-12-13, #3555) | **Delvis** (migration och flykt täcks av en tur; levnadsvillkor och makt saknas) |
| 7–9 C4 | Tolka och granska källor från perioden | – | Som A5 | **Delvis** (källkritiska turer finns men gäller äldre perioder; ingen tur eller lektion använder källor från 1900-talet utöver andra världskriget) |
| 7–9 C5 | Analysera historiebruk i perioden (kritik mot samtiden, föreställningar om framtiden) | – | Inget | **Lucka** |

## Åk 1–3 (tillagt 2026-12-13, #1276)

**Källa.** Samma kursplan (GRGRHIS01, version 14), det centrala innehållet för årskurs 1–3, öppnat 2026-12-13 via Skolverkets öppna API (`https://api.skolverket.se/syllabus/v1/subjects/GRGRHIS01`). Innehållet för åk 1–3 står under de samhällsorienterande ämnena och är samma för historia, geografi, religionskunskap och samhällskunskap; här tas bara det som rör tid, plats och det förflutna med. Punkterna är sammanfattade med egna ord. Förskoleklassens läroplansdel, kommentarmaterial och barn har inte lästs eller prövats; allt om hur barn uppfattar tid är antagande.

**Nivån är lärarledd.** Beslutet 2026-12-13 gör nivån för förskoleklass–åk 3 till "vuxen visar, barnet utforskar", inte ett elevgränssnitt. Kolumnen "Bedömning" använder därför tre värden: **Täcks** (globen eller ett lärarfält visar det med en vuxen), **Täcks inte** (kunde täckas av en lärarledd visning, men finns inte) och **Bör inte täckas** (hör inte hemma i en glob över tid och rum, eller är lokalt och vardagsnära). Bedömningen "bör inte täckas" är ett förslag till DasKrokodil; ingen lärare har sett listan.

| # | Punkten med egna ord | Händelser och data | Bedömning |
|---|---|---|---|
| 1–3 A1 | Jordgloben, analoga och digitala kartor, väderstreck | Globen och Platt vy själva (världsdelarna ritas, `data/borders.json`, `data/land.json`) | **Täcks** (globen är en jordglob; väderstreck förklaras inte) |
| 1–3 A2 | Namn och läge på världsdelar och världshav | Globen visar världsdelarna (`region()` i `js/model.js`) och haven (grundkartan, `data/land.json`) | **Täcks** (som karta; ingen övning i att namnge) |
| 1–3 A3 | Tidslinjer och begreppen dåtid, nutid och framtid | Tidslinjen finns; begreppen dåtid, nutid och framtid finns inte som material | **Delvis**; ett lärarfält med samtalsfrågor ("förr", "nu", "för länge sedan") är det minsta steget |
| 1–3 B1 | Människans uppkomst, vandringar, samlande och jakt, och övergången till jordbruk | Händelser om människoarter och tidiga människor (till exempel `lucy-hadar`, `neandertalare`) och jordbrukets början (`jordbrukets-borjan`) | **Täcks** som händelser; ingen tur eller lärarfält för yngre barn |
| 1–3 B2 | Norden befolkas: levnadsvillkor under nordisk stenålder, bronsålder och järnålder | Nordiska händelser före år 0 (till exempel `skara-brae`, `hallristningarna-i-tanum`, `barumkvinnan`) och perioderna Nordisk stenålder, bronsålder och järnålder i `data/perioder.json` | **Delvis** (händelser och perioder, men ingen tur om levnadsvillkor) |
| 1–3 B3 | Spår av den senaste istiden | Händelser som `yngre-dryas`, `white-sands-fotspar`; ingen som tar upp spår i närområdets landskap | **Delvis** (närområdet saknas) |
| 1–3 B4 | Migration inom och mellan länder, orsaker och följder | Händelser om vandringar och flykt (till exempel `oromofolkens-vandringar`, `forsta-hijra-till-aksum`) | **Delvis** (händelser; inget som riktar sig mot barn) |
| 1–3 B5 | Berättelser i antik och nordisk mytologi samt i samisk religion; några högtider, symboler och berättelser i kristendom, islam och judendom | Inget som visas: korten för tro utan stat (#873, beslut 2026-12-03) är planerade men inga finns i `data/religions.json` 2026-12-13 | **Täcks inte** (kandidat för en lärarledd visning efter #873) |
| 1–3 B6 | Skildringar av människors levnadsvillkor förr, till exempel i barnlitteratur, sånger och filmer; minnen berättade av levande människor | – | **Täcks inte**; hör till läraren och eleverna, inte till globen |
| 1–3 B7 | Mänskliga rättigheter, barnkonventionen, grundläggande demokratiska principer | Händelsen `manskliga-rattigheter-1948` | **Delvis**; barnkonventionen och demokrati som princip finns inte som material |
| 1–3 C1 | Hemortens historia, närområdets natur- och kulturlandskap, kristendomens roll på hemorten förr | – | **Bör inte täckas** (lokalt; globen visar världen, inte varje hemort) |
| 1–3 C2 | Samhällsfunktioner, yrken och verksamheter i närområdet; trafikregler; pengar; normer och regler i skolan och digitalt; moraliska frågor och livsfrågor; aktuella samhällsfrågor och miljöfrågor ur elevens vardag | – | **Bör inte täckas** (vardagsnära och samhällskunskap, inte historia över tid och rum) |
| 1–3 C3 | Metoder för att söka information och att samtala om källors användbarhet och tillförlitlighet | Källkritiken finns som tre turer och som "Om källorna", men för åk 7–9 och uppåt | **Delvis**; inget för de yngsta (läsfri eller läsnära variant saknas) |

**Slutsats för åk 1–3.** Historia saknas inte i åk 1–3, men det som träffar globen är förhistoria, människans vandringar, Norden före skrift och tidsbegreppen. Mycket av det övriga hör till närområdet och vardagen. Den enklaste nivån är därför ett lärarfält eller en sida "Visa globen för yngre barn" med tre till fyra öppna samtalsfrågor och begrepp; den byggs som eget issue efter 7.1 (människoarter) och inte nu.

**Olösta risker för yngre barn** (antaganden, ingen öppnad källa): missförstånd som "grottmänniskor" och att människor och dinosaurier levde samtidigt, och krig och död utan förvarning. Dagens gränssnitt är inte byggt för barn som inte läser: årtal i liten mono-stil, f.Kr. och filter. En rad om detta hör hemma i lärarbladet när nivån byggs.

## Gymnasiet (tillagt 2026-12-13, #1275)

**Källor.** Skolverkets öppna API, öppnat 2026-12-13: ämnet historia i Lgy25 (`HIST`, version 1, ändrad 2025-12-18, gäller från 2025-07-01, nivåerna 1a1, 1a2, 1b, 2a, 2b och 3, `skolverket-lgy25-historia`) och ämnet i Gy11 (`HIS`, version 10, avvecklingsdatum 2025-07-01, slutdatum 2030-06-30, `skolverket-gy11-historia`). Punkterna är sammanfattade med egna ord. **Vilken som gäller:** Lgy25 gäller från 2025-07-01; Gy11 finns kvar för elever som började före dess och slutar gälla 2030-06-30. Att nya elever följer Lgy25 är en tolkning av datumen i API:t, inte ur föreskrifterna.

**Nivå, inte lektionsuppsättning.** Beslutet 2026-12-13: gymnasiet får ett litet fält "För gymnasiet" i de befintliga lärarfälten och en nivå i källkritiken (#947), inga egna lektioner och ingen ny lärarlins förrän en gymnasielärare har sett något. Gymnasiet är en sekundär målgrupp.

Den som träffar globen mest är nivå 1b (och 1a1/1a2). Det centrala innehållet i 1b, i egna ord, och vad globen har:

| # | Punkten med egna ord (Lgy25, nivå 1b) | Globen har | Bedömning |
|---|---|---|---|
| GY 1b-1 | Den europeiska epokindelningen och hur tidsindelningar beror på kulturella och politiska förutsättningar | `data/perioder.json` med epokindelningar som själva säger att de är förenklingar; Industrialiseringen finns som period för Storbritannien (och för Sverige, #2839) | **Täcks** (en styrka: epokernas kulturberoende); en tur som jämför europeiska och icke-europeiska tidsindelningar saknas |
| GY 1b-2 | Industrialisering och demokratisering från upplysningstiden till nutid, i Sverige och globalt, och jämförelser mellan Sverige och andra länder | Händelser; perioden för industrialiseringen i Storbritannien, och Sverige enligt Lgr22 (#2839; fler länder väntar på öppnade källor, #2392) | **Delvis** |
| GY 1b-3 | Globala förändringsprocesser (jordbruk, teknik, migration, kolonialism och frigörelse, folkmord, konflikter) och långa linjer i levnadsvillkor och makt | Händelser och turerna om kolonierna och Förintelsen; inget som följer en lång linje | **Delvis** |
| GY 1b-4 | De nationella minoriteternas historiska rötter i Sverige; rasism mot samer, antisemitism och antiziganism | Förintelsen finns som tur och tema; minoriteterna i Sverige har ingen egen tur (ej genomsökt) | **Delvis** (ej mätt mot händelserna) |
| GY 1b-5 | Begrepp: aktör och struktur, orsak och konsekvens, kontinuitet och förändring | Lärarfälten har inte genomsökts efter begreppen aktör och struktur, orsak och konsekvens, kontinuitet och förändring | **Ej mätt** |
| GY 1b-6 | Tolka, granska och värdera källor, till exempel arkivmaterial och databaser | Källkritiska turer och källdetektiven; ingen tur där eleven citerar källor ur globen | **Delvis** (steg 1 är #938, gymnasienivån är #947) |
| GY 1b-7 | Historiebruk i vardag, samhällsliv och politik, och hur historia påverkar identitet och föreställningar | Lektionsturen `historiebruk-1911-1938` (åk 7–9) | **Delvis** |

**Obesvarat:** vilka av Gy11-kurserna (till exempel Historia 1b) som fortfarande undervisas lokalt ligger utanför det som går att läsa ur API:t. Gymnasiets övriga ämnen (geografi, samhällskunskap, religionskunskap) är inte öppnade.

## Sammanfattning

Av 30 punkter: **6 täcks** (4–6 A1, A2; 7–9 A1, A5, B2, B3), **15 delvis** (4–6: A3, A4, A5, B1, B2, C1, C2, C3; 7–9: A2, A4, B1, C1, C2, C3, C4) och **9 är luckor** (4–6: B3, B4, B5, C4, C5; 7–9: A3, A6, B4, C5). Räkna om om en rad ändras.

Tydligaste luckor, i den ordning de syns:

1. **Historiebruk** saknas som tur, lektion och händelseurval i alla sex kunskapsområden: fem luckor (4–6 B5, C5; 7–9 A6, B4, C5) och en delvis (4–6 A5, vikingar i populärkulturen). Punkten finns i varje kunskapsområde i kursplanen.
2. **Källor i svensk kontext** (brev, dagböcker, kyrkböcker, fotografier, domstolsprotokoll; 4–6 B4 och C4) saknar koppling; de källkritiska turerna handlar om kända myter från hela världen.
3. **Industrialiseringen** (7–9 A3) har bara tre händelser, trots att epoken finns i perioderna.
4. **Levnadsvillkor för barn, kvinnor och män** (4–6 A3, B3, C2) saknar händelser som svarar mot formuleringarna (A3 berörs av ett steg i lektionen `kungar-tro-och-riken`); **migration och flykt** (7–9 C3) täcks sedan 2026-12-13 av lektionen `flykt-och-migration`, men levnadsvillkor och makt saknas.
5. **Folkrörelser** (7–9 C1) saknar händelser; välfärd och demokratisering täcks sedan 2026-12-13 av lektionen `valfard-och-demokrati`.
6. **Lektioner:** bara en lektion för åk 4–6 och fyra för åk 7–9; åk 4–6 har ingen lektion för 1500–1800 och 1800–1900.

Det här är fynd om repots täckning mot kursplanen. Vad som ska göras åt dem är DasKrokodils beslut och en fråga för innehållsplanen (nya händelser kräver öppnade källor enligt Källpolicyn). Sammanställningen är ett underlag, inte en lista att bocka av.

## Att kontrollera

- [ ] Kursplanen öppnades 2026-11-27 (version 14); ny version eller beslut om nya kursplaner (#843) gör listan inaktuell.
- [ ] Bedömningarna är gjorda av en agent mot rubriker i `data/events.json`; ingen lärare har granskat dem. De ersätts av observationer när en lärare har sett listan.
- [ ] Ändras en tur, lektion, ett uppdrag eller quiz, eller läggs händelser till i luckorna: uppdatera raden och datumet överst. *2026-12-06: ändringar har gjorts sedan listan skrevs (tre lektioner, 1 134 fler händelser, 2 715 mot 1 581) men raderna är inte uppdaterade; se avsnittet "Uppdatering 2026-12-06".*
