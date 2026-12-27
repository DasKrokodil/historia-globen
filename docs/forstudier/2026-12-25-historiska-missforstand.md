# Förstudie: ett läge för historiska missförstånd (#4977)

**Datum:** 2026-12-25. **Status:** förslag, inget är byggt i appen. **Beställning:** DasKrokodil 2026-12-25: "Jag tänkte att det hade varit kul med något läge där man kan lära sig om historiska missförstånd tex att vikingarna inte hade horn, Napoleon var inte kort och det här om pestdoktorn osv. Så man kan ta fram en lista på exempel samt hitta en grafiskt snygg lösning."

## Kort svar

**Gör det, men i mindre skala: som en vy, inte som ett nytt läge på globen.** Innehållet finns redan till stor del. Appen har 19 källkontrollerade missuppfattningar på fem språk, bland dem vikingahjälmen och Napoleon. Det som saknas är en egen plats att hitta dem på och en bild som gör dem roliga.

**Rekommendation:** en vy, "Myten och källorna", med två delar:

1. **Jämförelsen.** Samma figur i två skepnader, myten till vänster och det källorna säger till höger.
2. **Samlingen.** Alla myter på ett ställe, under Meny.

Bygg den först bakom `?prova=missforstand` på dev med tre figurpar: vikingen, pestdoktorn och Napoleon. Fyll sedan på med nya myter från hela världen i små omgångar.

## Så ser det ut

Bilderna kommer från ett kasserat prov på grenen `claude/prov-4977-missforstand` (commit `71775d7`), som inte ska slås ihop.

| Bild | Vad den visar |
|---|---|
| [Pestdoktorn](https://github.com/DasKrokodil/historia-globen/blob/71775d791dcc538f9a88e633586f7273d1a8b6eb/prov-4977/1-pestdoktorn-dator.jpg) | Två hela figurer bredvid varandra: näbbmasken, ritad efter en bild från Rom 1656, och en läkare under digerdöden med örtpåse för näsan. |
| [Vikingen](https://github.com/DasKrokodil/historia-globen/blob/71775d791dcc538f9a88e633586f7273d1a8b6eb/prov-4977/2-vikingen-dator.jpg) | En delad figur. Man drar i strecket och hornen kommer och går. Appens vikingafigur används som den är. |
| [Napoleon](https://github.com/DasKrokodil/historia-globen/blob/71775d791dcc538f9a88e633586f7273d1a8b6eb/prov-4977/3-napoleon-dator.jpg) | Samma mått, "5 fot 2 tum", på två mätstockar: 157 cm i engelskt mått, 167–168 cm i franskt. |
| [Samlingen](https://github.com/DasKrokodil/historia-globen/blob/71775d791dcc538f9a88e633586f7273d1a8b6eb/prov-4977/4-samlingen-dator.jpg) | Korten i tidsordning med rättelsen som rubrik och myten i liten kursiv. |
| [Faktarutan, dator och mobil](https://github.com/DasKrokodil/historia-globen/blob/71775d791dcc538f9a88e633586f7273d1a8b6eb/prov-4977/5-faktarutan-dator-och-mobil.jpg) | Dagens ruta "Vanlig missuppfattning" får en bild som öppnar jämförelsen. |
| [Mobil, 400 px](https://github.com/DasKrokodil/historia-globen/blob/71775d791dcc538f9a88e633586f7273d1a8b6eb/prov-4977/6-mobil-400px-myten-kallorna-pestdoktorn-samlingen.jpg) | Myten, källorna, pestdoktorn och samlingen. |
| [Lager på globen](https://github.com/DasKrokodil/historia-globen/blob/71775d791dcc538f9a88e633586f7273d1a8b6eb/prov-4977/7-lager-pa-globen-avrads.jpg) | Alla myter samtidigt på globen. **Avråds.** |
| [Tyska, 400 px](https://github.com/DasKrokodil/historia-globen/blob/71775d791dcc538f9a88e633586f7273d1a8b6eb/prov-4977/8-tyska-mobil-400px.jpg) | Längre ord får plats utan sidrullning. |

Texterna i provet kommer från `data/missuppfattningar.json`. Pestdoktorns text är ett utkast som bara finns i provet.

## Vad som redan finns

| Del | I dag |
|---|---|
| `data/missuppfattningar.json` (#838) | 19 poster: vad många tror, vad källorna säger, var myten kom ifrån, källor och status. 17 har ett sant påstående (`trueClaim`), 2 har enklare text för yngre (`young`) |
| Faktarutan | Rutan "Vanlig missuppfattning" vid händelsen. 13 poster syns där, 6 saknar koppling till en händelse |
| Quizet | Frågetypen "Sant eller myt?" |
| Turer | "Hur vet vi det här?", "Det här har du hört. Stämmer det?" och "Vad vet vi egentligen?" |
| Figurer | 3D-figurer i gemensam stil, bara i provläget `?prova=figurer` |

Beslutet [2026-11-07](../beslut/2026-11-07-missuppfattningar-838.md) sade att en egen plats kommer först om rutan fungerar. Hur rutan används har inte mätts; din beställning är skälet att gå vidare nu. Frågan om tonen är redan avgjord: vi får skriva var en myt spreds, om källan säger det ([beslut](../beslut/2026-11-07-missuppfattningar-tonen-838.md)).

## Alternativen

| | A. Samling under Meny | B. Jämförelse med figurer | C. Bild i faktarutan | D. Lager på globen |
|---|---|---|---|---|
| Värde | Man hittar myterna | Man ser skillnaden direkt | Man snubblar över dem vid rätt händelse | Lågt |
| Passar tidsläget? | Ja, "Visa på globen" går till händelsen | Ja | Ja | **Nej.** Ett år styr allt. Räknat på dagens 19 poster syns högst 5 samtidigt, och visas alla på en gång står Napoleon på kartan år 793 |
| Fungerar utan figur? | Ja | Nej | Ja, som i dag | Ja, som anonyma frågetecken |
| Omdöme | **Ja** | **Ja** | **Ja** | **Nej** |

Ett eget läge som byter ut hela globen avråds också: det skulle konkurrera med turerna, och myterna är för få och för utspridda i tiden.

### Regler för bilden

UX-granskaren och läraren provade en första version. Det här ändrades därefter i provet, utom där det står annat:

- **Rättelsen är rubriken.** Myten står under, märkt "Många tror". Läraren stöder sig på [The Debunking Handbook 2020](https://skepticalscience.com/docs/DebunkingHandbook2020.pdf): fakta först, nämn myten en gång, förklara felet, sluta med fakta.
- **Myten visas aldrig ensam.** Skylten säger "Myten: stämmer inte", och en remsa av källsidan syns alltid.
- **Delad figur** när skillnaden syns på båda sidor om mitten (hornen). **Två hela figurer** när den inte gör det (Napoleon, pestdoktorn).
- **Rubriken lovar inte "verkligheten".** "Källorna" är ärligare, eftersom vi inte alltid vet.
- **Skillnaden bärs inte av färg.** Myten har ränder, kursiv och skylt.
- **Figur bara när skillnaden syns.** Quechua eller Truganini ska inte ha någon.
- **Inte löst i provet:** fokus läcker ut bakom rutan, figuren saknar textbeskrivning för skärmläsare, en myt går inte att länka till, och kort utan figur ser tomma ut. Bygget ska använda `<dialog>` och ge alla kort ett enkelt motiv.

## Listan: nya kandidater

Tre granskare (två historiker och en förhistoriker) har öppnat källorna 2026-12-25. Inget är skrivet ur minnet, så det finns inga utkast i `data/utkast/minne/`. Alla poster är **förslag**: källan öppnas igen när en post skrivs. "Stark" betyder minst två öppnade källor och att forskarna är överens om kärnan. "Duger" betyder en bra källa eller att något återstår att belägga. Händelser med `id` finns redan i appen.

### Omgång 1: väl belagda och syns direkt i bild

| Myten | Vad källorna säger | Hur den uppstod | Plats och år | Osäkert | Källor |
|---|---|---|---|---|---|
| **Pestdoktorer med näbbmask gick runt under digerdöden** (Europa) | Ingen mask 1347–1351; läkare höll örtpåsar för näsan. Äldsta säkra bilder är från Rom 1656 | Källorna säger inte hur den hamnade i digerdöden | `digerdoden` och Rom 1656 (beslutad ny händelse, #4964) | **Forskarna är oense** om masken användes i någon större omfattning. Läkarens dräkt i provet är en tolkning efter Chaucers diktade läkare | [Münster](https://www.uni-muenster.de/Religion-und-Politik/en/aktuelles/schwerpunkte/epidemien/03_Thema_Masken.shtml), [BS Historian](https://bshistorian.wordpress.com/2020/03/24/mask-of-the-plague-doctor/), [Mattie 2023](https://api.crossref.org/works/10.1163/26667711-bja10033) (sammanfattning), [Chaucer](https://www.gutenberg.org/cache/epub/2383/pg2383.txt) |
| **Antikens statyer var vita** (Medelhavet) | De var målade i starka färger; färgen har försvunnit | Statyerna grävdes fram utan färg, och 1700-talets Winckelmann hyllade det vita | `akropolis-perikles` | Exakta nyanser är tolkningar. Skriv inte "alla" | [Glyptoteket](https://www.trackingcolour.com/), [Smithsonian](https://www.smithsonianmag.com/arts-culture/true-colors-17888/) |
| **Terrakottaarmén var grå** (Kina) | Figurerna lackades och målades i starka färger | Källorna säger inte | `terrakottaarmen` | Vilka färger kräver en ny källa | [Liverpool](https://liverpoolmuseums.org.uk/stories/top-10-facts-about-terracotta-warriors), [Archaeology](https://archaeology.org/news/2014/08/01/140801-china-terracotta-army-painted-lacquer/) |
| **Polynesierna drev till öarna av en slump** (Oceanien) | De seglade med avsikt och navigerade efter stjärnor och dyningar. En datormodell 1973 uteslöt drift till Hawaii, Nya Zeeland och Rapa Nui | Heyerdahls Kon-Tiki 1947 och historikern Andrew Sharp | `polynesier-nar-hawaii` | Årtalen är omstridda, inte avsikten | [Smithsonian](https://www.smithsonianmag.com/smithsonian-institution/how-voyage-kon-tiki-misled-world-about-navigating-pacific-180952478/), [PBS](https://www.pbs.org/wayfinders/polynesian5.html) |
| **Pyramider finns bara i Egypten** (Afrika) | Kush i dagens Sudan byggde också pyramider, mindre och brantare, och fler än i Egypten | Källorna säger inte | `kungapyramiderna-i-nuri` | Antalen skiljer sig mellan källorna | [Unesco](https://whc.unesco.org/en/list/1336), [National Geographic](https://www.nationalgeographic.com/history/article/sudan-archaeology-pyramdis-kush-nubia) |
| **Ninjor bar alltid svart** (Japan) | De klädde ut sig, ofta till bönder, munkar eller köpmän | Den svarta dräkten tros komma från teatern | Iga; år och händelse saknas | Skriv inte "aldrig svart": en handbok nämner även svart | [Japans nationalbibliotek](https://ndl.go.jp/kaleido/e/entry/33/3.html), [Live Science](https://www.livescience.com/archaeology/what-did-ninjas-actually-wear) |
| **Pilgrimerna i Plymouth gick i svart och hade spännen på hatten** (Nordamerika) | Vardagskläderna hade många färger | Bilder från 1800-talet | `plymouth-colony-grundas-1620` | Källorna skiljer sig om svarta finkläder | [Plimoth](https://plimoth.org/for-students/homework-help/what-to-wear), [Mayflower History](http://mayflowerhistory.com/clothing) |
| **Newton fick äpplet i huvudet** (Europa) | Han berättade att han såg ett äpple falla, inget om huvudet | Källorna säger inte vem som lade till huvudet | `person-isaac-newton` | Berättelsen skrevs ned cirka 60 år senare | [Newton Project](https://www.newtonproject.ox.ac.uk/view/texts/normalized/OTHE00001), [OUP](https://blog.oup.com/2014/07/ten-myths-about-isaac-newton/) |

### Omgång 2: väl belagda, men bättre med karta, diagram eller bara text

| Myten | Vad källorna säger | Plats och år | Osäkert | Källor |
|---|---|---|---|---|
| **Spanska sjukan kom från Spanien** | Ursprunget är okänt. Spanien var neutralt och skrev öppet om sjukdomen | `spanska-sjukan` | Peka inte ut något annat land | [Trilla m.fl. 2008](https://doi.org/10.1086/590567) (sammanfattning), [History](https://www.history.com/articles/why-was-it-called-the-spanish-flu) |
| **Mayakalendern förutsade undergången 2012** | En cykel slutade och en ny började | 2012 | – | [Berkeley](https://multiverse.ssl.berkeley.edu/Calendar-in-the-Sky/Articles/the-science-of-2012), [National Geographic](https://www.nationalgeographic.com/culture/article/121207-maya-truly-did-not-predict-doomsday-apocalypse) |
| **Mayafolket försvann** (duger) | Städer övergavs, men mayafolken lever i dag | `mayastadernas-nedgang` | Behöver en andra källa | [Penn Museum](https://www.penn.museum/sites/expedition/?p=14022) |
| **Einstein var dålig i matematik** | Högsta betyg i algebra och geometri 1896 | `person-albert-einstein` | – | [Elemente der Mathematik](https://ems.press/content/serial-article-files/45159), [Einstein-Website](https://einstein-website.de/en/aarau) |
| **Medeltidens människor blev bara 30 år** | Många dog som barn. Den som fyllt 25 blev i snitt cirka 51 | England | Siffrorna gäller jordägare och har en enda källa | [Sapiens](https://www.sapiens.org/archaeology/life-expectancy-measure-misperception/), [Cambridge](https://www.campop.geog.cam.ac.uk/blog/2024/08/15/three-score-and-ten/) |
| **Stonehenge byggdes av druider** | Platsen var övergiven minst tusen år innan druiderna först omnämns | `stonehenge` | Dräkterna är inte belagda. Druider finns i dag: skämta inte | [English Heritage](https://www.english-heritage.org.uk/visit/places/stonehenge/history-and-stories/history/research/), [JSTOR Daily](https://daily.jstor.org/stonehenge-before-the-druids-long-long-before-the-druids) |
| **Vomitoriet var ett kräkrum** | Ordet betyder gångarna där publiken strömmade in | `colosseum-byggs` | – | [University of Queensland](https://hpi.uq.edu.au/node/1686), [History](https://www.history.com/news/vomitoriums-fact-or-fiction) |
| **Häxprocesserna var medeltida** (duger) | Värst var det cirka 1560–1630 | `hexavrattningen-i-lillhardal-1672` | Började i senmedeltiden | [The Conversation](https://theconversation.com/five-witchcraft-myths-debunked-by-an-expert-216028) |
| **Riddare lyftes upp på hästen med kran** (duger) | Inga belägg. Skämt i tidningen Punch på 1840-talet | `slaget-vid-crecy-1346` | Skriv inte att rustningen var lätt. Kan flyttas till omgång 1 med en källa till | [Woosnam-Savage](https://books.openedition.org/efr/28460) |
| **Stenåldersmänniskor bodde i grottor** (duger) | Grottor användes, men de flesta bodde troligen någon annanstans | `ohalo-ii-odlingsforsok` | Varierar med tid och plats | [English Heritage](https://www.english-heritage.org.uk/visit/inspire-me/blog/blog-posts/ask-expert-cavemen-actually-live-caves/), [Ohalo II](https://doi.org/10.1371/journal.pone.0131422) |
| **Människor levde samtidigt med dinosaurier** | Dinosaurierna, utom fåglarna, dog ut för 66 miljoner år sedan | Jordens läge | Posterna kan i dag bara höra till människans tid | [Natural History Museum](https://www.nhm.ac.uk/discover/when-did-dinosaurs-live.html) |

### Kräver extra varsamhet

Väl värda att ta med, men antropologen granskar dem först och ingen får en skämtsam figur.

| Myten | Vad källorna säger | Varför varsamt | Källor |
|---|---|---|---|
| **Alla ursprungsfolk i Nordamerika bar fjäderkrona** | Bara vissa folk på prärien, och rätten skulle förtjänas | Hedersbevis och levande tradition: museibild, aldrig en utklädd figur. Källa från ett präriefolk eller museum saknas än | [Native Languages](https://www.native-languages.org/headdresses.htm), [Encyclopedia.com](https://www.encyclopedia.com/fashion/encyclopedias-almanacs-transcripts-and-maps/headdresses-0) |
| **Afrika söder om Sahara saknade skrift** | Böcker skrevs i Timbuktu senast på 1300-talet; Kush och Etiopien hade egen skrift | Muntlig tradition får inte framstå som sämre. Att detta är en spridd myt behöver en källa | [Library of Congress](https://loc.gov/exhibits/mali/mali-overview.html), [Hamburg](https://www.csmc.uni-hamburg.de/timbuktu/manuscripts.html) |
| **Aztekerna trodde att Cortés var en gud** | Få belägg; skrevs 1552 av hans kaplan | Rättar en nedsättande bild. Skriv "få belägg", inte "falskt" | [JSTOR Daily](https://daily.jstor.org/the-mexica-didnt-believe-the-conquistadors-were-gods) |
| **Neandertalarna gick krumma** | De gick upprätt. Bilden kom från Boules rekonstruktion 1911 | Visuellt mycket stark, men dagens regler förbjuder krumma figurer (#1877). Kräver ditt ja | [Smithsonian](https://humanorigins.si.edu/evidence/human-fossils/fossils/la-chapelle-aux-saints), [Haeusler 2019](https://doi.org/10.1073/pnas.1820745116) (sammanfattning) |
| **Människan härstammar från schimpansen** | Vi delar en förfader; evolutionen är ett träd, ingen stege | En "marschrad" kan läsas som rangordning. Bara som träd | [Smithsonian](https://humanorigins.si.edu/education/frequently-asked-questions), [Berkeley](https://evolution.berkeley.edu/evolution-101/the-history-of-life-looking-at-the-patterns/trees-not-ladders/) |
| **Manhattan såldes för 24 dollar** | 60 gulden enligt ett brev 1626; lenape såg det troligen inte som ett köp | Får inte göra lenape lättlurade | [Avalon](https://avalon.law.yale.edu/17th_century/charter_015.asp), [New Yorks arkeologer](https://archaeology.cityofnewyork.us/collection/nyc-timeline/purchase-of-manhattan) |
| **Cook upptäckte Australien** | Människor bodde där. Janszoon landsteg 1606, enligt en händelse som redan finns i appen (dess källa är inte öppnad igen) | Aboriginerna först i texten, med källa från dem (saknas) | [New Netherland Institute](https://newnetherlandinstitute.org/content/discovering-australia-the-remarkable-fame-of-captain-cook/) |
| **Järnjungfrun var medeltida** | Inga belägg från medeltiden; spikarna sattes dit senare | Tortyr. Visa ingen människa i den | [Rothenburg](https://www.rothenburg.de/en/entdecken/museen/mittelalterliches-kriminalmuseum), [Medievalists](https://www.medievalists.net/2016/03/why-medieval-torture-devices-are-not-medieval/) |

### Där svaret är "vi vet inte" eller forskarna är oense

Beslutet från 2026-11-07 tar bara in sådant historiker är överens om. De här får vänta, om du inte vill ha en egen märkning "Forskarna är oense".

- **Rapa Nuis folk förstörde sin ö.** En genstudie från 2024 fann ingen kollaps, men andra forskare är skeptiska ([Köpenhamn](https://archaeology.ku.dk/news/easter-island-population-collapse-never-happened/), [Live Science](https://www.livescience.com/archaeology/easter-islands-population-never-collapsed-but-it-did-have-contact-with-native-americans-dna-study-suggests)).
- **Tummen ner betydde döden.** Ingen vet säkert åt vilket håll tummen vändes ([University of Chicago](https://penelope.uchicago.edu/encyclopaedia_romana/gladiators/polliceverso.html)).
- **Nero spelade medan Rom brann.** Fiolen fanns inte, men de antika källorna är oense om han sjöng ([Tacitus](https://en.wikisource.org/wiki/The_Annals_(Tacitus)/Book_15), [OUP](https://blog.oup.com/2021/01/nero-fiddled-trump-golfs-but-did-nero-really-fiddle-while-rome-burned/)). Roms brand år 64 saknas som händelse.

### Tas inte med

- **Kleopatra och hennes härkomst:** källan bär inget rakt svar, och en bild i två skepnader skulle handla om hudfärg.
- **Mammutarna och pyramiderna:** finns redan som fun fact och tur, och ingen källa visar att det är en spridd missuppfattning.
- **Zheng He i Amerika:** osäkert hur många som tror på det, och bara sammandrag av huvudkällan gick att läsa.

**Balans:** omgång 1 har tre myter från Europa och Medelhavet, två från Asien och en var från Afrika, Nordamerika och Oceanien. Sydamerika har redan Machu Picchu, quechua och El Dorado.

## Skolan

Bedömningarna är lärarens antaganden; inget är prövat med elever.

- **Åk 4–6:** vikingen, Napoleon, moai, Cheopspyramiden, Kinesiska muren, pastan och den platta jorden.
- **Åk 7–9 med lärare:** Truganini, Stora Zimbabwe, moriori och Salem.
- **Texterna är för långa.** Rättelsen är i snitt 81 ord. Elever behöver högst 40–50. Bara 2 av 19 poster har en enklare text.
- **Gissa först** är bra som frivilligt val, men frågan bör vara "Vilken bild stämmer bäst med fynden?". Är svaret alltid "myt" lär man sig mönstret.
- **Lektion:** passar källkritik och historiebruk. Frågan "Vem skapade bilden, när och varför?" är kärnan.

## Datamodellen

Den bär nästan allt. Ingen ny kategori, inget nytt lager och ingen ny tidslogik behövs.

| Behov | Räcker det som finns? |
|---|---|
| Samling, rubrik, text, ursprung, källor | Ja. `trueClaim` blir rubrik; det saknas på två poster |
| Plats och år | Ja, via `events` eller `year` och `location` |
| Händelser med en `myth`-markering | **Avråds.** En myt är ingen händelse, och en myt kan höra till flera. Avgjort 2026-11-07 |
| Vilka figurer som hör till en myt | **Nytt valfritt fält**, till exempel `compare`: figur för myten, figur för källorna, delad eller bredvid varandra, och en beskrivning av skillnaden på fem språk |
| Märkningen "Forskarna är oense" | **Nytt valfritt fält**, bara om du vill ha dem med |
| Myter i jordens läge | Inte i dag. Tas inte med nu |

Nya fält kräver ditt ja och en beslutsfil. Den skrivs i bygget, inte här.

## Kostnad

| Steg | Innehåll | Storlek |
|---|---|---|
| 1 | Vyn bakom `?prova=missforstand`: jämförelse, samling, bild i faktarutan, tre figurpar, pestdoktorn som ny post, texter på fem språk, beslutsfil, prov | En större pull request eller två mindre |
| 2 | Efter ditt prov: på för alla, länk till en enskild myt, kortare texter till eleverna | Två små |
| 3 | Nya myter, tre till fem i taget | En datapull request per omgång. Källarbetet på fem språk är den stora kostnaden |

**Laddning:** alla figurfiler tillsammans är cirka 340 kB komprimerat. Vyn ska därför bara hämta de figurer den visar; vikingen med sina byggdelar är cirka 20 kB. Det kräver att figurerna går att hämta en och en, vilket de inte gör i dag via `js/figurer.js`. Inget nytt beroende behövs.

## Risker

| Risk | Motåtgärd |
|---|---|
| Man minns myten, inte rättelsen | Rättelsen som rubrik, myten aldrig ensam, vyn slutar på källorna |
| En skärmbild av myten sprids som sanning | "Stämmer inte" inne i bilden och en remsa av källsidan alltid synlig |
| Vi blir för tvärsäkra | Granskningen hittade det redan hos vikingen: Osebergs bildväv visar hornhjälmar ([Nationalmuseet](https://en.natmus.dk/historical-knowledge/denmark/prehistoric-period-until-1050-ad/the-viking-age/weapons/helmets/)). Rättas i #4983 före bygget |
| Figuren läses som en rekonstruktion | Raden "Illustration, ingen rekonstruktion" står kvar |
| Napoleon är en verklig person, och krigarfigurerna får bara vara typer | Provet visar en stenfärgad figur utan ansiktsdrag. Kräver ditt ja |
| En grupp görs till åtlöje | Känsliga myter får ingen skämtsam figur och granskas av antropologen |
| Figurerna finns bara i provläget | Vyn kan släppas utan att figurerna på globen gör det |

## Vad som inte är provat

Riktig telefon, riktig skärmläsare, elever, och de spanska, franska och engelska vyerna. Flera museisidor gick inte att öppna från molnet (bland annat Metropolitan Museum, British Museum och Smithsonians NMAI) och räknas inte som källor.

## Vad som behövs av DasKrokodil

1. **Ska vyn "Myten och källorna" byggas bakom `?prova=missforstand`, med vikingen, pestdoktorn och Napoleon?** Förslag: ja. Det innefattar det nya datafältet för figurparen.
2. **Får Napoleon visas som en stenfärgad figur utan ansiktsdrag?** Förslag: ja.
3. **Ska omstridda frågor, som Rapa Nui, få vara med med märkningen "Forskarna är oense"?** Förslag: nej, inte i första versionen.
4. **Får en felaktig bild av neandertalaren visas bredvid den rätta?** Förslag: vänta tills vyn är provad.
