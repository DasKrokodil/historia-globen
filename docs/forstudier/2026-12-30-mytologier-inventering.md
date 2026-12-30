# Inventering: vilka mytologier ska Historia-globen ha med? (#5485, steg 1)

**Datum:** 2026-12-30. **Status:** underlag för beslut. Inget är byggt och ingen data är ändrad. **Beställning:** DasKrokodil 2026-12-30: "Ja, skapa inventeringen av mytologierna" ([#5485](https://github.com/DasKrokodil/historia-globen/issues/5485)).

## Sammanfattning

- **25 mytologier föreslås**, från alla bebodda världsdelar. Tjugo av dem finns redan med minst en händelse i temat Myter och gudaberättelser. **Fem saknas helt i temat:** slavisk, persisk, buddhistisk, akan (Västafrika) och inuitisk.
- **Själva berättelserna saknas nästan överallt.** Temat visar när texterna skrevs ned. Ingen av globens 4 712 händelser nämner Tor eller Oden i svensk rubrik eller sammanfattning, och Herakles finns bara som namnet på ett fyrtorn i Spanien.
- **Pilot: grekisk och nordisk, som du beställde.** Herakles är det bästa första spåret: hans arbeten har fritt läsbar text och platser som går att besöka. Tor och Ragnarök har lika bra text men färre platser, så det spåret blir kortare.
- **En invändning:** båda är europeiska. Bestäm därför redan nu vad som kommer direkt efter. Förslag: Osiris och Isis (Egypten) och sedan Rama (Indien).
- **Spåren kan byggas som vanliga turer**, utan ny datamodell. Ett eget lager med gudar på kartan är en större sak och kan vänta tills du har sett piloten.
- **Varje mytologi får tre delar:** en inledning med gudarna, berättelser att följa, och det som lever kvar i dag, till exempel att torsdag är Tors dag. Tjugo mytologier har redan minst ett sådant exempel med källa.
- **3D-figurer bara för religioner som inte längre har en obruten tradition**, till att börja med. För levande religioner föreslås bilder av verklig konst i stället. Det följer regeln från väsenprovet.

**Det du behöver besluta** står i [avsnitt 5](#5-förslag-till-daskrokodil): var gudarna ska stå på kartan, om spåren ska vara turer, 3D-figurerna, levande religioner och vad som kommer efter piloten. Redan beslutat 2026-12-30: varje mytologi får en egen startsida, efter piloten.

## 1. Översikt

**Så läser du tabellen.** "Lever" betyder att traditionen utövas i dag enligt en källa som är öppnad. Omfattning och ordning är mina bedömningar, inte uppgifter ur källor. Källorna står i avsnitt 2. Inramningen följer beslutet 2026-12-23.

| Ordning | Mytologi | Område | När den skrevs ned | Lever i dag? | Så ramas den in | Rimlig första version |
|---|---|---|---|---|---|---|
| **1** | Grekisk | Grekland, Medelhavet | Omkring 700 f.Kr. till 100-talet e.Kr. | Bruten, återupplivad på 1900-talet | "Enligt grekisk mytologi …" | 12 gudar, 12–15 episoder |
| **2** | Nordisk | Norden, Island | 1200-talet, efter kristnandet | Bruten, återupplivad på 1900-talet | "Enligt nordisk mytologi …" | 10 gudar, 10–12 episoder |
| **3** | Egyptisk | Egypten, Nubien | Från omkring 2350 f.Kr. | Inte kontrollerat | "Enligt egyptisk mytologi …" | 10 gudar, 8 episoder |
| **4** | Hinduisk | Indien, Sydostasien | Muntligt från omkring 1500 f.Kr., epos till omkring 300 e.Kr. | Ja, omkring 1,17 miljarder | "I hinduisk tradition berättas …" | 8 gudar, 10 episoder |
| **5** | Mesopotamisk | Irak | Från omkring 2100 f.Kr. | Inte kontrollerat | "Enligt mesopotamisk mytologi …" | 8 gudar, 8 episoder |
| **6** | Hawaiisk | Hawaii | 1700- och 1800-talen | Ja | "I hawaiisk tradition berättas …" | 5 gestalter, 6 episoder |
| **7** | Japansk (shinto) | Japan | 712 och 720 | Ja | "I japansk tradition berättas …" | 6 gudar, 6 episoder |
| **8** | Maya (k'iche') | Guatemala, Mexiko | Omkring 1550 | Ja | "I k'iche'-folkets tradition berättas …" | 6 gestalter, 6 episoder |
| **9** | Yoruba | Nigeria, Benin, Amerika | Från 1800-talet, i de texter som är funna | Ja | "I yorubas tradition berättas …" | 6 gudar, 5 episoder |
| **10** | Aztekisk (mexica) | Mexiko | 1545–1590 | Inte kontrollerat | "Enligt aztekisk mytologi …" (ditt beslut) | 6 gudar, 5 episoder |
| **11** | Romersk | Italien | Sista århundradet f.Kr. till omkring 8 e.Kr. | Inte kontrollerat | "Enligt romersk mytologi …" | 5 gudar, 5 episoder |
| **12** | Keltisk (irländsk, walesisk) | Irland, Wales | 1100–1300-talen | Inte kontrollerat | "I medeltida irländska berättelser …" | 8 gestalter, 8 episoder |
| **13** | Finsk och karelsk | Finland, Karelen | 1551, samlad 1835 och 1849 | Inte kontrollerat | "I Kalevala berättas …" | 6 gestalter, 6 episoder |
| **14** | Persisk | Iran | Avesta 224–651, Shahnameh 977–1010 | Zoroastrismen lever | "I Shahnameh berättar Ferdowsi …" | 6 gestalter, 6 episoder |
| **15** | Buddhistisk | Nepal, Indien, Java | Omkring 400-talet f.Kr. till 400 e.Kr. | Ja | "I buddhistisk tradition berättas …" | 8 episoder |
| **16** | Inka och Anderna | Peru, Bolivia | 1572 och omkring 1608 | Berättelserna påverkar livet i Peru i dag | "I andinsk tradition berättas …" | 5 gudar, 5 episoder |
| **17** | Kinesisk | Kina | 300-talet f.Kr. till 1500-talet | Inte kontrollerat | "I kinesisk tradition berättas …" | 8 gestalter, 7 episoder |
| **18** | Akan | Ghana, Elfenbenskusten | 1900-talet, i de texter som är funna | Ja, av en del | "I akanfolkets berättelser …" | 3 gestalter, 4 episoder |
| **19** | Maorisk | Nya Zeeland | 1849–1855 | Ja, i delar | "I maorisk tradition berättas …" | 6 gudar, 5 episoder |
| **20** | Koreansk | Korea | 1280-talet | Ja, i delar | "I koreansk tradition berättas …" | 4 gestalter, 3 episoder |
| **21** | Inuitisk | Grönland, Kanada | 1800- och 1900-talen | Ja | "I inuitisk tradition berättas …" | 3 gestalter, 4 episoder |
| **22** | Nordamerikanska urfolk | USA, Kanada | Från 1800-talet | Ja, folk för folk | Folkets namn: "I navajofolkets tradition …" | 3 folk, 2–3 episoder var |
| **23** | Södra Afrika (san, zulu) | Sydafrika, Botswana | 1868–1911 | Ja, i delar | Folkets namn: "I ǀxamfolkets berättelser …" | 2 folk, 2–3 episoder var |
| **24** | Slavisk | Östeuropa, norra Tyskland | 1000–1200-talen, av kristna | Bruten, återupplivad på 1900-talet | "Enligt medeltida krönikor …" | 4 gudar, 3 platser |
| **25** | Aboriginsk | Australien | Från 1890-talet | Ja | Folkets namn, aldrig "aboriginerna tror" | 2–3 berättelser |

### Skälen till ordningen

1. **Piloten (1–2):** din beställning, bra fri text och känt i skolan.
2. **Direkt efter (3–6):** starka spår med verkliga platser i fyra andra delar av världen. Egyptisk kommer först eftersom Osiris har både öppen text och tempel.
3. **Mitten (7–18):** god text eller goda platser, men någon del kräver mer arbete: en levande religion, en dålig översättning eller få belagda platser.
4. **Sist (19–25):** antingen är materialet känsligt eller så finns det nästan inga berättelser kvar. Att de står sist betyder inte att de är mindre viktiga. De kräver mer läsning innan något skrivs.

### Tillagt, delat och struket

- **Tillagt:** buddhistisk och inuitisk. **Delat:** hawaiisk och maorisk (skilda folk och källor), yoruba och akan (skilda folk).
- **Samisk tas inte med i listan nu.** Den har redan ett kort i religionslagret, och jag har inte öppnat någon ny källa om den.
- **Ainu, sacha (olonkho) och Kush** har var sin händelse i temat och ligger kvar där. **Filippinsk** är en kandidat för senare: samlingar finns hos [Project Gutenberg](https://www.gutenberg.org/ebooks/10771), men [översiktsartikeln](https://en.wikipedia.org/wiki/Mythology_of_the_Philippines) har varningar om sina källor.
- **Kristendom, islam och judendom** är inte med. De finns i religionslagret, och ordet mytologi skulle uppfattas som ett ställningstagande. Muhammed avbildas aldrig (beslut 2026-12-23).

## 2. Mytologi för mytologi

**Om licenserna.** Vi skriver alltid egna texter, så översättningarna behövs bara för att läsa källan.

- Project Gutenberg anger bara att en bok är fri **i USA**. I Sverige gäller upphovsrätten till och med det sjuttionde året efter upphovspersonens död ([upphovsrättslagen, 43 §](https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-1960729-om-upphovsratt-till-litterara-och_sfs-1960-729/)).
- **"Fri"** nedan betyder därför: översättaren dog senast 1955, enligt årtalen hos Project Gutenberg eller en annan öppnad sida. Undantagen står utskrivna.
- Gamla översättningar är fria men ofta föråldrade. Årtal och tolkningar behöver en nyare källa bredvid.

**Om platserna.** En plats står bara med om en öppnad källa knyter den till berättelsen, kulten eller texten. *Att kontrollera* betyder att platsen är en idé som ännu saknar öppnad källa. Asgård, Hades och liknande platser får aldrig en punkt.

### 1. Grekisk

- **Huvudkällor:** Homeros, Hesiodos, de homeriska hymnerna och [Apollodoros Bibliotek](https://en.wikipedia.org/wiki/Bibliotheca_%28Pseudo-Apollodorus%29) (vanligen daterat till första eller andra århundradet e.Kr.).
- **Att läsa fritt:** [Hesiodos och hymnerna](https://www.gutenberg.org/ebooks/348), [Odysséen](https://www.gutenberg.org/ebooks/1727), [Iliaden](https://www.gutenberg.org/ebooks/3059), [Argonautika](https://www.gutenberg.org/ebooks/830) och Apollodoros [bok 1](https://www.theoi.com/Text/Apollodorus1.html) och [bok 2](https://www.theoi.com/Text/Apollodorus2.html) hos Theoi. Alla fria.
- **I dag:** [en nutida rörelse](https://en.wikipedia.org/wiki/Hellenism_%28modern_religion%29) dyrkar gudarna. Den erkändes i Grekland 2017. De flesta historiker ser den som en modern rekonstruktion.
- **Risker:** våld och övergrepp i många berättelser. Flera versioner av samma berättelse. Nyare populärkultur blandas lätt in.

| Spår | Belagda platser |
|---|---|
| **Herakles tolv arbeten** | Se [avsnitt 5](#förslag-på-herakles-spåret): [Tiryns](https://en.wikipedia.org/wiki/Tiryns), [Nemea](https://en.wikipedia.org/wiki/Nemea), [Lerna](https://en.wikipedia.org/wiki/Lerna), [Stymfaliska sjön](https://en.wikipedia.org/wiki/Lake_Stymphalia), [Olympia](https://whc.unesco.org/en/list/517) med flera |
| **Demeter och Persefone** | [Eleusis](https://en.wikipedia.org/wiki/Eleusinian_Mysteries), där mysterierna hölls |
| **Apollon och ormen Python** | [Delfi](https://whc.unesco.org/en/list/393), där berättelsen utspelar sig enligt Unesco |
| **Zeus och titanerna** | Askra, där Hesiodos diktade (finns i datan); [Olympia](https://whc.unesco.org/en/list/517), kultplats för Zeus från 900-talet f.Kr. |
| **Jason och argonauterna** | Iolkos och Kolchis nämns i texten; lägena är *att kontrollera* |
| **Odysseus hemfärd** | Ithaka. De flesta andra ställen är omstridda eller påhittade, så spåret passar sämre på en karta |

### 2. Nordisk

- **Huvudkällor:** [den poetiska Eddan](https://en.wikipedia.org/wiki/Poetic_Edda), bevarad främst i Codex Regius från 1200-talet, och Snorres Edda från omkring 1220 (finns i datan).
- **Att läsa fritt:** på svenska [Erik Brates översättning från 1913](https://sv.wikisource.org/wiki/Eddan) ([Brate](https://sv.wikipedia.org/wiki/Erik_Brate) dog 1924). På engelska [Bellows](https://www.gutenberg.org/ebooks/73533), [Thorpe och Blackwell](https://www.gutenberg.org/ebooks/14726) och [Snorres Edda av Anderson](https://www.gutenberg.org/ebooks/18947). Alla fria.
- **I dag:** [en återupplivad religion](https://en.wikipedia.org/wiki/Heathenry_%28new_religious_movement%29), på Island kallad Ásatrú. Den har redan ett eget kort (`asatru-nutida`).
- **Risker:** allt utförligt skrevs ned av kristna efter vikingatiden. Kortet i religionslagret säger det redan, och spåret måste också göra det. Om symbolerna används politiskt i dag är inte undersökt här.

| Spår | Belagda platser |
|---|---|
| **Tor får tillbaka hammaren** (Trymskvädet) | Texten har ingen verklig plats. Möjliga stopp: [Kvinnebyamuletten](https://en.wikipedia.org/wiki/Mj%C3%B6lnir) från Öland, 1000-talet, som åkallar Tor och hammaren, och Reykholt, där Snorre bodde |
| **Tor fiskar Midgårdsormen** (Hymeskvädet) | [Altunastenen](https://en.wikipedia.org/wiki/Altuna_Runestone) i Uppland visar just den episoden |
| **Ragnarök** | [Gosforthkorset](https://en.wikipedia.org/wiki/Gosforth_Cross) i Cumbria, 900-talet, och [Torvalds kors](https://en.wikipedia.org/wiki/Thorwald%27s_Cross) i Andreas på Isle of Man. Båda är tolkningar av bilder |
| **Balders död** | [Gosforthkorset](https://en.wikipedia.org/wiki/Gosforth_Cross), som en del forskare tolkar så |
| **Gudarna i Uppsala** | [Gamla Uppsala](https://en.wikipedia.org/wiki/Temple_at_Uppsala). Adam av Bremen beskriver ett tempel, men forskare är oense om hur mycket som stämmer |
| **Sigurd och draken** | [Sigurdsristningarna](https://en.wikipedia.org/wiki/Ramsund_carving) i Sverige |

### 3. Egyptisk

- **Huvudkällor:** pyramidtexterna (finns i datan), tempelinskrifter och Plutarchos, som berättar om Osiris på grekiska.
- **Att läsa fritt:** [Budge, Legends of the Gods](https://www.gutenberg.org/ebooks/9411) med Osiris, Horus av Edfu och Ra, och [Budge, The Book of the Dead](https://www.gutenberg.org/ebooks/7145). Båda fria men gamla; de behöver en nyare källa bredvid.
- **Risker:** den enda sammanhängande versionen av Osiris är [grekisk, av Plutarchos](https://en.wikipedia.org/wiki/Osiris_myth), och den skiljer sig från de egyptiska källorna. Människor med djurhuvud blir lätt tecknade serier.

| Spår | Belagda platser |
|---|---|
| **Osiris, Isis och Horus** | [Abydos](https://en.wikipedia.org/wiki/Abydos,_Egypt), centrum för kulten, och [Isistemplet på Philae](https://whc.unesco.org/en/list/88) |
| **Horus mot Set** | [Edfu](https://en.wikipedia.org/wiki/Temple_of_Edfu), byggt 237–57 f.Kr. Texten finns i [Budge](https://www.gutenberg.org/ebooks/9411) |
| **Hathor reser till Horus** | [Edfu och Dendera](https://en.wikipedia.org/wiki/Temple_of_Edfu), en årlig fest |
| **Ra och ormen Apep** | [Texten finns](https://www.gutenberg.org/ebooks/9411), platsen är *att kontrollera* |
| **Sju års svält och Khnum** | [Svältstelen](https://www.gutenberg.org/ebooks/9411) vid Elefantine och den första katarakten |

### 4. Hinduisk

- **Huvudkällor:** Rigveda och Mahabharata (finns i datan), [Ramayana](https://en.wikipedia.org/wiki/Ramayana) (muntligt troligen 700–400-talen f.Kr., med tillägg till 200-talet e.Kr.) och [Vishnu Purana](https://en.wikipedia.org/wiki/Vishnu_Purana), vars ålder är mycket omstridd.
- **Att läsa fritt:** [Ramayana av Griffith](https://www.gutenberg.org/ebooks/24869), [Vishnu Purana av Dutt](https://www.gutenberg.org/ebooks/66208) och på svenska [Bhagavad-Gita av Runeberg](https://www.gutenberg.org/ebooks/48854). [Mahabharata av Ganguli](https://www.gutenberg.org/ebooks/15475) är fri i USA; översättarens dödsår anges inte.
- **I dag:** [omkring 1,17 miljarder](https://en.wikipedia.org/wiki/Hinduism) människor. [Ramlila](https://ich.unesco.org/en/RL/ramlila-the-traditional-performance-of-the-ramayana-00110), spelet om Rama, uppförs varje höst i norra Indien.
- **Risker:** gudarna dyrkas i dag. Platsen i Mathura är [omtvistad mellan hinduer och muslimer](https://en.wikipedia.org/wiki/Krishna_Janmasthan_Temple_Complex), även i domstol; om Ayodhya är omtvistad är inte kontrollerat här. Skriv "enligt traditionen", aldrig "här föddes".

| Spår | Belagda platser |
|---|---|
| **Rama och Sita** | Ayodhya (finns i datan), [Hampi](https://en.wikipedia.org/wiki/Hampi), [Rameswaram](https://en.wikipedia.org/wiki/Rameswaram) och reliefen i [Prambanan](https://en.wikipedia.org/wiki/Prambanan) på Java |
| **Hanuman** | [Hampi](https://en.wikipedia.org/wiki/Hampi), som förknippas med apornas rike, och [Rameswaram](https://en.wikipedia.org/wiki/Rameswaram) |
| **Krishnas liv** | [Mathura](https://en.wikipedia.org/wiki/Krishna_Janmasthan_Temple_Complex), som traditionen räknar som födelseort, och [Prambanan](https://en.wikipedia.org/wiki/Prambanan) |
| **Pandavas och Kauravas** | Kurukshetra nämns i [texten](https://www.gutenberg.org/ebooks/15475); läget är *att kontrollera* |
| **Vishnus gestalter** | [Texten finns](https://www.gutenberg.org/ebooks/66208); Angkor Wat finns i datan |

### 5. Mesopotamisk

- **Huvudkällor:** [Gilgamesheposet](https://en.wikipedia.org/wiki/Epic_of_Gilgamesh) (sumeriska dikter, kanske från omkring 2100 f.Kr., och en yngre version som hittades i Nineve) och Enuma Elish (finns i datan).
- **Att läsa fritt:** [ETCSL i Oxford](https://etcsl.orinst.ox.ac.uk/) har sumeriska berättelser i engelsk översättning, bland annat [Inannas färd till underjorden](https://etcsl.orinst.ox.ac.uk/cgi-bin/etcsl.cgi?text=t.1.4.1). De går att läsa; licensen hittade jag inte. [Jastrow och Clay](https://www.gutenberg.org/ebooks/11000) är fri men innehåller bara delar av Gilgamesh. [Mackenzie](https://www.gutenberg.org/ebooks/16653) är en fri återberättelse.
- **Risker:** texterna är skadade och har luckor. Likheten med Noa bör beskrivas utan att ta ställning.

| Spår | Belagda platser |
|---|---|
| **Gilgamesh och Enkidu** | [Uruk](https://en.wikipedia.org/wiki/Uruk), hans stad, och Nineve, där den yngre versionen hittades |
| **Inanna går till underjorden** | [Eannatemplet i Uruk](https://en.wikipedia.org/wiki/Uruk), som gudinnan lämnar i texten |
| **Marduk och Tiamat** | [Nyårsfesten akitu](https://en.wikipedia.org/wiki/Akitu) i Babylon; Assur finns i datan |
| **Enki och det söta vattnet** | [Eridu](https://en.wikipedia.org/wiki/Eridu), hans stad |

### 6. Hawaiisk

- **Huvudkällor:** Kumulipo (finns i datan) och samlingar från 1800- och 1900-talen.
- **Att läsa fritt:** [Westervelt om Māui och Hina](https://www.gutenberg.org/ebooks/32601), [Emerson om Pele och Hiʻiaka](https://www.gutenberg.org/ebooks/60279) och [kung Kalākauas samling](https://www.gutenberg.org/ebooks/56597). Alla fria.
- **I dag:** [religiös praktik](https://en.wikipedia.org/wiki/Hawaiian_religion) är skyddad i amerikansk lag, och [många på Hawaii](https://en.wikipedia.org/wiki/Pele_%28deity%29) förknippar Kīlauea med Pele.
- **Risker:** böckerna är skrivna för amerikanska läsare. Kalākauas bok kallar till exempel de troende "superstitious". Vulkanen är ett heligt område.

| Spår | Belagda platser |
|---|---|
| **Pele och Hiʻiaka** | [Kīlauea och Halemaʻumaʻu](https://en.wikipedia.org/wiki/Pele_%28deity%29) på Hawaii; Haʻena på Kauai nämns i [texten](https://www.gutenberg.org/ebooks/60279) |
| **Hina och Māui i Hilo** | [Rainbow Falls och floden Wailuku](https://www.gutenberg.org/ebooks/32601) |
| **Māui fångar solen** | [Haleakalā](https://en.wikipedia.org/wiki/Haleakal%C4%81) på ön Maui |
| **Māui över Stilla havet** | [Samma gestalt](https://en.wikipedia.org/wiki/M%C4%81ui_%28mythology%29) i många öfolks berättelser; Hawaii och Nya Zeeland först |

### 7. Japansk (shinto)

- **Huvudkällor:** Kojiki från 712 (finns i datan) och [Nihon Shoki](https://en.wikipedia.org/wiki/Nihon_Shoki) från 720.
- **Att läsa fritt:** [Kojiki av Chamberlain, 1882](https://en.wikisource.org/wiki/Kojiki_%28Chamberlain,_1882%29), och [Nihongi av Aston, 1896](https://en.wikisource.org/wiki/Nihongi:_Chronicles_of_Japan_from_the_Earliest_Times_to_A.D._697), märkt som fri hos Wikisource. [Davis, Myths & Legends of Japan](https://www.gutenberg.org/ebooks/45723) blir fri i Sverige den 1 januari 2027.
- **I dag:** [över 80 procent](https://en.wikipedia.org/wiki/Shinto) deltar i shintobruk enligt statistiken, men få kallar sig shintoister.
- **Risker:** böckerna skrevs för kejsarhovet och ger kejsarätten ett gudomligt ursprung. Det måste sägas.

| Spår | Belagda platser |
|---|---|
| **Amaterasu i grottan** | [Takachiho](https://en.wikipedia.org/wiki/Takachiho,_Miyazaki), enligt traditionen, och [Ise](https://en.wikipedia.org/wiki/Ise_Grand_Shrine), där hon dyrkas |
| **Ōkuninushi lämnar över landet** | [Izumo-taisha](https://en.wikipedia.org/wiki/Izumo-taisha) |
| **Ninigi stiger ned** | [Takachiho](https://en.wikipedia.org/wiki/Takachiho,_Miyazaki) |
| **Izanagi och Izanami** | Nara, där Kojiki skrevs (finns i datan) |

### 8. Maya (k'iche')

- **Huvudkällor:** [Popol Vuh](https://en.wikipedia.org/wiki/Popol_Vuh), nedtecknad omkring 1550 och bevarad i en avskrift från 1700-talets början (finns i datan).
- **Att läsa fritt:** [Spences bok från 1908](https://www.gutenberg.org/ebooks/56550) är fri, men en genomgång och inte en översättning. Allen Christensons översättning ligger på [Mesoweb](https://www.mesoweb.com/publications/Christenson/index.html); sidan gick inte att läsa härifrån, så villkoren är inte kontrollerade.
- **I dag:** [mayafolkens religion](https://en.wikipedia.org/wiki/Maya_religion) lever, sammanvävd med katolicismen.
- **Risker:** säg k'iche' när källan gör det. Boken gäller inte alla mayafolk. Texten skrevs ned efter erövringen.

| Spår | Belagda platser |
|---|---|
| **Hjältetvillingarna i Xibalba** | [San Bartolo](https://en.wikipedia.org/wiki/San_Bartolo_%28Maya_site%29): väggmålningar från omkring 100 f.Kr. som liknar berättelsen. Chichicastenango finns i datan |
| **Människan skapas av majs** | [San Bartolo](https://en.wikipedia.org/wiki/San_Bartolo_%28Maya_site%29), där majsguden är målad |
| **De tidigare människorna** | [Texten](https://en.wikipedia.org/wiki/Popol_Vuh) om människor av lera och trä; plats Chichicastenango |

### 9. Yoruba

- **Huvudkällor:** muntlig tradition. [Översikt](https://en.wikipedia.org/wiki/Yoruba_religion) och [Ellis bok från 1894](https://archive.org/details/b21781370) (hittad i sökning och märkt som fri, men inte läst). Ifá finns i datan.
- **I dag:** lever i Västafrika och i [flera religioner i Amerika](https://en.wikipedia.org/wiki/Shango), till exempel candomblé och santería.
- **Risker:** Ellis bok är en kolonial skildring av gudarna. En del kunskap är inte öppen; kortet i religionslagret är märkt "bara öppna källor".

| Spår | Belagda platser |
|---|---|
| **Oshun och staden Osogbo** | [Den heliga lunden i Osogbo](https://whc.unesco.org/en/list/1118) (finns i datan) |
| **Shango, kungen som blev åskgud** | [Oyo](https://en.wikipedia.org/wiki/Shango). Exakt läge för gamla Oyo är *att kontrollera* |
| **Oduduwa och Ife** | [Ile-Ife](https://en.wikipedia.org/wiki/Yoruba_religion) (finns i datan) |
| **Gudarna korsar Atlanten** | [Candomblé i Brasilien](https://en.wikipedia.org/wiki/Shango); belagd stad är *att kontrollera* |

### 10. Aztekisk (mexica)

- **Huvudkällor:** [Florentinska kodexen](https://en.wikipedia.org/wiki/Florentine_Codex), som Bernardino de Sahagún arbetade med från 1545 till 1590 tillsammans med nahuatltalande medarbetare.
- **Att läsa fritt:** [Getty](https://florentinecodex.getty.edu/) visar hela kodexen; villkoren för texten gick inte att läsa härifrån. [Brinton](https://www.gutenberg.org/ebooks/11029) och [Spence](https://www.gutenberg.org/ebooks/53080) är fria återberättelser.
- **Risker:** nedtecknad under kolonial ledning. Människooffer drar lätt all uppmärksamhet. Beslutet 2026-12-23 använder "Enligt aztekisk mytologi". Kontrollera om nahuafolk i dag har levande berättelser innan spåret skrivs.

| Spår | Belagda platser |
|---|---|
| **Huitzilopochtli och Coyolxauhqui** | [Templo Mayor](https://en.wikipedia.org/wiki/Coyolxauhqui_Stone) i Mexico City, där stenen hittades 1978 |
| **Den femte solen** | [Teotihuacan](https://en.wikipedia.org/wiki/Teotihuacan), där nahuafolkens skapelseberättelser utspelar sig; solstenen finns i datan |
| **Quetzalcoatl** | [Cholula](https://en.wikipedia.org/wiki/Great_Pyramid_of_Cholula); Tula nämns i [Brinton](https://www.gutenberg.org/ebooks/11029) |

### 11. Romersk

- **Huvudkällor:** Vergilius och Ovidius (Metamorfoser finns i datan).
- **Att läsa fritt:** [Aeneiden av Mackail](https://www.gutenberg.org/ebooks/22456), [Aeneiden av Dryden](https://www.gutenberg.org/ebooks/228) och [Metamorfoser bok 1–7](https://www.gutenberg.org/ebooks/21765) och [8–15 av Riley](https://www.gutenberg.org/ebooks/26073). Alla fria.
- **Risker:** upprepar den grekiska om den bygger på Ovidius. Börja med det som är eget för Rom: Aeneas och Romulus.

| Spår | Belagda platser |
|---|---|
| **Aeneas väg till Italien** | [Cumae](https://en.wikipedia.org/wiki/Cumae) och sjön Avernus, [Lavinium](https://en.wikipedia.org/wiki/Lavinium); Karthago nämns i [texten](https://www.gutenberg.org/ebooks/228) |
| **Romulus och Remus** | [Lupercal](https://en.wikipedia.org/wiki/Lupercal) vid Palatinen i Rom. Den exakta grottan är osäker |
| **Sibyllan i Cumae** | [Cumae](https://en.wikipedia.org/wiki/Cumae) |

### 12. Keltisk (irländsk och walesisk)

- **Huvudkällor:** medeltida handskrifter. Lebor na hUidre finns i datan. För Wales [Mabinogion](https://en.wikipedia.org/wiki/Mabinogion), sammanställd på 1100–1200-talen, och [Rhydderchs vita bok](https://en.wikipedia.org/wiki/White_Book_of_Rhydderch) från omkring 1350.
- **Att läsa fritt:** [Táin av Dunn](https://www.gutenberg.org/ebooks/16464), [Lady Gregorys Gods and Fighting Men](https://www.gutenberg.org/ebooks/14465) (återberättelse) och [Mabinogion av Charlotte Guest (Schreiber)](https://www.gutenberg.org/ebooks/5160). Alla fria.
- **Risker:** skrevs ned av kristna. "Keltisk" är ett samlingsnamn; säg irländsk eller walesisk.

| Spår | Belagda platser |
|---|---|
| **Boskapsrovet i Cooley** (Táin) | [Rathcroghan](https://en.wikipedia.org/wiki/Rathcroghan), där berättelsen börjar och slutar, och [Emain Macha](https://en.wikipedia.org/wiki/Navan_Fort) |
| **Tuatha Dé Danann** | [Tara](https://en.wikipedia.org/wiki/Hill_of_Tara) och [Newgrange](https://en.wikipedia.org/wiki/Newgrange) |
| **Branwen** | [Harlech](https://en.wikipedia.org/wiki/Harlech_Castle) i Wales |
| **Lirs barn** | [Texten finns](https://www.gutenberg.org/ebooks/14465); platserna är *att kontrollera* |

### 13. Finsk och karelsk

- **Huvudkällor:** [Kalevala](https://en.wikipedia.org/wiki/Kalevala) (1835 och 1849, finns i datan). Den äldsta listan över gudar är [Agricolas förord från 1551](https://snl.no/finsk_mytologi).
- **Att läsa fritt:** på svenska [Kalevala av Castrén](https://www.gutenberg.org/ebooks/56421). På engelska [Kirby](https://www.gutenberg.org/ebooks/25953) och [Crawford](https://www.gutenberg.org/ebooks/5186). Alla fria.
- **Risker:** Kalevala är Lönnrots sammansatta verk, inte en gammal text rakt av. Sångarna, till exempel [Arhippa Perttunen](https://en.wikipedia.org/wiki/Arhippa_Perttunen), ska nämnas.

| Spår | Belagda platser |
|---|---|
| **Sampo smids och rövas** | Kajana, där Lönnrot arbetade (finns i datan). Sångarnas byar är *att kontrollera* |
| **Lemminkäinen och Tuonelas flod** | Samma |
| **Kullervo** | Samma |

Kalevala har starka berättelser men få verkliga platser. Den passar bättre som ett spår om **hur** sångerna samlades in än som en resa på kartan.

### 14. Persisk

- **Huvudkällor:** [Shahnameh](https://en.wikipedia.org/wiki/Shahnameh), som Ferdowsi skrev mellan omkring 977 och 1010, och [Avesta](https://en.wikipedia.org/wiki/Avesta), zoroastrismens heliga texter.
- **Att läsa fritt:** [The Story of Rustem](https://www.gutenberg.org/ebooks/57827) är en återberättelse, fri i USA; författarens dödsår anges inte. [Warners översättning](https://en.wikisource.org/wiki/Shah_Nameh) håller på att skrivas av hos Wikisource. [Avesta.org](https://www.avesta.org/) samlar de zoroastriska texterna.
- **I dag:** [zoroastrismen](https://en.wikipedia.org/wiki/Zoroastrianism) är en liten, levande religion, framför allt i Indien och Iran. Håll isär dikten och religionen.
- **Risker:** eposet räknas som nationalepos. Undvik att göra det till ett enda lands.

| Spår | Belagda platser |
|---|---|
| **Zahhak och Fereydun** | [Damavand](https://en.wikipedia.org/wiki/Mount_Damavand) |
| **Zal, Simorg och Rostam** | Alborzbergen (Simorg finns i väsenprovet); Sistan nämns i [texten](https://www.gutenberg.org/ebooks/57827) |
| **Ferdowsi skriver ned berättelserna** | [Tus](https://en.wikipedia.org/wiki/Tomb_of_Ferdowsi) |

### 15. Buddhistisk

- **Huvudkällor:** [jatakaberättelserna](https://en.wikipedia.org/wiki/Jataka_tales) om Buddhas tidigare liv, daterade från omkring 400-talet f.Kr. till 400 e.Kr.
- **Att läsa fritt:** [Buddhist Birth Stories av Rhys Davids](https://www.gutenberg.org/ebooks/51880). Fri.
- **Risker:** berättelsen om Buddhas liv är både historia och tro. Kalla den inte myt i rubriken. Unesco anger 623 f.Kr. som födelseår; kontrollera det mot andra källor före användning.

| Spår | Belagda platser |
|---|---|
| **Buddhas liv** | [Lumbini](https://whc.unesco.org/en/list/666) (Ashokas pelare finns i datan) och [Bodh Gaya](https://whc.unesco.org/en/list/1056). Fler platser är *att kontrollera* |
| **Jatakaberättelser i sten** | [Sanchi och Bharhut](https://en.wikipedia.org/wiki/Jataka_tales) |
| **Borobudur** | [Borobudur](https://whc.unesco.org/en/list/592) på Java (finns i datan). Vilka berättelser relieferna visar är *att kontrollera* |

### 16. Inka och Anderna

- **Huvudkällor:** Huarochirí-manuskriptet på quechua (finns i datan) och spanska krönikor.
- **Att läsa fritt:** [Sarmiento de Gamboa, 1572, i Markhams översättning](https://www.gutenberg.org/ebooks/20218). Fri.
- **I dag:** [berättelserna](https://en.wikipedia.org/wiki/Inca_mythology) påverkar fortfarande livet i Peru.
- **Risker:** boken kom till under den spanske vicekungen, som samlade rapporter för att visa att inkahärskarna hade tagit makten med orätt. Det måste stå i spåret. Huarochirí-texten ger ett bättre inifrånperspektiv.

| Spår | Belagda platser |
|---|---|
| **Viracocha skapar världen** | [Titicacasjön och Tiwanaku](https://en.wikipedia.org/wiki/Tiwanaku) |
| **Manco Cápac grundar Cuzco** | [Isla del Sol](https://en.wikipedia.org/wiki/Isla_del_Sol) och Cuzco |
| **Bröderna Ayar** | [Paqariq Tampu](https://en.wikipedia.org/wiki/Paqariq_Tampu), även i [Sarmiento](https://www.gutenberg.org/ebooks/20218) |
| **Pacha Kamaq** | [Pachacamac](https://en.wikipedia.org/wiki/Pachacamac) nära Lima |

### 17. Kinesisk

- **Huvudkällor:** Shanhaijing (finns i datan), [Huainanzi](https://en.wikipedia.org/wiki/Huainanzi) från före 139 f.Kr., [Xu Zhengs text om Pangu](https://en.wikipedia.org/wiki/Pangu) från 200-talet, och romanerna [Färden till västern](https://en.wikipedia.org/wiki/Journey_to_the_West) (äldsta bevarade tryck 1592) och [Fengshen yanyi](https://en.wikipedia.org/wiki/Investiture_of_the_Gods) från 1500-talet.
- **Att läsa fritt:** [Werner, Myths and Legends of China](https://www.gutenberg.org/ebooks/15250). Fri, men gammal; den behöver en nyare källa bredvid.
- **Risker:** många källor under två tusen år som inte bildar en enda berättelse. Skilj myt, religion och roman åt.

| Spår | Belagda platser |
|---|---|
| **Yu den store tämjer floden** | [Sanmenxia och berget Longmen](https://en.wikipedia.org/wiki/Yu_the_Great), enligt lokal tradition |
| **Nüwa lagar himlen** | [Berättelsen](https://en.wikipedia.org/wiki/N%C3%BCwa) finns i Huainanzi; platsen är *att kontrollera* |
| **Apkungen Sun Wukong** | [Trycket 1592](https://en.wikipedia.org/wiki/Journey_to_the_West) i Jinling |
| **Pangu skapar världen** | [Texten finns](https://en.wikipedia.org/wiki/Pangu); platsen är *att kontrollera* |
| **Yi och Chang'e på månen** | [Bågskytten](https://en.wikipedia.org/wiki/Hou_Yi) och [mångudinnan](https://en.wikipedia.org/wiki/Chang%27e); platsen är *att kontrollera* |

### 18. Akan

- **Huvudkällor:** muntlig tradition. [Rattrays samling kom ut 1930](https://en.wikipedia.org/wiki/Robert_Sutherland_Rattray); någon fri utgåva hittade jag inte.
- **Att läsa fritt:** [West African Folk-Tales av Barker och Sinclair](https://www.gutenberg.org/ebooks/66923). Fri i USA; Sinclairs dödsår anges inte.
- **I dag:** [religionen](https://en.wikipedia.org/wiki/Akan_religion) utövas av en del, ofta tillsammans med kristendom.
- **Risker:** Barkers inledning påstår att himmelsguden är lånad från européer. Påståendet ska inte upprepas utan nyare forskning. Barker samlade genom en lärarskola i Accra.

| Spår | Belagda platser |
|---|---|
| **Ananse köper alla berättelser** | [Asante](https://en.wikipedia.org/wiki/Anansi), där Rattray skrev ned en version. Exakt plats är *att kontrollera*. Bra koppling till väsenprovet |
| **Ananse över Atlanten** | [Beckwiths samling från Jamaica](https://www.gutenberg.org/ebooks/72735). Inte fri i Sverige än (Beckwith dog 1959), men går att använda som länkad källa |

### 19. Maorisk

- **Huvudkällor:** Te Rangikāhekes texter (finns i datan) och [Greys bok från 1855](https://en.wikipedia.org/wiki/Polynesian_Mythology_%28book%29), som bygger på dem.
- **Att läsa fritt:** [Grey hos Standard Ebooks](https://standardebooks.org/ebooks/george-grey/polynesian-mythology) (CC0) och [Dittmer, Te Tohunga](https://www.gutenberg.org/ebooks/54610). Fria.
- **I dag:** delar av den äldre religionen lever. Kortet `maori-rangi-papa` finns redan.
- **Risker:** Grey [slog ihop olika stammars versioner](https://en.wikipedia.org/wiki/M%C4%81ori_mythology) och nämnde inte sin källa. Säg vilken stam en berättelse kommer från.

| Spår | Belagda platser |
|---|---|
| **Rangi, Papa och Tāne** | Te Rangikāhekes nedteckning (finns i datan) |
| **Māui fiskar upp ön** | [Berättelsen](https://en.wikipedia.org/wiki/M%C4%81ui_%28mythology%29); plats ur en maorisk källa är *att kontrollera* |
| **Hinemoa och Mokoia** | [Folket på Mokoia](https://standardebooks.org/ebooks/george-grey/polynesian-mythology) bidrog till Greys bok; berättelsen är *att kontrollera* |

### 20. Koreansk

- **Huvudkällor:** [Samguk yusa](https://en.wikipedia.org/wiki/Samguk_yusa) från 1280-talet (finns i datan).
- **Att läsa fritt:** ingen fri översättning av Samguk yusa hittades. [Gales Korean Folk Tales](https://www.gutenberg.org/ebooks/51002) är fri men nämner inte Dangun.
- **I dag:** den 3 oktober firas som [nationaldag](https://en.wikipedia.org/wiki/Dangun) till minne av Dangun, och en religion dyrkar honom.
- **Risker:** Dangun används som nationell symbol. Skriv aldrig att riket grundades det år legenden anger.

| Spår | Belagda platser |
|---|---|
| **Dangun och björnen** | [Ingaktemplet](https://en.wikipedia.org/wiki/Samguk_yusa) (finns i datan) och [Paektu](https://en.wikipedia.org/wiki/Dangun), som man i dag tror att texten syftar på |
| **Jumong, född ur ett ägg** | [Gwanggaetostelen](https://en.wikipedia.org/wiki/Gwanggaeto_Stele) i Ji'an från 414 (finns i datan). Att stelen berättar om honom är *att kontrollera* |

### 21. Inuitisk

- **Huvudkällor:** [Knud Rasmussens samling från Grönland](https://www.gutenberg.org/ebooks/28932) och [Franz Boas, The Central Eskimo](https://www.gutenberg.org/ebooks/42084) (1888). Båda fria.
- **I dag:** [religionen utövas](https://en.wikipedia.org/wiki/Inuit_religion) inom inuitiska samhällen, men de flesta hade formellt gått över till kristendomen vid mitten av 1900-talet.
- **Risker:** titlarna använder ordet "Eskimo". Skriv inuit. Du sa nej till att ändra inuitkortet 2026-12-21, så fråga igen innan ett nytt spår byggs.

| Spår | Belagda platser |
|---|---|
| **Havets moder** (Sedna) | [Berättelsen](https://en.wikipedia.org/wiki/Sedna_%28mythology%29) finns i [Boas](https://www.gutenberg.org/ebooks/42084); platsen är *att kontrollera* |
| **Berättelser från Smith Sound** | [Rasmussen](https://www.gutenberg.org/ebooks/28932) anger område för sina berättelser: Smith Sound, sydöstra och västra Grönland |

### 22. Nordamerikanska urfolk

- **Huvudkällor:** nedteckningar folk för folk. Skaay och haida finns i datan.
- **Att läsa fritt:** [Navaho Legends av Matthews](https://www.gutenberg.org/ebooks/60165), [Myths of the Cherokee av Mooney](https://www.gutenberg.org/ebooks/45634) och [Zuñi Creation Myths av Cushing](https://www.gutenberg.org/ebooks/48342). Alla fria. [Tlingit Myths av Swanton](https://www.gutenberg.org/ebooks/78871) är fri i USA, och i Sverige först 2029.
- **Risker:** det finns ingen gemensam "indiansk" mytologi. En del berättelser hör till ceremonier och ska inte återges. Mooney gav också ut cherokeefolkets heliga formler i ett annat verk: använd dem inte.

| Spår | Belagda platser |
|---|---|
| **Navajo: de fyra heliga bergen** | [Blanca Peak och Mount Taylor](https://en.wikipedia.org/wiki/Navajo) med flera. Tvillingarna och monstren finns i [Matthews](https://www.gutenberg.org/ebooks/60165) |
| **Cherokee: hur jorden kom till** | [Kituwa](https://en.wikipedia.org/wiki/Kituwa), folkets första stad enligt traditionen. Berättaren Swimmer (A'yûñ'inĭ) ska nämnas |
| **Tlingit och haida: Korpen** | [Sitka och Wrangell](https://www.gutenberg.org/ebooks/78871), där berättelserna skrevs ned 1904; Haida Gwaii finns i datan |

### 23. Södra Afrika (san och zulu)

- **Huvudkällor:** [Bleeks och Lloyds bok från 1911](https://en.wikipedia.org/wiki/Specimens_of_Bushman_Folklore) (ǀxam, finns i datan) och [Callaways bok](https://en.wikipedia.org/wiki/The_Religious_System_of_the_Amazulu) om zulu, 1868–1870.
- **Att läsa fritt:** [Theals samling av xhosaberättelser](https://www.gutenberg.org/ebooks/71335) är fri, men titeln innehåller ett grovt rasistiskt ord. Callaway finns som [skannad bok](https://archive.org/download/relamazulu00calluoft/relamazulu00calluoft.pdf) (funnen i sökning, inte läst). Universitetet i Kapstaden har [Bleek- och Lloydsamlingen](https://digitalbleeklloyd.uct.ac.za/collection/resources/fonds-catalogues/BC151_DBL_fonds.pdf); villkoren är inte kontrollerade.
- **I dag:** [Tsodilo](https://whc.unesco.org/en/list/1021) i Botswana är en helig plats för hambukushu och san.
- **Risker:** vem som kan tala för ǀxamfolkets berättelser i dag är inte kontrollerat; ta reda på det först. [Unkulunkulu](https://en.wikipedia.org/wiki/Unkulunkulu) har blivit alltmer lik kristendomens gud i nedteckningarna.

| Spår | Belagda platser |
|---|---|
| **ǀKaggen, bönsyrsan** | Mowbray (finns i datan). [Klippkonsten i Maloti-Drakensberg](https://whc.unesco.org/en/list/985) gjordes av san, men kopplingen till ǀKaggen är *att kontrollera* |
| **Unkulunkulu och de första människorna** | [Springvale](https://en.wikipedia.org/wiki/Henry_Callaway), där Callaway skrev ned det han hörde |
| **Tsodilo** | [Tsodilo](https://whc.unesco.org/en/list/1021) |

### 24. Slavisk

- **Huvudkällor:** [Nestorskrönikan](https://en.wikipedia.org/wiki/Slavic_paganism) från omkring 1111, Helmold och Saxo. Alla är skrivna av kristna.
- **Att läsa fritt:** inga gamla gudaberättelser finns att läsa. [Ralston](https://www.gutenberg.org/ebooks/22373) och [Afanasjev](https://www.gutenberg.org/ebooks/62509) är fria samlingar av folksagor från 1800-talet, vilket är något annat.
- **I dag:** [rodnovery](https://en.wikipedia.org/wiki/Slavic_paganism) är en återupplivad tro från 1900-talet.
- **Risker:** mycket som sprids på nätet är hopsatt i sen tid. Gudarna är belagda, men berättelserna om dem är det sällan.

| Spår | Belagda platser |
|---|---|
| **Gudarna i Kiev och Novgorod** | [Kiev](https://en.wikipedia.org/wiki/Slavic_paganism) och [Peryn](https://en.wikipedia.org/wiki/Peryn) vid Novgorod |
| **Svantevit på Rügen** | [Kap Arkona](https://en.wikipedia.org/wiki/Cape_Arkona) |
| **Koschtjej den odödlige** (folksaga) | [Texten finns](https://www.gutenberg.org/ebooks/22373), men ingen plats. Hör hemma i Väsen |

### 25. Aboriginsk

- **Huvudkällor:** folkens egna öppna berättelser. Tjukurpa har redan ett kort som bygger på det aṉangu själva berättar.
- **Att läsa fritt:** [Australian Legendary Tales](https://www.gutenberg.org/ebooks/3833) och [The Euahlayi Tribe](https://www.gutenberg.org/ebooks/3819) av K. Langloh Parker. Fria. Den första tackar berättaren Peter Hippi och andra vid namn.
- **I dag:** [ritualer utövas](https://en.wikipedia.org/wiki/Rainbow_Serpent) fortfarande.
- **Risker:** störst av alla. En del kunskap är hemlig eller bara för vissa. Även ordet ["Drömtiden"](https://en.wikipedia.org/wiki/The_Dreaming) är en omstridd engelsk tolkning. Riktlinjerna hos AIATSIS, Australian Museum och National Museum of Australia gick inte att öppna härifrån och måste läsas först.

| Spår | Belagda platser |
|---|---|
| **Narransjöns tillkomst** | [Narran](https://www.gutenberg.org/ebooks/3833) i New South Wales |
| **Regnbågsormen i Arnhem Land** | [Arnhem Land](https://en.wikipedia.org/wiki/Rainbow_Serpent), bara om en öppen källa från folket finns |
| **Tjukurpa vid Uluṟu** | Kortet finns. Bygg inte mer utan parkens egna öppna texter |

## 3. Läget i dag

**Temat Myter och gudaberättelser** har 33 händelser:

| Mytologi | Händelser i temat |
|---|---|
| Nordisk (3) | Solvagnen, Snorres Edda, Codex Regius |
| Hinduisk (3) | Rigveda, Mahabharata, Ramcharitmanas |
| Grekisk (2) | Iliaden, Hesiodos |
| Egyptisk (2) | Pyramidtexterna, Shabakastenen |
| Mesopotamisk (2) | Gilgamesh, Enuma Elish |
| Mexiko före och under aztekerna (2) | Den befjädrade ormens tempel, solstenen |
| Maya och Izapa (2) | Popol Vuh, Izapas stelar |
| Hawaii och Polynesien (2) | Kumulipo, Taputapuātea |
| En var (12) | Romersk, keltisk, finsk, kinesisk, japansk, koreansk, andinsk, haida, wandjina, maorisk, yoruba, ǀxam |
| Utanför listan (3) | Ainu, olonkho (Sacha), Apedemak (Kush) |

- **Väsenprovet** har 21 väsen. Fyra hör nära ihop med mytologierna här: Minotauros (grekisk), Ammut (egyptisk), Simorg (persisk) och Ananse (akan). De andra 17 är sägner och folktro, och två av dem är uttalat skämtsamma.
- **Religionslagret** har redan kort för germansk och nordisk religion, nutida asatro, yoruba, inuit, aṉangu, maori och samisk religion. Spåren bör länka dit i stället för att upprepa.
- **Användbara händelser som inte ligger i temat:** Zeusstatyn i Olympia, de olympiska spelen, det första templet på Templo Mayor, Ise-helgedomen, Osogbos heliga lund, Ashokas pelare i Lumbini, Borobudur, Prambanan och Gwanggaetostelen.
- **Saknas helt i temat:** slavisk, persisk, buddhistisk, akan och inuitisk.

## 4. Vad inventeringen visar

1. **God text är inte samma sak som goda platser.** Kalevala och Trymskvädet är roliga att läsa men har nästan inga verkliga platser. Slaviska gudar har platser men nästan inga berättelser.
2. **De flesta mytologier utanför Europa och Asien skrevs ned under kolonialtiden**, ofta av missionärer eller tjänstemän. Berättaren ska nämnas när källan gör det, enligt beslutet 2026-12-23.
3. **Ordet mytologi passar inte alla.** För levande religioner är "berättelser" bättre. Beslutet 2026-12-03 säger redan det. Ett gemensamt namn kan vara **Gudar och berättelser**.

## 5. Förslag till DasKrokodil

Det här är rekommendationer. Inget påbörjas före ditt ja.

### Så möter besökaren en mytologi

Tillägg efter DasKrokodils önskemål 2026-12-30. Varje mytologi får samma tre delar:

1. **Inledning, som ett förord.** En kort text: vem berättade, var och när, hur vi vet det och om traditionen lever. Sedan "Gudarna du möter": namn, en rad om var och en, och en bild av ett verkligt föremål när det finns.
2. **Berättelserna.** Man väljer en och följer den på globen, till exempel Herakles tolv arbeten.
3. **Det som lever kvar i dag.** Tre till fem saker ur språk, högtider och vardag, var och en med källa.

**I piloten** kan inledningen vara turens första steg och "Det som lever kvar" det sista, så att inget nytt behöver byggas. En egen startsida per mytologi, där man väljer mellan flera berättelser, är ny funktion och passar när det finns minst två berättelser i samma mytologi. Temat Myter och gudaberättelser har redan en inledning, men en gemensam för alla.

### Det som lever kvar i dag

Exempel med öppnad källa. Listan är ett första urval, inte färdig text.

| Mytologi | Lever kvar |
|---|---|
| Nordisk | **Veckodagarna:** [tisdag (Tyr), onsdag (Oden), torsdag (Tor) och fredag (Frigg)](https://en.wikipedia.org/wiki/Names_of_the_days_of_the_week). [Torsdagskvällen](https://sv.wikipedia.org/wiki/Torsdag) var i folktron en tid för magi. Ordet **jul** är [äldre än den kristna högtiden](https://en.wikipedia.org/wiki/Yule) |
| Grekisk | **Panik** efter [guden Pan](https://en.wikipedia.org/wiki/Panic), **akilleshäl** efter [Akilles](https://en.wikipedia.org/wiki/Achilles%27_heel). **Europa** har *kanske* fått namn efter [prinsessan Europa](https://en.wikipedia.org/wiki/Europa_%28consort_of_Zeus%29) |
| Romersk | **Januari** efter [Janus](https://en.wikipedia.org/wiki/January), **mars** efter [krigsguden Mars](https://en.wikipedia.org/wiki/March) |
| Mesopotamisk | **Stjärntecknen** kommer från [babylonisk astronomi](https://en.wikipedia.org/wiki/Zodiac) |
| Egyptisk | Första månaden i den [koptiska kalendern](https://en.wikipedia.org/wiki/Coptic_calendar) bär guden Thots namn |
| Hinduisk | **Diwali** firas på många håll till minne av [Ramas återkomst](https://en.wikipedia.org/wiki/Diwali) |
| Persisk | Nyåret **nouruz** instiftades enligt Shahnameh av [kung Jamshid](https://en.wikipedia.org/wiki/Nowruz) |
| Buddhistisk | **Vesak** firar [Buddhas födelse, uppvaknande och död](https://en.wikipedia.org/wiki/Vesak) |
| Kinesisk | **Midhöstfesten** hör ihop med [mångudinnan Chang'e](https://en.wikipedia.org/wiki/Mid-Autumn_Festival) |
| Japansk | Dansen **kagura** förklaras med berättelsen om [Amaterasu i grottan](https://en.wikipedia.org/wiki/Kagura) |
| Koreansk | **3 oktober** är helgdag till minne av [Tangun](https://en.wikipedia.org/wiki/National_Foundation_Day_%28Korea%29) |
| Maorisk | **Matariki** är [allmän helgdag sedan 2022](https://en.wikipedia.org/wiki/Matariki) |
| Hawaiisk | **Hula** har en egen gudinna, [Laka](https://en.wikipedia.org/wiki/Hula) |
| Aztekisk | Örnen på kaktusen i [Mexikos vapen](https://en.wikipedia.org/wiki/Coat_of_arms_of_Mexico). Ormen saknas i de äldsta versionerna |
| Maya | Kalendern [används än i en del samhällen](https://en.wikipedia.org/wiki/Maya_calendar) i Guatemala och Mexiko |
| Inka | **Inti Raymi** förbjöds av spanjorerna och [återskapades 1944](https://en.wikipedia.org/wiki/Inti_Raymi) |
| Yoruba | [Festivalen i Osogbo](https://en.wikipedia.org/wiki/Osun-Osogbo) firas varje augusti |
| Akan | Spindeln **Anansi** följde med förslavade människor och [berättas i Karibien](https://en.wikipedia.org/wiki/Anansi) |
| Finsk | **Kalevaladagen** [28 februari](https://en.wikipedia.org/wiki/Kalevala_Day) är flaggdag |
| Keltisk | **Halloween** tros ha påverkats av [samhain](https://en.wikipedia.org/wiki/Samhain) |

**Tre saker att se upp med:**

- **Allt kommer inte från gudarna.** Lördag betyder [tvättdag](https://en.wikipedia.org/wiki/Names_of_the_days_of_the_week). Sådant är roligt att ta med, just för att det bryter mönstret.
- **Många "uråldriga" traditioner är omstridda.** Den slaviska midsommarnatten sägs hylla guden Kupala, men [forskare i dag förnekar att en sådan gud har funnits](https://en.wikipedia.org/wiki/Kupala_Night). Därför står den inte i tabellen.
- **För levande religioner är det inte rester.** Diwali och Vesak är högtider människor firar i dag. Rubriken bör då vara "Så firas det i dag", inte "Det som lever kvar".

### Piloten: grekisk och nordisk

**Jag håller med om valet.** Skälen är att du bad om dem, att texterna är fria och att den nordiska finns på svenska. Två saker att veta:

- **De är olika lätta.** Herakles ger en riktig resa. Tor och Ragnarök ger fem eller sex stopp, och flera av dem visar en bild eller ett föremål i stället för platsen där något hände.
- **Båda är europeiska.** Beslutet 2026-12-21 vill ha bättre balans mellan världsdelarna. Lova därför inte "mytologier" i menyn förrän minst en till finns. Osiris och Isis är närmast till hands.

### Förslag på Herakles-spåret

Platserna kommer ur [Apollodoros, bok 2](https://www.theoi.com/Text/Apollodorus2.html), kapitel 5. De är platser **i berättelsen**, inte bevis för att något har hänt där.

| Arbete | Plats enligt texten | Läget på kartan |
|---|---|---|
| Start | Tiryns, hos kung Eurystheus | [Bekräftat](https://en.wikipedia.org/wiki/Tiryns) |
| 1. Lejonet | Nemea | [Bekräftat](https://en.wikipedia.org/wiki/Nemea) |
| 2. Hydran | Träsket i Lerna | [Bekräftat](https://en.wikipedia.org/wiki/Lerna) |
| 3. Hinden | Oinoe, berget Artemision och floden Ladon | Att kontrollera |
| 4. Vildsvinet | Berget Erymanthos och Psofis | Att kontrollera |
| 5. Stallet | Augeias i Elis | Att kontrollera |
| 6. Fåglarna | Stymfalos i Arkadien | [Bekräftat](https://en.wikipedia.org/wiki/Lake_Stymphalia) |
| 7. Tjuren | Kreta; den tar sig sedan till Marathon | Att kontrollera |
| 8. Hästarna | Bistonerna i Thrakien; staden Abdera | Att kontrollera |
| 9. Bältet | Themiskyra vid floden Thermodon | Att kontrollera |
| 10. Boskapen | Erytheia, "nu kallad Gadeira" | Att kontrollera |
| 11. Äpplena | Hos Atlas bland hyperboréerna | **Ingen punkt:** platsen är inte verklig |
| 12. Kerberos | Först Eleusis, sedan Tainaron i Lakonien | [Eleusis bekräftat](https://en.wikipedia.org/wiki/Eleusinian_Mysteries), Tainaron att kontrollera |
| Slut | [Olympia](https://whc.unesco.org/en/list/517), där [arbetena höggs i sten på 460-talet f.Kr.](https://en.wikipedia.org/wiki/Labours_of_Hercules) | Bekräftat |

**Årtalet:** en myt har inget år, men varje steg i en tur måste ha ett. Förslag: hela spåret står stilla på 460-talet f.Kr., när bilderna i Olympia gjordes, och texten säger varför. Då låtsas globen aldrig att Herakles levde ett visst år.

### Förslag på Tor och Ragnarök-spåret

1. Reykholt, omkring 1220: Snorre skriver, och varför vi måste vara försiktiga med källan.
2. Öland, 1000-talet: amuletten som åkallar Tor och hans hammare. Här berättas Trymskvädet.
3. Altuna: Tor fiskar Midgårdsormen.
4. Gamla Uppsala: Tor i mitten av templet enligt Adam av Bremen, och varför forskare är oense.
5. Gosforth: Loke och Ragnarök på ett kristet kors.
6. Andreas på Isle of Man: Oden och Fenrisulven.

Här följer åren föremålen och texterna, inte berättelsens ordning. Ordningen kan ändras så att Ragnarök alltid kommer sist.

### Frågor att besluta

| Fråga | Min rekommendation | Varför |
|---|---|---|
| **1. Var står en gud på kartan?** | Vid en belagd kultplats, eller där berättelsen skrevs ned eller avbildades. Aldrig vid Asgård eller Hades. Kortet säger alltid vilket av de tre det är | Följer beslutet 2026-12-23 |
| **2. Ska spåren vara turer?** | Ja, bygg piloten som två vanliga turer | Turer kan redan ha egna markörer, kapitel och källor per steg. Ingen ny datamodell |
| **3. Ska det finnas ett eget lager med gudar?** | Inte än. Bestäm efter piloten | Det kräver en ny datafil och ett läge till på en redan full karta |
| **4. Vilka får 3D-figurer?** | Två i piloten: Herakles och Tor. Bygg på antika och vikingatida bilder, i väsenprovets stil, tydligt märkta som tolkning | Du tyckte att de första väsenfigurerna såg ut som leksaker. Två figurer visar om stilen håller |
| **5. Levande religioner?** | Berättelserna får vara med, men utan 3D-figurer. Visa verklig konst i stället | Väsenprovet tar redan inte med det som är heligt i levande religioner. Muhammed avbildas aldrig |
| **6. Vad kommer efter piloten?** | Osiris och Isis, sedan Rama | Då blir det tre världsdelar, och en levande religion prövas i lugn takt |
| **7. Ska varje mytologi få en egen startsida?** | **Beslutat 2026-12-30: ja, men efter piloten.** I piloten är inledningen turens första steg och "Det som lever kvar" det sista | Då kan du prova upplägget innan något nytt byggs |

**Kan spåret byggas utan beslut om 3D?** Ja. Turerna fungerar med bilder av föremålen, så fråga 4 behöver inte stoppa piloten.

## Bilaga: sidor som öppnades 2026-12-30

**Så gick det till.** Webbsidorna lästes i text, oftast inledningen och de stycken som gällde uppgiften. Från Project Gutenberg laddades hela böckerna ned. Namn på gudar och platser söktes i texten, men böckerna lästes inte från pärm till pärm. Wikipedia är en sekundärkälla: inför steg 3 ska varje uppgift som visas på globen kontrolleras igen, helst mot källan som Wikipedia hänvisar till.

### Project Gutenberg (bokens sida och hela texten)

- [228](https://www.gutenberg.org/ebooks/228): The Aeneid
- [348](https://www.gutenberg.org/ebooks/348): Hesiod, the Homeric Hymns, and Homerica
- [830](https://www.gutenberg.org/ebooks/830): The Argonautica
- [1727](https://www.gutenberg.org/ebooks/1727): The Odyssey Rendered into English prose for the use of those who cannot read the original
- [3059](https://www.gutenberg.org/ebooks/3059): The Iliad
- [3819](https://www.gutenberg.org/ebooks/3819): The Euahlayi Tribe: A Study of Aboriginal Life in Australia
- [3833](https://www.gutenberg.org/ebooks/3833): Australian Legendary Tales: folk-lore of the Noongahburrahs as told to the Piccaninnies
- [5160](https://www.gutenberg.org/ebooks/5160): The Mabinogion
- [5186](https://www.gutenberg.org/ebooks/5186): Kalevala : the Epic Poem of Finland — Complete
- [7145](https://www.gutenberg.org/ebooks/7145): The Book of the Dead
- [9411](https://www.gutenberg.org/ebooks/9411): Legends of the Gods The Egyptian Texts, edited with Translations
- [10771](https://www.gutenberg.org/ebooks/10771): Philippine Folklore Stories
- [11000](https://www.gutenberg.org/ebooks/11000): An Old Babylonian Version of the Gilgamesh Epic
- [11029](https://www.gutenberg.org/ebooks/11029): American Hero-Myths: A Study in the Native Religions of the Western Continent
- [14465](https://www.gutenberg.org/ebooks/14465): Gods and Fighting Men The story of the Tuatha de Danaan and of the Fianna of Ireland, …
- [14726](https://www.gutenberg.org/ebooks/14726): The Elder Eddas of Saemund Sigfusson; and the Younger Eddas of Snorre Sturleson
- [15250](https://www.gutenberg.org/ebooks/15250): Myths and Legends of China
- [15475](https://www.gutenberg.org/ebooks/15475): The Mahabharata of Krishna-Dwaipayana Vyasa, Volume 2 Books 4, 5, 6 and 7
- [16464](https://www.gutenberg.org/ebooks/16464): The Ancient Irish Epic Tale Táin Bó Cúalnge
- [16653](https://www.gutenberg.org/ebooks/16653): Myths of Babylonia and Assyria
- [18947](https://www.gutenberg.org/ebooks/18947): The Younger Edda; Also called Snorre's Edda, or The Prose Edda
- [20218](https://www.gutenberg.org/ebooks/20218): History of the Incas
- [21765](https://www.gutenberg.org/ebooks/21765): The Metamorphoses of Ovid, Books I-VII
- [22373](https://www.gutenberg.org/ebooks/22373): Russian Fairy Tales: A Choice Collection of Muscovite Folk-lore
- [22456](https://www.gutenberg.org/ebooks/22456): The Aeneid of Virgil
- [24869](https://www.gutenberg.org/ebooks/24869): The Rámáyan of Válmíki, translated into English verse
- [25953](https://www.gutenberg.org/ebooks/25953): Kalevala, The Land of the Heroes, Volume One
- [26073](https://www.gutenberg.org/ebooks/26073): The Metamorphoses of Ovid, Books VIII-XV
- [28932](https://www.gutenberg.org/ebooks/28932): Eskimo Folk-Tales
- [32601](https://www.gutenberg.org/ebooks/32601): Legends of Ma-ui—a demi god of Polynesia, and of his mother Hina
- [42084](https://www.gutenberg.org/ebooks/42084): The Central Eskimo Sixth Annual Report of the Bureau of Ethnology to the Secretary of …
- [45634](https://www.gutenberg.org/ebooks/45634): Myths of the Cherokee Extract from the Nineteenth Annual Report of the Bureau of …
- [45723](https://www.gutenberg.org/ebooks/45723): Myths & Legends of Japan
- [48342](https://www.gutenberg.org/ebooks/48342): Outlines of Zuñi Creation Myths Thirteenth Annual Report of the Bureau of Ethnology to …
- [48854](https://www.gutenberg.org/ebooks/48854): Bhagavad-Gita: Herrens Sång
- [51002](https://www.gutenberg.org/ebooks/51002): Korean folk tales
- [51880](https://www.gutenberg.org/ebooks/51880): Buddhist birth stories; or, Jataka tales, Volume 1
- [53080](https://www.gutenberg.org/ebooks/53080): The Myths of Mexico & Peru
- [54610](https://www.gutenberg.org/ebooks/54610): Te Tohunga: The ancient legends and traditions of the Maoris
- [56421](https://www.gutenberg.org/ebooks/56421): Kalevala
- [56550](https://www.gutenberg.org/ebooks/56550): The Popol Vuh: The Mythic and Heroic Sagas of the Kichés of Central America
- [56597](https://www.gutenberg.org/ebooks/56597): The Legends and Myths of Hawaii: The fables and folk-lore of a strange people
- [57827](https://www.gutenberg.org/ebooks/57827): The Story of Rustem, and other Persian hero tales from Firdusi
- [60165](https://www.gutenberg.org/ebooks/60165): Navaho Legends
- [60279](https://www.gutenberg.org/ebooks/60279): Pele and Hiiaka: A Myth From Hawaii
- [62509](https://www.gutenberg.org/ebooks/62509): Russian Folk-Tales
- [66208](https://www.gutenberg.org/ebooks/66208): A Prose English Translation of Vishnupuranam (Based on Professor H. H. Wilson's …
- [66923](https://www.gutenberg.org/ebooks/66923): West African Folk-Tales
- [71335](https://www.gutenberg.org/ebooks/71335): Kaffir folk-lore
- [72735](https://www.gutenberg.org/ebooks/72735): Jamaica Anansi stories
- [73533](https://www.gutenberg.org/ebooks/73533): The poetic Edda
- [78871](https://www.gutenberg.org/ebooks/78871): Tlingit myths and texts

### Wikipedia

[Abydos, Egypt](https://en.wikipedia.org/wiki/Abydos,_Egypt) · [Achilles' heel](https://en.wikipedia.org/wiki/Achilles%27_heel) · [Akan religion](https://en.wikipedia.org/wiki/Akan_religion) · [Akitu](https://en.wikipedia.org/wiki/Akitu) · [Altuna Runestone](https://en.wikipedia.org/wiki/Altuna_Runestone) · [Anansi](https://en.wikipedia.org/wiki/Anansi) · [Arhippa Perttunen](https://en.wikipedia.org/wiki/Arhippa_Perttunen) · [Avesta](https://en.wikipedia.org/wiki/Avesta) · [Bibliotheca (Pseudo-Apollodorus)](https://en.wikipedia.org/wiki/Bibliotheca_%28Pseudo-Apollodorus%29) · [Cape Arkona](https://en.wikipedia.org/wiki/Cape_Arkona) · [Chang'e](https://en.wikipedia.org/wiki/Chang%27e) · [Coat of arms of Mexico](https://en.wikipedia.org/wiki/Coat_of_arms_of_Mexico) · [Coptic calendar](https://en.wikipedia.org/wiki/Coptic_calendar) · [Coyolxauhqui Stone](https://en.wikipedia.org/wiki/Coyolxauhqui_Stone) · [Cumae](https://en.wikipedia.org/wiki/Cumae) · [Dangun](https://en.wikipedia.org/wiki/Dangun) · [Diwali](https://en.wikipedia.org/wiki/Diwali) · [Eleusinian Mysteries](https://en.wikipedia.org/wiki/Eleusinian_Mysteries) · [Epic of Gilgamesh](https://en.wikipedia.org/wiki/Epic_of_Gilgamesh) · [Eridu](https://en.wikipedia.org/wiki/Eridu) · [Erik Brate (svenska)](https://sv.wikipedia.org/wiki/Erik_Brate) · [Europa (consort of Zeus)](https://en.wikipedia.org/wiki/Europa_%28consort_of_Zeus%29) · [Florentine Codex](https://en.wikipedia.org/wiki/Florentine_Codex) · [Gosforth Cross](https://en.wikipedia.org/wiki/Gosforth_Cross) · [Great Pyramid of Cholula](https://en.wikipedia.org/wiki/Great_Pyramid_of_Cholula) · [Gwanggaeto Stele](https://en.wikipedia.org/wiki/Gwanggaeto_Stele) · [Haleakalā](https://en.wikipedia.org/wiki/Haleakal%C4%81) · [Hampi](https://en.wikipedia.org/wiki/Hampi) · [Harlech Castle](https://en.wikipedia.org/wiki/Harlech_Castle) · [Hawaiian religion](https://en.wikipedia.org/wiki/Hawaiian_religion) · [Heathenry (new religious movement)](https://en.wikipedia.org/wiki/Heathenry_%28new_religious_movement%29) · [Hellenism (modern religion)](https://en.wikipedia.org/wiki/Hellenism_%28modern_religion%29) · [Henry Callaway](https://en.wikipedia.org/wiki/Henry_Callaway) · [Hill of Tara](https://en.wikipedia.org/wiki/Hill_of_Tara) · [Hinduism](https://en.wikipedia.org/wiki/Hinduism) · [Hou Yi](https://en.wikipedia.org/wiki/Hou_Yi) · [Huainanzi](https://en.wikipedia.org/wiki/Huainanzi) · [Hula](https://en.wikipedia.org/wiki/Hula) · [Inca mythology](https://en.wikipedia.org/wiki/Inca_mythology) · [Inti Raymi](https://en.wikipedia.org/wiki/Inti_Raymi) · [Inuit religion](https://en.wikipedia.org/wiki/Inuit_religion) · [Investiture of the Gods](https://en.wikipedia.org/wiki/Investiture_of_the_Gods) · [Ise Grand Shrine](https://en.wikipedia.org/wiki/Ise_Grand_Shrine) · [Isla del Sol](https://en.wikipedia.org/wiki/Isla_del_Sol) · [Izumo-taisha](https://en.wikipedia.org/wiki/Izumo-taisha) · [January](https://en.wikipedia.org/wiki/January) · [Jataka tales](https://en.wikipedia.org/wiki/Jataka_tales) · [Journey to the West](https://en.wikipedia.org/wiki/Journey_to_the_West) · [Kagura](https://en.wikipedia.org/wiki/Kagura) · [Kalevala](https://en.wikipedia.org/wiki/Kalevala) · [Kalevala Day](https://en.wikipedia.org/wiki/Kalevala_Day) · [Kituwa](https://en.wikipedia.org/wiki/Kituwa) · [Krishna Janmasthan Temple Complex](https://en.wikipedia.org/wiki/Krishna_Janmasthan_Temple_Complex) · [Kupala Night](https://en.wikipedia.org/wiki/Kupala_Night) · [Labours of Hercules](https://en.wikipedia.org/wiki/Labours_of_Hercules) · [Lake Stymphalia](https://en.wikipedia.org/wiki/Lake_Stymphalia) · [Lavinium](https://en.wikipedia.org/wiki/Lavinium) · [Lerna](https://en.wikipedia.org/wiki/Lerna) · [Lupercal](https://en.wikipedia.org/wiki/Lupercal) · [Mabinogion](https://en.wikipedia.org/wiki/Mabinogion) · [March](https://en.wikipedia.org/wiki/March) · [Matariki](https://en.wikipedia.org/wiki/Matariki) · [Maya calendar](https://en.wikipedia.org/wiki/Maya_calendar) · [Maya religion](https://en.wikipedia.org/wiki/Maya_religion) · [Mid-Autumn Festival](https://en.wikipedia.org/wiki/Mid-Autumn_Festival) · [Mjölnir](https://en.wikipedia.org/wiki/Mj%C3%B6lnir) · [Mount Damavand](https://en.wikipedia.org/wiki/Mount_Damavand) · [Mythology of the Philippines](https://en.wikipedia.org/wiki/Mythology_of_the_Philippines) · [Māori mythology](https://en.wikipedia.org/wiki/M%C4%81ori_mythology) · [Māui (mythology)](https://en.wikipedia.org/wiki/M%C4%81ui_%28mythology%29) · [Names of the days of the week](https://en.wikipedia.org/wiki/Names_of_the_days_of_the_week) · [National Foundation Day (Korea)](https://en.wikipedia.org/wiki/National_Foundation_Day_%28Korea%29) · [Navajo](https://en.wikipedia.org/wiki/Navajo) · [Navan Fort](https://en.wikipedia.org/wiki/Navan_Fort) · [Nemea](https://en.wikipedia.org/wiki/Nemea) · [Newgrange](https://en.wikipedia.org/wiki/Newgrange) · [Nihon Shoki](https://en.wikipedia.org/wiki/Nihon_Shoki) · [Nowruz](https://en.wikipedia.org/wiki/Nowruz) · [Nüwa](https://en.wikipedia.org/wiki/N%C3%BCwa) · [Osiris myth](https://en.wikipedia.org/wiki/Osiris_myth) · [Osun-Osogbo](https://en.wikipedia.org/wiki/Osun-Osogbo) · [Pachacamac](https://en.wikipedia.org/wiki/Pachacamac) · [Pangu](https://en.wikipedia.org/wiki/Pangu) · [Panic](https://en.wikipedia.org/wiki/Panic) · [Paqariq Tampu](https://en.wikipedia.org/wiki/Paqariq_Tampu) · [Pele (deity)](https://en.wikipedia.org/wiki/Pele_%28deity%29) · [Peryn](https://en.wikipedia.org/wiki/Peryn) · [Poetic Edda](https://en.wikipedia.org/wiki/Poetic_Edda) · [Polynesian Mythology (book)](https://en.wikipedia.org/wiki/Polynesian_Mythology_%28book%29) · [Popol Vuh](https://en.wikipedia.org/wiki/Popol_Vuh) · [Prambanan](https://en.wikipedia.org/wiki/Prambanan) · [Rainbow Serpent](https://en.wikipedia.org/wiki/Rainbow_Serpent) · [Ramayana](https://en.wikipedia.org/wiki/Ramayana) · [Rameswaram](https://en.wikipedia.org/wiki/Rameswaram) · [Ramsund carving](https://en.wikipedia.org/wiki/Ramsund_carving) · [Rathcroghan](https://en.wikipedia.org/wiki/Rathcroghan) · [Robert Sutherland Rattray](https://en.wikipedia.org/wiki/Robert_Sutherland_Rattray) · [Samguk yusa](https://en.wikipedia.org/wiki/Samguk_yusa) · [Samhain](https://en.wikipedia.org/wiki/Samhain) · [San Bartolo (Maya site)](https://en.wikipedia.org/wiki/San_Bartolo_%28Maya_site%29) · [Sedna (mythology)](https://en.wikipedia.org/wiki/Sedna_%28mythology%29) · [Shahnameh](https://en.wikipedia.org/wiki/Shahnameh) · [Shango](https://en.wikipedia.org/wiki/Shango) · [Shinto](https://en.wikipedia.org/wiki/Shinto) · [Slavic paganism](https://en.wikipedia.org/wiki/Slavic_paganism) · [Specimens of Bushman Folklore](https://en.wikipedia.org/wiki/Specimens_of_Bushman_Folklore) · [Takachiho, Miyazaki](https://en.wikipedia.org/wiki/Takachiho,_Miyazaki) · [Temple at Uppsala](https://en.wikipedia.org/wiki/Temple_at_Uppsala) · [Temple of Edfu](https://en.wikipedia.org/wiki/Temple_of_Edfu) · [Teotihuacan](https://en.wikipedia.org/wiki/Teotihuacan) · [The Dreaming](https://en.wikipedia.org/wiki/The_Dreaming) · [The Religious System of the Amazulu](https://en.wikipedia.org/wiki/The_Religious_System_of_the_Amazulu) · [Thorwald's Cross](https://en.wikipedia.org/wiki/Thorwald%27s_Cross) · [Tiryns](https://en.wikipedia.org/wiki/Tiryns) · [Tiwanaku](https://en.wikipedia.org/wiki/Tiwanaku) · [Tomb of Ferdowsi](https://en.wikipedia.org/wiki/Tomb_of_Ferdowsi) · [Torsdag (svenska)](https://sv.wikipedia.org/wiki/Torsdag) · [Unkulunkulu](https://en.wikipedia.org/wiki/Unkulunkulu) · [Uruk](https://en.wikipedia.org/wiki/Uruk) · [Vesak](https://en.wikipedia.org/wiki/Vesak) · [Vishnu Purana](https://en.wikipedia.org/wiki/Vishnu_Purana) · [White Book of Rhydderch](https://en.wikipedia.org/wiki/White_Book_of_Rhydderch) · [Yoruba religion](https://en.wikipedia.org/wiki/Yoruba_religion) · [Yu the Great](https://en.wikipedia.org/wiki/Yu_the_Great) · [Yule](https://en.wikipedia.org/wiki/Yule) · [Zodiac](https://en.wikipedia.org/wiki/Zodiac) · [Zoroastrianism](https://en.wikipedia.org/wiki/Zoroastrianism)

### Övriga

- <https://en.wikisource.org/wiki/Kojiki_%28Chamberlain,_1882%29>
- <https://en.wikisource.org/wiki/Nihongi:_Chronicles_of_Japan_from_the_Earliest_Times_to_A.D._697>
- <https://en.wikisource.org/wiki/Shah_Nameh>
- <https://etcsl.orinst.ox.ac.uk/>
- <https://etcsl.orinst.ox.ac.uk/cgi-bin/etcsl.cgi?text=t.1.4.1>
- <https://florentinecodex.getty.edu/>
- <https://ich.unesco.org/en/RL/ramlila-the-traditional-performance-of-the-ramayana-00110>
- <https://snl.no/finsk_mytologi>
- <https://standardebooks.org/ebooks/george-grey/polynesian-mythology>
- <https://sv.wikisource.org/wiki/Eddan>
- <https://whc.unesco.org/en/list/1021>
- <https://whc.unesco.org/en/list/1056>
- <https://whc.unesco.org/en/list/1118>
- <https://whc.unesco.org/en/list/393>
- <https://whc.unesco.org/en/list/517>
- <https://whc.unesco.org/en/list/592>
- <https://whc.unesco.org/en/list/666>
- <https://whc.unesco.org/en/list/88>
- <https://whc.unesco.org/en/list/985>
- <https://www.avesta.org/>
- <https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/lag-1960729-om-upphovsratt-till-litterara-och_sfs-1960-729/>
- <https://www.theoi.com/Text/Apollodorus1.html>
- <https://www.theoi.com/Text/Apollodorus2.html>

### Gick inte att öppna eller läsa

| Sida | Vad som hände | Följd |
|---|---|---|
| sacred-texts.com | Nekade (403) | Inga länkar dit. Andra fria utgåvor användes |
| teara.govt.nz (Te Ara) | Nekade (403) | Den bästa öppna maoriska översikten är inte läst |
| aiatsis.gov.au, Australian Museum, nma.gov.au | Nekade (403) | Riktlinjerna måste läsas före varje aboriginskt spår |
| mesoweb.com | Visade bara en kontrollsida | Villkoren för Christensons Popol Vuh är okända |
| Getty, användarvillkor | Tom text | Villkoren för Florentinska kodexens översättning är okända |
| britannica.com | Nekade (403) | Användes inte |

### Hittades i sökning men lästes inte

Ellis bok om yoruba (archive.org), Callaways bok (archive.org) och katalogen över Bleek- och Lloydsamlingen. De är länkade ovan för nästa steg och ska öppnas innan de används som källa.
