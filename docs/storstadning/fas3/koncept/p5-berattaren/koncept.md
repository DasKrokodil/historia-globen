# Berättaren: Historia-globen som tidskrift

Nyckel: p5-berattaren. Tvång 5: Berättaren. Skrivet 2026-12-26. Prototyp: http://localhost:8835/p5-berattaren/index.html (egen server, fristående, aldrig i appen). Inget i repot är ändrat. Allt som visas kommer ur `data/`; inga påståenden är skrivna av mig. Bara gränssnittsetiketter (Börja läsa, Byt nummer, Samtidigt, Källor) är mina.

Arbetssätt: steg 1 gjordes blint (utkastet ligger kvar i `koncept-utkast-steg1.md`, skärmbilderna togs före kritiken). Steg 2 prövade konceptet mot fas 2-syntesen och fas 1-listan; det som ändrades därefter står under "Mot kritiken". Art på uppgifterna: UPPMÄTT = siffra ur körning i Chromium (Playwright, programvaru-GL), SETT = jag har tittat på skärmbilden, GISSAT = ingen mätning.

## Mening (28 ord)

Historia-globen blir en tidskrift: ett tema i taget läses som ett skrollat nummer i kapitel, där parallella spår visar samtidigt och en liten glob vrids dit du läser.

## Det vilda:

**Det vilda: det finns ingen tidsreglage och inga kartlager, och ett nummer har ett slut.** Skrollen är tiden: årtalet i toppen byter sig medan du läser, och globen krymper till ett frimärke (44 px på mobil, 196 px på dator) som själv vrids till platsen för det kort du just läser. Du styr inte globen; den följer berättelsen. Sista sidan säger "Slut på numret" och erbjuder nästa nummer. Det är en produkt man blir färdig med, inte ett verktyg man aldrig blir klar med. Dessutom är ytan ljust tryckt papper i stället för det mörka observatorietemat. (Jag vet att det kan kännas för vilt: mässing och typsnitt finns kvar, men stämningen byter från natthimmel till tryckt tidskrift.)

## Slaktlistan: vad som försvinner

1. Tidsreglaget med det stora årtalet, hoppa till år, +/- 1, 10, 100-knapparna och tidsintervallet (årtalet i toppen är bara en avläsning).
2. Uppspelningen (play, 25 år/s, auto-pausen och de två Fortsätt).
3. Kartlager-panelen: de 22 lagren och "Behåll mina lager" (fri blandning av lager försvinner).
4. De 8 förvalen (`data/vyer.json` används inte).
5. De ungefär 30 kategoriknapparna som filter; kategorin finns kvar som färgkant på kortet och som urvalsnummer.
6. Hela menyn med dess undermenyer (Visa, Lager, Teman, Sök, Hjälp ...): sidhuvudet har två kontroller (tillbaka, sök).
7. Globen som kontrollyta: dra, zooma, klicka på markörer, markörer och bågar som 3D-objekt, three.js i startvägen. Kvar: ett 2D-frimärke.
8. Turerna som eget läge (33 turer, tur-spelaren och stegningen). Idén ersätts av nummer och kapitel; turtexterna skulle bli kapitel.
9. Fokusläget för korta krig, de två tidsreglagen och Platt vy/affisch som läge.
10. Alla dialoger med fokusfälla (Källor, Hjälp, Lager, Samtidigt-panelen): ersätts av vanliga sidor med egen adress.
11. De elva Sök-flikarna: ersätts av ett sökfält med en träfflista.
12. Kom igång / Börja här-introt, Gammal karta-läget och bildlagren (istidens kust, klimatzoner, skog m.fl.).
13. Lektioner och Quiz som egna lägen (fanns inte i prototypen; hör inte hemma i en tidskrift, kan bli en egen avdelning).
14. Mörka temat som enda tema (ersätts av ljust papper).
15. Fem av sex ingångar till Källor och statusmärket som upprepas: källorna står under varje kort, en ingång.

Det nya (uppslag med parallella spår, globfrimärket, byta nummer, omslagets sökruta) tar bort mer än två saker var: uppslaget ersätter Samtidigt-panelen, Jämför-läget och Visste du?-romberna; frimärket ersätter globen, markörerna och lagerpanelen; Byt nummer ersätter Teman-listan, förvalen och kategoriknapparna; sökrutan ersätter Sök-flikarna och menyn.

## Hur de tre uppgifterna går till

Antal tryck är mätta i prototypen. Skrollning räknas inte som tryck men redovisas. Att skriva ett ord räknas som en handling (skrivning).

**1. Slaget vid Hastings 1066 och dess källa: 2 tryck + 1 skrivning (3 handlingar), dagens 9.**
1. Tryck på "Sök en händelse" på omslaget. 2. Skriv "Hastings" (träfflistan fylls medan du skriver). 3. Tryck på "Slaget vid Hastings". Kortet visar årtal, plats, text, bild med bildtext, och under texten står källorna med länk, licens och kontrolldatum (Battle of Hastings, Wikipedia, och Wikidata) utan ytterligare tryck. Med bara tangentbord: `/`, skriv, pil ned, Enter (3 tangenttryck + skrivning); fokus hamnar på sidans huvuddel. UPPMÄTT (Playwright). Hastings ligger inte i något av de 22 temana, så sökning är enda vägen.

**2. Pyramiderna och mammutarna (samtidighet): 1 tryck, dagens 4.**
1. Tryck på Visste du?-kortet på omslaget ("Medan Cheopspyramiden byggs lever det fortfarande ullhårsmammutar på Wrangelön ..."). Sidan visar kortets text, källorna, en gemensam tidsaxel med de två händelserna som parallella staplar och sex till på andra håll (bland andra Caral, Mohenjo-daro, Stonehenge), och sedan ett kort per spår med text och källor. UPPMÄTT. Det går också att söka fram Cheopspyramiden och få samma sorts uppslag (kort i flödet har "Se spåren").

**3. Ett tema från start till slut: 1 tryck, dagens 4, plus skrollning (mobil cirka 42 skärmhöjder, dator cirka 32).**
1. Tryck "Börja läsa" (omslaget visar Mat och grödor). Numret har inledning, innehållslista med sju kapitel (potatisen, riset, majsen, vinet, kakaon, teet, kaffet) och 30 kort i tidsordning, alla med källrad (30 av 30, UPPMÄTT), och en slutsida med "Nästa nummer". Ett annat tema, till exempel Krigare och vapen (44 kort): Byt nummer, tryck på temat, 2 tryck. "Krig" som kategori finns som urval (165 händelser märkta major) längre ned i Byt nummer: listan måste skrollas, så 2 tryck plus skrollning (laddades utan fel via adress, klickvägen är inte körd).

## Siffror före/efter

| Mått | Dagens sajt | Berättaren | Art |
|---|---|---|---|
| Synliga kontroller vid start, mobil 400x800 | 33 | **4** (Börja läsa, Visste du?-kortet, Byt nummer, Sök) | UPPMÄTT (skript som räknar synliga a, button, input) |
| Tryck: Hastings | 9 | 2 + 1 skrivning | UPPMÄTT |
| Tryck: samtidighet | 4 | 1 | UPPMÄTT |
| Tryck: ett tema | 4 | 1 (+ skrollning) | UPPMÄTT |
| Fri yta för huvudinnehållet, omslaget mobil | (ej mätt, globen täcker det mesta) | 80 % (kontrollernas rutor täcker 20 %); i läsvyn är fast list 54 av 800 px (6,8 %) | UPPMÄTT (rastrering av kontrollernas rutor) / beräknat |
| Laddvikt vid start (okomprimerat, tom cache) | 12,2 MB | 1,13 MB (varav land.json 0,75 MB för globfrimärket) | UPPMÄTT (CDP, Network.loadingFinished) |
| Laddvikt Hastings | - | 7,8 MB | UPPMÄTT |
| Laddvikt samtidighet | - | 7,4 MB | UPPMÄTT |
| Laddvikt ett tema (Mat och grödor, efter skrollning) | - | 9,5 MB | UPPMÄTT |

Laddvikten är ärligt dålig för uppgifterna 1 till 3: prototypen läser appens data direkt, och `data/sources.json` ensam är 3,45 MB, `data/genererat/handelser.json` 1,6 MB, och en eller två periodfiler 0,5 till 0,7 MB. Python-servern komprimerar inte. Med gzip -6 på filerna räknar jag (GISSAT, inte uppmätt i nätverket) cirka 2,2 MB för Hastings. Med ett byggsteg som tar fram bara de poster ett nummer behöver (som `tools/dela_data.py` redan gör för perioder) blir Mat och grödor 48 kB rått, 14 kB gzip (BERÄKNAT ur datafilerna), Hastings 1,8 kB, Krigare och vapen 85 kB; då återstår bilderna (0,2 till 0,9 MB) och ett förrenderat globfrimärke i stället för land.json. Det är alltså en byggsteg-kostnad, inte ett hinder, men det går emot "inget byggsteg" bara om byggsteget skulle köras i webbläsaren; appen har redan ett förbyggt skikt.

## Golvet: 400 px och tangentbord

- 400 px bredd, ingen sidoscroll: omslag, uppslag, läsvy, sök, byta nummer (UPPMÄTT: scrollWidth lika med clientWidth). Också 320 px och 267 px (150 % zoom) utan sidoscroll efter att en lång rubrik (ullhårsmammutarna) bröts med `overflow-wrap`; det felet hittade jag själv i första körningen (341 px mot 320).
- Läsbar text: minsta teckenstorlek 14 px i alla vyer (UPPMÄTT över alla textnoder; den första CSS:en hade 12,5 till 13 px på metatexter, läst i koden, och jag höjde före mätningen). Brödtext 17 till 18 px. Kontrast ur färgvärdena (BERÄKNAT, inte mätt på skärmen): bläck på papper 14,2:1, sekundär text 7,5:1, länkar 6,6:1 (5,9:1 på de mörkare rutorna).
- Pekytor: 0 av 125 mål under 44 px höjd i läsvyn efter rättning (UPPMÄTT; första körningen: 53 under 44, "Se spåren" 20 px). Sidhuvudets knappar 44 px.
- Tangentbord: tabbordning på omslaget (Börja, Visste du?, Byt nummer, Sök); `/` öppnar sök; pilar i träfflistan; `Esc` stänger sök och Byt nummer; `j` och `k` hoppar mellan kort i läsvyn; fokusring 3 px; Hastings med bara tangentbord (UPPMÄTT). Skärmläsare är inte prövad.
- Liggande telefon 800x390: omslagets fyra kontroller syns utan scroll efter att globen döljs på låga skärmar (UPPMÄTT; första versionen: 0 av 4). 320x568: bara 2 av 4 kontroller syns utan scroll; 267x533: 1 av 4 (UPPMÄTT).
- Tillbaka-knappen: varje vy har egen adress (#/l/mat, #/u/...). Läsvy till uppslag och tillbaka gav samma scrollposition (2017 px före, 2017 px efter, UPPMÄTT).

## Källor och källpolicyn

- Varje kort (händelse) visar sina källor med titel, länk, licens och kontrolldatum direkt under texten, och en rad "Källa kontrollerad" eller "Två källor" ur fältet `review`. 30 av 30 kort i Mat och grödor, alla kort i uppslagen (UPPMÄTT). Hastings: Battle of Hastings (Wikipedia) och Wikidata. Händelser med `review: draft` filtreras bort (1 st).
- Noten om att källor skiljer sig (`note`) visas öppet på kortet, till exempel "Om dateringen" vid vinet i Gadachrili Gora (SETT).
- Visste du?-kort visar sina egna källor (`sources` i `funfacts.json`, annars de två händelsernas).
- Innehållsvarningen för Förintelsen visas före läsning (texten ur `data/ui/sv.json`; UPPMÄTT).
- Teman har ingen egen källpost för 20 av 22 (fas 1, F-05). Inledningen visas därför med en rad som säger det öppet ("Inledningen har ingen egen källpost i data/teman.json. Källorna står vid varje händelse.").
- Samtidighetslistan ("Samtidigt på andra håll") är min egen urvalsregel över `data/` (se risker); varje post i den leder till ett uppslag med källor.

## Mot kritiken (fas 2 och fas 1, läst efter utkastet)

**Löser (belagt):**
- Sök gömd tre nivåer ned (6 kritiker): sökrutan är på omslaget, ett tryck. UPPMÄTT.
- För många sätt att välja vad globen visar (8 kritiker): ett val, nummer. De 22 lagren, 8 förvalen och ~30 kategoriknappar finns inte. UPPMÄTT (4 kontroller).
- Tom glob vid start och två knappar för samma markörer (6): ingen tom glob; globen är omslagsbild. SETT.
- Källor i tio namn och sex ingångar (8): en ingång, under varje kort. UPPMÄTT.
- Tillbaka lämnar sidan (värsta fyndet, nivå 1): varje vy är en adress. UPPMÄTT.
- Dialoger som fångar fokus fel (nivå 1) och Escape/stäng-sätt: inga dialoger, bara sidor. SETT/UPPMÄTT.
- Pekytor under 44 px och text under 14 px: rättade i steg 2, 0 respektive 0 kvar. UPPMÄTT.
- Ytor som inte ryms på låg eller zoomad skärm (nivå 1): inga fasta paneler; liggande och 267 px fungerar utan sidoscroll. UPPMÄTT. Jag rättade två egna fel (rubrikbrott, globen på låg skärm).
- Gammal karta som fryser (nivå 1): finns inte kvar. Kod och data som levereras men aldrig visas: levereras inte, men se risk om laddvikt.

**Löser inte, eller delvis:**
- Hänvisningar till knappar som inte finns: inledningar i `teman.json` säger "Punkterna visar ..." och "I lagret Linjer visas ...". Jag klipper bort de meningarna med ett reguljärt uttryck i prototypen, vilket är en redigering av texten; i en riktig version måste texterna skrivas om i data (en dag per tjugo teman är en gissning).
- Källskulden (20 av 22 teman utan källa): löses inte, bara synliggörs.
- Teman täcker 906 av 4 366 händelser (20,8 %). Hastings, de flesta krig och nästan allt i kategorin barn ligger utanför. Min lindring: sök och uppslag når allt, och de 15 kategorierna blir urvalsnummer av händelser märkta `major` (501 av 4 366, 11 %; 13 av 15 kategorier har minst en; barn och sport har 0 och visas inte). Det är en reservlösning, inte en täckande indelning. Kritikens villkor, åtta teman som täcker allt, gäller även här.

**Nya brister jag skapar:**
- Ingen fri tid: det går inte att säga "visa 1325" eller "jämför två tider" (k11:s Tid-axel saknas). Samtidighet nås bara via en händelse eller ett Visste du?-kort.
- Läsning är långt: Mat och grödor är cirka 42 skärmhöjder på mobil för 30 händelser. Ett tema som Politisk historia har 149 kort (laddade utan fel i testet, men ingen läsare orkar det på ett pass).
- Laddvikten (se ovan) är hög i prototypen.
- Utan tidsreglage och lager går fri utforskning ("vad hände i Peru?") bara via sök på platsnamn.
- Bilder utan angivna mått flyttar texten när de laddas (SETT i mätningen: sidhöjden växte från 27 444 till 33 552 px på mobil).
- Esc gör ingenting i läsvyn (bara i sök och byt nummer).

**Vad konceptet inte tål:** att temaindelningen inte täcker allt (då är 79 % av innehållet gömt bakom sök); att texterna i data fortsätter hänvisa till kartlager; långa teman utan kapitel; och att källuppgifterna tas bort för att spara plats (källan inom ett tryck är en förutsättning här, inte en detalj).

## Risker

- Samtidighetsurvalet är min regel: händelser vars tid överlappar eller ligger närmast, minst 1 500 km bort, max två per kategori, fönstret växer tills det finns sex. Ingen historiker har prövat den. "Samtidigt" kan läsas som "hänger ihop", och det gör de inte. Under uppslaget står bara tidsavstånd räknat ur årtalen.
- Staplarna visar tidsspannet i data. För ullhårsmammutarna är startåret 2999 f.Kr. enligt datans egen not ingen källuppgift utan en visningsgräns; noten visas på kortet men stapeln överdriver (SETT).
- Kapitelindelningen i Mat och grödor (potatisen, riset, ...) är min redaktionella gruppering efter id, inte en uppgift; den bör bli ett fält i `teman.json`.
- Tolkningsfel i år: prototypens årformat (astronomiskt år till "f.Kr.") är provat på de händelser som visas, inte på alla 4 366.
- Prototypen är bara svenska. Data har en, de, es och fr; språkbyte är inte byggt.
- Hastings kräver att man vet vad man söker; tidskriftsformen hjälper inte den som inte vet.

## Vad som inte provades

Skärmläsare; riktig telefon (touch, iOS); läsning av andra teman än Mat och grödor (Krigare och vapen, Politisk historia, Förintelsen och kategorinumret Krig laddades bara utan fel, och ingen granskade innehållet); språkbyte; användartest med besökare; om en historiker godtar samtidighetsurvalet eller kapitelindelningen; bildfrekvens (programvaru-GL, ingen bedömning); utskrift; hur 4 366 händelser i en sökindexfil beter sig på en långsam telefon; fysisk glob.

## Vad kostar det att bygga på riktigt (grovt, GISSAT)

- Cirka 12 till 20 dagars arbete för en första version på svenska med engelska (prototypen är cirka 530 rader utan data; resten är data och kvalitet): byggsteg som tar fram ett nummer per tema (2 dagar, utvidga `tools/dela_data.py`), kapitelfält och omskrivna inledningar i `teman.json` (3 till 5), åtta eller femton täckande teman så att allt är nåbart (5 till 10 med historiker, kräver öppnade källor, inte minnet), sök och uppslag (2), förrenderat globfrimärke (1), nya tester i stället för `tests/webblasare.mjs` (3 till 4), översättning av nytt gränssnitt till fem språk (2).
- Återanvänds: all data i `data/` (händelser, källor, teman, funfacts, land), `CATEGORIES` i `js/model.js` och årsformat, `data/ui/`-systemet för språk, typsnitten och färgvariablerna, licens- och källogiken, bildfilerna.
- Tas bort eller fryses: `js/layers/` (fem lagertyper och registret), Timeline-ägd tid och uppspelning, panelerna i `js/ui/`, tur-spelaren, three.js och de tunga lagren (om inte globfrimärket ska vara three.js). Det är den stora besparingen: koden som kritiken hittade flest fel i försvinner. Jag har inte läst dessa delar i detalj, så uppskattningen är grov.

## Hur det passar en fysisk glob

Bra, och bättre än dagens sajt. Ett nummer är som en kassett: ett tema i taget, med en början och ett slut, och en enda rattdragning (nästa händelse, föregående). Globfrimärket är redan "globen följer berättelsen": på en fysisk glob vrids den eller lyser upp platsen för det kort som visas på en skärm bredvid (mobil, surfplatta eller en liten display i sockeln), och läsningen styrs av en ratt. Byta nummer är ett tryck på sockeln. Uppslagets parallella spår kan visas som två upplysta punkter samtidigt med tidsstapeln på skärmen. Det som saknas är fri utforskning: den fysiska globen blir en spelare av berättelser, inte ett kartverktyg.

## Filer

- `index.html`, `app.js`, `stil.css`: prototypen (ES-moduler, ingen byggkedja, läser `../data/`, typsnitt ur `../fonts/`, bilder ur `../images/` via symlänkar i `f3/`). `app-idag` är en symlänk till appen för jämförelsen och används inte av prototypen.
- `bevis/`: skärmbilder, mobil 400x800 och dator 1280x800 (nedskalade till 1000 px).
- `maet.json`: alla mått ur körningen. `skript/`: mätskripten (Playwright).
- `koncept.json`, `koncept-utkast-steg1.md`.
