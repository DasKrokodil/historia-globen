# k14-larare: historielärare (åk 4-6, 7-9) och intresserad vuxen

**Utslag:** Lektionerna fungerar tekniskt och är genomtänkta för 4-6 (LIX 28-40, svar på 24 av 25 frågor), men lärarens material är bundet till papper, det är rörigt kring tre projektorvägar, och de två F-3-lektionerna och Förintelsen/Kolonierna (45 min, 20/19 steg) stämmer inte med sina egna märkningar. Inget blockerar klassrummet; de värsta felen är oordning och missvisande hänvisningar, inte krascher.

Ingen webbläsare användes. UPPMÄTT = räknat ur data/skript, SETT = kod eller befintlig bild, GISSAT = min bedömning. Rörelse och bildfrekvens går inte att bedöma i programvaru-GL i molnet. Lgr22-kopplingen är ett antagande tills den kontrollerats mot Skolverket.

## Fynd (värst först)

### k14-larare-001 [allvar 2, sett] Lärarens material finns bara på papper, och allt skrivs ut i ett jobb
- Område: Lektion > utskrift (js/ui/print-sheet.js, js/ui/lesson.js)
- Lärarinstruktion, förkunskaper, Lgr22-koppling och förväntade svar visas ingenstans på skärmen: lesson.teacher läses bara i print-sheet.js rad 225, och lektionsläget har ingen lärarvy. Läraren som vill läsa instruktionen måste starta utskriften och titta i förhandsgranskningen. Knappen "Skriv ut elev- och lärarblad" skriver ett enda jobb med elevblad, Källdetektiv (egen sida), lärarblad och Svar (3-4 sidor per lektion, print-sheet.js rad 289-308). Ska 28 elevblad kopieras måste läraren själv välja sidintervall, och lärarbladet med facit följer lätt med in i klassuppsättningen. Elevbladet har ingen länk eller QR (länken står bara på lärarbladet, print-sheet.js rad 221), och utskriftsknappen försvinner om läraren laddar om sidan (teacher.printText). Provlägets jordens-tur visar sin lärarruta på skärmen (js/ui/jordens-tur.js rad 201, bara ?prova=jordens), så tekniken finns men används inte i de riktiga lektionerna. Själva utskriften är inte provad i fas 0 eller 1 och jag har ingen webbläsare: sidantalet är läst ur koden, inte sett.
- Förslag: Dela knappen i två: Elevblad (elevblad + Källdetektiv, med lektionslänken eller QR på bladet) och Lärarblad (instruktion, Lgr22, svar). Visa lärartexten som en hopfälld ruta i lektionsbandet när läraren startat via För lärare. Låt en lärare som har prövat utskriften (inte en agent) kontrollera sidantal.
- Tar bort: Svarsbladet som eget blad (flyttas in i lärarbladet, se 007); Presentationsläget (se 002)
- Bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt, arbetskopia av main 0aeb1e00/js/ui/print-sheet.js:225, arbetskopia av main 0aeb1e00/js/ui/print-sheet.js:289, (arbetsmapp fas 1, ej incheckad) bevis/t2-dator-lektion-kalla-kriget-s02-problem.png

### k14-larare-002 [allvar 2, uppmatt] Alla 21 lärartexter pekar på Presentationsläge, som inte går att nå i lektionen, och nämner aldrig duken
- Område: Lektionernas lärartext, För lärare, Duken
- Uppmätt över data/turer: 21 av 21 lektioners lesson.teacher.sv säger "Visa den med knappen Presentationsläge"; 0 av 21 nämner "Visa på duken". Presentationsläget ligger bara i För lärare, det kortet öppnas inte under pågående lektion (teacher.js rad 93-95), raden är dold i skärmar <=760 px (teacher.js rad 48), och bandet i lektionen har i stället Visa på duken. Beslutet 2026-12-21 ("Duken och Stor text är en lösning") gjorde duken och Stor text (Inställningar) till lösningen, men texterna i data uppdaterades aldrig. Tre projektorvägar finns (Presentationsläge, Duken, Stor text) och lärartexterna pekar på den som inte fungerar i lektionen. Läraren på en Chromebook eller telefon hittar ingen knapp med det namnet.
- Förslag: Ta bort Presentationsläget (js/controllers/presentation.js, raden i För lärare, ?presentation=1) och byt meningen i lärartexten mot "Tryck Visa på duken i bandet". Meningen är en mall i 21 lektioner x 5 språk. Duken och Stor text täcker projektorbehovet.
- Tar bort: inget (förslaget lägger inte till något)
- Bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt, arbetskopia av main 0aeb1e00/docs/beslut/2026-12-21-duken-och-stor-text-en-losning.md, arbetskopia av main 0aeb1e00/js/ui/teacher.js:93

### k14-larare-003 [allvar 2, sett] De två F-3-lektionerna bryter mot beslutet om lärarledd nivå och ligger över läsnivån
- Område: Lektionerna Människans vandring och Stenåldern i Norden (grades F-3)
- Beslutet 2026-12-13 säger att förskoleklass-åk 3 är lärarledd, utan elevgränssnitt och med bara samtalsfrågor och begrepp, "inga fakta". Ändå finns två F-3-lektioner med elevblad, stegfrågor, exit ticket och (för Människans vandring) Samtidighetsjakten för år 10 000 f.Kr., där en sjuåring ska "trycka Lägg till i jakten". Stegtexterna har ord som radiokoldateringar, uranseriedatering, kalibrerade, radiokolmetoden, forskargrupper och människoliknande; frågor som "Varför tror forskarna att de ristade ockrabitarna och pärlorna visar att människorna tänkte symboliskt?". LIX 36,0 och 38,0, alltså som åk 4-6-lektionerna (28,3-39,9). Texten säger "läs texterna högt", men högläsning gör inte orden begripliga. Ingen lågstadielärare har sett dem (gissat: de fungerar inte som skrivna). Ämnet är rätt (Lgr22 SO åk 1-3 B1 och B2) men formen stämmer inte med beslutet.
- Förslag: Behandla de två turerna som turer för läraren att visa, inte som elevlektioner: ta bort elevblad, uppdrag och stegfrågor för F-3, märk dem "visa för klassen" och skriv om stegtexterna i korta meningar eller flytta ämnet till kortet "Visa globen för yngre barn". Låt en lågstadielärare avgöra.
- Tar bort: Elevblad och exit ticket för F-3 (2 lektioner); Samtidighetsjakten för 10 000 f.Kr. (F-3-uppdraget)
- Bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-lektioner.json, (arbetsmapp, ej incheckad) bevis/k14-larare-lix.json, (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt, arbetskopia av main 0aeb1e00/docs/beslut/2026-12-13-skolnivaer-lagstadiet-och-gymnasiet.md

### k14-larare-004 [allvar 3, sett] Lektionslistan är oordnad: 21 rader om vartannat i årskurs, utan sammanfattning
- Område: För lärare > Lektioner (js/ui/teacher.js)
- Raderna kommer i turindexets ordning: 7-9 x10, 4-6 x4, 7-9 x3, F-3 x2, 4-6 x2. Varje rad är cirka 150 px hög på 400 px bredd (tre rader per skärm i bilden), så en lärare i åk 5 scrollar förbi tretton 7-9-rader för att nå Vikingatiden och sist två 4-6-rader (cirka 3 000 px totalt, uppskattat ur bilden, inte mätt). Raden visar bara titel, "Lektion · årskurs 7-9 · 30 min" och två knappar; inget om vilket Lgr22-stycke eller vilken period lektionen svarar mot (det står i lesson.curriculum och visas bara på papper). Den som söker "något om medeltiden" kan inte se det utan att starta. Vägen dit är kort (Meny, Hjälp, För lärare, Starta = 4 tryck enligt fas 0), så 60 sekunder räcker för den som vet var, men listan äter upp dem.
- Förslag: Sortera lektionerna efter årskurs under tre rubriker (4-6, 7-9, F-3) och skriv Lgr22-området i en kort rad under titeln (första delen av curriculum). Det är en sortering och en rad ur befintlig data, ingen ny funktion.
- Tar bort: inget (förslaget lägger inte till något)
- Bevis: (arbetsmapp fas 0, ej incheckad) bevis/m1-mobil-start-m-hjalp-larare.png, (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt, (arbetsmapp fas 0, ej incheckad) a1-sidhuvud-menyer.json

### k14-larare-005 [allvar 3, uppmatt] Förintelsen och Kolonierna är märkta 45 minuter men har 20 och 19 steg, och lärartexten säger själv att det inte ryms
- Område: Lektionerna forintelsen och kolonierna
- lesson.minutes är 45 i båda. Lärartexten säger "hela turen tar längre än en lektion. För 45 minuter: ... välj sju steg" och räknar upp vilka. Turen har ingen sjustegsväg: läraren ska hoppa över 13 respektive 12 steg live inför klassen med Nästa-knappen, på ett ämne där läraren enligt samma text ska vara särskilt förberedd. Stegtexterna är 920 respektive 1 196 ord; Förintelsen har 10 stegfrågor och 22 källor på elevbladet. Elevbladet blir flera sidor (radskattning 146 och 125 rader mot cirka 50-60 per A4, gissat). Övriga 7-9-lektioner har 6-8 steg, utom första och andra världskriget (14 steg, 30 minuter).
- Förslag: Gör 45-minutersvägen till själva lektionen (7 steg), och låt resten vara turen utan lektionsmärkning, eller märk lektionen med antal steg som ska användas. Då stämmer minuterna, elevbladet och lärartexten.
- Tar bort: inget (förslaget lägger inte till något)
- Bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-lektioner.json, (arbetsmapp, ej incheckad) bevis/k14-larare-elevblad-radskattning.json, (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt

### k14-larare-006 [allvar 3, sett] Ordförklaringarna syns bara på det tryckta elevbladet; eleven vid skärmen får inga begrepp
- Område: lesson.glossary (17 av 21 lektioner), begrepp och tidsbilder
- lesson.glossary (till exempel Rasteori, Getto, Folkmord, koloni, förslavad, ockra) används bara av print-sheet.js (rad 126-139). I lektionsläget på skärmen står ingen ordlista, ingen hovertext och ingen länk. För en klass med Chromebooks eller surfplattor utan skrivare når begreppen aldrig eleven. Begrepp som f.Kr., århundrade, "cirka" och källa har ingen förklaring på skärmen. Tidsbilden (metern, 1 mm = 100 år) finns, men bara i För lärare. Med positivt resultat: Rasteori finns i historiebruk-lektionen och Förintelsens begrepp är med, så innehållet finns; det är vägen till eleven som saknas.
- Förslag: Visa lesson.glossary som en hopfälld rad "Ord i den här lektionen" i lektionskortet eller på duken (data finns, 17 lektioner). Ta inte fram nya begrepp ur minnet.
- Tar bort: Dagens fråga i För lärare (se 012); Kopiera lärarlänk-knappen på varje lektionsrad (se 013)
- Bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt, arbetskopia av main 0aeb1e00/js/ui/print-sheet.js:126, (arbetsmapp, ej incheckad) bevis/k14-larare-lektioner.json

### k14-larare-007 [allvar 3, uppmatt] Två av tre lektionsfrågor har inget facit, men ett helt Svarsblad skrivs ut för varje lektion
- Område: Svarsbladet, stegfrågor i 7-9
- Uppmätt över data/turer: 101 stegfrågor i 21 lektioner, 32 har step.answer (4-6: 24 av 25; F-3: 0 av 8; 7-9: 8 av 68). Alla 21 har exitAnswer, så Svarsbladet skrivs alltid ut (hasAnswers), men för 7-9 står "källorna ger inget facit" på nästan varje rad. Det följer källpolicyn och är ärligt. Men läraren som ska leda en samtalsfråga om Kongofristaten får inget stöd för vad eleverna kan lyfta. Lärarbladet med LIX 43-52 (kalla kriget 51,9) i 7-9 är dessutom tungt för den som ska läsa det på rasten.
- Förslag: Slå ihop Svarsbladet med lärarbladet (en sida) och skriv "öppen fråga, se källor" kort i stället för en hel rad. Skriv inga nya facit utan källa.
- Tar bort: inget (förslaget lägger inte till något)
- Bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-lektioner.json, arbetskopia av main 0aeb1e00/js/ui/print-sheet.js:264

### k14-larare-008 [allvar 3, gissat] Ingen ingång för lärare på startsidan, och elevlänken laddar hela sidan (10,8 MB, 235 filer)
- Område: Startvägen till lärarmaterial, skolnät
- För lärare ligger i gruppen Hjälp i Meny, och bara raden "Undervisar du?" i Hjälp-kortet pekar dit; Kom igång-texterna, README och sitemap gör det inte (grep). Det finns ingen statisk sida med lektionslänkarna; lektionerna går bara att lista i appen. Fas 0 mätte 10 758 970 byte och 235 resurser för första laddning (lokalt, utan komprimering). 28 elever x 10,76 MB är cirka 301 MB över skolans nät (min egen multiplikation); riktigt nät, komprimering och cache är inte mätta, och elevlänkens egen laddning är inte mätt (gissat). Fas 1 körde alla 21 lektioner på mobil utan fel (200 steg), så funktionen håller; frågan är hur länge 28 enheter väntar.
- Förslag: Mät elevlänkens laddning på ett simulerat skolnät. Flytta För lärare till översta nivån i Meny (ett tryck mindre). Om siffran är hög: ladda bara det lektionen behöver (lagren i lesson.lock).
- Tar bort: Hjälp-gruppens extra nivå för För lärare (flyttas upp); Presentationsläge-raden i För lärare (se 002)
- Bevis: (arbetsmapp fas 0, ej incheckad) m1-mobil-start.json, (arbetsmapp fas 0, ej incheckad) bevis/m1-mobil-start-m-hjalp-larare.png, (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt

### k14-larare-009 [allvar 3, sett] Luckor i läroplanen: fem 7-9-lektioner svarar mot samma punkt, ingen mot industrialisering eller revolutioner, och källkritiken saknar lektion
- Område: Lektionernas täckning mot Lgr22 (antagande tills det kontrollerats mot Skolverket)
- Enligt lesson.curriculum (uppmätt) svarar västroms, hanrikets, songhairikets, aztekriket och inkariket-fall alla mot "Samhällsomvandlingar: högkulturer", medan docs/produkt/15 (delvis inaktuell, ej omräknad) anger 7-9 A3 industrialiseringen som "oförändrad lucka" och A4 revolutioner som delvis (bara händelser). Ingen 7-9-lektion nämner industrialisering eller revolutioner i curriculum. Källkritiken (7-9 A5) har tre turer men ingen lektion: "Hur vet vi det här?" (12-13 år, 6 steg, LIX 35,5) vore färdig för åk 6-7 men saknar lärarfält. Tio turer saknar lesson-fält (fem Fall-turer med 12-13 steg och LIX 43-50, Mammuten och pyramiden för 9 år). Lgr22-kopplingen är ett antagande tills den kontrollerats mot Skolverkets text.
- Förslag: Ge hur-vet-vi-det-har och mammuten-och-pyramiden lärarfält (inget nytt innehåll, bara lesson-fältet). Låt industrialiseringen vänta tills en lärare efterfrågar den. Räkna om Lgr22-kontrollistan innan någon påstår luckor.
- Tar bort: Elevblad och uppdrag för de två F-3-lektionerna (se 003); lesson-fältet i hanrikets-fall (Kina), eftersom Songhai, Azteker och Inka täcker samma punkt
- Bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-lektioner.json, (arbetsmapp, ej incheckad) bevis/k14-larare-lix.json, (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt, arbetskopia av main 0aeb1e00/docs/produkt/15-lgr22-kontrollista-historia.md

### k14-larare-010 [allvar 4, uppmatt] Grottmänniskor och evolution som stege rättas bara i ett hopfällt kort, aldrig i lektionerna eller missförstånden
- Område: Missförstånd och begrepp i förhistorien
- Sökning efter "grottmänniskor" i data/*.json, data/ui/sv.json och docs/lararstod gav 0 träffar. "Ett träd, inte en stege" står i det hopfällda avsnittet Förhistoria i För lärare (teacher.prehist.s4), som en lärare som inte öppnar det aldrig ser. Alla 20 poster i missuppfattningar.json handlar om Napoleon, vikingahjälmar, pyramider, Marco Polo med flera, ingen om människans utveckling. Människans vandring öppnar med Neandertalare, och spridningslagret är uttryckligen märkt "tolkning, inte vägar" (data/spridning.json), så pilmissförståndet är hanterat. "Ras" hanteras i historiebruk-lektionen (Rasteori) och Förintelsen (Folkmord m.fl.). Luckan är alltså grottmänniskor och stegen i just F-3/4-6-lektionerna.
- Förslag: Flytta meningen om träd och stege (redan skriven och med källa) in i lärartexten för Människans vandring. Skriv ingen ny sakuppgift utan källa; en post i missuppfattningar.json kräver öppnad källa.
- Tar bort: inget (förslaget lägger inte till något)
- Bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt, arbetskopia av main 0aeb1e00/data/spridning.json, arbetskopia av main 0aeb1e00/data/missuppfattningar.json

### k14-larare-011 [allvar 4, uppmatt] För lärare säger att Samtidighetsjakten är "inte kopplad till lektionerna", men 11 av 12 uppdrag hör till en lektion och ryms inte i lektionstiden
- Område: Uppdrag/Samtidighetsjakten (js/ui/uppdrag.js, data/uppdrag.json)
- teacher.huntText (alla fem språk) säger "Ett fristående uppdrag ... inte kopplat till lektionerna". Uppmätt i data/uppdrag.json: 11 av 12 har fältet lesson, och lektionens slutkort och utskriften länkar till dem. Utskriften säger dessutom att uppdraget inte ryms i lektionens tid (print-sheet.js, missionLines). Elva uppdrag är nästan samma mall ("Hitta tre händelser i tre olika världsdelar som pågick år X"). Det är dock den enda aktivitet där eleven själv använder samtidighetsidén, så värdet är större än mallen visar (gissat, ingen elev har prövat).
- Förslag: Rätta texten i För lärare så att den stämmer med datan, och säg att uppdraget är hemuppgift eller fördjupning. Behåll mallen men tala om vilka lektioner den hör till.
- Tar bort: inget (förslaget lägger inte till något)
- Bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt, arbetskopia av main 0aeb1e00/data/uppdrag.json

### k14-larare-012 [allvar 4, gissat] Quiz, Dagens fråga och Sant eller myt är tre rader för samma motor
- Område: För lärare > Quiz och Dagens fråga (js/ui/quiz.js, js/daily-question.js)
- quiz.json har 38 frågor: 20 "vilken kom först", 17 "lägg i ordning" och en "närmast". Dagens fråga använder samma motor med en fråga per dag. Sant eller myt ligger i samma quiz (20 missuppfattningar). Kopplingen till Lgr22 är svag för de 37 första (tidsordning på godtyckliga händelsepar, till exempel Tenochtitlan mot Oxford), medan missuppfattningarna tränar källkritik (7-9 A5). Texten på raden säger "ur Visste du?-korten", men frågorna byggs ur händelse-id. Klassrummet förlorar inget märkbart på att ta bort Dagens fråga ur För lärare (ingen pilot har visat annat; gissat).
- Förslag: Ta bort Dagens fråga-raden och behåll Quiz (med Sant eller myt). Låt en lärare avgöra om de 37 tidsordningsfrågorna behövs.
- Tar bort: inget (förslaget lägger inte till något)
- Bevis: arbetskopia av main 0aeb1e00/data/quiz.json, arbetskopia av main 0aeb1e00/js/ui/teacher.js, (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt

### k14-larare-013 [allvar 5, gissat] Tre vägar att starta en lektion och fyra att ge eleverna länken
- Område: Lektionsstart och delning (teacher.js, tour.js, lesson.js, qr-sheet.js)
- Lektioner startas från För lärare, från varje Turer-rad (21 lektionsknappar) och via länk med m=lektion. Länken till eleverna finns som Kopiera lärarlänk (med r=lararen, som ger lärarens knappar), som länk på lärarbladet, som QR i bandet och som Dela under Mer. Delar läraren den kopierade lärarlänken i stället för elevlänken får eleverna lärarens knappar och lämnar lektionen utan bekräftelsefråga (teacher.js, lesson.js finish; gissat som felsteg, inte provat). Raderna ser likadana ut.
- Förslag: Ta bort lektionsknapparna i Turer-menyn (För lärare blir enda starten) och slå ihop länkarna till en elevlänk och en QR. Behåll lärarrollen som en omkopplare i bandet.
- Tar bort: inget (förslaget lägger inte till något)
- Bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt, arbetskopia av main 0aeb1e00/js/ui/lesson.js:75, arbetskopia av main 0aeb1e00/js/ui/teacher.js

## Behåll (sett, ingen ändring föreslås)
- Fas 1 körde alla 21 lektioner på mobil utan fel (200 steg).
- 4-6-lektionerna har LIX 28-40 och svar på 24 av 25 frågor; alla 21 har Lgr22-koppling och exit ticket med svar.
- Människans spridning är uttryckligen "tolkning, inte vägar" (data/spridning.json); osäkerhet visas öppet ("omtvistat", spann).
- "Om urvalet" finns i Källor (sources.urval.*), vilket svarar på den vuxnes fråga om varför just dessa händelser.

## Samlad lista över borttagningar (varje punkt räknas en gång; DasKrokodil beslutar)
1. Presentationsläget (002)
2. Dagens fråga i För lärare (012)
3. Svarsbladet som eget blad (007)
4. Lektionsknapparna i Turer-menyn (013)
5. Elevblad, exit ticket och uppdrag för F-3 (003)
6. Kopiera lärarlänk (013)
7. Hjälp-gruppens extra nivå för För lärare (008)
8. lesson-fältet i hanrikets-fall (009)

## Täckning
- Lektionerna (21 st, data/turer): Antal steg, minuter, frågor, svar, ordförklaringar, Lgr22-koppling, läsbarhet (LIX), tilltal i en/de/es/fr för F-3 och 4-6 (bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-lektioner.json, (arbetsmapp, ej incheckad) bevis/k14-larare-lix.json)
- Lärarens väg (Meny, Hjälp, För lärare, Starta): Läst ur kod och fas 0-rader (3-4 tryck mobil); inte körd av mig (bevis: (arbetsmapp fas 0, ej incheckad) bevis/m1-mobil-start-m-hjalp-larare.png, (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt)
- Lektionsläget och bandet (Skriv ut, QR, duk, Lämna): Sett i fas 1-bild; fas 1 körde 21 lektioner utan fel (bevis: (arbetsmapp fas 1, ej incheckad) bevis/t2-dator-lektion-kalla-kriget-s02-problem.png)
- Utskrift (elev, källdetektiv, lärare, svar): Läst ur print-sheet.js; sidantal skattat, inte sett (bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-elevblad-radskattning.json, (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt)
- Elevlänk och lärarlänk: Kodläst; elevlänkens laddningstid ej mätt (bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt)
- Quiz, Dagens fråga, Sant eller myt, Samtidighetsjakten: Datamått (38 frågor, 20 myter, 12 uppdrag); aldrig spelade (bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt, arbetskopia av main 0aeb1e00/data/quiz.json)
- Begrepp och missförstånd (grottmänniskor, stege, vandring som pil, ras, osäkerhet): Sökning i data och ui-text; spridning och osäkerhet bedömda som väl hanterade (bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt, arbetskopia av main 0aeb1e00/data/spridning.json)
- Läroplanskoppling (Lgr22) och luckor: lesson.curriculum x 21 jämfört med docs/produkt/15 (delvis inaktuell); antagande, ej kontrollerat mot Skolverket idag (bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-lektioner.json, (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt)
- Intresserad vuxen: Turer, Om urvalet, källor per steg: Läst i data (sources.urval i ui-texten, källor per steg); inget provat som besökare (bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt)
- Duken, Presentationsläge, Stor text: Kod och beslut läst; duken ej provad i webbläsare (bevis: (arbetsmapp, ej incheckad) bevis/k14-larare-kodbevis.txt)

## Provat
- Räknade steg, frågor, svar, ordförklaringar, minuter och Lgr22-fält för alla 21 lektioner (skript-k14-larare/lektioner.py)
- Räknade LIX för alla 33 turers stegtexter (skript-k14-larare/lix.py; LIX är grovt och inte validerat för barn)
- Sökte formella tilltal (Sie, usted, vous) i F-3 och 4-6 lektionerna: inga elevtexter med formell form (träffar var "sie" = hon/de eller lärartext)
- Läste print-sheet.js, teacher.js, lesson.js, duk.js, presentation.js, uppdrag-rules.js, tour-format.js
- Läste fas 0 (a1, a5, m1) och fas 1 fellista samt två befintliga bilder (För lärare mobil, kalla kriget dator)
- Jämförde lärartexternas hänvisningar med knappar i index.html (Presentationsläge mot duken)

## Ej provat
- Riktig utskrift och sidantal (ingen webbläsare; skattning bara)
- Elevlänkens laddningstid och skolnät (ingen webbläsare, ej mätt)
- Duken, QR och Lyssna-knappen i körning
- Rörelse och bildfrekvens går inte att bedöma i programvaru-GL i molnet
- Riktiga lärare, riktiga elever (ingen pilot, antaganden)
- Skolverkets kursplan öppnades inte på nytt: Lgr22-kopplingen är ett antagande
- Faktainnehållet i stegtexterna kontrollerades inte mot källor (utanför uppdraget)
- Språken de/es/fr bedömdes bara för tilltal, inte för innehåll
