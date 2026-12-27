# k6-nykomlingar-b: nykomlingstest med två personor (förälder, pensionär)

Skärm: 400x800 touch, ny kontext med tom lagring per persona. Personorna spelas av en AI; betygen är rollspel (gissat). Rörelse och bildfrekvens har inte kunnat bedömas (programvaru-GL).

## Helhetsutslag

Globen och innehållet gav bägge personorna det de ville ha (svaret om mammutar och pyramider, Hastings med två källor och ärlig osäkerhet), men vägen dit var för lång: Sök är gömd tre nivåer ner, textstorlek kan inte höjas på mobil, uppspelningen är snabb och fortsätter medan man läser, och vid 150 % zoom täcker knapparna innehållet. Värsta fynden: 001 gömd Sök, 002 överlapp/stängknapp vid zoom, 003 ingen textstorlek, 004 uppspelning. Inga konsolfel.

## Rangordnade fynd

### k6-nykomlingar-b-001 (allvar 1, sett): Sök är gömd tre nivåer ner och hjälpen hänvisar till en knapp som inte syns

Båda personorna ville hitta något bestämt (pyramiderna och mammutarna, Slaget vid Hastings). Sökfältet är det snabbaste sättet, och det fungerar mycket bra (skriv Hastings, tryck på träffen, globen hoppar till 1066 och öppnar kortet: 2 tryck plus skrivning). Men på startskärmen finns ingen sökknapp. Den ligger under Meny > Visa > Sök (3 tryck). Hjälpen säger "Välj ett krig, ett rike eller en religion under Sök", men ordet Sök finns ingenstans på skärmen; föräldern öppnade Hjälp, hittade inte Sök och gick i stället via Turer, rullade tre skärmar och var framme efter 17 tryck. Hastings via att dra i globen tog 11 gester (3 dragningar och 3 klungtryck 11 > 8 > 6). Pensionären kom till Sök bara för att onboardingens knapp "Följ en berättelse" råkar öppna den.

Förslag: Lyft Sök till en egen knapp (förstoringsglas) i sidhuvudet, bredvid Turer och Meny, och öppna fältet direkt. Skriv om hjälptexten så att den pekar på den knappen. Gör fältet till startskärmens första uppmaning ("Sök något: Hastings, pyramiderna, mammutar").

Tar bort: Menygruppen "Visa" som mellanled (Lager, Teman, Sök blir egna knappar eller flyttas upp); Raden Hjälp > Hjälp / Kom igång / För lärare som tre separata menyval (slås ihop till ett)

Bevis: bevis/k6-b-forald-05-hjalp-oppen.png, bevis/k6-b-forald-36-meny-visa.png, bevis/k6-b-forald-37-sok.png, bevis/k6-b-pensionar-06-sok-hastings.png, bevis/k6-b-pensionar-07-hastings.png, bevis/k6-b-matning-tryck-och-vagar.json

### k6-nykomlingar-b-002 (allvar 1, uppmätt): Vid 150 % zoom (267 CSS-px) täcker knapparna innehållet och stängknappen försvinner

Pensionären vill ha stor text och har inget annat sätt än webbläsarens zoom. Jag emulerade 150 % (viewport 267 px). Ingen sidscroll (scrollWidth 267), men: -100/+100 klipps ("-10C", "+10C"); Visste du?-kortet är nästan helt dolt bakom transportknapparna; i Sök ligger träffarna i ett rullfönster som bara är 67 px högt under filterknapparna (kunde ej ses utan att rulla just där); och på händelsekortet för Hastings flyter Turer/Meny över kortet och täcker stängknappen. Golvet är 400 px, men "läsbar text" är också golv, och den som behöver större text hamnar här. Observera: 150 % är över golvets krav, mätt som ytterligare belägg.

Förslag: Gör sidhuvudet och transportraden flytande i höjd (stapla knapparna eller dölj sekundära) när visningsytan är smal eller låg. Låt paneler och kort få egen minhöjd och en stängknapp som alltid ligger ovanpå. Låt träffarna i Sök ta all återstående höjd.

Tar bort: De fasta pixelhöjderna på transportraden och tidslinjen; Det separata rullfönstret inne i Sök-panelen (hela panelen rullar i stället)

Bevis: bevis/k6-b-pensionar-22-zoom150-start.png, bevis/k6-b-pensionar-27-zoom150-sok-hastings.png, bevis/k6-b-pensionar-30-zoom150-sok-resultatfonster.png, bevis/k6-b-pensionar-31-zoom150-hastings.png, bevis/k6-b-matning-zoom150.json

### k6-nykomlingar-b-003 (allvar 2, uppmätt): Ingen textstorlek för mobil: "Stor text" gäller bara från 900 px och små texter på 12-14 px

Pensionären letade i Meny > Om > Inställningar. Där finns "Stor text (projektor)", som uttryckligen bara gäller skärmar från 900 px. Jag kryssade i den på 400 px: html- och body-teckenstorlek oförändrad (16 px / 14 px), Meny-knappens text 14 px. Synliga texter mättes till 12 px (markörsiffror, tidslinjeetiketter), 12,5 px (Källor, Hoppa till 491 f.Kr.), 14 px (Samtidigt, Turer, Meny), 16 px (brödtext). Metaraderna i mono (till exempel "8 arter · 333 000-30 000 f.Kr.") är små och glesa.

Förslag: Byt "Stor text (projektor)" mot en allmän textstorlek (Normal / Stor / Största) som gäller alla bredder och bygg storlekarna på rem. Höj lägsta teckenstorlek till 14 px.

Tar bort: Inställningen "Stor text (projektor)" i sin nuvarande form; Hårdkodade px-storlekar under 14 px i gränssnittet

Bevis: bevis/k6-b-pensionar-14-installningar-botten.png, bevis/k6-b-pensionar-15-stor-text-pa.png, bevis/k6-b-matning-textstorlek.json

### k6-nykomlingar-b-004 (allvar 2, uppmätt): Uppspelningen går för fort för en långsam läsare och året flyttar sig medan man läser en meny

Play på 1066 gav 26 år på 1 sekund (1092) och 29 år på 2,5 s (1095, auto-paus för Visste du?-kort). Hastigheten visas som "25/s". Visste du?-kortet fortsätter själv efter cirka 14 sekunder ("Fortsätter själv om 14 sekunder"), vilket är kort för någon som läser långsamt (tryck på kortet stoppar nedräkningen; det vet ingen förstagångsbesökare). Värre: medan föräldern läste i Samtidigt-panelen, Meny och Sök tickade året vidare 1202 > 1211 > 1214, så årtalet man tittade på bytte under fötterna. Rörelse och bildfrekvens har inte kunnat bedömas (programvaru-GL).

Förslag: Pausa uppspelning och nedräkning så fort någon panel, meny eller sök öppnas. Gör "Fortsätt själv" av som standard, eller minst 30 sekunder. Sänk standardfarten från 25 år/s eller visa farten som år per sekund i klartext.

Tar bort: Automatisk återstart efter Visste du?-kort som standard; Den dolda regeln att ett tryck på kortet stoppar nedräkningen (blir onödig)

Bevis: bevis/k6-b-forald-33-spela-2.png, bevis/k6-b-forald-37-sok.png, bevis/k6-b-pensionar-11-visste-du-krig.png, bevis/k6-b-matning-uppspelning.json

### k6-nykomlingar-b-005 (allvar 2, sett): Första skärmen svarar inte på "vad vill jag veta?" och visar en tom glob

Startskärmen visar en glob utan markörer ("Händelser: av"), årtalet 1325 och en gul ruta "Börja här! Tryck på kortet nedanför" med "Kom igång". Tryck på kortet leder till Mansa Musa 1325, inget som en besökare med en egen fråga (pyramider, mammutar) bryr sig om. Det finns ingen mening som säger vad sajten är eller att man kan söka. "Kom igång" (3 steg, Eiffeltornet 1889 och Nintendo) fungerade bra för pensionären men slutar i en fråga om "Följ en berättelse" som öppnar Sök. Under onboarding är globen bakom mörk och dold.

Förslag: Öppna med en mening ("En glob där du drar i tiden och ser vad som hände samtidigt") och tre exempelfrågor som man trycker på: "Pyramider och mammutar", "Slaget vid Hastings", "Vad hände där jag bor?". Slå på Händelser från start.

Tar bort: Rutan "Börja här! Tryck på kortet nedanför"; Startkortet Mansa Musa/Ibn Battuta 1325 som förstavy

Bevis: bevis/k6-b-forald-01-start.png, bevis/k6-b-forald-02-tryck-kort.png, bevis/k6-b-pensionar-02-komigang.png, bevis/k6-b-pensionar-04-steg3.png

### k6-nykomlingar-b-006 (allvar 3, sett): Svaret på uppgiften göms bakom "Fortsätt läsa" i turkortet

I turen "Mammuten och pyramiden" ligger de viktiga raderna under en fast knapprad: "Klart! Du är nu i år 2600 f.Kr." syntes inte utan rullning, bara "Fortsätt läsa" lade sig över knappen. På steg 3 syns "Rätt" bara på knappen; förklaringen "De sista levde kvar på Wrangelön till omkring 2000 f.Kr." (själva svaret på förälderns fråga) ligger under rullkanten. Uppgiften säger "Läs i faktarutan" men ingen faktaruta är öppen. Turlistan har "Mammuten och pyramiden" som sista av cirka 40 poster i en lista på 2052 px (tre skärmar).

Förslag: Visa svaret och "Klart"-raden överst efter ett svar och rulla kortet dit automatiskt. Öppna faktarutan själv när uppgiften hänvisar till den. Lägg "Resor genom tiden" och korta turer överst i turlistan och sortera efter längd.

Tar bort: Turlistans lektionsmetadata (årskurs, minuter) på mobil; Hänvisningen "Läs i faktarutan" när rutan inte är öppen

Bevis: bevis/k6-b-forald-08-turer-botten.png, bevis/k6-b-forald-12-tur-2600.png, bevis/k6-b-forald-15-tur-steg3.png, bevis/k6-b-forald-16-tur-svar.png

### k6-nykomlingar-b-007 (allvar 3, sett): Ingen enkel förklaring av vad sajten är; Om-sidorna börjar med licens och siffror

Uppgift: förklara vad sajten är för en annan person. Om projektet börjar med "Globen visar ett urval, inte allt som har hänt" (vad den inte är), sedan licens, urval, politisk neutralitet. Om källorna börjar med "5 944 uppgifter har kontrollerad källa, och för 1 116 av dem stämmer också en andra källa" och ett källregister med 15 129 rader. Det går att förstå att det är ett hobbyprojekt med öppen kod, men inte i en mening vad man gör där. Positivt: ärligheten (hobbyprojekt, "Kontrollen gäller källorna, inte om historien är säker") gav bägge personorna förtroende.

Förslag: Börja Om projektet med två meningar om vad man gör ("Dra i tiden, se vad som hände samtidigt, klicka för källan") och flytta siffror och register bakom en länk.

Tar bort: Siffran "15 129 rader" och registertabellen som förstavy i Om källorna; Ordet "uppgifter" (blandas med händelser, fun facts och bilder)

Bevis: bevis/k6-b-forald-44-om-projektet.png, bevis/k6-b-pensionar-32-kallor.png

### k6-nykomlingar-b-008 (allvar 3, sett): Källan till en händelse kräver rullning och två tryck och är kryptisk

På 400 px är händelsekortet cirka 330 px högt. På Hastings syns rubrik och två stycken; raden "Källor och osäkerhet · 2 källor" ligger under kanten (rulla, tryck). Källan visas som "Battle of Hastings - Wikipedia, Wikidata Q83224". En förälder vet inte vad Q83224 är. En röd rubrik "OM KALENDERN" är oklar tills man öppnar den (den förklarar julianska/gregorianska datum, vilket är bra). Källpolicyn följs: källa finns och status "två källor stämmer" visas.

Förslag: Visa "Källa: Wikipedia, Wikidata" som en synlig rad direkt under brödtexten, med klartext ("Wikidata-post") i stället för Q-nummer i första ledet.

Tar bort: Den extra nivån "Källor och osäkerhet" som måste fällas ut; Q-numret i den synliga källtexten

Bevis: bevis/k6-b-forald-29-hastings.png, bevis/k6-b-forald-30-hastings-botten.png, bevis/k6-b-forald-31-hastings-kallor.png, bevis/k6-b-pensionar-09-om-kalendern.png

### k6-nykomlingar-b-009 (allvar 3, sett): Intern jargong i verktygsraden: "Förval ändrat", "Följ", "Lämna Följ", "Valt förval i Lager"

När ett krig eller tema öppnats visas en rad "JUST NU" med chips "Krig: Korstågen", "Förval ändrat" och en förklaring "Fönstret följer det du följer och går inte att ändra här." och "Valt förval i Lager:". Knappen "Lämna Följ" och "Följ Storbritannien" är inte självförklarande. Ingen av personorna kunde förklara vad "Förval ändrat" betyder. Kortet och raden tar över halva skärmen medan globen och kriget gömmer sig.

Förslag: Skriv klartext: "Visar bara: Korstågen" med ett kryss; dölj "Förval ändrat" helt för nya besökare.

Tar bort: Chipet "Förval ändrat" och texten "Valt förval i Lager"; Förklaringsstycket om tidsfönstret ("följer det du följer") i den första vyn

Bevis: bevis/k6-b-forald-39-korstagen.png, bevis/k6-b-forald-41-krig-spelar.png, bevis/k6-b-pensionar-19-tema-byggnadsverk.png

### k6-nykomlingar-b-010 (allvar 3, uppmätt): Tidslinjens "Visste du?"-markörer är 18 x 16 px

Alla 13 markörer i tidslinjens ruta (hexagonerna med antal) mäter 18 x 16 px, långt under 44 px. Den som trycker med tummen på en telefon (föräldern med en hand, pensionären med darrande händer) träffar lätt fel. Knappen "Visste du?-kortet" är 368 x 36 px, också under 44.

Förslag: Gör tryckytan minst 44 x 44 px (osynlig utökad träffyta) och flytta markörerna isär.

Bevis: bevis/k6-b-matning-tidslinjemarkorer.json, bevis/k6-b-forald-48-fore-3000.png

### k6-nykomlingar-b-011 (allvar 4, sett): Stora teman och turer: 22 teman i en lång lista utan ordning; flera olika "framåt"-knappar

Temalistan har 22 poster utan synlig ordning (Människoarter, Teknik och medicin, Språk och skrift...). I Följ-läget finns både "Fortsätt" (spela) och "Nästa ›" (nästa händelse) samt "Spola tiden", "Om temat" och "Lämna Följ" i fyra knapprader. Titeln i följraden bryts mitt i ordet ("Byggnadsver / k"). Stängknappen (x) flyter ovanpå listrader i Turer och Teman.

Förslag: Sortera teman efter hur många som öppnas; behåll en framåt-knapp; låt titeln radbrytas vid ord och reservera plats för stängknappen i rubrikraden.

Bevis: bevis/k6-b-pensionar-17-teman.png, bevis/k6-b-pensionar-18-teman-scroll.png, bevis/k6-b-pensionar-21-tema-nasta.png, bevis/k6-b-forald-08-turer-botten.png

### k6-nykomlingar-b-012 (allvar 4, sett): Blandat språk och småglitchar vid språkbyte och tidslinje

Efter byte till engelska står "Fram till The Fall of Acre" (svenskt "Fram till" kvar) i krigsraden. Språkbytet öppnar dessutom om kriget-kortet som just stängts. Webbläsarens språk (en-US) ger engelska automatiskt (html lang=en, uppmätt), vilket är bra. På tidslinjen i tiden före 3000 f.Kr. överlappar förklaringstexten "På en tidslinje på en meter..." axeletiketterna. Globikonen betyder språk, inte "hem" eller "karta".

Förslag: Översätt "Fram till" och låt språkbyte inte öppna stängda paneler. Märk språkknappen med språkkoden (SV) i stället för en glob.

Bevis: bevis/k6-b-forald-45-engelska.png, bevis/k6-b-forald-48-fore-3000.png, bevis/k6-b-sprak-en-us-start.png

## Betyg (1-5)

- forald: förstå 3, lust 3, förtroende 4, komma tillbaka 3. "Jag fick svaret, men jag gick via Hjälp, en meny och en lista med fyrtio turer för att få veta om mammutarna levde när pyramiderna byggdes." "Hjälpen säger Sök, men jag ser ingen Sök-knapp." "Två källor stämmer, det gillar jag. Men vad är Wikidata Q83224?"
- pensionar: förstå 3, lust 4, förtroende 4, komma tillbaka 2. "Skriver jag Hastings så hoppar den rakt dit. Varför står inte sökrutan framme från början?" "Texten är för liten och jag hittar ingenstans att göra den större." "Det går för fort, jag hinner inte läsa innan det rullar vidare."

## Provat

- Förälder, telefon 400x800 med touch, ny kontext: 48 skärmbilder, cirka 55 tryck/dragningar, uppgifter 1-8 (1 Hastings och källa, 2 år 1066, 3 spela, 4 se krig, 5 guidad tur Mammuten och pyramiden, 6 byta till engelska, 7 Om/Källor, 8 fritt: Före 3000 f.Kr.)
- Pensionär, samma skärm, ny kontext med rensad lagring: Kom igång, Sök Hastings, källa, Om kalendern, spela, Inställningar, Teman (Byggnadsverk), Om källorna; därefter 150 % zoom (267x533) och sedan 400 px igen
- Tryckmått: 17 tryck och 3 rullningar till svaret om mammutar och pyramider; 11 gester till Hastings via klotet; 8 tryck via Kom igång och Sök
- Konsol: inga fel och inga misslyckade förfrågningar i någon körning (consoleErrs tom)
- Webbläsarspråk en-US ger engelska automatiskt
- Touchdragningar skickades som riktiga touchhändelser via CDP; vanliga tryck via page.touchscreen.tap

## Ej provat

- Rörelse, animationer och riktig bildfrekvens: går inte att bedöma i programvaru-GL i molnet
- Riktiga människor: personorna är en AI som spelar rollerna; betygen är rollspelsbedömningar (gissat), inte mätningar av riktiga användare
- OS-teckenstorlek (Android/iOS) kan inte emuleras; 150 % webbläsarzoom emulerades med 267 px bredd
- Skärmläsare, tangentbordsnavigering och färgkontrast ingår inte i min roll (nykomlingstest)
- Franska, tyska, spanska ej provade; fler turer och lektioner än en ej provade
- Sök efter "mammut" i stället för att gå via turlistan: ej provat (föräldern letade i Hjälp, Turer)
- Riktig virtuell tangentbordsvy på telefon (skärmen krymper): ej provat
- Webbplatsens laddningstid på riktigt nät: mätte bara localhost (cirka 3,5 s inklusive 3 s väntan), ej representativt
