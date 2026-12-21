# Faktabalans i Historia-globen (2026-12-21)

Granskningen gäller **balansen** i innehållet: vad som syns, vad som saknas och om urvalet ger en skev bild av världshistorien. Den gäller inte enskilda årtal. Tre granskare (agenter) har räknat på datan på main 9899e3033: en historiker (tid och tema, fynd H1–H12), en geograf (rummet, G1–G10) och en antropolog (människor och kulturer, K1–K15). Deras rapporter ligger i samma mapp: [historiker.md](historiker.md), [geograf.md](geograf.md) och [antropolog.md](antropolog.md). Inga händelser, årtal eller andra fakta har lagts till, och ingen kod eller data har ändrats.

## Sammanfattning

1. Krig har gått från 58 % av händelserna (beslut 2026-11-07) till 17 % (595 av 3 521). Det är en stor förbättring.
2. Men utanför Europa syns världen fortfarande mest genom krig och stat, särskilt 1500–1899 och bland de "viktiga" händelserna (`major`/`top`).
3. Sverige har 216 händelser, fler än Kina (167) och Indien (123). Tidigmodern tid (1500–1799) är europeisk: 212 händelser i Europa mot 77 i Asien.
4. Tunnast är 500–999, Oceanien och Amerika före 1000, Centralasien, Sibirien och Australien år 1–999 (0 händelser).
5. Afrika har svagast källor: 14 % `two-sources` mot Europa 31 %.
6. Kartan med riken är nästan tom i Afrika söder om Sahara, Nordamerika och Australien före kolonialtiden, och religionslagret målar kolonialmakternas religion över dessa områden.
7. Religionen har en kristen slagsida (87 av 211 religionshändelser) och försvinner nästan efter 1500.
8. Turerna handlar mest om rikens fall och krig (14 av 29). Fun facts är geografiskt jämna men använder aldrig tiden före 10 000 f.Kr.
9. Inuitkortet visas utan granskare från folket. DasKrokodil behöver avgöra om det är rätt (fråga 1).
10. Rekommendation: styr nästa täckningsomgångar mot annat än krig och mot de tunna områdena, innan fler europeiska händelser läggs till.

## De viktigaste siffrorna

| Mått | Siffra | Fynd |
|---|---|---|
| Händelser totalt (main 9899e3033) | 3 521 | – |
| Krig av alla händelser | 595 (17 %), mot 58 % 2026-11-07 | H, översikt |
| Krig + civilisationer, Amerika 1500–1799 / Afrika 1800–1899 / Oceanien 1800–1899 | 59 % / 52 % / 61 % | H1 |
| Krig bland `major`/`top`: Europa / Asien / Afrika / Amerika / Oceanien | 24 % / 51 % / 43 % / 52 % / 57 % | K2 |
| Händelser i Sverige / Kina / Indien / USA (inom dagens gränser) | 216 / 167 / 123 / 225 | G1 |
| Starter 1500–1799: Sverige / hela Mellanöstern / Centralasien | 57 / 5 / 0 | G1, G2 |
| Händelser 1500–1799: Europa / Asien | 212 / 77 | G2 |
| Händelser 500–999 jämfört med 500 f.Kr.–499 och 1000–1499 | 146 mot 293 och 423 | H5 |
| Australien, händelser år 1–999 | 0 | K4 |
| `two-sources`: Europa / Amerika / Asien / Oceanien / Afrika | 31 / 25 / 22 / 20 / 14 % | H3 |
| `two-sources` före 10 000 f.Kr. / 10 000–3001 f.Kr. | 4 % / 1 % | H4 |
| Ungefärlig plats (`locationPrecision`): Europa / Afrika / Oceanien | 28 / 43 / 47 % | G10 |
| Religionshändelser: kristendom / islam / buddhism / hinduism (av 211) | 87 / 26 / 18 / 4 | K5 |
| Religion per period: 1000–1499 / 1500–1799 / 1946–1979 / 1980– | 63 / 29 / 6 / 6 | H11 |
| Rikestäckning av landytan år 1500: V-Afrika / N-Amerika / Aus-NZ / Ö-Asien | 19 / 0 / 0 / 91 % | G6 |
| Turer om rikens fall eller krig | 14 av 29 | H7 |
| Fun facts med händelse före 10 000 f.Kr. | 0 av 76 | H8 |
| Händelser med kvinnoord / mansord i svensk text | 185 (5 %) / 500 (14 %) | H6 |
| Riktig bild: Afrika / övriga världsdelar | 36 % / 40–47 % | K8 |

Små skillnader mellan granskarna beror på olika sätt att räkna (till exempel fun facts per världsdel: Europa 39 eller 41, Asien 28 eller 26). Historikern och antropologen använder en Python-kopia av `region()` i `js/model.js`; geografen slår upp länder i Natural Earth.

### Stickprov: tre siffror kontrollerade

Jag räknade om tre siffror ur sammanfattningen på datan på main 9899e3033 (samma commit som granskarna):
1. **Krig 595 av 3 521 (17 %):** egen räkning av `category` i `data/events.json`. Stämmer (595, 16,9 %).
2. **`two-sources` Afrika 14 % och Europa 31 %:** historikerns `region()`, egen räkning av `review`. Stämmer (Afrika 79 av 557, Europa 389 av 1 253).
3. **Sverige 216, Kina 167, Indien 123, USA 225:** geografens landsuppslag mot Natural Earth körd igen. Stämmer. Kontrollen är en omkörning med samma uppslag, alltså inte oberoende av geografens metod.

## Fynden per tema

### 1. Krig och våld mot annat

- **Totalt bättre, men skevt per region och tid.** Krig är 17 % av allt, men krig och civilisationer är 52–61 % i Afrika, Amerika och Oceanien 1500–1899, och 68 % i Europa 1900–1945 (H1). Afrika, Amerika och Oceanien möter man då mest som erövring.
- **"Viktigt" betyder krig utanför Europa.** Bland `major`/`top` (mässingspunkt, etiketten "viktig händelse", företräde vid trängsel) är krig 24 % i Europa men 43–57 % i övriga världsdelar (K2). Bara 9 av Amerikas 51 `major` ligger före 1492 (K2).
- **Den senaste täckningsomgången förstärkte slagsidan.** Minst åtta av tio valda händelser i `docs/beslut/2026-12-18-tackning-afrika-asien-tunna-regioner-3762.md` var krig, uppror, massakrer eller liknande, trots att beslut 2026-11-07 säger att annat än krig ska prioriteras (H2).
- **Folk som nästan bara syns när de förlorar.** Zulu: 9 av 10 händelser är krig. Romer och resande: 9 av cirka 13 handlar om förföljelse. Khoikhoi och San: 3, alla i kolonial kontext (K3).
- Det som fungerar: fallturerna slutar med "Vems röster finns kvar?" och turen `kolonierna` tar med motståndet (K, "Det som fungerar").

### 2. Europa och Sverige mot resten

- **Sverige** har 216 händelser (6,1 %), fler än Kina och Indien. Alla 25 landskap har platskort, medan 152 av 197 länder saknar underkort. 21 av 269 turstopp ligger i Sverige (G1). Norden (grov låda) har 315 händelser, fler än Sydasien och Sydostasien tillsammans (H10). Det är avsiktligt för en svensk publik, men i Samtidigt jämförs Sverige rakt av med världsdelar.
- **Tidigmodern tid är europeisk:** 212 händelser i Europa mot 77 i Asien 1500–1799; Västasien 3 starter, Nordafrika 4, Centralasien 0 (G2). Europas andel är 45 % 1500–1799 och 46 % 1900–1945 (H-översikt).
- **Europa 1900–1945** dominerar Samtidigt-fliken: median 66 poster mot 17–22 för andra världsdelar (G3).
- **`major` gynnar Europa:** 19 % av Europas händelser är `major`, mot 8–10 % i Afrika, Amerika och Oceanien (H9).
- **Östeuropa** är tunt jämfört med Västeuropa: 171 mot 767 (H10).
- Fun facts utgår inte främst från Europa: 37 av 76 saknar Europa helt (H8, K15).

### 3. Perioder som är tunna

- **500–999** har 146 händelser mot 293 för 500 f.Kr.–499 och 423 för 1000–1499; Afrika 17, Oceanien 7, Centralasien och Sibirien 0, Sydostasien 2 (H5).
- **Samtidigt döljer tunnheten** med långa bakgrundshändelser. Utan händelser längre än 300 år har Amerika högst 2 korta händelser 85 % av åren 3000–1001 f.Kr., och Oceanien 69 % av åren 500–999 (G4).
- **Tomma århundraden** 3000 f.Kr.–2025 (av 51): Sibirien 38, Karibien 34, Mikronesien 31, Centralasien 27, Polynesien 23, Australien och Nya Zeeland 17, Centralafrika 16 (G5).
- **Australien år 1–999: 0 händelser**, år 1000–1491: 1 (K4).
- **Djup tid** saknas i fun facts (H8), och tiden före 1500 är tunn i Sydostasien (H-luckor).

### 4. Urfolk och folk utan stat

- **Inuitkortet** (`inuit-gronland` i `data/religions.json`) visas med `status: living` och `sensitivity: restricted-sources-only`, utan granskare från Grönland (K1). Se fråga 1 och beslutet nedan.
- **Urfolk utan händelser:** adivasi 0, mapuche 0, Amazonas urfolk 1, maasai 1, ainu 2, Sibiriens folk cirka 4. Samer cirka 13 med bra blandning, aboriginer och Torres Strait 25 (K12).
- **Muntlig historia** som källa förekommer i bara 37 händelser (K11).
- **Ordval** att se över: "paleoeskimåisk", "puebloindianerna" mot "puebloerna", "Hedningarna", "upptäckte", "egen mytologi". 62 sammanfattningar har "Enligt Wikipedia" i själva texten (K9). Två traditioner dateras exakt utan osäkerhetsmarkör (K10).
- **Illustrationer som efterliknar folkens konst** eller är exotiserande: `tenochtitlan`, `machu-picchu`, `slaget-vid-nuuanu`, och kanske `hijra` (K7).
- Det som fungerar: inga träffar på "primitiv", "vilde", "ociviliserad" eller "nya världen"; urfolk är ofta subjekt i texterna (K, "Det som fungerar").

### 5. Religion

- **Kristen slagsida:** kristendom 87 av 211 religionshändelser, islam 26, buddhism 18, hinduism 4, zoroastrism 0. Afrikanska traditionella religioner ger 4 träffar i alla kategorier (K5).
- **Religion försvinner efter 1500:** 63 händelser 1000–1499, 29 1500–1799 och 6 vardera 1946–1979 och efter 1980 (H11). Modern religionshistoria saknas nästan.
- **Religionslagret** ärver religion till kolonialvälden: år 1910 är Afrika söder om Sahara kristet i 262 rutor och har traditionell afrikansk religion i 1; Australien är kristet i 174 rutor och har urfolkstro i 0. Samlingsposterna `afrikansk`, `tengrism` och `folkreligion` blandar ihop orelaterade riken (K6).
- **Quizet** använder `muhammeds-forsta-uppenbarelse`. Texten är rätt inramad, men en pedagog bör avgöra om en uppenbarelse passar som quizfråga (K14).
- Det som fungerar: Muhammed avbildas inte, och trosuppgifter ramas in ("Enligt islam …").

### 6. Källornas styrka per region

- **`two-sources`:** Europa 31 %, Amerika 25 %, Asien 22 %, Oceanien 20 %, Afrika 14 % (H3, kontrollerat).
- **Bara Wikipedia som källtyp:** Europa 29 %, Afrika 42 %, Amerika 42 %, Oceanien 41 %, Asien 48 %. Nordiska uppslagsverk (snl.no 175, lex.dk 119) ger Europa en andra källa som andra världsdelar saknar (H3).
- **Förhistorien** har nästan bara en källa: 4 % och 1 % `two-sources` före 3000 f.Kr. (H4).
- **Ungefärlig plats** är vanligare utanför Europa: 28 % i Europa, 40–47 % annars; tidigmodern tid Europa 16 % mot Afrika 48 % (G10).
- **Fun facts:** alla 76 är `source-checked`, ingen `two-sources` (H8).
- **Bilder:** Afrika har lägst andel riktig bild, 36 % (K8).

### 7. Turer och fun facts

- **Turerna:** 14 av 29 handlar om fall eller krig. Afrika har en egen tur (Songhairikets fall) och ingen om ett rike i uppgång. Oceanien har ingen egen tur och 4 av 269 turstopp (H7, G1). Turen `kolonierna` har inget steg i Oceanien (K13). 6 av 17 lektioner har Europa som klar majoritet (H7).
- **Fun facts** är geografiskt jämna (Amerika–Europa vanligaste paret, 15) och sakliga i kulturmöten (K15). De använder ingen händelse före 10 000 f.Kr., trots att mammut och pyramid är själva idén, och 1000–1499 står för 43 av 164 händelsereferenser (H8).

### 8. Kartan och rikena

- **Riken saknas som områden** före kolonialtiden: år 1500 täcks Västafrika till 19 %, Centralafrika 3 %, Nordamerika 0 % och Australien och Nya Zeeland 0 %, mot Östasien 91 %. Afrika söder om Sahara blir täckt först runt 1900, alltså med kolonialgränserna. Sju riken visas bara som punkt (G6).
- Alla 849 rikesdelar har Cliopatria eller Natural Earth som källa. Hur mycket som beror på vad Cliopatria har som stat är inte mätt (G6, antagande).
- **Vägar:** 58 vägar. Ingen väg över Sahara, inget förkolonialt vägnät i Amerika, polynesisk navigation bara som Hōkūleʻa 1976, inga migrationer som linjer (G7).
- **Platskort:** 197 länder, nästan alla stater finns, men 121 kort är `thin`. Folkrika länder med få händelser: Bangladesh 9, Myanmar 4, Thailand 7, Venezuela 2 (G8).
- **Platsnamn** är i stort sett bra; historiska namn står med nutida namn. Några inkonsekvenser (G9), se issue-förslagen.

## Luckor (saknas)

Områden och typer, inte enskilda händelser. Exempel behöver källkontrolleras (Cliopatria, Wikidata, `python3 tools/tackning.py`).

- Afrika söder om Sahara 500–1500, utanför krig; Centralafrika 1000 f.Kr.–600; riken i Central- och Sydafrika före 1500 respektive 1800.
- Afrika och Amerika 1500–1899: egna samhällen, kunskap, handel, kultur och religion, inte bara erövring.
- Västasien och Mellanöstern 1500–1799 (osmanskt och safavidiskt område).
- Centralasien med Mongoliet och Afghanistan i nästan hela historisk tid; Sibirien och Nordasien.
- Sydostasien och Sydasien före 1500, särskilt 500–1000.
- Asien och Afrika 1900–1945.
- Oceanien år 1–1000 (Polynesien, Mikronesien, Australien och Nya Zeeland); aboriginska och Torres Strait-samhällen år 1–1788 (arkeologi och handel, inte tro).
- Karibien före kontakten med Europa; Brasilien före 1500; Kanada 0–999; Amerika norr om Mexiko och Sydamerika före Inka som riken.
- Urfolk i Asien (adivasi, ainu, Taiwan, Sibirien) och Sydamerika utanför inkariket efter 1500.
- Zuluriket och Mfecane som samhälle och politik; romsk kultur, språk och organisering; khoikhoi och San före kolonialtiden.
- Religion efter 1800 i alla världsdelar; hinduiska traditioner; zoroastrism; afrikanska religioner och deras spridning till Amerika.
- Kvinnors historia efter 1945, särskilt utanför Europa.
- Muntlig historia som källtyp.
- Vägtyper: handeln över Sahara, vägnät i Amerika före 1492, bosättningen av Stilla havet, migrationer som linjer.
- Fun facts med djup tid (före 10 000 f.Kr.); turer om handel, kunskap och vardag utanför Europa; en Oceanien-tur.

## Rekommendation

1. **Ändra urvalet innan mängden ökar.** Nästa täckningsomgångar bör ha ett tak för krig (högst en tredjedel) och redovisa kategorierna i pull requesten. Ordningen bör följa tunnheten: 500–999, tidigmodern Asien, Oceanien och Amerika före 1000, Afrika och Asien 1900–1945. Det är billigt och rättar den största skevheten (H1, H2, G2, G3, H5).
2. **Rätta det som visas som "viktigt".** En översyn av `major`/`top` per världsdel ger stor effekt på vad användaren ser först, utan nya händelser (H9, K2).
3. **Stärk källorna där de är svagast.** En tvåkällsomgång för Afrika och Asien (H3).
4. **Ta ställning till kartan.** Religionslagrets arv till kolonialvälden och den tomma förkoloniala kartan ger en skev bild, inte bara en lucka (K6, G6). Båda kräver beslut.
5. **Inuitkortet** bör avgöras först, eftersom det är det enda fyndet som granskaren kallar blockerande (K1).
6. Sveriges tyngd kan ligga kvar, men bör sägas öppet i Om källorna (G1, H10).

## Beslut DasKrokodil behöver ta

**Vad beslutet 2026-11-13 säger.** Det finns ingen egen fil för 2026-11-13. Beslutet står i [docs/beslut/2026-12-03-tro-utan-stat-kort-873.md](../../beslut/2026-12-03-tro-utan-stat-kort-873.md), under "Redan beslutat (2026-11-13)", punkt 1: "Först nordisk och germansk religion (asatro), Inuit på Grönland och Yoruba. Aboriginernas och Torres Strait-öbornas tro, samisk tro och Māori-tro väntar tills det finns en granskare från folket eller dess institution, eller tills deras öppna riktlinjer är kontrollerade." Inuit står alltså bland dem som går först. Kravet på granskare från folket gäller enligt texten bara de fyra andra. Beslutet säger inget uttryckligt om granskare för Inuit. Antropologens regel (flagga urfolkskort som blockerande tills en granskare finns) är därför strängare än beslutet.

1. **Inuitkortet (K1):** Ska kortet `inuit-gronland` döljas eller märkas "väntar på granskning" tills en grönländsk institution eller företrädare har läst det? (Ja ändrar beslutet 2026-11-13 för Inuit. Nej betyder att kortet visas som i dag, och beslutet gäller som det står.)
2. **Tak för krig (H2, H1):** Ska varje täckningsomgång ha högst en tredjedel krig och redovisa kategorierna i pull requesten?
3. **Ordning för täckning (H5, G2, G3, G4, G8):** Ska nästa omgångar ta de tunna områdena i rekommendationen ovan före fler europeiska händelser, med befolkning som stöd för ordningen?
4. **`major`/`top` (H9, K2):** Ska de viktiga händelserna ses över per världsdel, så att andelen och kategoriblandningen blir mer lika Europas?
5. **Sverige (G1, H10):** Ska landskapshändelser få en lokal nivå som syns i landskapskortet men inte väger lika i världsöversikten? (Ändrar datamodellen.)
6. **Om källorna (H10):** Ska Om källorna säga öppet att Sverige och Norden har fler händelser än resten av världen?
7. **Religionslagret (K6):** Ska religion sluta ärvas till kolonialvälden, så att "uppgift saknas" visas i stället för kristendom?
8. **Förkolonial karta (G6):** Ska kartan få en not för områden där källan inte ritar gränser, efter en mätning mot Cliopatria?
9. **Nya vägtyper (G7):** Ska vägar läggas till för handeln över Sahara, vägnät i Amerika före 1492, bosättningen av Stilla havet och migrationer som linjer?
10. **Nya turer (H7, K13):** Ska det byggas turer om handel och kunskap utanför Europa och en egen Oceanien-tur, och ett Oceanien-steg i turen Kolonierna?

## Förslag till issues (skapas inte här)

1. Inuitkortet: dölj eller märk "väntar på granskning" tills en grönländsk granskare finns (K1, fråga 1).
2. Regel för täckningsomgångar (#3762 och senare): högst en tredjedel krig, kategorier redovisas i pull requesten (H2).
3. Täckning: annat än krig för Amerika 1500–1799 och Afrika och Oceanien 1800–1899 (H1).
4. Täckning: 500–999 i Afrika söder om Sahara, Sydostasien, Centralasien och Sydasien (H5).
5. Täckning: Västasien, Centralasien och Sydostasien 1500–1799 (G2).
6. Täckning: Asien och Afrika 1900–1945 (G3).
7. Täckning: Oceanien före 1000 och Amerika före 500 (G4, G5).
8. Täckning: Australien år 1–1788, arkeologi och handel, utan tro och heliga berättelser (K4).
9. Täckning: zuluriket, romsk historia, khoikhoi och San utanför krig och förföljelse (K3).
10. Täckning: urfolk i Asien och Sydamerika (adivasi, ainu, Taiwan, Sibirien, mapuche, Amazonas) (K12).
11. Täckning: religion 1800–nu, hinduiska traditioner, zoroastrism och afrikanska religioner i diasporan (H11, K5).
12. Täckning: kvinnors historia 1800–nu utanför Europa (H6).
13. Täckning: muntlig historia som källtyp (K11).
14. Ordning för täckningsrundor efter befolkning och händelser per invånare (G8).
15. Översyn av `major`/`top` per världsdel (H9, K2).
16. Tvåkällsomgång för Afrika och Asien, mål 25 % `two-sources` (H3).
17. Tvåkällskontroll mot forskningsartikel för förhistoriska `major`-, tur- och fun fact-händelser (H4).
18. Fun facts med djup tid och tvåkällskontroll av alla fun facts (H8).
19. Exaktare platser för befintliga händelser i Afrika och Oceanien (G10).
20. Lokal nivå för landskapshändelser (G1, fråga 5, beslut krävs).
21. Om källorna: säg öppet att Sverige och Norden är tyngre (H10).
22. Religionslagret: ingen ärvd religion till kolonialvälden, granska polity-listorna i `afrikansk`, `tengrism` och `folkreligion` (K6, beslut krävs).
23. Riken: mät mot Cliopatria med `tools/tackning_riken.py` och föreslå kartnot för förkoloniala områden (G6, beslut krävs).
24. Vägar: Sahara, Amerika före 1492, Stilla havet och migrationer som linjer (G7, beslut krävs).
25. Turer: handel eller kunskap utanför Europa och en Oceanien-tur (H7, beslut krävs).
26. Turen Kolonierna: lägg till ett steg från Oceanien (K13).
27. Bilder: ersätt illustrationerna `tenochtitlan`, `machu-picchu` och `slaget-vid-nuuanu`, och kontrollera `hijra` (K7).
28. Bilder: fler riktiga bilder för Afrika (K8).
29. Ordval: paleoeskimåisk, puebloindianer, hedningar, upptäckte, mytologi; flytta "Enligt Wikipedia" (62 st) från texten till `sources` (K9).
30. EDTF med osäkerhetsmarkör på `vita-hastens-tempel` och `khalsa-grundas` (K10).
31. Låt en pedagog avgöra om `muhammeds-forsta-uppenbarelse` ska vara med i quizet (K14).
32. Namn: "Demokratiska republiken Kongo" och "Kongo-Kinshasa" används om varandra i `place.sv`; välj ett enligt ordlistan (G9).
33. Namn: platskortet heter "Swaziland" på svenska men "Eswatini" på andra språk, och händelserna växlar; gör det konsekvent (G9). Ta också ställning till "Calcutta (Kolkata)" i svensk text.
34. Namn: det tyska namnet på Kilwa i `data/empires/index.json` är "Sultanat Kliwa" (följt med från Wikidata Q3107156); rätta till Kilwa (G9).

## Skript och underlag

Granskarnas skript (Python och Node, totalt cirka 38 kB) och mellanresultat finns i granskarnas arbetsmappar men är inte incheckade, eftersom de är större än gränsen på cirka 30 kB och läser filer med fasta sökvägar. Geografen använde dessutom Natural Earth 1:50m admin-0 (public domain), som inte heller är incheckad. Siffrorna går att räkna fram på nytt med `python3 tools/tackning.py` och `python3 tools/tackningsrapport.py` plus en uppdelning per världsdel med `region()` i `js/model.js`.
