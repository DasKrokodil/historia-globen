# Faktabalans: rummet (geograf, 2026-12-21)

Underlag: en kopia av main 9899e3033 (2026-12-21). Siffrorna kommer från egna skript i
granskarens arbetsmapp (skripten är inte incheckade, se rapport.md) (`run2.py`, `tabs.mjs`, `tabs2.mjs`, `emp.py`, `cover.py`,
`routes.py`, `routes2.py`, `names.py`), `python3 tools/tackning.py --ut -` och `tools/tackningsrapport.py`.
Regioner: varje händelsepunkt har slagits upp mot Natural Earth 1:50m admin-0 (`ne_50m_admin_0_countries.geojson`, public domain,
hämtad från github.com/nvkelso/natural-earth-vector 2026-12-21). Regionerna följer fältet SUBREGION (FN:s indelning). Två undantag:
Sverige räknas för sig, och Ryssland öster om 60° Ö räknas som "Sibirien". Folkmängd är Natural Earths POP_EST.
Underlaget är 3520 händelser som inte är draft och har en punkt.

**Antagande:** Samtidigt-flikarna är simulerade med appens egna `windowEdges(y, 0.012)` (js/timeline.js) och `region()` (js/model.js).
En händelse räknas om den inte är draft, inte är en person och ligger i fönstret. Appens urval och tak för översikten är inte med.

## Fynd

**G1. Sverige väger lika mycket som stora delar av världen (prio 1)**
- Siffror: Sverige har 216 händelser (6,1 %), fler än Kina (167) och Indien (123) räknat inom dagens gränser. Per 10 miljoner
  invånare har Sverige 210 händelser, Kina 1,2 och Indien 0,9. Sverige har fler händelser än hela Sydostasien (94),
  Centralasien (27), Centralafrika (54) och Karibien (33). Bara USA har fler (225).
- 1500–1799 startar 57 händelser i Sverige. Samma period startar 5 i hela Mellanöstern (TR, IR, IQ, SY, Arabiska halvön, Levanten),
  6 i Sydostasien, 0 i Centralasien med Mongoliet och Afghanistan, och 44 i hela Afrika söder om Sahara utom Sydafrika.
- Platskort: Sverige har alla 25 landskap som underkort. Indien och Kina har 7 var, USA 6, och 152 av 197 länder har inga underkort
  (`partOf` i `data/platser.json`).
- Turer: 21 av 269 turstopp ligger i Sverige (kamerapunkterna i `data/turer/*.json`) och 4 i Oceanien.
- Varför det spelar roll: projektet är svenskt, så en svensk tyngd är väntad. Men i Samtidigt och på globen jämförs Sverige rakt av
  med världsdelar, och tidigmodern tid ser då ut som om Sverige var viktigare än Osmanska riket, Safavidernas Iran och Sydostasien tillsammans.
- Förslag: låt Sverige ligga kvar, men fyll motvikten först (G2, G3). Överväg att märka landskapshändelser som lokal nivå, så att
  de syns i landskapskortet men inte konkurrerar i världsöversikten. Det kräver ett beslut av DasKrokodil.

**G2. Tidigmodern tid (1500–1799) är europeisk (prio 1)**
- Siffror (tackning.py, startår): Europa har 212 händelser, Asien 77, Afrika 56, Amerika 86 och Oceanien 37. Per sekel 1500–1700 ligger
  Asien på 25–26 händelser medan Europa ligger på 67–76. I Samtidigt-fliken är medianen 45 poster för Europa och 17 för Asien.
- Västra Asien har 3 starter 1500–1799, Nordafrika 4 och Centralasien 0 (run2.py).
- Förslag: täckningsissue för "Västasien, Centralasien och Sydostasien 1500–1799" (riken, städer, handel och kultur). Exemplen
  behöver källkontrolleras.

**G3. Europa 1900–1945 dominerar fliken (prio 2)**
- Siffror: i Samtidigt är medianen 66 poster för Europa och 17–22 för övriga världsdelar (tabs2.mjs). Starter: Ö-Europa 47, V-Europa 55,
  Ö-Asien 19, SÖ-Asien 7.
- Varför det spelar roll: världskrigen förklarar en del, men Asiens krig och kolonialstyret i Afrika och Asien syns i proportion mycket mindre.
- Förslag: vid nästa runda ska 1900–1945 i Asien och Afrika prioriteras före fler europeiska händelser.

**G4. Glesa regioner som Samtidigt fyller med långa bakgrundshändelser (prio 2)**
- Siffror: ingen flik är helt tom något år mellan 3000 f.Kr. och 2025 (tabs.mjs: 0 % tomma år). Utan händelser som pågår längre än 300 år
  är fliken nästan tom ofta:

  | Period | Afrika | Amerika | Oceanien |
  | --- | ---: | ---: | ---: |
  | 3000–1001 f.Kr., andel år med högst 2 korta händelser | 54 % | 85 % | 64 % |
  | 1000 f.Kr.–0 | 4 % | 31 % | 51 % |
  | 1–499 | 0 % | 11 % | 62 % |
  | 500–999 | 5 % | 0 % | 69 % |

  Oceanien har 500–999 en median på 4 poster. 24 % av åren finns där bara "strax före eller efter" och inget som pågår.
- Förslag: täckningsissue för Oceanien före 1000 och för Amerika före 500 (bosättning, samhällen, fynd) med öppnade källor.

**G5. Regioner med tomma århundraden 3000 f.Kr.–2025 (prio 2)**
Antal tomma århundraden av 51 (en händelse som pågår räknas i varje århundrade den spänner över, run2.py):

| Region | Tomma | Vilka |
| --- | ---: | --- |
| Sibirien | 38 | i stort sett allt utom några få sekler |
| Karibien | 34 | före 600 f.Kr. nästan allt, 200 f.Kr.–400, 900–1100, 1300 |
| Mikronesien | 31 | det mesta |
| Centralasien | 27 | 1500–500 f.Kr., 100 f.Kr.–1100, 1500–1700 |
| Polynesien | 23 | före 1100 f.Kr., 600–700 |
| Aus/NZ | 17 | 1000–300 f.Kr., 100–1000 |
| Centralafrika | 16 | 1000 f.Kr.–600 |
| Centralamerika | 11 | 3000–2000 f.Kr. |
| Östafrika | 10 | 2100–1400 f.Kr., 900 f.Kr., 700 |
| Sydasien | 8 | 1600–900 f.Kr. |

Ö-Asien, SÖ-Asien, V-Afrika, N-Amerika och S-Amerika har inga tomma sekler. Det beror ofta på en enda lång händelse (G4).

**G6. Riken saknas som områden i Afrika söder om Sahara, Amerika och Oceanien före kolonialtiden (prio 1)**
Andel av regionens landyta (2-gradersnät) som täcks av något rike i `data/empires/` (cover.py):

| Region | 500 | 1000 | 1250 | 1500 | 1650 | 1800 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| V-Afrika | 0 % | 3 % | 18 % | 19 % | 3 % | 6 % |
| C-Afrika | 0 % | 0 % | 0 % | 3 % | 9 % | 9 % |
| Ö-Afrika | 2 % | 0 % | 0 % | 7 % | 9 % | 8 % |
| S-Afrika | 0 % | 0 % | 0 % | 0 % | 0 % | 10 % |
| N-Amerika | 0 % | 0 % | 0 % | 0 % | 0 % | 7 % |
| S-Amerika | 0 % | 0 % | 0 % | 11 % | 26 % | 86 % |
| Aus/NZ | 0 % | 0 % | 0 % | 0 % | 0 % | 0 % |
| Ö-Asien (jämförelse) | 71 % | 68 % | 96 % | 91 % | 99 % | 99 % |

- Afrika söder om Sahara blir täckt först runt 1900 (85–95 %), alltså med kolonialgränserna. Där blir kartan tom före
  kolonialtiden. Det är en skev bild, inte bara en lucka. Sju riken visas bara som punkt (till exempel Sultanatet Kilwa).
- Alla 849 rikesdelar har källan Cliopatria eller Natural Earth (emp.py).
- **Antagande:** en stor del av detta följer av vad Cliopatria har som stat. Det är inte mätt, eftersom `tools/tackning.py --cliopatria <fil>` kräver
  Cliopatria-filen, som inte fanns här.
- Förslag: kör `tools/tackning_riken.py` mot Cliopatria för att skilja "finns i Cliopatria men inte hos oss" från "finns inte i
  källan". För det som inte finns i källan: visa en kartnot i stället för tom yta ("här fanns samhällen som källan inte ritar som
  gränser"). Punkt-riken av typen Kilwa kan vara ett sätt att fylla ut.

**G7. Vägar och resor: inga inomafrikanska eller förkoloniala amerikanska vägar och nästan ingen Stilla havet-navigation (prio 2)**
- Siffror: `data/routes/` har 58 vägar i 11 filer (routes.py). Före 1492 finns i Amerika bara vikingarnas resor. Inom Afrika finns
  bara kustvägar (Swahilikusten, Indiska oceanen), en järnväg i Egypten och tre järnvägar från 1900-talet. Ingen väg korsar
  Sahara. Polynesisk navigation finns bara som Hōkūleʻa 1976. Europeiska upptäcktsresor står för 4 Columbus-resor, Magellan och
  3 Cook-resor; den enda resan från Asien är Zheng He (7) och den enda från Afrika eller Mellanöstern är Ibn Battuta.
- Migrationer finns inte alls som vägar. De finns bara som turen `manniskans-vandring` (8 stopp).
- Geografin ser rimlig ut. De inre punkter i sjöresorna som hamnar på land i 1:50m (routes2.py) är hamnar, flodsträckor (Yangtze
  till Nanjing, Nilen i kryddvägen) och sund (Magellans sund). **Antagande:** att de är avsiktliga har jag bedömt utifrån
  koordinaterna, inte prövat mot källan.
- Förslag: issue om vägtyper som saknas: handeln över Sahara, vägnät i Amerika före 1492, bosättningen av Stilla havet och
  migrationer som linjer. Exemplen behöver källkontrolleras.

**G8. Platskort: nästan alla stater finns, men nästan hälften är tunna (prio 3)**
- Siffror: 197 länderkort. Jämfört med Natural Earths suveräna stater och länder saknas bara Somaliland och Nordcypern (omstridda,
  hanterade enligt docs/omstridda-granser.md, fall 13) samt små självstyrande områden (Hongkong, Macao, Åland, Jersey, Guernsey,
  Isle of Man, Aruba, Curaçao, Sint Maarten). 121 kort har `thin`, nästan alla utanför Väst- och Nordeuropa.
- Länder med mer än 25 miljoner invånare och minst händelser per invånare: Bangladesh (9 händelser på 163 miljoner), Pakistan 16,
  Myanmar 4, Thailand 7, Malaysia 3, Brasilien 21, Colombia 7, Venezuela 2, Jemen 2, Nepal 2. Händelsepunkter inom dagens gräns
  saknas helt för Förenade Arabemiraten, Jordanien, Nicaragua och Oman. **Antagande:** punkter som ligger precis vid kusten kan
  ha hamnat i ett grannland på 1:50m.
- Förslag: använd listan som ordning för täckningsrundorna (befolkningsvikt i stället för de länder som redan har ett kort).

**G9. Platsnamn: i stort sett bra, några inkonsekvenser (prio 3)**
- Historiska namn står nästan alltid med det nutida namnet ("Batavia (i dag Jakarta)", "Edo (i dag Tokyo)"). 372 av 3521
  `place.sv` har "i dag". Lokala namn används ofta (Aotearoa, Uluru, Tenochtitlan, Cusco). Jag hittade inga europeiska exonymer
  som står ensamma där ett lokalt namn vore rimligare.
- Inkonsekvenser (names.py):
  - I `place.sv` växlar Kongo-namnen: "Demokratiska republiken Kongo" 7 gånger och "Kongo-Kinshasa" 6 gånger.
  - Platskortet heter "Swaziland" (sv) men "Eswatini" i en/de/fr. I händelserna står Swaziland 3 gånger och Eswatini 2.
  - "Calcutta (Kolkata)" i svensk text: det är engelsk stavning, och det är oklart om det är avsikt.
  - `data/empires/index.json` rad 29160: det tyska namnet är "Sultanat Kliwa" medan alla andra språk och den tyska texten har Kilwa.
    Wikidata Q3107156 har själv den tyska etiketten "Sultanat Kliwa" (kontrollerat 2026-12-21), så felet har följt med från Wikidata.
- Förslag: ett litet issue om namnstandard för Kongo-Kinshasa och Eswatini enligt ordlistan, och rätta Kilwa på tyska.

**G10. Ungefärlig plats är vanligare utanför Europa (prio 3)**
- Siffror (tackning.py): `locationPrecision` gäller 28 % i Europa, 40 % i Asien, 43 % i Afrika, 39 % i Amerika och 47 % i Oceanien.
  Tidigmodern tid: Europa 16 % mot Afrika 48 %.
- Varför det spelar roll: punkterna utanför Europa hamnar oftare mitt i ett land eller en region, vilket ger en grövre karta just där
  datan redan är gles.
- Förslag: täckningsrundorna för Afrika och Oceanien bör även leta efter exakta platser för befintliga händelser.

## Luckor (saknas)
Det här är områden och typer, inte enskilda händelser. Underlaget är de öppnade källorna ovan (Natural Earth, Wikidata) och tackning.py.
- Centralasien med Mongoliet och Afghanistan, 1500–1799 (0 starter), och 1–999 (2 starter).
- Mellanöstern 1500–1799 (5 starter), alltså osmanskt och safavidiskt område.
- Sibirien och Nordasien i nästan alla perioder från 3000 f.Kr. till 1500.
- Centralafrika 1000 f.Kr.–600 och som rike före 1500. Södra Afrika som rike före 1800.
- Karibien före kontakten med Europa.
- Oceanien 1–1000 (Polynesien, Mikronesien, Aus/NZ), både händelser och vägar.
- Amerika: riken som områden norr om Mexiko före 1800 och i Sydamerika före Inka. Vägnät före 1492.
- Afrika: handeln över Sahara som väg.
- Migrationer som linjelager.
- Brasilien före 1500 (0 händelser) och Kanada 0–999 (0).

## Topp 5
1. G1: Sverige har 216 händelser, fler än Kina (167) och Indien (123). Mellan 1500 och 1799 har Sverige 57 starter mot 5 i hela Mellanöstern.
2. G6: före kolonialtiden täcks Afrika söder om Sahara, Nordamerika och Australien nästan inte alls av riken. Kartan blir tom där, inte bara gles.
3. G2: tidigmodern tid har 212 händelser i Europa och 77 i Asien. Västasien har 3 starter och Centralasien 0.
4. G4: för 3000–1001 f.Kr. finns i Samtidigt högst 2 korta händelser för Amerika 85 % av åren och för Oceanien 64 %. I Oceanien gäller samma sak 500–999 (69 %).
5. G7: vägar finns bara som europeiska upptäcktsresor, Zheng He och Ibn Battuta. Det finns ingen väg över Sahara, inget förkolonialt vägnät i Amerika och ingen polynesisk navigation före 1976.

## Förslag till nya issues (skapas inte här)
- Täckning: Västasien, Centralasien och Sydostasien 1500–1799 (G2).
- Täckning: Asien och Afrika 1900–1945, för att väga upp Europa (G3).
- Täckning: Oceanien före 1000 och Amerika före 500 (G4, G5).
- Riken: mät mot Cliopatria med `tackning_riken.py` och föreslå en kartnot för förkoloniala områden utan gränser (G6, beslut krävs).
- Vägar: handel över Sahara, vägnät i Amerika före 1492, bosättningen av Stilla havet och migrationer som linjer (G7, beslut krävs).
- Beslut: lokal nivå för landskapshändelser så att de inte väger lika i världsöversikten (G1).
- Ordning för täckningsrundor efter befolkning och händelser per invånare (G8).
- Namn: Kongo-Kinshasa och Eswatini konsekvent, Calcutta eller Kolkata, och tyska "Sultanat Kliwa" rättat till Kilwa (G9).
