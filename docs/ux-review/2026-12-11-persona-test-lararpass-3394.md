# Lärar- och familjeperspektiv – syntes

Underlag: loggarna p2-johan-projektor, p2-pilot, p3-ida-ipad, p4-elias-iphone13, p4-elias-iphone13-liggande, p9-foralder-barn-ipad och p6c-tuva-iphone13, personakorten, samt koden (js/ui/print-sheet.js, js/ui/lesson.js, js/main.js, js/controllers/address.js, data/ui/sv.json). Personor är blinda agenter, alltså antaganden tills riktiga lärare och elever har observerats. Historisk korrekthet bedöms inte här.

Märkning: **[flera]** = samma sak i två eller fler körningar. **[hypotes]** = en körning, eller en tolkning som kräver riktig test. Observera att alla körningar är i en testwebbläsare där en inbyggd utskriftsruta och telefonens delningsark inte syns på skärmbilder.

## 1. Fynd, rangordnade

### 1. "Dela" ger ingen synlig bekräftelse, och utskriften ger ingen respons i testet (viktigt, blockerar lärarens plan B)
- **Bevis:** Johan projektor steg 5–8 (Skriv ut 2 försök, Dela 1 försök: "ingenting hände"); Johan pilot steg 9–12 (samma). **[flera]** (två körningar, samma person).
- **Vad koden visar:** `printLesson` anropar `window.print()` (print-sheet.js:259), så utskriften fungerar troligen i en riktig webbläsare men syns inte i testet **[hypotes]**. `Dela` skriver "Länken är kopierad" på själva Dela-knappens text i 2,5 s (main.js:994–999). Men Johan loggar att menyn stängs vid tryck, så knappen med bekräftelsen är dold när texten visas. Det är troligen ett riktigt fel, inte bara ett testfel **[hypotes, koden talar för]**. På pekskärm öppnas telefonens delningsark i stället (address.js:257), vilket också syns inte i testet.
- **Före → efter:** Före: tryck Dela, menyn stängs, inget syns. Efter: en kort rad (toast) nära toppen eller nederkant "Länken är kopierad" i 3 s, synlig även när menyn är stängd. Och vid utskrift en rad "Bladen öppnas i utskriftsrutan" tills `afterprint`. Lärarens test hemma ska kunna se att det fungerade.
- **Kräver DasKrokodils ja:** nej för bekräftelseraden (gränssnittstext i fem språk); ja om Dela flyttas mellan menygrupper (se fynd 3).

### 2. Lärarens väg: lektionerna ligger gömda, och startsidan säger inte vad sidan är (viktigt)
- **Bevis:** Johan projektor hittade lektion via Turer efter 3 handlingar ("av ren tur", steg 1–3); Johan pilot gick fel via Turer, hittade rätt först via Mer → För lärare (7 handlingar). Tuva, Ida, Elias, Johan: ingen första-skärm-rad om syfte ("ingen text som säger för lektioner"). **[flera]**
- **Positivt:** när Johan väl kom till För lärare var det "exakt det jag sökte" (årskurs, 30 min, "Ingen inloggning och inga elevkonton", Kopiera lärarlänk). Totalt 14–15 av 45 handlingar för hela flödet.
- **Före → efter:** Före: lärare måste gissa Turer eller Mer → För lärare. Efter: på startsidan en liten rad eller länk "Undervisar du? För lärare" (texten `help.teacher` finns redan i hjälpen men syns inte på första skärmen), och i Turer-listan en filterrad "Lektioner · åk 4–6 · 7–9".
- **Kräver DasKrokodils ja:** ja (ny knapp på första skärmen ändrar utseendet; han bestämmer).

### 3. Tomma rubriker i menyn i lektionsläget, och Dela under "Hjälp projektet" (viktigt, förvirrar)
- **Bevis:** Johan pilot steg 11 ("För skolan" tom), Elias iPhone steg 10 och Elias liggande steg 7–8 ("Utforska" och "För skolan" ser tomma ut; rubrikerna byter plats vid rullning). Johan projektor: "Dela" under "Hjälp projektet" tolkas som "dela sajten", inte min lektion. **[flera]**
- **Före → efter:** Före: tom rubrik "För skolan" och "Dela" under "Hjälp projektet". Efter: dölj rubriker utan innehåll; i lektionsläge visa "Dela lektionen" (som delar steget, se `teacher.shareText`) under "För skolan".
- **Kräver DasKrokodils ja:** ja för flytten av Dela; dold tom rubrik är ett fel som kan rättas utan ja.

### 4. "Samtidigt 0" och "Samtidigt 7/14/22" förstås inte, och ser ut som ett fel (viktigt)
- **Bevis:** Johan (båda), Ida steg 3 ("Händelselagret är avstängt", knappen visar 0), Elias (båda: "vet inte vad den räknar"), Tuva ("vet inte vad Samtidigt 0 är"), förälder steg 22 (Visste du?-läget gav 0 och tom karta, "det ser ut som att allt försvann"). **[flera, 7 körningar]**
- **Missförstånd som uppstår:** 0 läses som "trasigt" eller "inget hände någonsin"; Ida trodde att knappen skulle visa en lista direkt, men fick en tom ruta tills hon slog på Händelser. Elias tolkade siffran som "antal saker samma år", vilket i stort sett stämmer men hans osäkerhet visar att ordet inte förklarar sig själv.
- **Före → efter:** Före: knappen "Samtidigt 0". Efter: vid 0 visa "Samtidigt: inget i det här läget" eller en förklaring "Händelser är avstängda – slå på", och en undertext på första användningen "Samtidigt = det som hände samma år". Panelen "Samtidigt i världen" ska aldrig vara tom utan förklaring.
- **Kräver DasKrokodils ja:** nej för förklarande text; ja om Händelser ska slås på som standard (Idas förslag), eftersom det ändrar startvy och lagerlogik.

### 5. Kartan är för full för en klassrumsskärm, fotokortet täcker, och symboler saknar förklaring (viktigt för projektorläget)
- **Bevis:** Johan projektor steg 4 ("väldigt full av symboler, flaggor och siffror i cirklar; från bakre bänkraden rörigt"; fotokortet täcker Mellanöstern, etikett "Lahoreresolut…" avklippt; små årtal på tidslinjen); Johan pilot steg 4, 8, 13 (bildkort öppnas automatiskt över halva kartan; etiketter hamnar bakom kortet); Ida steg 2 och 10; Elias iPhone; förälder (små prickar och etiketter). **[flera]**
- **Obs:** Johans körning är märkt 1920×1080 men loggen nämner iPad; jag vet inte om utsnittet verkligen var en klassrumsprojektor. Det **[hypotes]**-märks tills någon testat riktig projektor med helskärm och avstånd.
- **Före → efter:** Före: alla lager, bildkort och etiketter samtidigt i lektionsläge. Efter: i lektionsläge dämpa eller dölj etiketter som inte hör till steget; fotokortet stängbart i ett tryck och inte automatiskt över kartan; en liten teckenförklaring ("Så läser du kartan") tillgänglig från lektionsbandet; större årtal på tidslinjen i lektionsläge.
- **Kräver DasKrokodils ja:** ja (utseende och lagerlogik).

### 6. Telefon i klassrummet: avklippt text och Nästa-knappen försvinner i liggande läge (viktigt för 7–9)
- **Bevis:** Elias liggande steg 2, 4, 5 ("text eller knappar, aldrig båda", "ingen synlig knapp", 4 irritation); Elias iPhone stående steg 1, 7 ("Fortsätt läsa ↓" klickades förbi utan läsning). **Elias stående [hypotes en körning]; liggande [hypotes en körning]**; tillsammans stöd för att kortet är för litet på telefon.
- **Pedagogiskt:** elev som inte hinner läsa steg 3 "tappade bort vad det handlade om". Stegtexten är 3–4 rader och hör hemma i fokus, inte bakom en rullning.
- **Före → efter:** Före: kort med rullning där Nästa göms i liggande läge. Efter: Föregående/Nästa fast i kanten, text rullar bakom; tydligt "mer"-märke vid avklippt text.
- **Kräver DasKrokodils ja:** nej om det rättas som layoutfel, men UX-experten bör bedöma; ja om kortets utseende ändras mer.

### 7. Slutet på lektionen: "Klar" ställer en fråga, ingen sammanfattning eller "testa dig" på skärmen, och ingen väg till början (viktigt för elev 7–9)
- **Bevis:** Elias iPhone steg 23 ("Klar" öppnar "Lämna lektionen?"; ingen sammanfattning, inget quiz), steg 25–38 (framstegsstrecken kan inte tryckas; 13 tryck på Föregående), uppgift 4 ("hittade inget quiz"). Ida visar däremot att turen "Tre platser" har en bra avslutande sammanfattning ("Det här gick vi igenom"). **[hypotes för Elias, en person; kontrast i Idas körning]**
- **Vad som finns:** frågor och facit finns på elev- och lärarbladen (print-sheet.js, `exitTicket`), men inte på skärmen för eleven som öppnat en elevlänk. En lektion som kräver utskrift för att ge eleven en fråga fungerar dåligt för 1-till-1-klassrum.
- **Före → efter:** Före: "Klar" → "Lämna lektionen?". Efter: "Klar" → ett slutkort med "Att fundera på" och sammanfattning, med "Lämna lektionen" som en separat knapp; ett "Till första steget"-val.
- **Kräver DasKrokodils ja:** ja (ny funktion i lektionen; kan hänga ihop med uppdrag och quiz som redan finns i koden).

### 8. Ord och tidsbilder eleven inte förstår (viktigt för åk 4–6, önskvärt för 7–9)
- **Bevis:** Ida: Händelselagret, Källkritik, Historiebruk, Civilisationer, pilgrimsfärd, "Pågick då", "cirka", f.Kr./e.Kr. ("klurade inte"); Elias: "ententen", "centralmakterna" förklaras inte, "25/s", "Turen styr tiden"; Tuva: "Täckning … 2 %", "25/s"; Johan: "Fun facten: källkontrollerad", "Källor och osäkerhet · Händelsen: två källor stämmer" (förstod inte innebörden, men tycker att det ger förtroende); förälder: "cirka 40 000 f.Kr." bredvid "≈ 42 000 år sedan" förvirrar. **[flera]**
- **Risk för missförstånd:** f.Kr.-tal som löper "baklänges" och "år sedan" blandas utan förklaring. Jag bedömer inte om talen stämmer, bara att två sätt att säga det samma står bredvid varandra.
- **Före → efter:** Före: facktermer utan förklaring. Efter: en enrads förklaring vid första förekomsten ("ententen = Storbritannien, Frankrike och Ryssland och deras allierade" får bara skrivas efter källa) eller länk till en ordlista; en mening om f.Kr./e.Kr. i hjälpen. I texter för elever upp till 13 år: du-form (beslut 2026-11-08), och Idas intryck var att turtexterna kändes "ganska rätt" medan listorna kändes för vuxna **[hypotes, en körning]**.
- **Kräver DasKrokodils ja:** nej för enkel förklaring i befintliga texter; ja för ny ordlista som funktion. Allt nytt med fakta kräver källa.

### 9. "Samma år" är svårt att visa rent, och uppgiften "tre världsdelar samma år" kan ge fel slutsats (viktigt för samtidighetsidén)
- **Bevis:** Ida: Asien och Europa hade inget under "Hände år 1325", bara "Pågick då" och "Strax före/efter"; turen "Tre platser" blev två världsdelar (Kairo och Tanger i Afrika); startkortet säger "1324 … samma år" men "cirka 1 år isär" på annat ställe. **[hypotes, en körning, men tydligt och konkret]**
- **Pedagogiskt:** eleven kan lära sig att "samtidigt" betyder exakt samma år, trots att produkten själv blandar "pågick då", "strax före/efter" och cirka. Det motsäger "att osäkerhet inte ska bli förvirring".
- **Före → efter:** Före: "Samma år grundas Tenochtitlan" bredvid en händelse 1324. Efter: orden "samtidigt", "samma år" och "nära i tid" används konsekvent, och turtiteln "Tre platser" matchar det den visar. Min bedömning av tur-texterna är inte faktagranskning; historikern avgör om årtalen stämmer.
- **Kräver DasKrokodils ja:** nej för ordval i texter; ja om ett tur-innehåll ska bytas ut.

### 10. Hjälpen och paneler staplas ovanpå lektionskortet (önskvärt, men blir rörigt på telefon)
- **Bevis:** Elias iPhone steg 11 ("lektionskortet ligger ovanpå hjälptexten, texten syns i bitar", irritation 4); Elias liggande steg 9–10 (hjälpen täcker hela kortet, "Turen"-raden försvinner efter stängning, osäker om han är kvar i turen); Johan projektor steg 10 (hjälpen nämner inget om lektioner, utskrift eller delning). **[flera]**
- **Före → efter:** Före: hjälp över lektionskort. Efter: hjälp i lektionsläge ersätter kortet och återställer det vid stängning; hjälpen får ett avsnitt "För lärare: lektioner, utskrift och delning" (texten finns redan i För lärare som `teacher.more`, men Johan hittade den inte, så den ska länkas från hjälpen).
- **Kräver DasKrokodils ja:** nej för hjälptext; UX-experten för panellogik.

### 11. Familj med litet barn: bra att inget startar av misstag, men ingen väg tillbaka till början och inga bilder (önskvärt)
- **Bevis:** förälder-körningen (en körning, **[hypotes]**): alla paneler gick att stänga på ett tryck; Turer startar inte av misstag (utfällning först); men ingen "börja om"-knapp, ett tryck på en träff hoppade 37 000 år, mammutträffar saknar bild, "tom yta" stänger två saker på en gång, Escape finns inte på iPad.
- **Avgränsning:** enligt docs/produkt/02 är gruppen J (förskoleklass–åk 3 med vuxen) sekundär och beslutet 2026-11-08 är att vuxna visar barn, ingen egen läsfri väg. Det här är alltså inte ett blockerande fynd, bara en notering om att en 5-åring ser mest "prickar". Rimligt, med den avgränsningen: en "Börja om"-knapp hjälper både barn och Elias-typen (fynd 7).
- **Kräver DasKrokodils ja:** ja (ny knapp och ändrad nollställning).

## 2. Vad som fungerar bra för skolan och inte får förstöras
- **Årskurs, längd och "Ingen inloggning, inga elevkonton"** i För lärare och på varje lektionsrad ("Lektion · årskurs 7–9 · 30 min"): Johan lyfter det i båda körningarna som det viktigaste **[flera]**.
- **Lektionsläget**: bandet "Lektionsläge", "Steg X av N", Nästa/Föregående, globen flyttar sig av sig själv, stor text som går att läsa på projektor, "Lämna lektionen" går direkt och tryggt **[flera: Johan ×2, Elias]**.
- **"Att fundera på"** i lektionsstegen (Elias: "gör att jag faktiskt tänker lite") och korta stegtexter på 3–4 rader.
- **Turen med slutsammanfattning** ("Det här gick vi igenom", Ida) och att turer inte startar av misstag (först utfällning, sedan Starta turen; förälder).
- **Ärlig bildmärkning** ("Illustration … inte en historisk bild"; Ida: "bra"), och **Källor och osäkerhet** som ger lärare mod att svara föräldrar (Johan, Tuva).
- **Stäng-knappar och dialogen "Lämna lektionen? – Stanna kvar"** som fungerar; X tar eleven tillbaka där hon var (Elias).
- **Ingen inloggning, inga popup-fönster, stora träffytor på iPad** (Johan).

## 3. Tre frågor till en riktig lärare eller elev
1. **(Lärare, åk 7–9)** Du står framför klassen med skärmen på projektor och trycker Skriv ut elev- och lärarblad, och sedan Dela. Vad förväntar du dig ska hända, och vad skulle få dig att våga köra lektionen utan egen papperskopia som reserv? Hur skulle du helst få eleverna in i *samma* steg: länk på tavlan, QR-kod eller något annat?
2. **(Elev, åk 4–6 och 7–9, helst en av varje)** Titta på kartan under steg 1 i en lektion i 10 sekunder. Vad tror du symbolerna och siffrorna i cirklarna betyder, och vad tror du "Samtidigt 14" betyder? Vilka ord i stegtexten fick du läsa två gånger?
3. **(Elev 7–9 med telefon)** Det står "Klar" på sista steget. Vad vill du att som händer då: sammanfattning, en fråga, ett quiz, eller bara tillbaka? Skulle du vilja kunna hoppa direkt till första steget?

## Luckor (saknas) – ur klassrumsperspektivet
- Ingen körning har öppnat själva **elevbladet och lärarbladet** (utskriftsinnehållet), så läsbarhet, tilltal (du-form upp till 13 år) och läroplanskoppling på bladen är **ogranskade** [hypotes: de kan vara bra, men vi vet inte].
- Ingen körning av en **åk 4–6-lektion** med en elev (Idas körning var en turuppgift, inte en lektion), så åldersanpassningen av lektionstexter är obedömd.
- Ingen körning med **riktig projektor/helskärm på avstånd**; fynd 5 vilar på skärmbilder.
- Läroplanskopplingen (Lgr22, data/perioder.json) är ett antagande tills den kontrollerats mot Skolverkets öppna text; ingen av körningarna testade den.
