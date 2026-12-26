# Fem världar (p1-temat-egen-varld)

**Mening (29 ord):** Sajten är fem dörrar; du väljer en värld (Krig, Mat, Himlen, Människoarter, Samtidigt) och den tar över hela skärmen med eget utseende, egen karta eller form och egen rörelse.

**Det vilda:** Globen är borta, och det finns inget gemensamt tidsreglage, ingen meny och ingen tidslinje kvar. Varje värld har sin egen idé om tid: Himlen spelar upp cirka 2 800 år som en enda natt där hela skärmen mörknar när en solförmörkelse visas, och Människoarter är ett borrprov där man rullar nedåt för att gå bakåt. Lämnar man en värld finns den inte längre (ingen delad tid, inget delat läge).

Prototypen körs på `http://localhost:8831/p1-temat-egen-varld/index.html` (statisk HTML/CSS/JS, relativa sökvägar, ingen bundler, inga nya beroenden, inga externa nätverksanrop, ingen three.js). Direktlänkar: `#krig`, `#mat`, `#himlen`, `#arter`, `#samtidigt`, `#samtidigt/mammut-pyramid`. Provknapp för uppspelning: `?fart=0.04` kortar väntetiden (används bara i mätningen).

Märkning i texten: **UPPMÄTT** = siffra ur skript och körning, **SETT** = bild eller läsning, **GISSAT** = ingen mätning.

## De fem världarna (egen form, egen rörelse, egen ingång)

| Värld | Form | Rörelse | Ingång |
|---|---|---|---|
| Krig (slagbordet) | Mörkröd karta med flaggor, pergamentland, sticky karta överst | Ett fälttåg marscherar som streckad, numrerad linje i tidsordning och kameran flyger dit | Tidsålder (7 val) eller sökfält, sedan rad i listan |
| Mat och grödor (vandringen) | Ljus, grön karta (enda ljusa världen) | En gröda i taget växer som bågar mellan platserna; kameran följer resan | Sju grödor, eller "Spela hela temat" |
| Himlen (en natt) | Svart natthimmel, sidledes rullande remsa med glyfer (sol, komet, nova …) | Stjärnor glider i parallax; "Spela natten"; solförmörkelse släcker skärmen | Rulla åt höger och tryck på ett föremål |
| Människoarter (borrkärnan) | Lodrät jordprofil, varje fynd på sitt djup, färger ur datan | Rulla nedåt = bakåt i tiden | Tryck på ett lager |
| Samtidigt (remsorna) | Blåkopia med tidsremsor | Två eller tre remsor på samma axel, överlappet markerat | Rad i listan (106) eller sökfält |

Data (alla ur `../data/`): `genererat/handelser.json` och periodfilerna (titel, år, plats, sammanfattning, källor), `sources.json`, `teman.json` (Mat och Himlen), `funfacts.json` (Samtidigt), `arter.json` (Människoarter), `land.json` (kartan). Krig är kategorin `krig` (661 händelser, 66 krig), inte temat "Krigare och vapen".

## Vad som försvinner (slaktlistan)

1. Globen (3D, three.js, den ekvirektangulära ritvägen för hela vyn) i startvyn; prototypens kartor är flata.
2. Det gemensamma tidsreglaget och tidslinjen: 12 tidskontroller och 12 hexagoner/romber av dagens 33 vid start (UPPMÄTT i fas 2 och av mig), Hoppa till år, tidsintervallet och de två tidsdomänerna.
3. Lager-panelen (22 lager) och "Behåll mina lager".
4. De 8 förvalen.
5. De 22 teman som lista (ersätts av 5 världar; Krig, Himlen, Mat och Människoarter är teman eller kategorier som fått en egen form).
6. De ungefär 30 kategoriknapparna i två paneler.
7. Turer som egen toppknapp och egen lista (33 turer). Berättelsen finns kvar som "Spela" inne i Mat och Himlen; övriga turer är inte med.
8. Menyn: knappen Meny och dess 19 poster i 5 grupper (Karta, Visa, Hjälp, Om, Dela).
9. Sök med elva flikar och Meny > Visa > Sök. Ersätts av ett sökfält i de två världar som har långa listor.
10. Platt vy, Jämför två tider, Gammal karta (krasch F-01) och rikeslagren.
11. Lektioner, Lärarverktyg, Quiz, Dagens fråga och Samtidighetsjakten (21 lektioner, k14). **Ej med i prototypen; de får egen sajt eller utgår.**
12. "Visste du?"-korten som egen ström och romberna (106 kort går upp i världen Samtidigt).
13. Uppspelningen med 25 år/s, de sju pausvalen och Inställningar under Om.
14. Kom igång, Börja här och introt (ersätts av en rad på startsidan).
15. Det enhetliga mörka temat: varje värld har egna färger, Mat är ljus.
16. Språkvalet i startvyn (flyttas; **inte byggt**, prototypen är på svenska, se Risker).

**Nytt tar bort minst två (regel):**

| Nytt | Tar bort |
|---|---|
| Dörrhallen (5 knappar) | Menyn (19 poster), förvalen (8), Börja här |
| Sökfält i Krig och Samtidigt | Sök-panelen med elva flikar, nivån Meny > Visa |
| "Se vad som hände samtidigt"-länk på kort (där ett Visste du? finns) | Knappen Samtidigt, knappen Händelser, romberna |
| Fem världsformer | Lager-panelen, kategoriknapparna, de 22 temakorten |
| Läsfartsuppspelning (väntan efter textlängd) | Fartvalet 25 år/s och de sju pausvalen |

## De tre uppgifterna, steg för steg

Dagens siffror (9, 4, 4) är från uppdraget. Jag har inte mätt dem på nytt.

1. **Hastings och källan: 3 tryck** (UPPMÄTT med skript, mobil och dator). Dörr "Krig" (1), tidsålder "1–1499" (2), raden "Slaget vid Hastings" (3). Kortet visar direkt året, platsen, sammanfattningen och under "Källor" Battle of Hastings – Wikipedia och Wikidata med licens och kontrolldatum, utan rullning på 400x800 (UPPMÄTT). Alternativ: dörr (1), sökfältet (2), skriv "Hastings", resultatet (3), också 3 tryck plus skrivning. Tangentbord: 11 Tab-tryck från sidans början (dörr, sökfält, första träffen) plus skrivning, Enter öppnar kortet och flyttar fokus dit (UPPMÄTT).
2. **Samtidighet, pyramiderna och mammutarna: 2 tryck.** Dörr "Samtidigt" (1), raden "Medan Cheopspyramiden byggs lever det fortfarande ullhårsmammutar på Wrangelön …" (2) (UPPMÄTT). Remsorna visar att "De sista ullhårsmammutarna" och "Cheopspyramiden byggs" överlappar och markerar överlappet; fyra källlänkar (två per händelse) syns i kortet. Texten och årtalen är datans, inte mina.
3. **Ett tema från start till slut: 2 tryck.** Dörr "Mat och grödor" (1), "Spela hela temat" (2). Alla 30 händelser spelas i tidsordning, varje med källa, och sista kortet säger "30 av 30 · slutet på temat" (UPPMÄTT, körd till slutet). Väntetiden styrs av textlängden: summerat 518 s (cirka 8,6 minuter, UPPMÄTT ur koden) om man låter den gå. Man kan pausa, stega med ◀ ▶ eller välja en gröda (7 val) och följa bara dess resa (till exempel kaffe: Jemen, Mecka, Java, Martinique, Brasilien).

| | Dagens | Prototypen |
|---|---|---|
| Hastings | 9 | 3 |
| Samtidighet | 4 | 2 |
| Tema | 4 | 2 |

## Före/efter

| Mått | Dagens app | Prototypen | Art |
|---|---|---|---|
| Synliga kontroller vid start, mobil 400x800 | 33 | **5** (de fem dörrarna) | UPPMÄTT (skript som räknar synliga knappar, länkar, fält) |
| Synliga kontroller vid start, dator 1280x800 | 124 | 5 | UPPMÄTT |
| Fri yta för huvudinnehållet vid start (mobil) | globens canvas är översta elementet på 56 % av skärmen (66 % dator) | dörrarna täcker 74 % (de är innehållet), resten rubrik och stjärnor | UPPMÄTT, men måtten är inte identiska (se nedan) |
| Huvudinnehåll efter ett tryck in i en värld (mobil/dator) | | Krig 60/72 %, Mat 29/31 %, Himlen 83/88 %, Människoarter 77/85 %, Samtidigt 80/83 % | UPPMÄTT |
| Laddvikt vid start | 11,69 MB, 239 filer (uppmätt med nätverksloggen) | **0,14 MB**, 6 filer | UPPMÄTT |
| Laddvikt till Hastings med källa | (inte mätt) | 6,56 MB (kärnlistan 1,6 + karta 0,75 + periodfil 0,67 + källregistret 3,4) | UPPMÄTT |
| Laddvikt Samtidigt / Tema Mat | | 5,88 / 6,57 MB | UPPMÄTT |

Mått på fri yta: prototypens värde är andelen rutpunkter (20 px) där översta elementet ligger i världens huvudinnehåll (karta, lista, remsa, borrkärna, inklusive dess knappar), exklusive kortet. Appens värde är andelen där översta elementet är globens canvas. De är inte samma sak. Mat är den svagaste världen (29 %: kartan är bara 260 px hög, resten är grödoknappar och tomrum). **Det är en brist.**

Källregistret (3,4 MB för 13 323 poster) är dyrast: ett riktigt bygge skär det i bitar per värld (GISSAT: under 1 MB per uppgift).

## Golvet

- **400 px utan sidoscroll:** `scrollWidth` var 400 i startvyn, Hastings, Samtidighet, Mat, Himlen och Människoarter (UPPMÄTT), 1280 på datorn. Himlens remsa rullar sidledes inne i sin egen ruta, avsiktligt, inte sidan.
- **Tangentbord:** dörrar, chips, sökfält, rader, föremål och lager är riktiga knappar. Listor har en tabbstopp och piltangenter/Home/End (Hastings: 136 Tab-tryck innan listorna fick en tabbstopp, 11 efter, UPPMÄTT). Kortet tar fokus, Tab stannar i kortet, Esc stänger och fokus går tillbaka till raden (UPPMÄTT). Prövat bara i Hastings-flödet. I Mat kan man med tangentbord stega ◀ ▶ och spela, men inte hoppa till en godtycklig händelse (kartpunkterna är bara pekbara). Krigs flaggor på kartan likaså, men samma händelser finns i listan.
- **Läsbar text:** minsta text i DOM 13 px (UPPMÄTT), brödtext 16–18 px. Pekytor: alla synliga knappar, länkar och fält är minst 44x44 px i hall och de fem världarna på mobil (UPPMÄTT; den dolda hoppa-länken räknas inte).
- **Tillbaka:** Tillbaka med ett öppet kort lämnar världen till hallen och inte sajten (UPPMÄTT), men stänger inte kortet först.
- **Rörelse:** `prefers-reduced-motion` stänger av kamerarörelser och gör förmörkelsen svagare och kortare (kod, ej provad med riktig inställning).

## Källor (var i prototypen)

Varje visad uppgift har en källa i sitt kort, i klartext under rubriken "Källor" direkt efter sammanfattningen: titel som länk, licens, kontrolldatum och nivån (källkontrollerad eller två källor), alltså **0 extra tryck**. I Samtidigt visas båda (eller alla tre) händelsernas källor; i Människoarter fyndets egna ur `arter.json`. En händelse utan källor ur `sources` visas inte alls (kod; alla 65 händelser i Mat och Himlen och alla 661 krig har källor, så det fallet har inte hänt och inte provats med saknad källa). Temakortens inledningar, som saknar källor för 20 av 22 teman (fas 1 F-05), visas inte.

Egna tolkningar som inte är data (alla märkta här): grödgrupperingen i Mat (ett reguljärt uttryck på händelsens id, alla 30 hamnar i en grupp, inte granskad av historiker), tidsålderna i Krig (årsgränser), glyfen i Himlen (typ gissad ur ordet "förmörkelse", "komet" och så vidare i titeln; **placeringen på himlen är dekor, bara ordningen och årtalet är data**), lanes i borrkärnan (layout). Djupet i borrkärnan följer datats egen omräkning (X tusen år sedan = 2001 − 1000 X).

## Mot kritiken (fas 1 och fas 2, prövat i efterhand)

**Löser (UPPMÄTT om inget annat anges):**
- Fas 2 plats 6 och H, "för många sätt att välja": 22 lager + 8 förval + 22 teman + 33 turer + ~30 kategoriknappar blir fem dörrar (33 kontroller blir 5, plats 12).
- Plats 5, källor: ett kort, en rubrik "Källor", 0 extra tryck i stället för 7 tryck plus skrivning till källlänken.
- Plats 8, Sök gömd: sökfältet står öppet i Krig och Samtidigt (Hastings: 3 tryck). Men se nedan.
- Plats 9, tom glob vid start: ingen glob, ingen tom vy; startvyn säger vad sajten är (SETT, plats 16).
- Plats 3, fokus fångas inte: kortet fångar och returnerar fokus (136 mot 11 Tab-tryck till Hastings).
- Plats 1, Tillbaka lämnar sidan: hallen och världarna är adresser (hash), Tillbaka går till hallen (delvis, kortet stängs inte först).
- Plats 10, uppspelningens fart och auto-paus: ingen år/s-fart, väntan efter textlängd, paus alltid tillgänglig.
- Plats 15, menyn (19 poster): finns inte. Plats 14, texter som hänvisar till knappar som inte finns: inga sådana texter finns.
- Plats 18 och 21, pekytor och text under 14 px: alla pekytor ≥44 px, minsta text 13 px (brödtext 16 px och uppåt).
- Plats 4 och fas 1 F-01 (frysning med Gammal karta) och F-03 (three.js laddas inte): ytorna och three.js finns inte i prototypen.
- Plats 17, Samtidighet har ingen egen gest: Samtidigt är en egen värld och varje kort som har ett Visste du? länkar dit (`#samtidigt/<id>`; provat med mammut-pyramid, inte med varje händelse).

**Skapar nya brister (viktigast först):**
1. **Täckning, det värsta.** Fem världar når 917 av 4 366 händelser (**21,0 %**; UPPMÄTT ur datan: Krig 661, Mat 30, Himlen 35, Samtidigt 196 olika händelser, Människoarter är 8 fynd utanför `events`). 79 % saknar dörr: civilisationer 856, kultur 734, vetenskap 309, religion 280, ekonomi 280 med flera. Fas 2 H säger att teman måste täcka allt; här gör de det inte. En produkt med en dörr per kategori (15) går inte under 5 kontroller vid start. Möjliga vägar (ej byggda): åtta världar på kategorigrupper med fyra dörrar och en femte "Fler"; en dörrhall med fem slumpade av femton; eller bara ett sökfält som start. Ingen är vald.
2. **Ingen global sökning.** Den som inte vet vilken värld Hastings bor i hittar den inte; kritiken (plats 8) vill ha Sök synlig överallt.
3. **Ingen gemensam tid.** Man kan inte be om "år 1066 överallt"; tidshopp mellan världar finns inte (plats 12 sa åtta sätt att ändra tid, nu finns noll globala). Det är det vilda och det är också en förlust av produktens ursprungliga idé för 4 av 5 världar.
4. **Språk och översättningar (plats 7, 11, 24).** Prototypen är bara på svenska; ett språkval skulle bli en sjätte kontroll. Svenska–engelska–tyska–spanska–franska är inte löst.
5. **Lärarmaterialet (plats 13) försvinner.** Lektioner och Lärarverktyg saknar hem.
6. **"Två källor" betyder ofta Wikipedia + Wikidata (plats 25).** Kortet säger fortfarande "Två källor stämmer överens", men visar listan, så läsaren ser vilka (Hastings: Wikipedia och Wikidata, SETT).
7. **Tunna världar.** Människoarter har åtta fynd, Himlen 35, Mat 30. De bär inte en egen dörr på riktigt utan fler data (och källor, fas 1 F-05).
8. **Fel och offline.** Ett kort utan hämtad data stänger sig tyst (fas 1 F-04) och datafel visar rå text (F-12); offline-felen F-15 är inte hanterade.
9. **Fyra olika ritkoder** (karta, remsa, borrkärna, remsor) i stället för en: mer att underhålla.
10. **Mörkläggningen vid förmörkelse** är en rörelse- och ljuskänslighetsrisk (stor ljusväxling över en yta). Respekterar reducerad rörelse men inte provad med människor.

**Det jag inte tål:** att världarna ser hela historien. De gör det inte. Prototypen är ett svar på *hur det känns*, inte *om det räcker*.

## Risker

- Täckningen (21 %) avgör om konceptet går att bygga på riktigt; det är en designfråga, inte en kodfråga.
- Samtidighet är produktens idé men korsar teman: 69 av 106 Visste du?-kort har händelser i minst två av åtta teman (fas 2 plats 17, uppgiften ur kritiken); i prototypen bärs den av en egen dörr och en länk, inte av de andra världarna.
- Inget användartest. Ingen historiker har granskat grödgrupperingen, tidsålderna eller glyferna.
- Källregistret på 3,4 MB gör de första korten tunga på mobilnät (6,5 MB totalt, ej provat över riktigt nät).
- Beroende på `funfacts.json` för Samtidighet: 106 kort, tio av dem har inte exakt två händelser (hanterat i listan, inte särskilt testat).

## Vad som inte provades

- Riktig telefon och touch (bara emulerad Chromium med mus), Safari, Firefox, 320 px, liggande, 200 % zoom, skärmläsare, färgkontrast (inte uppmätt), bildfrekvens (programvaru-GL, ej bedömd).
- Tangentbord utom i Hastings-flödet; fokusordningen i Himlen (35 föremål i rad) och Mat utan listor är ofullständigt prövade.
- Eget användartest med 11-åring, förälder eller lärare; Samtidigt med fler än två remsor (ett fall med tre händelser finns i datan men öppnades inte).
- Hastings-flödet på riktig fördröjning/3G; offline; felfall (data saknas).
- Fakta: jag har inte verifierat något mot källorna, allt som visas är datans egna ord och källor. Jag har inte läst fas 2-kritikens bevisfiler, bara syntesen och fas 1-listans rubriker.
- Fysisk glob: inte provad (se nedan).

## Vad kostar det att bygga på riktigt (grovt, GISSAT)

- Första fem världarna, produktionsklara på fem språk: cirka 25–35 utvecklardagar (hall 2, kartkärna 3, Krig 4, Mat 3, Himlen 4, Människoarter 3, Samtidigt 4, tillgänglighet och tester 5, språk 5, data i bitar per värld 3).
- Alla femton kategorier som världar: ytterligare cirka 25–40 dagar och en lösning på startvyns antal kontroller.
- Återanvänds: hela `data/` (händelser, källor, teman, funfacts, arter, land, `data/ui/`), `model.js`-lagret för att läsa uppdelade händelsefiler och datumhantering, källkortets innehåll, typsnitten, kartvägen `land.json`, valideringsverktygen och testerna mot data. Kastas: globen och three.js, `Timeline`, lagermodulerna i `js/layers/`, menyer och paneler i `js/ui/` för lager, förval, teman, turer, lektioner. (Läst ur CLAUDE.md, inte ur koden; GISSAT.)

## Hur det passar en fysisk glob

Delvis. Att välja *en* värld passar hårdvara bra: en ring eller ett vred med fem lägen i stället för en meny. Men bara Krig och Mat är geografiska (flaggor och bågar kan bli lampor på en sfär); Himlen, Människoarter och Samtidigt har ingen kartform och skulle behöva en liten skärm eller utebli. En fysisk glob skulle alltså få två världar, inte fem. Inte provat.
