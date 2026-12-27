# Historikern (u4): kärnlistorna prövade mot källor, Storstädningen fas 2, urvalet

Skriven 2026-12-26. Roll: historiker och källgranskare (lins 8). Inget i repot eller i datan är ändrat; inget byggs. **UPPMÄTT** = siffra ur skript mot datafilerna, **SETT** = läst i kod eller data, **GISSAT** = inte belagt. Mätstockarna är öppnade Wikipedia-listor (sekundärkälla; de är mätstockar för vad som är "stort", inte källor för appens uppgifter). Ingen webbläsare, ingen Miro.

## 1. Utslag

Utslag A (allt visas som i dag) för krig, civilisationer, ekonomi, vetenskap, upptäckter och riken; ingen kärnlista är användbar före en handbyggd, granskad golvlista. Jag instämmer med Försvararen om utslaget men inte om skälet: nuläget är inte komplett. Krigskärnan saknar enhetsmodell (Förintelsen och Hundraårskriget är inga enheter, så urvalet blir slumpmässigt; fynd 001), 22 av Wikipedias 40 dödligaste krig saknas som enhet, och förslagen skär modern politisk historia hårdare än gammal (58 %/64 %/50 % kvar efter 1800 mot 90 %/100 %/100 % före 1500). Vetenskapskärnan är blind för det som saknar Wikidata (ENIAC, transistorn, kompassen, noll). Ekonomikärnan väljer Nintendo och IKEA före första sedlarna och Potosí-silvret. Riken: A, men 200-årsregeln träffar Akkads, Kushans och Asantes på tumbredd. Skevheten är inte enhetligt europeisk, manlig eller modern: Europa och epok följer datan, men personer i kärnorna är 21 % kvinnor mot 35 % av alla personkort (heuristik), Asien är underrepresenterat mot dödstalsmåttet och Oceanien har 0 i krigskärnan. Bakom detta ligger luckor i datan som ingen kärna kan reparera (fynd 013).

| Ämne | Mitt utslag |
|---|---|
| krig | A (B först med enhetstabell och golv) |
| civilisationer | A |
| ekonomi | A |
| vetenskap | A (handlista om kärna) |
| upptackter | A |
| riken | A |
| balans | ej uppnådd av taken; golv per världsdel/epok/kön krävs |

## 2. Fynd, värst först

### u4-historiker-001 (allvar 1, uppmätt): Krigskärnan bygger på enheter som datan inte har: Förintelsen och Hundraårskriget är inga enheter, så kärnan väljer bland deras delar på måfå

- **Område:** krig
- **Beskrivning:** Måttstocken och Nedskäraren räknar krig som enheter (66 paraplyhändelser `kind: war` + 217 fristående). Men 217 fristående är ofta delar av större krig eller förlopp som saknar paraply. UPPMÄTT ur data/events.json och u2_faller.csv: 29 händelser 1933–1945 om Förintelsen och nazistisk förföljelse (id och titel genomlästa) har ingen paraplyhändelse (partOf saknas på 23 av 29). Kärna 50 behåller 8 av 29, blandningen 13, tidstaket 0. Kärnan väljer Deportationerna från Thessaloníki (poäng 0), Jasenovac (0) och Rumbula (1) men släpper Treblinka (3), Wannseekonferensen (3), Birkenau (2), Chełmno (2) och Warszawas getto stängs (3). Samma fel för Hundraårskriget: Crécy 1346 (poäng 1) och Orléans 1429 (0) finns, men ingen enhet; de räknas som två egna "krig". Förintelsen har en egen lektionstur för åk 7–9 (docs/produkt/06-granskningsperspektiv.md, lins 3), så ett slumpmässigt urval ur den är inte försvarbart. SETT: regeln "delhändelser följer sitt krig" hjälper inte där enheten saknas.
- **Förslag:** Ingen kärna för krig (och ingen "visa mer") förrän en historiker har byggt enhetstabellen för hand: vilka händelser hör till vilket krig eller förlopp (Förintelsen, Hundraårskriget, Kinesiska inbördeskriget, Balkankrigen). Tills dess A för krig. Enhetsarbetet är en datauppgift under källpolicyn (varje ny paraply med öppnad källa), inte ett urvalsskript.
- **Tar bort (två):** Fältet `major`/`top` på krigshändelser (219 handsatta markeringar) när enhetstabellen finns (u1 föreslår samma ersättning); tools/major_balans.py med rapporten docs/granskningar/2026-12-21-faktabalans/major-per-varldsdel.md
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u4-historiker-dodstal-tabell.json`; `(arbetsmapp, ej incheckad) bevis/u4-historiker-krig-dodstal.json`; `(arbetsmapp, ej incheckad) skript-u4-historiker/05_status.py`; `(arbetsmapp, ej incheckad) urval/u2_faller.csv`; `arbetskopia av main 0aeb1e00/data/events.json`

### u4-historiker-002 (allvar 2, uppmätt): Av Wikipedias 40 dödligaste krig finns 18 som enhet i datan och 13 i kärna 50; i Asien 7 av 18 och 3 av 18

- **Område:** krig, balans
- **Beskrivning:** Jämförelse mot en öppnad extern lista (Wikipedia, List of wars by death toll, sidan öppnad 2026-12-26, topp 40; sekundärkälla, dödstal är uppskattningar med stora spann, listan är en mätstock och ingen källa för appen). Mitt världsdelsval per krig är GISSAT för gränsfall. UPPMÄTT: 22 av 40 saknar enhet i datan (full text över titel och sammanfattning på sv och en): Tre kungadömena, Ming–Qing-övergången, Timurs erövringar, An Lushan-upproret, Ryska och Kinesiska inbördeskrigen, Reconquista, Menelik II:s erövringar, Mahdikriget, Dekkankrigen, Hugenottkrigen, Hundraårskriget, sovjetisk-afghanska kriget, Delhi-erövringen, Fang La, Etiopiska inbördeskriget, Tjerkesserkriget, Sudans andra inbördeskrig, Tây Sơn-krigen, Akbars erövringar, Balkankrigen och Frankrikes erövring av Algeriet. Asien: 18 av 40, i datan 7, i kärna 50 tre (Mongolerna, Koreakriget, 1857). Europa: 9, i datan 4, i kärna 4. Afrika: 8, i datan 3, i kärna 3. Av 18 som finns hamnar 5 utanför kärna 50 (Taipingupproret = nr 4 på listan, Vietnamkriget, Bangladesh, Sjuårskriget, Qins enande); blandningen med fäst tar tillbaka Vietnam och Qin men inte Taiping, Bangladesh, Sjuårskriget. Kärna 50 har samtidigt fyllts av Afghansk-marathiska kriget (poäng 1), Rifkriget (2) och Ramses–hettiterna (3), som tak per världsdel och epok släpper in. Slutsats: dödstalsmåttet ger en annan, mer asiatisk bild än Wikipedia-språkmåttet (Europa 34 %, Asien 30 % i krigskärnan, u1); ingen öppen måttstock för krig är vald, och kärnan kan inte visa det datan saknar.
- **Förslag:** Välj krigsmått i två led, öppet redovisade: (1) en liten extern golvlista (Lgr22/Vital 3–4, redan `significance`), (2) dödstal eller omfattning ur forskningskälla för storlek, aldrig Wikipedia-språk ensamt. Luckorna (22 krig) går till täckningsrundan, inte till urvalet.
- **Tar bort (två):** K2 (Wikipedia-språk) som ensam rangordnare för krig; Taket per världsdel och epok för krig (ersätts av golvlista)
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u4-historiker-dodstal-tabell.json`; `(arbetsmapp, ej incheckad) bevis/u4-historiker-krig-dodstal.json`; `(arbetsmapp, ej incheckad) skript-u4-historiker/10_dodstal_tabell.py`; `(arbetsmapp, ej incheckad) urval/kernlistor/krig.csv`

### u4-historiker-003 (allvar 2, uppmätt): Tre förslag (kärna 50, blandning, tak 10) tar bort mer modern politisk historia än gammal: 58 %, 64 % och 50 % kvar efter 1800 mot 90 %, 100 % och 100 % före 1500

- **Område:** civilisationer, krig, balans (epok)
- **Beskrivning:** Test mot Wikipedias Vital articles nivå 3 och 4, History (sidorna öppnade 2026-12-26). Jag matchade 117 poster för hand mot data (id och titel kontrollerade; vissa är ungefärliga motsvarigheter, till exempel Sharpeville för apartheid, Romfördraget för europeisk integration). UPPMÄTT ur u2_faller.csv: före 1500 (30 poster) behåller kärna 50 27, blandningen 30, tidstaket 30; 1500–1799 (13): 11, 12, 13; efter 1800 (74): 43, 47, 37. Faller ur både kärna 50 och blandning: Boxarupproret, 1911 års revolution, Stora språnget, Kulturrevolutionen, Tiananmen 1989, Kambodjas folkmord, Bangladesh, Turkiska frihetskriget, Wienkongressen, 1848, Versaillesfreden, Romfördraget, Grekiska frihetskriget, Pragvåren, Dreyfus, Spanska inbördeskriget, Tysklands återförening, Kubanska revolutionen, Gröna revolutionen, Operation Condor, Tyska kejsardömet, Italiens enande, Sharpeville. Skevheten går alltså åt motsatt håll mot oron för "modernt": modern politisk historia (inklusive Kina, Latinamerika och Afrika) skärs hårdare, eftersom 47 % av datan ligger efter 1800 och ett fast N tar färre per tusen. GISSAT: att mönstret gäller även poster jag inte matchat (min matchning är mer detaljerad för modern tid, eftersom Wikipedia-listan är det). Bland de 37 som tidstaket tar bort finns delhändelser som globen redan döljer (Pearl Harbor, Hiroshima).
- **Förslag:** Använd befintligt fält `significance` (123 poster, Lgr22 + Vital) som golv i varje kärna och mät golvet mot hela Vital-nivå 3/4 History före beslut; ingen ny mekanik. Tak per tidsfönster (T=10) ska inte användas för modern tid.
- **Tar bort (två):** Tak per tidsfönster (u2 fynd 001) som förslag; Beräknad poängdel K3 (handsatt `major`) när golvet finns
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u4-historiker-va-status.json`; `(arbetsmapp, ej incheckad) bevis/u4-historiker-va4-modern-sok.json`; `(arbetsmapp, ej incheckad) bevis/u4-historiker-riken-va4.json`; `(arbetsmapp, ej incheckad) skript-u4-historiker/09_va_status.py`; `(arbetsmapp, ej incheckad) urval/u2_faller.csv`

### u4-historiker-004 (allvar 2, uppmätt): Vetenskapskärnan är blind för det som saknar Wikidata: ENIAC, transistorn, kärnklyvningen, Mendel, magnetkompassen och Brahmaguptas noll har poäng 0 och faller ur alla förslag

- **Område:** vetenskap
- **Beskrivning:** UPPMÄTT ur u2_faller.csv. Poäng 0 och utanför kärna 50, blandning och tidstak 10 (modern tid): ENIAC 1945, Transistorn 1947, Kärnklyvningen 1938, Mendels ärtförsök 1865 (DNA-spiralen 1953 har poäng 2, samma utfall). Poäng 0 och utanför kärna 50 men kvar i tidstaket (äldre tid): Shen Kuo beskriver magnetkompassen 1088, Brahmagupta räknar med noll 628, Arkimedes, Ibn al-Haytham (poäng 1), Zhang Hengs seismoskop (1). I kärna 50 ligger i stället Rundetårn (poäng 4), Syrian Protestant College (4), Telstar 1 (3), Sydney Harbour Bridge (2), Kapobservatoriet (3), Stillahavskabeln (2). Kinas fyra stora uppfinningar (Wikipedia, Four Great Inventions, öppnad 2026-12-26): papper (Cai Lun) och tryck (Diamantsutran, Jikji, Gutenberg) ligger i kärnan, kompassen inte, och krutets ursprung saknas helt som händelse (bara Goryeos krutlaboratorium 1377, poäng 0). Orsak: 57 % av händelserna har poäng 0 (u1); kärnan rangordnar därmed bara de ~43 % som har något mått, och de små raderna fylls av regionala tak. Kärnan är alltså inte "viktigast" utan "bäst belagt på Wikipedia/Wikidata". Mått på `wikidata`-fältet: 1 615 av 4 365 händelser.
- **Förslag:** Vetenskap och uppfinningar: A. Behövs ändå en kärna ska en historiker göra en handlista (högst 60 vändpunkter, en källa per post) och poängen bara avgöra ordningen bland resten. Fyll på `wikidata` för de 242 av 333 vetenskapshändelser som saknar det innan någon poäng används.
- **Tar bort (två):** Poängbaserad kärna för vetenskap (ersätts av handlista); K4-poängen (kuraterade ytor, cirkulär enligt u1) i alla ämnen
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u4-historiker-status-forslag.json`; `(arbetsmapp, ej incheckad) bevis/u4-historiker-vetenskap-sok.json`; `(arbetsmapp, ej incheckad) skript-u4-historiker/05_status.py`; `(arbetsmapp, ej incheckad) urval/kernlistor/vetenskap.csv`

### u4-historiker-005 (allvar 2, uppmätt): Ekonomikärnan: Nintendo, IKEA, Pilsner, Tsingtao och tre broar och kanaler före världens första sedlar, Potosí-silvret och Antwerpens börs

- **Område:** ekonomi
- **Beskrivning:** UPPMÄTT ur u2_faller.csv. I kärna 50 (poäng): Nintendo 5, IKEA 4, Pilsner 1842 (2), Tsingtao-bryggeriet (2), Öresundsbron 3, Ölandsbron 2, Götakanal 4, Euron 6. Utanför kärna 50: Songstaten ger ut de första statliga sedlarna 1024 (poäng 0, kvar i tidstak 10), Silvret i Cerro Rico hittas 1545 (0), Mit’a i Potosí 1573 (0), Antwerpens börs 1531 (1), Tadmekka, handelsknutpunkten i Sahara 801 (0), Marshallplanen (0). Efter 1800 ligger 60 % av ekonomikärnan mot 41 % av alla ekonomihändelser, det vill säga kärnan är modernare än datan; taket per epok i `bal` dämpar inte detta. Källa för "självklart": Wikipedia Vital articles nivå 3 (Business and economics: Trade, Money, Bank, Finance m.fl.), som inte nämner varumärken; vilka enskilda händelser som är självklara är därför en frågeställning för historikern, inte ett svar.
- **Förslag:** Ekonomi: A. Frågan till historikern: ska världshandelns vändpunkter (sedlar, silver, börs, Sidenvägen, transsahariska handeln, Hansan) fästas före konsumtions- och infrastrukturhändelser? Ingen kärna före svaret.
- **Tar bort (två):** inget (förslaget lägger inte till något)
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u4-historiker-status-forslag.json`; `(arbetsmapp, ej incheckad) bevis/u4-historiker-kon-karna.json`; `(arbetsmapp, ej incheckad) urval/kernlistor/ekonomi.csv`

### u4-historiker-006 (allvar 2, uppmätt): Civilisationskärnan: självständighetsdagar för Fiji, Vanuatu och Slovakien och Kubakrisen före grundandet av Perserriket, Romerska republiken, Tangdynastin och Mauryariket

- **Område:** civilisationer
- **Beskrivning:** UPPMÄTT ur u2_faller.csv. I kärna 50: Fiji och Vanuatu blir självständiga (poäng 8), Slovakien (6), Brasília (7), Kubakrisen (11), Bastiljen (11). Utanför kärna 50 och blandning: Kyros grundar Perserriket 550 f.Kr. (poäng 2), Rom blir republik 509 f.Kr. (0), Tangdynastin grundas 618 (2), Kalinga erövras (Maurya, 3), Tyska kejsardömet 1871 (0), Kungariket Italien 1861 (2), Wienkongressen (3). Hanriket finns bara via Liu Bang blir kejsare (blandning, inte kärna). Poängen för Fiji, Vanuatu, Slovakien och Brasília vilar delvis på K2-felet (Wikidata-id delat med en stat, u3 fynd 006). Av 62 handmatchade VA4-riken finns alla som grupp i `data/empires/index.json` (se fynd 008), så rikena täcker det som civilisationskärnan släpper; motsvarande bosättnings- och maktskifteshändelser finns som kort. Efter 1945 ligger 32 % av civilisationskärnan mot 28 % av alla civilisationshändelser. Händelse "Romerska kejsardömet börjar" (Augustus) finns inte som händelse, bara som personkort och i rikesfilen (GISSAT att det är en lucka; full text på augustus/principat/kejsardöm gav 0 händelser).
- **Förslag:** Civilisationer: A tills kategorigränsen och K2-felen är rättade (u1 punkt 6b, u3 fynd 006). Då kan B prövas som sortering i listor, inte som dold mängd.
- **Tar bort (två):** inget (förslaget lägger inte till något)
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u4-historiker-status-forslag.json`; `(arbetsmapp, ej incheckad) bevis/u4-historiker-va-status.json`; `(arbetsmapp, ej incheckad) bevis/u4-historiker-riken-regel.json`; `(arbetsmapp, ej incheckad) urval/kernlistor/civilisationer.csv`

### u4-historiker-012 (allvar 2, sett): Ingen kärnlista är granskad av historiker och måttstockens egna fel går rakt in i dem

- **Område:** metod
- **Beskrivning:** Måttstocken (u1 avsnitt 10) och Försvararen (u3 fynd 016) säger själva att listorna inte ska användas före granskning. Min granskning (denna fil) hittar i krig, vetenskap, ekonomi, civilisationer och upptäckter fel som mekaniken inte kan se: enhetsmodellen (fynd 001), poäng 0 för 57 % (fynd 004), K2-fel (fynd 006), dubbletter (fynd 007). Ingen av listorna är därför användbar som den är; det som kan återanvändas är måttstockens mätning av var datan saknar mått.
- **Förslag:** Ingen kärna införs före en granskad golvlista per ämne; utslag A i alla mina ämnen tills dess.
- **Tar bort (två):** inget (förslaget lägger inte till något)
- **Bevis:** `(arbetsmapp, ej incheckad) urval/u3-forsvararen.md`

### u4-historiker-007 (allvar 3, uppmätt): Upptäcktskärnan: över hälften av Europa-platserna (5 av 9) går till personkort som dubbletter av sina händelser, och Dias, Ibn Battutas resa och Erik den röde släpps medan poäng 0 släpps in

- **Område:** upptäckter
- **Beskrivning:** UPPMÄTT ur kernlistor/upptackter.csv (bal50): sex personkort (Columbus, Marco Polo, Magellan, Vasco da Gama, Cook, Ibn Battuta) tar platser bredvid händelserna Columbus når Amerika, Magellans jordenruntsegling och Vasco da Gama når Indien. Bartolomeu Dias (1488, poäng 3), Ibn Battuta ger sig av (1325, 3) och Tordesillasfördraget (2) hamnar utanför kärna 50 (kvar i blandningen via fäst), medan poäng-0-poster som Cook når Australien, Saladoider når Antillerna, Dufuna-kanoten och Obsidian från Kozushima ligger i den. Kategorin rymmer också Tutankhamons grav och Laetoli-fotspåren, som är arkeologi, inte upptäcktsresor (u1 6b). Europa har 9 av 50 kärnplatser (18 %), varav 5 personkort, så dubbletterna tränger undan riktiga händelser. GISSAT: att poäng-0-posternas plats beror på Oceaniens andel av taket (34 % av kategorin).
- **Förslag:** Slå ihop person- och händelsekort med samma Wikidata-id före rangordning (u3 fynd 007); räkna kärnan bara på det globen ritar. Upptäckter: A.
- **Tar bort (två):** inget (förslaget lägger inte till något)
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u4-historiker-status-forslag.json`; `(arbetsmapp, ej incheckad) urval/kernlistor/upptackter.csv`; `(arbetsmapp, ej incheckad) skript-u4-historiker/09_va_status.py`

### u4-historiker-008 (allvar 3, uppmätt): Riken: A stöds av att alla 62 handmatchade Vital-4-riken finns; 200-årsregeln skulle ta bort nio av dem på tumbredd

- **Område:** riken
- **Beskrivning:** Jämförelse mot Wikipedia Vital articles nivå 4, History (öppnad 2026-12-26). UPPMÄTT: av 62 imperier och riken jag matchade mot `data/empires/index.json` (Achaemenid, Gupta, Kushan, Maurya, Han, Tang, Song, Mali, Songhai, Kanem–Bornu, Inca, Aztec, Mughal, Safavid, Osman, Majapahit, Khmer, Asante, Sokoto m.fl.) finns samtliga som grupp. Inte funna som grupp (sökning på id och sv/en-namn; flera finns som händelser): Mutapa, Tuʻi Tonga, Chavín, Wari, Moche, Ajuran, Hausastaterna. Regeln "minst 200 år eller nämnd" (u2) tar bort 9 av 62: Akkadiska riket (199 år), Kushan (194), Ashanti (195), Almoraviderna (149), Seldjukerna (161), Khwarezm (137), Timuridriket (153), Sokotokalifatet (99), Kungariket Hawaii (103). Gränsen 200 träffar tre riken inom sex år. Hela filen är 7,9 MB och laddas först när året närmar sig (u3 fynd 013), så vinsten är liten.
- **Förslag:** Riken: A. Instämmer med Nedskäraren och Försvararen. Luckorna (7 riken) till täckningsrundan.
- **Tar bort (två):** inget (förslaget lägger inte till något)
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u4-historiker-riken-regel.json`; `(arbetsmapp, ej incheckad) bevis/u4-historiker-riken-va4.json`; `(arbetsmapp, ej incheckad) skript-u4-historiker/04_riken_regel.py`

### u4-historiker-009 (allvar 3, sett): Personer i kärnorna: 21 % kvinnor mot 35 % av alla personkort; upptäckter 0 av 6, civilisationer 0 av 1 trots 31 kvinnor bland 63 personkort

- **Område:** balans (kön)
- **Beskrivning:** SETT/heuristik: kön avlästes ur svensk text (hon/hennes/drottning mot han/hans/kung); Wikidata P21 gick inte att hämta (429 från Wikimedia) och har inte kontrollerats. Av 148 personkort bedöms 52 (35 %) vara kvinnor. I kärna 50 (bal) ligger 43 personkort, varav 9 kvinnor (21 %): kultur 3 av 18 (Monroe, Umm Kulthum, Kahlo), vetenskap 2 av 7 (Marie Curie, Hypatia), religion 2 av 8, krig 1 (Jeanne d’Arc), natur 1 (Maathai), upptäckter 0 av 6 (alla 7 personkort i kategorin är män). Poolen i vetenskap är 2 kvinnor av 14 personkort, så kärnan skapar inte skevheten ensam. Civilisationer har 63 personkort varav 31 bedöms vara kvinnor (49 %), men bara ett personkort (Atatürk) når kärna 50. Personkort ritas inte på globen (u3 fynd 007), men de räknas i kärnan.
- **Förslag:** Rangordna personer för sig (u1 punkt 3) med golv för kvinnor och för icke-europeiska personer; kontrollera kön mot Wikidata P21 när åtkomsten fungerar. Luckan i vetenskap och upptäckter är en datafråga (nya källor), inte ett urvalsfråga.
- **Tar bort (två):** inget (förslaget lägger inte till något)
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u4-historiker-kon-karna.json`; `(arbetsmapp, ej incheckad) bevis/u4-historiker-kon-text.json`; `(arbetsmapp, ej incheckad) skript-u4-historiker/07_kon_text.py`

### u4-historiker-010 (allvar 3, uppmätt): Världsdelsbalansen för krig bygger på en enda koordinat per krig och ger Oceanien 0

- **Område:** krig, balans (världsdel)
- **Beskrivning:** UPPMÄTT ur krig-enheter.csv: Spanska inbördeskriget är "Afrika" (markören ligger i Tetouan), Pearl Harbor "Oceanien" (Hawaii, u1 punkt 4), Sjuårskriget "Amerika", Första världskriget "Europa". Taket per världsdel ger därmed fel bokföring. Krigskärnan bal 25 och 50 har Oceanien 0 trots 7 % i datan (Nya Zeelandkrigen, De australiska gränskrigen, Bougainville). Taket hindrar överrepresentation men inte frånvaro (u2 fynd 005). Egen jämförelse: av dödstalslistan är Asien 18 av 40 men 3 av 13 i kärna 50.
- **Förslag:** Låt historikern ange världsdelar (en eller flera) per krig i enhetstabellen (fynd 001); golv minst ett krig per världsdel och epok i varje krigslista (Emukriget, Nya Zeelandkrigen eller Kamehamehas krig för Oceanien).
- **Tar bort (två):** Beräknad världsdel via `region()` för krig (en koordinat)
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u4-historiker-dodstal-tabell.json`; `(arbetsmapp, ej incheckad) urval/kernlistor/krig-enheter.csv`

### u4-historiker-011 (allvar 3, uppmätt): Kärnorna är modernare än datan i fyra ämnen: efter 1800 ligger ekonomi 60 % mot 41 %, hälsa 64 mot 48, natur 64 mot 47, vetenskap 50 mot 41

- **Område:** balans (epok)
- **Beskrivning:** UPPMÄTT ur ALLA.csv (bal50) mot u2_faller.csv. Omvänt är kultur 24 % mot 43 % och civilisationer 48 % mot 58 % mer antika, så skevheten är inte enhetlig. Totalt 48 % efter 1800 i kärnorna mot 47 % i datan. Måttstockens taken är därmed inte en epokbalans per ämne. Samtidigt är datan själv tung efter 1945 (21 % av händelserna på 80 av 5 000 år, avsiktligt enligt u1).
- **Förslag:** Mät epokbalans per ämne i varje kärna före beslut; kräv att ingen epok avviker mer än 10 procentenheter från ämnets egen fördelning.
- **Tar bort (två):** inget (förslaget lägger inte till något)
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u4-historiker-status-forslag.json`; `(arbetsmapp, ej incheckad) urval/kernlistor/ALLA.csv`; `(arbetsmapp, ej incheckad) urval/u2_faller.csv`

### u4-historiker-013 (allvar 4, uppmätt): Luckor (saknas): självklara krig, vändpunkter och uppfinningar som inte finns som händelser

- **Område:** täckning (luckor, blockerar inget)
- **Beskrivning:** Bygger på öppnade listor (Wikipedia: List of wars by death toll, Vital articles nivå 3 och 4 History och Technology, Four Great Inventions; alla sekundärkällor, alla öppnade 2026-12-26) och full textsökning i data/events.json (sv och en, titel och sammanfattning). Krig utan enhet: Hundraårskriget, Peloponnesiska kriget, Rosornas krig, Engelska inbördeskriget, Hugenottkrigen, Reconquista, Tre kungadömena, An Lushan, Ming–Qing-övergången, Ryska och Kinesiska inbördeskrigen, Balkankrigen, Krimkriget (bara en belägring), Andra opiumkriget, Franska–tyska kriget, Pariskommunen, Andra boerkriget (bara Magersfontein), sovjetisk-afghanska kriget, Stora spelet. Händelser som saknas: Yaltakonferensen, Manhattanprojektet (bara Chicago Pile-1), Oljekrisen 1973 (bara OPEC 1960), Industriella revolutionen (som händelse, bara Watts kondensor), Augustus och kejsardömet (bara personkort). Vetenskap: periodiska systemet, Keplers lagar, Hippokrates, Vesalius, krutets ursprung, smartphone, artificiell intelligens. Riken som grupp saknas: Mutapa, Tuʻi Tonga, Chavín, Wari, Moche, Ajuran, Hausastaterna (flera finns som händelser).
- **Förslag:** Överlämna listan till täckningsrundan (`python3 tools/tackning.py`) och lägg poster med öppnad källa per post och `source-checked` som mest; fyll luckor först där de driver kärnan fel (krigsenheter, Förintelsen som enhet).
- **Tar bort (två):** inget (förslaget lägger inte till något)
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u4-historiker-krig-dodstal.json`; `(arbetsmapp, ej incheckad) bevis/u4-historiker-va4-modern-sok.json`; `(arbetsmapp, ej incheckad) bevis/u4-historiker-vetenskap-sok.json`; `(arbetsmapp, ej incheckad) bevis/u4-historiker-riken-va4.json`; `(arbetsmapp, ej incheckad) skript-u4-historiker/02_sok.py`

## 3. Luckor (saknas)

Se fynd u4-historiker-013 (allvar 4, blockerar inget). Byggd på öppnade listor och full textsökning i `data/events.json`, aldrig på minnet. Varje lucka som fylls kräver egen öppnad källa per post enligt källpolicyn.

## 4. Täckning (vad jag bedömt)

| Yta | Bedömd | Bevis |
|---|---|---|
| Krig: enhetsmodell, Förintelsen, dödstalslistan, världsdelstilldelning | ja, fynd 001, 002, 010 | `u4-historiker-dodstal-tabell.json`; `u4-historiker-krig-dodstal.json`; `u4-historiker-status-forslag.json` |
| Civilisationer och riken: kärnlista, K2-fel, grundande av VA-riken | ja, fynd 006, 003 | `u4-historiker-status-forslag.json`; `u4-historiker-va-status.json` |
| Ekonomi: kärna och epok | ja, fynd 005, 011 | `u4-historiker-status-forslag.json` |
| Vetenskap och uppfinningar: kärna, Fyra stora uppfinningar, poäng 0 | ja, fynd 004 | `u4-historiker-vetenskap-sok.json`; `u4-historiker-status-forslag.json` |
| Upptäcktsresor: kärna och dubbletter | ja, fynd 007 | `u4-historiker-status-forslag.json` |
| Riken: 200-årsregeln mot Vital 4 | ja, fynd 008 | `u4-historiker-riken-regel.json`; `u4-historiker-riken-va4.json` |
| Balans: världsdel, epok, kön | ja, fynd 009, 010, 011 | `u4-historiker-kon-karna.json`; `u4-historiker-kon-text.json`; `u4-historiker-status-forslag.json` |
| Luckor (saknas) | ja, fynd 013 | `u4-historiker-krig-dodstal.json`; `u4-historiker-va4-modern-sok.json`; `u4-historiker-vetenskap-sok.json` |
| Religion, kultur, människan, natur, hälsa, katastrofer, sport, rymden, klimat, barn | nej, utanför min kärnlista (andra roller); bara epokfördelning mätt (fynd 011) |  |
| Lager, bildlager, turer, Visste du?-kort, textmängd | nej, utanför min roll |  |

## 5. Provat

- Öppnade Wikipedia "List of wars by death toll" (topp 40), "Vital articles/Level/3" (History, Business and economics), "Level/4/History" (hela), "Level/4/Technology" (delvis) och "Four Great Inventions" 2026-12-26 via WebFetch; sidorna är trunkerade vid 100 000 tecken per anrop, så delar av Level 3 Technology/Science och Level 4 Technology (efter Energy) lästes inte.
- Läste Måttstockens (matt.md), Nedskärarens (u2-nedskararen.md) och Försvararens (u3-forsvararen.md) resultat och kernlistor/*.csv.
- Kontrollerade 40 krig mot data/events.json med regex på id och titel och full text över sammanfattningar (sv, en); 117 VA3/VA4-poster handmatchade mot data och räknade mot u2_faller.csv (kärna 50, blandning 50, tidstak 10).
- Kontrollerade 62 VA3/VA4-riken mot data/empires/index.json och räknade om u2:s 200-årsregel (92 nämnda, 327 kvar, 415 faller, samma tal som u2).
- Räknade personkort och kön i kärnorna med pronomenheuristik.
- Sökte efter Förintelsehändelser 1933–1945 (29 st) och deras status i alla förslag.

## 6. Ej provat

- Kön via Wikidata P21: Wikimedia svarade 429 (delad gräns); jag stoppade skriptet för att inte belasta gränsen. Könssiffrorna är heuristik, inte kontrollerade.
- Dödstalen i Wikipedia-listan är uppskattningar med stora spann och har inte kontrollerats mot forskningskälla; listan används bara som mätstock för vad som är "stort".
- Vilka poster i data som har källa som bär påståendet: ingen källkontroll av enskilda händelser gjordes (min uppgift gällde urvalet).
- Vital articles nivå 3 Technology/Science och delar av Level 4 Technology lästes inte (trunkering); vetenskapsjämförelsen vilar på Four Great Inventions, Level 4 Technology (del) och mina egna söktermer ur den delen.
- Religion, kultur, människan, natur, hälsa, katastrofer, sport, rymden, klimat och barn: ingen historikerprövning av kärnlistorna.
- Inget gjordes i Miro och ingen webbläsare användes. Inget av data eller repot är ändrat.

## 7. Källor som öppnats (2026-12-26)

- https://en.wikipedia.org/wiki/List_of_wars_by_death_toll
- https://en.wikipedia.org/wiki/Wikipedia:Vital_articles/Level/3
- https://en.wikipedia.org/wiki/Wikipedia:Vital_articles/Level/4/History
- https://en.wikipedia.org/wiki/Wikipedia:Vital_articles/Level/4/Technology
- https://en.wikipedia.org/wiki/Four_Great_Inventions
