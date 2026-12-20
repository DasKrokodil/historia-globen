# Benchmark: historieatlaser, jordglobar, tidsspel och skolmaterial

Datum: 2026-12-20. Syftet är idéer att inspireras av, enligt [beslutet om benchmark i analyserna](../beslut/2026-11-03-benchmark-i-analyserna.md): bara idéer, aldrig kopierad kod, bild, text eller data. Inget är kopierat. Föregångare: [benchmark 2026-11-07](2026-11-07-benchmark-skola-atlaser-spel.md); de idéerna (citera-knapp, epokknappar, missuppfattningsquiz, Skolverket-bevakning, OHM som kontrollkälla) upprepas inte här.

**Så är det gjort:** varje sida öppnades 2026-12-20 från molnsessionen i Chromium (Playwright) i två storlekar, dator 1366×800 och mobil 400×800 (pekskärm), med en skärmbild och sidans text efter cirka 6 sekunder. På några sidor klickade jag vidare (spela en runda, öppna ett objekt). Det som står under "Såg" är det jag faktiskt såg på skärmbilden eller i sidans text. Det som inte gick att se står under "Kunde inte kontrollera". Licens, konto och pris anges bara när det stod på sidan. Idéerna är mina förslag och är märkta som det. Sökningar och förfrågningar innehöll inga namn eller projektuppgifter.

Fokus: (a) första intrycket, (b) tidsreglage och skala, (c) mobil, (d) överlappande paneler och att stänga, (e) osäkerhet och källor, (f) delning och skola, (g) laddtid.

## Översikt

16 sidor i fyra grupper. "Ny" betyder att sidan inte fanns i förra benchmarket.

| # | Sida | Grupp | Ny? | Licens, konto eller pris (som det stod) |
| --- | --- | --- | --- | --- |
| 1 | [Running Reality](https://www.runningreality.org/) | Atlas | Ny | Ej angiven; länkar "Volunteer", "Suggest an edit", "Citations" |
| 2 | [OpenHistoricalMap, kartvyn](https://www.openhistoricalmap.org/) | Atlas | Ny vy (förra gången bara villkorssidan) | "dedicated to the public domain", Log In / Sign Up |
| 3 | [TimelineJS (Knight Lab)](https://timeline.knightlab.com/) | Tidslinjeverktyg | Ny | "an open-source tool" |
| 4 | [HyperHistory Online](https://www.hyperhistory.com/online_n2/History_n2/a.html) | Tidslinje | Ny | Ej angiven; sponsras av Starfall Education Foundation |
| 5 | [Chronas](https://chronas.org/) | Atlas | Återbesök, **ändrad** | Ej angiven |
| 6 | [NASA Eyes on the Earth](https://eyes.nasa.gov/apps/earth/) | Glob | Ny | Ej angiven |
| 7 | [earth.nullschool.net](https://earth.nullschool.net/) | Glob | Ny | Ej angiven; "get the app!" |
| 8 | [Windy](https://www.windy.com/) | Karta | Ny | Free och Premium ("Go Premium"), Login |
| 9 | [Google Earth (webb)](https://earth.google.com/web/) | Glob | Ny | "Standard · Upgrade now"; datalager "Included with Professional and Professional Advanced plans" |
| 10 | [Chronophoto](https://www.chronophoto.app/) | Spel | Ny | "© 2026 Chronophoto. All rights reserved."; inloggning valfri |
| 11 | [TimeGuessr](https://timeguessr.com/) | Spel | Ny | Ej angiven; Log in finns |
| 12 | [Wikitrivia](https://wikitrivia.tomjwatson.com/) | Spel | Ny | "Data from Wikidata and Wikipedia"; inget konto syntes |
| 13 | [Kahoot! för skolor](https://kahoot.com/schools/) | Quiz och skola | Ny | "Start for FREE", Kahoot!+ "From $3/mo. Save 20% until December 23" |
| 14 | [SO-rummet](https://www.so-rummet.se/kategorier/historia) | Skolmaterial | Ny | "© 2026 SO-rummet.se"; annonser, Logga in |
| 15 | [Forum för levande historia](https://www.levandehistoria.se/) | Skolmaterial | Ny | Ej angiven; "Kostnadsfria kurser och verktyg" |
| 16 | [Rijksmuseum, samlingen](https://www.rijksmuseum.nl/en/rijksstudio) | Museisamling | Ny | Ej angiven på sidan; Login |

**Direkta länkar till det som verifierades** (öppnade 2026-12-20):

| Påstående | Sida |
| --- | --- |
| Running Reality: objektkort med livstid, "factoids" per år, "Citations", befolkningskurva | https://www.runningreality.org/ (klick på ett område) |
| OpenHistoricalMap: Range, Time Jump, Speed, uppspelning i kartvyn | https://www.openhistoricalmap.org/ |
| TimelineJS: open source, kalkylark som källa, "not more than 20 slides" | https://timeline.knightlab.com/ |
| Chronas: Empire Stories, "Play its history", "At this time", "Pictures of this time" | https://chronas.org/ (TRY IT) |
| NASA Eyes: "Data observed on December 19, 2026", Create Timelapse, SHARE | https://eyes.nasa.gov/apps/earth/ |
| Chronophoto: "Photo was taken in 1904" med gissning och facit på samma skala | https://www.chronophoto.app/ |
| Wikitrivia: "Wikidata / Wikipedia" på kortet i spelet | https://wikitrivia.tomjwatson.com/ (Daily → Start) |
| Kahoot: "Read each question aloud … no reading required", pris | https://kahoot.com/schools/ |
| SO-rummet: "Lästid 5 minuter · Lyssna · Dela · Kopiera länk · Quiz" | https://www.so-rummet.se/kategorier/historia |
| Forum för levande historia: "Lyssna · Teckenspråk · Lättläst · English", "Ny utskrivbar utställning" | https://www.levandehistoria.se/ |
| National Geographic MapMaker: "designed for teachers, students …", lektionsserier | https://www.nationalgeographic.org/learn/educators/mapmaker-launch-guide |

## Vad har ändrats sedan förra benchmarket

- **Chronas** fungerar nu i vår session (förra gången "Error Loading Data"). Kartan visas som en **glob** med riken i färg, en bandad tidslinje (Ancient … Modern) och en ny funktion **Empire Stories** (se nedan). Bannern "Let us know on GitHub" finns kvar.
- **Histography** visade i dag bara en bot-kontroll ("Please wait while your request is being verified"), förra gången en laddningsskärm. Inget nytt gick att se.
- **OpenHistoricalMap:** förra gången kontrollerades bara licensen. Nu syntes kartvyns tidsreglage (se nedan), men kartbilderna laddades inte i vår session (grå yta).

## Historieatlaser och tidslinjer

### 1. Running Reality (runningreality.org)
- **Såg:** startar direkt på en karta över Nordamerika den **07/04/1776**, utan välkomstruta. Överst ett stort gult datum med stegknappar på båda sidor: **100, 10, Y, M, D** (bakåt och framåt), och till höger en linjal 3000BC–2000AD med ett litet gult handtag som visar fönstret. I mobil krymper stegraden till **10 och Y** åt vardera hållet. En sökruta med flikarna Interests, Nearby och Guide ("Personal tours are coming soon"). Nere till höger hela tiden: **"Volunteer - Suggest an edit - Citations"**. Klick på ett område (Kiowa) öppnar ett kort till vänster med typ ("CulturalGroup"), namn, **livstiden "950 AD › 1835 AD" med pilar**, "4 factoids" där varje rad är ett årtal och en förändring ("1000AD exists", "1835AD federated"), "Citations 3 citations" (hopfällt), en befolkningskurva och "ADD DATA". Kortet stängs med ×. Startsidan laddade på under en sekund.
- **Idé för oss:** (1) två pilar vid rikets eller krigets årtal i faktarutan som hoppar till första respektive sista året. (2) Tidsstämplade "förändringsrader" i rikeskortet (när det bildades, delades, föll), var och en med sin källa. (3) Källor och felrapport som en fast, liten rad i hörnet, inte bara i menyn.
- **Kunde inte kontrollera:** licens för data, vad "Citations" innehåller (fälldes inte ut), hur 3D-läget och WALK fungerar.

### 2. OpenHistoricalMap, kartvyn (openhistoricalmap.org)
- **Såg:** en välkomstruta till vänster ("Welcome to OpenHistoricalMap! … dedicated to the public domain") med × och knapparna Learn More och Start Mapping. Nere till höger en tidspanel: **Range** (månad, dag, år, AD/BC för början och slut, "Set"), datumet i stor text ("December 20, 1926") med en pennikon, ett reglage mellan intervallets ändar, uppspelning (spela, till början, till slutet, upprepa) och väljarna **Time Jump** (1 day … 100 years) och **Speed** (5 s, 2 s, 1 s). I mobil tar tidspanelen nästan halva skärmen och har en egen fäll-pil.
- **Idé för oss:** att intervallets ändar och steglängden står öppet bredvid reglaget. Vi har redan intervall och hastighet; det som är nytt är att panelen i mobil kan fällas ihop till en rad med en pil, så att kartan blir fri.
- **Kunde inte kontrollera:** själva kartan (bilderna laddades inte här), om datumet går att skriva in direkt.

### 3. TimelineJS (timeline.knightlab.com)
- **Såg:** "Easy-to-make, beautiful timelines", en stor knapp MAKE A TIMELINE. "TimelineJS is an open-source tool … Beginners can create a timeline using nothing more than a Google spreadsheet." Skrivråd: "Keep it short. We recommend not having more than 20 slides", "Pick stories that have a strong chronological narrative", "Include events that build up to major occurrences — not just the major events". En banner om en ny version ("Try it here").
- **Idé för oss:** skrivråden passar våra turer: högst cirka 20 steg, en tydlig kronologisk berättelse, och med det som ledde fram till händelsen, inte bara toppen. Kan bli en rad i turernas skrivregler.
- **Kunde inte kontrollera:** exempeltidslinjen ovanför laddades inte klart (tom ram), och licensen för själva koden står inte på sidan.

### 4. HyperHistory Online (hyperhistory.com)
- **Såg:** en äldre sida med runda knappar till vänster (Options, People, History, Events, Maps), knappar längst ned (Index, Science, Culture, Religion, Politics, Book Text) och texten "Over 3000 files covering 3000 years of world history". En ruta: "In 2018 Hyperhistory (the website) was purchased by Starfall Education Foundation in order to assure the website's continued availability to the public."
- **Idé för oss:** ingen ny funktion; ett exempel på att en historiesida kan leva länge om någon tar ansvar för den. Det talar för att vi håller fast vid "inget byggsteg" och statiska filer.
- **Kunde inte kontrollera:** de tidslinjer som ligger bakom knapparna (öppnades inte).

### 5. Chronas, återbesök (chronas.org)
- **Såg:** en glob med riken år 1000, en vänsterspalt med ikoner och en tidslinje längst ned som visar både epokband (Ancient … Modern) och ett inzoomat sekelband (0800–1200). Överst en banner "NEW Empire Stories: TRY IT" med ×. Klick på TRY IT öppnar en panel till höger om ett område (Thrace) med flikarna **Ruler, Culture, Religion, Faith**. Under Ruler: "Byzantine Empire 395 to 1454", en **kurva över rikets storlek** med en punkt för valt år, "1000 · 51 provinces", en knapp **"Play its history"**, flikarna Story och Article, en lista **"At this time"** (årtal och händelse, "Show 8 more") och **"Pictures of this time All 330"**. Panelen stängs med ×. I mobil ligger kartan bakom en smal ikonspalt och tidslinjen ligger över nedre delen av kartan.
- **Idé för oss:** (1) en liten kurva över rikets yta i rikeskortet, med det valda året markerat och en knapp som spelar upp rikets livstid. Våra riken har redan gränser per år (Cliopatria), så ytan går att räkna fram ur data vi har. (2) En kort lista "vid den här tiden" i rikeskortet: händelser inom rikets område nära det valda året.
- **Kunde inte kontrollera:** varifrån kurvans siffror och bilderna kommer, och licensen.

### Även öppnade i gruppen
- **Timeline Index (timelineindex.com):** startsida med WHO · WHAT · WHERE · WHEN och menyn "Browse • Quest • Dates • Zodiac • Free Embeds • Free Posters • Books • Signup", "2026 © Timeline Index". Undersidorna öppnades inte (en gissad adress gav 404). Inga idéer utöver förra benchmarket.

## Jordglobs- och kartupplevelser

### 6. NASA Eyes on the Earth (eyes.nasa.gov/apps/earth)
- **Såg:** en glob i rymden med satelliternas namn och banor, rubriken "Eyes on the Earth | Vital Signs of the Planet", en orange rad **"LATEST EVENT: The Stormy Southwest Pacific ›"** och en rad längst ned med datalager (Satellites Now, Visible Earth, Air Temperature, Carbon Dioxide …), **LIVE**, inställningar och helskärm. Nere till höger: **"Data observed on December 19, 2026"** med ett **(?)** och knappen **Create Timelapse**. Överst **SHARE**. I mobil: lagren bakom en knapp, LIVE som egen knapp, och "Observed on December 19, 2026 (?)" under globen.
- **Idé för oss:** att förklara vad globen visar *just nu* med ett litet (?) vid årtalet: vilket år, att tonade markörer är "nära i tid" och var datan kommer från. Och "senaste händelse" som en enda rad ingång för förstagångsbesökare, i stället för en ruta som täcker globen.
- **Kunde inte kontrollera:** vad (?) visar och hur timelapsen delas.

### 7. earth.nullschool.net
- **Såg:** bara en glob med animerade vindar mot svart bakgrund. Allt annat är gömt bakom **"earth ≡"** nere till vänster; nere till höger "get the app!" med ×. Ingen text, ingen ruta, ingen meny syns från början. Laddade minst av alla globsidor (cirka 0,1 MB vid load-händelsen).
- **Idé för oss:** ett "visningsläge" för projektor eller den framtida fysiska globen, där allt utom globen och årtalet göms bakom en enda knapp. Visar också hur stark en första bild blir när den inte delar plats med något.
- **Kunde inte kontrollera:** menyns innehåll (öppnades inte).

### 8. Windy (windy.com)
- **Såg:** en karta med vind och temperatur, väder för en ort överst till vänster och direkt under en ruta **"Windy Premium"** som jämför Free och Premium. Till höger en lodrät lista av lager, var och en med **en rund förhandsbild** (Weather radar, Satellite, Wind, Rain …). Längst ned en tidslinje med dagar (Sun 20 … Sun 3), en spela-knapp och en flagga med klockslaget ("9 AM") ovanför reglaget. I mobil täcker väder- och Premium-rutorna cirka en tredjedel av kartan.
- **Idé för oss:** (1) runda förhandsbilder i Lager-menyn, så att man ser vad lagret gör innan man slår på det. (2) Årtalet som en flagga ovanför reglagets handtag. Varning: att en reklamruta ligger över kartan från start är just det vi ska undvika.
- **Kunde inte kontrollera:** om Premium-rutan går att stänga för gott.

### 9. Google Earth, webbversionen (earth.google.com/web)
- **Såg:** globen syns bakom en stor ruta **"New from Google Earth"** om datalager som ingår i betalda planer, med × och knapparna See plans och Explore data layers. Samtidigt en tipsruta till vänster ("Find and manage all your projects …", Dismiss). Överst "Standard · Upgrade now". Längst ned "Data attribution", skala och kamerahöjd. Sidan hämtade mest data av alla globsidor (cirka 12,5 MB enligt mätningen).
- **Idé för oss:** ett motexempel. Två rutor över globen vid första besöket gör att man inte ser vad sidan är. Stöder att globen ska vara det första man ser (jämför vår kända UX-skuld om Dagens citat, #3558).
- **Kunde inte kontrollera:** Voyager (berättelserna); jag hittade ingen ingång utan att stänga rutorna och leta, och gick inte vidare.

### Även öppnade i gruppen
- **CesiumJS Sandcastle:** ett galleri för utvecklare (Cesium 1.148.1, "Share", "Standalone"), bland annat ett exempel som visar en panoramabild "from an equirectangular image". Ingen användarupplevelse att jämföra; inget beroende föreslås.
- **National Geographic MapMaker:** adressen skickas vidare till en lärarguide: "designed for teachers, students and National Geographic Explorers", lektionsserier om bland annat "ancient trade routes like the Silk Road", och verktyget öppnas i en ArcGIS-app. Själva verktyget gick inte att öppna (för många omdirigeringar i Chromium, laddningsfel på en annan adress).

## Kunskaps- och tidsspel

### 10. Chronophoto (chronophoto.app)
- **Såg:** "What year was this photo taken?", ett gammalt fotografi, ett stort årtal i en pill och ett reglage 1900–2025 med tickar var femte år. Flikarna Unlimited, **Daily** och **Party**, "Round 1 of 5" och en statistikknapp. Efter Submit: **"Photo was taken in 1904"**, och på samma reglage syns både gissningen (vit ring vid 1960) och svaret (röd punkt vid 1904) med en röd stapel mellan dem, poäng 0 och "Next round". Sidan finns på 16 språk, bland dem svenska. "© 2026 Chronophoto. All rights reserved."
- **Idé för oss:** att visa *avståndet* mellan gissning och facit som en stapel på tidslinjen. Det lär ut skala ("56 år fel") utan att vi behöver poäng, och passar Dagens fråga, som i dag är utan poäng.
- **Kunde inte kontrollera:** fotografiets källa och licens (syntes inte i den del jag såg), hur Party fungerar.

### 11. TimeGuessr (timeguessr.com)
- **Såg:** en mörk världskarta i bakgrunden och tre stora bildkort: **Singleplayer** ("Random games, party modes and more"), **Multiplayer** ("Play against other players") och **Daily** ("Play the daily challenge"). Språkväljare, Log in, appbutiker, Discord, Reddit, Instagram. Startsidan var den långsammaste i spelgruppen (cirka 4 s i dator, 6 s i mobil, över 200 förfrågningar).
- **Idé för oss:** tre tydliga val med bild på första skärmen är ett snabbt sätt att säga vad sidan är. Vi kunde pröva samma sak i Turer (tre bildkort för start, inte en lista).
- **Kunde inte kontrollera:** själva spelet (inget klick in).

### 12. Wikitrivia (wikitrivia.tomjwatson.com)
- **Såg:** en nästan tom startsida: "Wikitrivia – Put the world's knowledge in chronological order", knapparna **DAILY** och **FREE PLAY**, två länkar till andra spel, "Data from Wikidata and Wikipedia", "Privacy", "Have feedback? Please report it on GitHub". I spelet: tre tomma prickar (liv), ett kort med en händelse att placera och ett kort med årtal. På kortet står **"Wikidata / Wikipedia"** när det har lagts. Sidan var bland de lättaste (cirka 0,35 MB) och snabbaste.
- **Idé för oss:** en mening och två knappar räcker för att förstå ett spel på tio sekunder. Liv i stället för poäng (tre misstag) är ett mjukare sätt att avsluta en runda. Vi har redan "Lägg i tidsordning" och visar källor i svaret.
- **Kunde inte kontrollera:** hur ett felsvar visas.

### 13. Kahoot! för skolor (kahoot.com/schools)
- **Såg:** "Kahoot! for K12 teachers and schools", "Start for FREE", Kahoot!+ "From $3/mo. Save 20% until December 23". För de yngsta: "Lead the game yourself. Read each question aloud while students respond by tapping colors and shapes, no reading required." Funktioner som "real-time reports", "Create with AI, or import your Canva, Google, and PowerPoint slides". Sidan hämtade mest av alla (cirka 21 MB, 133 förfrågningar).
- **Idé för oss:** frågor som kan besvaras utan att läsa: läraren (eller webbläsarens röst) läser upp, och svarsalternativen har både färg och form. Vi har uppläsning i faktarutan; den kan prövas i quiz och Dagens fråga för yngre elever.
- **Passar inte:** konton, livespel mot server och realtidsrapporter går emot "inget byggsteg, ingen backend".

## Skolmaterial och museer

### 14. SO-rummet (so-rummet.se)
- **Såg:** kategorisidan Historia börjar med en bild och en kort text om att historia "bygger på individuella tolkningar" och att det "är därför viktigt att vara källkritisk". Under rubriken en rad: **"Lästid 5 minuter · Lyssna · Dela · Kopiera länk · Quiz"**. Menyn har "Lektioner och lärarmaterial" och "Quiz & flashcards". Annonsmärkta ytor ("ANNONS") och en kakruta som i mobil täcker nedre tredjedelen. Långsammast av de svenska sidorna vid första målning (cirka 2–3 s).
- **Idé för oss:** en enda rad under rubriken med lästid, Lyssna, Dela och Quiz. För våra turer och lektioner skulle "cirka N minuter" och "Quiz" i samma rad svara på lärarens första fråga.
- **Kunde inte kontrollera:** quizet och flashkorten (kräver troligen inloggning, ej prövat).

### 15. Forum för levande historia (levandehistoria.se)
- **Såg:** överst **"Lyssna · Teckenspråk · Lättläst · English"**. En öppen driftruta: "Problem med filmer. För tillfället är det många av våra filmer som inte fungerar …". Puffar som **"Ny utskrivbar utställning: Flykten över Norge"**, "Boka workshop för din klass", "För dig som jobbar i skolan: Undervisningsmaterial …", och en utställning märkt "För barn i åldern 9–12 år".
- **Idé för oss:** (1) en **lättläst** version av korta texter för de yngsta, som eget språkval bredvid svenska. (2) En öppen, kort driftruta när något inte fungerar (till exempel bilder eller källsidor), i stället för tyst fel.
- **Kunde inte kontrollera:** hur lättläst-sidorna är uppbyggda (öppnades inte).

### 16. Rijksmuseum, samlingen (rijksmuseum.nl)
- **Såg:** "COLLECTION" i stor text över en målning, sökfält med Filter, ingångar "What do you love?" (Artists, Historical figures, Genres, History), berättelser och **"Visitor stories"** där besökare sätter ihop egna samlingar ("24 artworks", "Create your own gallery of honour"). En kakruta täcker nedre vänstra delen tills man svarar.
- **Idé för oss:** besökarens egen samling av händelser ("mina händelser") som delas med en länk, utan konto, eftersom länken redan kan bära tillståndet. Kräver beslut och hör ihop med delningslänkarna.
- **Kunde inte kontrollera:** licensen för bilderna (stod inte på de sidor jag såg); därför ingen tanke på att hämta bilder härifrån.

### Även öppnade i gruppen
- **Google Arts & Culture:** "What do you want to explore? Click for a surprise…" med fyra stora bildkort (Places, Museums, Art, Games) och en ruta om nyhetsbrev som täcker kortens nederkant. Tidslinjeprojektet på den gissade adressen gav 404.
- **Historiska museet:** en samtyckesruta för kakor täckte startsidan; bakom den "Lyssna", "Följ med på en spännande resa genom Vikingarnas värld under jullovet!" och öppettider.

## Kunde inte öppnas

Bot-kontroll eller blockering i vår session (både Chromium och textläsning): **UR Play**, **Smithsonian Learning Lab**, **Smithsonian Open Access**, **British Museum (samlingen)**, **Europeana**, **DigitaltMuseum**, **Old Maps Online**, **World History Encyclopedia** (kartor och tidslinje, 403), **Metropolitan Museum** (Vercel-kontroll), **Histography**. **ChronoZoom** svarade 502/503. **David Rumsey (Histomap)** visade bara "Verifying your access…", och Commons-filen jag gissade fanns inte. **Google Arts & Culture-tidslinjen** gav 404 på den adress jag prövade. **National Geographic MapMaker** (själva verktyget) gick inte att ladda.

## Topp 10 idéer

Rangordnade efter nytta för förstagångsbesökare och skola mot kostnad. "Beslut" betyder att det är en ny funktion eller ändrat utseende och kräver DasKrokodils ja innan ett issue tas.

| # | Idé | Från | Kostnad | Beslut? |
| --- | --- | --- | --- | --- |
| 1 | **Lättare start.** Ladda bara det som behövs för första bilden och hämta resten (till exempel `handelser-1-1499.json`, `bildlager.json`, `land.json`) när det behövs; kontrollera att produktionen skickar JSON komprimerat. Vår startsida hämtar cirka 9,4 MB okomprimerat i 217 förfrågningar, Wikitrivia 0,35 MB och nullschool 0,1 MB. | Wikitrivia, nullschool (motexempel Google Earth, Kahoot) | Medel | Nej, om inget beteende ändras; dirigenten granskar. Först en mätning i produktionen. |
| 2 | **Hoppa till början och slutet** i faktarutan för riken, krig och långa händelser: två pilar vid årtalen. | Running Reality | Liten | Ja |
| 3 | **Avståndet syns i facit:** i Dagens fråga och tidsfrågor, visa gissning och rätt år på samma tidslinje med en stapel mellan ("cirka 56 år fel"), fortfarande utan poäng. | Chronophoto | Medel | Ja |
| 4 | **Rikets storlek över tid:** en liten kurva i rikeskortet med det valda året markerat, och "Spela rikets historia" som spelar upp livstiden. Ytan räknas ur gränserna vi redan har. | Chronas (Empire Stories) | Medel | Ja |
| 5 | **Globen först, inget över den vid första besöket:** stöder beslutet om Dagens citat (#3558); flytta det till en rad eller en (?)-förklaring vid årtalet. | nullschool, Wikitrivia (motexempel Google Earth, Windy) | Liten | Ja (redan väntande, #3558) |
| 6 | **Rad under rubriken för turer och lektioner:** "cirka N minuter · Lyssna · Dela · Quiz", så att läraren ser tid och verktyg direkt. | SO-rummet | Liten | Ja |
| 7 | **Quiz utan läskrav för de yngsta:** uppläsning med webbläsarens röst i quiz och Dagens fråga, och svarsalternativ som skiljs åt med både färg och form. | Kahoot | Liten till medel | Ja |
| 8 | **"Vid den här tiden" i rikeskortet:** några händelser inom rikets område nära det valda året, med "visa fler". | Chronas | Medel | Ja |
| 9 | **Lättläst som eget språkval** för korta texter (händelser i turer för de yngsta), skrivet och källkontrollerat som svenskan. | Forum för levande historia | Stor (innehåll i alla texter som ska omfattas) | Ja |
| 10 | **Källor och "Rapportera fel" som en liten fast rad i hörnet** av globen, inte bara i menyn. | Running Reality | Liten | Ja (utseende) |

**Övriga idéer (inte i topp 10):** tidsstämplade förändringsrader i rikeskortet med källa per rad (Running Reality); runda förhandsbilder i Lager-menyn (Windy); visningsläge för projektor och fysisk glob där allt utom glob och årtal göms (nullschool); tidspanelen i mobil som kan fällas ihop till en rad (OpenHistoricalMap); skrivråd för turer: högst cirka 20 steg och ta med det som ledde fram (TimelineJS); öppen driftruta när något inte fungerar (Forum för levande historia); delbar egen samling via länk utan konto (Rijksmuseum); tre bildkort som start i Turer (TimeGuessr). **Passar inte:** livespel mellan elever, konton och realtidsrapporter (Kahoot, TimeGuessr, Chronophoto Party) kräver en server och strider mot arkitekturbeslutet.

## Prestanda: kort jämförelse

Mätt i Chromium från molncontainern, en tom webbläsarprofil per mätning. **Siffrorna är bara relativa:** containerns nät och proxy påverkar externa sidor, vår egen sida serverades från `localhost` med `python3 -m http.server` (ingen nätfördröjning och **ingen komprimering**), och för externa sidor räknas bara filer som sidan tillåter att mäta (överföringsstorleken blir 0 för många filer från andra domäner), så deras byte är i underkant. FCP = första målning; "Load" = sidans load-händelse.

| Sida | FCP dator (ms) | Load dator (ms) | Byte vid load, dator | Load mobil (ms) |
| --- | --- | --- | --- | --- |
| **Historia-globen (lokalt)** | 344 | 560 | 6,5 MB (9,4 MB efter att allt laddat klart, 217 förfrågningar) | 524 |
| Running Reality | 548 | 788 | 0,3 MB (troligen i underkant) | 189 |
| OpenHistoricalMap | 864 | 1 110 | 0,8 MB | 659 |
| Chronas | 1 760 | 3 070 | 1,0 MB | 2 759 |
| NASA Eyes on the Earth | – | 1 438 | 0,8 MB | 4 376 (3,7 MB) |
| earth.nullschool | 228 | 688 | 0,1 MB | 1 516 |
| Windy | 500 | 647 | 0,5 MB | 787 |
| Google Earth (webb) | 373 | 2 565 | 12,5 MB | 1 495 |
| Chronophoto | 752 | 2 559 | 0,6 MB | 3 112 |
| TimeGuessr | 872 | 4 250 | 1,1 MB (219 förfrågningar) | 6 056 |
| Wikitrivia | 792 | 922 | 0,35 MB | 527 |
| Kahoot! för skolor | 592 | 1 938 | 21,4 MB | 1 791 |
| SO-rummet (Historia) | 2 216 | 2 834 | 1,3 MB | 1 863 |
| Forum för levande historia | 2 052 | 4 240 | 3,4 MB | 2 849 |
| Rijksmuseum | 2 388 | 3 534 | 3,3 MB | 2 280 |

**Slutsats:** vår sida målar snabbt lokalt, men det säger lite eftersom den inte gick över nätet. Det som går att jämföra är mängden: 9,4 MB okomprimerat är mer än alla jämförda historie- och spelsidor utom Google Earth och Kahoots marknadssida. De största filerna vid start var `data/genererat/handelser.json` (1,3 MB), `data/land.json` (0,75 MB), `data/genererat/riken.json` (0,73 MB), `data/bildlager.json` (0,59 MB), `data/genererat/handelser-1-1499.json` (0,58 MB) och `css/style.css` (0,41 MB). Om produktionen komprimerar JSON blir överföringen betydligt mindre; det bör mätas mot historiagloben.se innan något ändras (idé 1). Ingen sida hade horisontell scroll i 400 px, inte heller vår.

Inga andra filer ändras.
