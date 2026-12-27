# Domstolens utslag: tre hela koncept för bildark

Storstädningen (#4572), fas 4, syntesen. 2026-12-26. Nyckel domstolen. Inget i repot är rättat, inga issues, pull requests eller kommentarer skapade. JSON med samma innehåll: `(arbetsmapp fas 4, ej incheckad) domstolen.json`.

## Art och gränser

- UPPMÄTT = en siffra som någon har mätt eller räknat i en körning eller ur datan. Anges med vem: adv-pN (djävulens advokat, oberoende mätning), egen (jag, Domstolen, ur datafilerna i f3/data).
- LÄST = hämtat ur en rapport eller ett koncept utan att jag kontrollerat det.
- GISSAT = bedömning (dagar, tryck med hemvy och liknande).
- Jag har ingen webbläsare och har inte sett någon prototyp. Det enda jag räknat själv är datan: 4 365 synliga händelser (4 366 poster minus 1 utkast), de åtta temana täcker 4 365 av 4 365, 69 av 106 Visste du?-kort ligger över minst två av de åtta temana, och 590 händelser (13,5 %) har en figur eller animation (545 med figur, 126 animationer). Allt annat är LÄST ur advokaternas, arkitekternas, historikernas och Kombinatörens rapporter i f4/.

## Svar på huvudfrågan

**Kan ETT TEMA I TAGET vara det enda valet i stället för alla de många sätten att välja vad man ser, och vad är då den bästa produkten?**

Ja som sätt att välja URVAL, nej som enda ingång. Tre av de tio prototyperna (p0, p6, p5) visar att ett tema kan ersätta 22 lager, 8 förval, 22 teman, ungefär 30 kategoriknappar och turlistan (33 kontroller vid start blir 4 till 7; tema på 1 till 2 tryck mot 4 i dag). Ingen av de tio tar bort Sök, tiden eller en egen väg till samtidighet, och advokaterna fann varje gång att det går sönder när man försöker.

- Advokaten om p0: konceptet 'bevisar bara att ett tema kan vara FÖRSTA valet, inte det ENDA: Sök, årtal, Meny och en hemvy finns kvar, och just där går det sönder' (Sök under ett tema ritar markörer från andra teman; hemvyn är tom; Tillbaka och omladdning ljuger).
- Data (egen räkning): dagens 22 teman täcker 906 av 4 366 händelser (20,8 %, fas 2). Åtta teman byggda på de 15 kategorierna täcker 4 365 av 4 365 (egen räkning). Ett tema som val kräver alltså åtta kategoriteman, inte de 22 handplockade.
- Data (egen räkning): 69 av 106 Visste du?-kort ligger över händelser i minst två av de åtta temana (till exempel mammuten och pyramiden). Samtidighet kan därför inte bo inne i ett tema; den behöver ett eget hem (hemvy eller egen ingång) och korten måste synas när NÅGOT led ligger i temat. Det är historikerns blockerande krav i p0 (his-p0 K1).
- Scenerna (figurer och animationer) finns för 590 av 4 365 händelser (13,5 %), från 2,6 % av Makt och riken till 26,5 % av Uppfinningar och hälsa (Kombinatörens räkning, kontrollerad av mig i totalen). De är en förbättring av detaljvyn och samtidighetsrutan, aldrig en väg in.

**Den bästa produkten.** Den bästa produkten enligt underlaget är ett tema som val av urval, med tid, Sök och Samtidigt kvar som egna axlar, källan under varje text utan tryck, och scenerna som detaljvy. Hur mycket man därutöver vågar ändra (behålla dragbar glob och fri tid, ersätta dem med ett vred, eller ersätta dem med en läsvy) är det som de tre koncepten ger DasKrokodil att välja mellan. Min bedömning, inte en mätning: bara p0 fick 'behåll med ändring' av advokaten; p6 och p5 slogs ut som de är byggda och lever bara med de ändringar som står under 'Krav före bygge'.

## De tre koncepten i korthet

| | k1 Dagens sajt, rensad, med scener | k2 Föremålet med klotet | k3 Tidskriften |
|---|---|---|---|
| Bas | p0-forsiktig | p6-rummet (med three.js-klotet) | p5-berattaren |
| Besökaren | utforskar | vrider | läser |
| Kontroller vid start, mobil (dagens 33) | 7 | 4 | 4 |
| Tryck Hastings / samtidighet / tema (dagens 9 / 4 / 4) | 5 / 4 / 2 | 3 + 3 vridtag / 0 / 2 | 2 + skrivning / 1 / 1 |
| MB vid start (dagens 10,9) | 10,9 | 6,9 (utan three.js) | 1,1 |
| Grovt byggpris | 28-42 d | 32-48 d | 38-58 d |
| Figurer och animationer | behålls, synliga i faktarutan | behålls på sidoskärmen (kräver klotet) | behålls i ruta, svagast |
| Historikerns betyg på basen | 4 | 4 | 4 |
| Arkitektens betyg på basen | 4 | 3 | 2 (4 om principer friges) |
| Advokatens utslag på basen | behåll med ändring | slå ut (idéer att rädda) | slå ut (läsvyn värd att rädda) |

## Tabell över alla tio koncept

| Koncept | Utslag | Huvudskäl | Advokaten | Arkitekten | Historikern |
|---|---|---|---|---|---|
| p0-forsiktig, Dagens sajt, rensad | VIDARE (bas för k1) | Den enda som rör så lite att globen, figurerna, animationerna, källorna och datan är orörda; golvfixarna (Sök som knapp, Tillbaka, fokusfälla, liggande Hoppa till år) är uppmätta och går att återanvända. Bevisar bara 'tema som första val': sju villkor måste uppfyllas (hemvy, samtidighetens hem, adress, Sök som följer temat, lärare och turer, översättning, källa på Visste du?-kortet). | BEHÅLL MED ÄNDRING | 4 (14-18 d; konceptets 8-12 glömmer testomskrivning) | 4 |
| p1-temat-egen-varld, Fem världar | SLÅS UT; idé i: k1 (regeln 'nytt tar bort minst två'), k3 (samtidighetsremsor på gemensam axel) | 79 % av händelserna får ingen dörr (täcker 917 av 4 366), gemensam tid och glob försvinner, figurerna och animationerna får inget hem (three.js på globen), och fyra av fem världar visar förbindelser som källorna inte säger (krigsrutter, matbågar, artlager som artens livstid). | SLÅ UT | 2 (56-66 d för fem världar, 80-105 med full täckning) | 2 |
| p2-inga-knappar, Globen är knappen | SLÅS UT; idé i: k1 (långt tryck eller Enter öppnar Samtidigt, med synlig knapp), k2 (gester som extra genväg) | Gester som enda ingång bryter golvet (WCAG 2.5.7, ingen sök på pekskärm, ingen hjälp); 74 % av händelserna saknar tema; det stora årtalet visar påhittade spann för 8 händelser; när gester och synliga alternativ byggs in har konceptet blivit p0 med gester ovanpå. | SLÅ UT | 3 (31-44 d, 36-52 med figurer) | 3 |
| p3-ingen-glob, Världsremsan | SLÅS UT; idé i: k1 ('Försök igen' i stället för tyst fel, källregistret i bitar), k3 (samtidighet som rader på gemensam axel) | Globen tas bort och figurerna och animationerna saknar väg in; mekaniskt urval om 40 stopp per tema (6-9 % av händelserna) tappar Hastings; historikern: konstruerade årtal på 33 av 57 samtidighetskort. Bäst källredovisning av de tio (4 av 5) och ärligast felhantering. | SLÅ UT | 4 som egen sida, 2 som ersättning (20-28 resp. 26-38 d) | 4 |
| p4-allt-ar-spel, Dimman | SLÅS UT; idé i: k1 och k3 (innehållsförvarning på alla ingångar; 'hur säker är du' kan senare bli tillägg i befintliga Gissa först, ej med i de tre) | Byter produkt från utforskande till frågesport och tar bort 'dra i tiden'; Förintelsehändelser (35) och minst 16 andra kan dras som poängkort (historikern: blockerar); 'ett tema i taget' blir en lista med 36 banor bredvid sök och Samtidigt!. | SLÅ UT | 3 (34-50 d; 4 om three.js-klotet behålls) | 3 |
| p5-berattaren, Berättaren (tidskrift) | VIDARE som bas för k3, med ändringar | Lättast och enklast för en nybörjare: 4 kontroller, 1,13 MB vid start, samtidighet och tema på 1 tryck, varje kort med källrad, ett nummer har ett slut. Men advokaten slog ut helheten (69 % av händelserna bara via sök som inte tar år, 'skrollen är tiden' är falskt, tid och glob borta), så den lever bara med ändringarna i k3. | SLÅ UT (läsvyn 'värd att rädda') | 2 som byggd, 4 om DasKrokodil friger punkterna 3 och 5 och det mörka temat (30-45 d) | 4 |
| p6-rummet, Rummet | VIDARE som bas för k2, med three.js-klotet | Starkaste startbilden för projektets idé (pyramiden och mammutarna, 0 tryck till samtidighet), källraden alltid synlig, 4 kontroller, tema på 2 tryck, och en väg mot den fysiska globen. Advokaten slog ut prototypen (ratten sämre än lista, golvbrister, tiden grov) men sa uttryckligen 'idéerna är värda att rädda'; arkitekten rekommenderar three.js-klotet i stället för prototypens 2D-projektion. | SLÅ UT (idéerna 'värda att rädda') | 3 (28-40 d) | 4 |
| p7-utomstaende, Historielinjen | SLÅS UT; idé i: k3 (skenan som riktigt reglage, role=slider), k1 och k3 (alla noter öppet på kortet) | Tar bort plats och tid som axel och, uttryckligen, figurerna och animationerna; historikern: 25 % av händelserna förlorar sin not och 27 % sitt 'cirka', autoplay på krigs- och Förintelselinjer; 'byten' ger brus (0 av 4 242 stationer saknar byte). Tekniskt enklast (arkitekt 4) men upphäver beslut 3 till 6. | SLÅ UT | 4 för teknik (19-29 d), men upphäver beslut 3, 4, 5 och 6 | 3 |
| p8-scenen, Scenen | SLÅS UT som helhet; ingår som idé i k1, k2 och k3; idé i: k1, k2, k3 (scenmotorn; i k1 och k3 även samtidighetsscen) | Scenmotorn är det som DasKrokodil vill ha kvar och den körs (126 av 126 animationer och 464 av 464 figurer utan fel enligt skaparen), men som produkt faller den: 86,5 % av händelserna har ingen scen och kraschade tyst, 253 av 294 noter visades inte, och temat som enda val når bara 13,5 % av datan. Advokaten: ska med 'som detaljvyn inuti en produkt som behåller tid, plats och hela datamängden'. | SLÅ UT | 3 (33-45 d) | 3 |
| p9-samtidighetsteatern, Samtidighetsteatern | SLÅS UT som helhet; ingår som idé i k1 och k3; idé i: k1 och k3 (samtidighetsscen med två scener bredvid varandra, mammut och pyramid som bästa enskilda bild av idén) | Bryter källpolicyn där den är känsligast (oenighetsnoter visas aldrig, 42 % tappar 'cirka', rubrikens årtal är ett visningsfönster, historikern 2 av 5); 2 till 4 samtidiga WebGL-renderare på en telefon är 'störst risk i hela uppsättningen'; 200 % zoom lämnar 6 px scen. Goda delar: scen med två till fyra rutor, källark per ruta. | SLÅ UT | 2 (37-53 d) | 2 |

Utslaget 'slås ut' gäller prototypen som den är byggd (advokaternas ord: 'slå ut helheten, rädda idéerna'). k2 och k3 är därför inte prototyperna utan Kombinatörens B och C, med de ändringar som står under 'Krav före bygge'.

Kombinatörens fem kombinationer:

- **A Rensad sajt med scener (bas p0)**: MED: blir k1
- **B Föremålet på riktiga globen (bas p6 med three.js-klot)**: MED: blir k2
- **C Tidskriften med levande bilder (bas p5)**: MED: blir k3
- **D Ögonblicket (bas p3 + p9)**: FÖLL: Kombinatören själv: 'sämre än delarna'; ärver p9:s renderrisk (2-4 WebGL på telefon), p3:s urvalsproblem och egna regler för region, fönster och par på det känsligaste, samtidigheten. 55-80 d. Dess bästa idé (kuraterat samtidigt-ögonblick med två scener) finns som S1 och F2 i k1, k2 och k3.
- **E Gissa först, sedan se (bas p4 med three.js-klot)**: FÖLL: Kombinatören: 'sämre än delarna'; byter produkt till frågesport, tar bort 'dra i tiden', poäng på tragedier blockerar enligt historikern; ramen förbättras inte av delarna.

## Prov mot DasKrokodils krav

| Krav | k1 | k2 | k3 |
|---|---|---|---|
| a. Ett av de tre nära dagens sajt (bas p0-forsiktig) | Ja, är basen. Samma glob, tidslinje och drag; skillnaden är ett temaark, en Sök-knapp, en startbild och källan under texten. | Nej (vred och epoker). | Nej (läsvy). |
| b. Figurer och animationer kvar i minst det försiktiga, helst ett till | Ja, utan ny arkitektur: three.js-klotet och animationer.js finns kvar; scenerna lyfts ur provläget (0-3 d kod, scenindex 4-6 d om laddvikten ska ner). | Ja, om three.js-klotet behålls (arkitektens rekommendation): stilla 3D-figur och 'Spela ögonblick' på sidoskärmen, 3-6 d. Följer inte med på en fysisk glob utan skärm. | Ja, men dyrast och svagast: lat 3D-visare i en ruta, +6-10 d; syns sällan eftersom 87 av 100 kort saknar scen. |
| c. Källpolicyn håller enligt historikern | Ja, med villkor (his-p0 betyg 4, 9 krav). | Ja, med villkor (his-p6 betyg 4, 8 krav). | Ja, med förbehåll (his-p4 om p5: betyg 4, 9 krav). |
| d. De tre skiljer sig så att valet är verkligt | Besökaren UTFORSKAR: drar i tiden på en glob med ett temaark. | Besökaren VRIDER: ett vred väljer rum, epok och händelse; klot, vred och källskärm som föremål. | Besökaren LÄSER: ett tema är ett nummer med kapitel och slut; globen är ett frimärke. |

De tre skiljer sig på tre mätbara saker: vad som styr tiden (fri tid på reglage och drag / 14 epoker och ett vred / skrollen och kapitlen), vad som är huvudytan (dragbar glob / glob plus sidoskärm / text i kort) och startvikten (10,9 MB / 6,9 MB utan three.js / 1,1 MB).

## Dagens sajt (oberoende mätt)

- kontroller: 33 (34 med globens canvas), UPPMÄTT adv-p0, adv-p1, adv-p3
- tryck: Hastings med källa 9, samtidighet 4, tema 4 (LÄST ur fas 0-uppdraget; ingen advokat räknade om dem)
- fri yta: 53,4 % (LÄST: p0:s egen mätning med 80 000 träffprov, andel där globens canvas är överst; advokaterna mäter fri yta med olika definitioner och siffrorna är inte jämförbara mellan koncept)
- mb: 10,86 till 10,88 MB vid start (UPPMÄTT adv-p0, adv-p3, adv-p8; okomprimerat, tom cache, Pythons server). adv-p5 anger 12,26 i en annan körning.

## k1. Dagens sajt, rensad, med scener

Nyckel `k1-forsiktig-med-figurer`. Bas: `p0-forsiktig` (prototypmappen f3/p0-forsiktig). Kombinatörens A. Rensad sajt med scener. Vildhet: nära dagens sajt (besökaren utforskar).

**En mening.** Samma glob, tidslinje och drag som i dag, men med ett enda första val (åtta teman som ersätter lager, förval, 22 teman och kategoriknappar), en synlig Sök-knapp, en startbild som visar mammuten och pyramiden samtidigt, källan alltid under texten och figurerna och animationerna ute ur provläget som 'Spela ögonblick' i faktarutan och en samtidighetsscen.

**Det vilda eller nya.** Det nya är mest det som tas bort: ett temaark med åtta rader (alla 15 kategorier, 4 365 av 4 365 händelser, egen räkning) ersätter fem olika sätt att välja. Det som läggs till är en hemvy för samtidighet (flaggskeppet mammut och pyramid), regeln att Visste du?-kortet syns när NÅGOT led ligger i temat, adress som bär temat, och att de 126 animationerna och 464 stilla figurerna blir en del av vanliga sajten i stället för ett provläge. Det vildaste är alltså att scenerna blir synliga, inte att något ritas om.

### Slaktlista (14 punkter)

1. Händelser-växeln (Samtidigt/Händelser-pillret): markörerna är alltid på i ett tema.
2. Lager-panelen med 22 lager och 'Behåll mina lager'.
3. De 8 förvalen (data/vyer.json).
4. De 22 teman som egen lista (blir underrader inom de åtta).
5. De cirka 30 kategoriknapparna (15 i Samtidigt-panelen och 15 i Lager).
6. Turknappen och turlistan som toppnivå (33 turer blir underrader i temaarket; lärarmaterialet får en egen rad i Meny).
7. Menyn med 19 poster i 5 grupper (blir en platt lista med 8 poster).
8. Tidsreglagets stegknappar -100 till +100, hastighetsknappen, skalvalet och Tecken-raden.
9. De 12 Visste du?-romberna och klungorna på tidslinjen (12 kontroller på mobil; sambandet nås via hemvy och Visste du?-kortet).
10. De elva Sök-flikarna och Ordna/Gruppera (blir en ruta med grupperade träffar).
11. Börja här-lappen, Dagens citat, Kom igång, Bjud på en kaffe.
12. Platt karta, Gammal karta och Jämför två tider som ingångar (DÖLJS, raderas inte; borttagning på riktigt är ett senare val).
13. Språknappen i toppraden (blir en rad i Meny).
14. De 16 tidsåldersskinnen i faktarutan (ett faktakort för alla epoker).

Allt döljs i prototypen och i ett första bygge; ingen kod, data eller bild raderas (laddvikten sjunker därför inte). Radering av död kod och data är ett eget steg på ytterligare 8-10 dagar (GISSAT, arkitekten) och görs först efter ett ja från DasKrokodil.

### Före och efter (advokaternas oberoende mätningar)

| Mått | Dagens | Efter | Art |
|---|---|---|---|
| Synliga kontroller vid start, mobil 400x800 | 33 (34 med canvas) | 7 (8 med canvas) | UPPMÄTT adv-p0; 8-9 med en egen ingång till Samtidigt och till lärare (GISSAT) |
| Tryck: Hastings med källa | 9 | 5 (+1 oräknat tryck på sökfältet, som inte får fokus när Sök öppnas) | UPPMÄTT adv-p0; källstatus syns efter 3 tryck, källans namn efter 4 |
| Tryck: samtidighet (pyramiderna och mammutarna) | 4 | 4 (kortet läsbart men utan källa; status +1, namn +2); med hemvy 0-1 | UPPMÄTT adv-p0; hemvyn GISSAT |
| Tryck: ett tema | 4 | 2 (tur och retur 4) | UPPMÄTT adv-p0 |
| Fri yta vid start, mobil | 53,4 % | 58,2 % | UPPMÄTT adv-p0 för efter; dagens LÄST ur p0 (samma metod) |
| Menyposter | 19 i 5 grupper | 8 | LÄST ur p0:s egen mätning (adv-p0 räknade inte om menyn) |
| MB vid start (okomprimerat) | 10,88 | 10,88 (oförändrad) | UPPMÄTT adv-p0 |
| MB efter Hastings | ej mätt separat; koden orörd, antas lika | 19,5 (+8,7 MB: sources.json 3,45, religions.json 2,53, platser.json 1,56, handelser-fkr.json 0,69) | UPPMÄTT adv-p0; dagens GISSAT lika |

Fri yta mäts olika i varje koncept och är inte jämförbar mellan koncepten. Siffrorna gäller basprototypen, inte det färdiga konceptet.

### Hur de tre uppgifterna går till (400x800)

- **Hastings med källa.** Sök (synlig toppknapp, 1), skriv 'Hastings', tryck träffen 'Slaget vid Hastings' (3; här står redan 'Källor och osäkerhet, 2 källor, Händelsen: två källor stämmer' under datumet), tryck raden (4), tryck källänken Battle of Hastings, Wikipedia (5). Brasklapp: sökfältet får inte fokus när Sök öppnas (adv-p0), vilket kostar ett tryck till; det är en billig rättning.
- **Samtidighet (pyramiderna och mammutarna).** I dag och i p0: årtalet, skriv 2550, f.Kr., Gå = 4 tryck; Visste du?-kortet om Cheopspyramiden och ullhårsmammutarna är då läsbart men visar ingen källa (status +1, namn +2). I k1 blir startbilden (hemvyn) just detta kort med båda källorna, alltså 0 till 1 tryck (GISSAT, ej byggt).
- **Ett tema från start till slut.** 'Välj ett tema' (1), 'Krig och fred' (2). Temat flyttar inte tiden och visar händelser nära det året ('17 händelser i temat nära det här året'). Ett tema från start till slut = Spela temat (L2: synligt slut, läsfartstakt, startar aldrig av sig självt).

### Figurer och animationer

Behålls och blir synliga. Globen och three.js finns kvar, så scenmodulen behöver ingen egen glob. Fem platser: (1) faktarutan: 'Spela ögonblick' och för tragedy 'Visa tid och plats', stilla figur vid markören; (2) 'Spela tema' spelar scen för de händelser som har en och visar övriga som text; (3) samtidighetsscen: den befintliga scenen med tre fönster (beslut 2026-12-24) och en ruta med två scener, högst två på mobil, bara för kuraterade par (25 Visste du?-kort har scen i alla led, 71 i minst ett, egen räkning av Kombinatören); (4) träfflistan märks 'scen finns' eller 'ingen scen ännu'; (5) reducerad rörelse och Platt vy visar slutbilden med Spela om. Hela scenkravet S1 till S7 gäller. Provläge till standard är DasKrokodils beslut och kräver historikerbatch.

### Löser av fas 2:s och fas 1:s värsta fynd

- fas 2 nr 1 Tillbaka lämnar sidan (p0 provat för Källor och Hjälp; adress per vy och tema kräver L5)
- fas 2 nr 2 Hoppa till år i liggande telefon (172 px i stället för 431; provat i p0)
- fas 2 nr 3 dialoger utan fokusfälla (provat för Källor och Hjälp; Lager är borta som yta)
- fas 2 nr 5 tio namn på Källor (ett ord och statusraden direkt under datumet)
- fas 2 nr 6 för många sätt att välja (22 lager, 8 förval, 22 teman, ca 30 knappar blir ett temaark)
- fas 2 nr 8 Sök gömd tre nivåer ned (synlig toppknapp)
- fas 2 nr 9 globen börjar tom (bara med hemvyn; i p0 är hemvyn tom på 1066, adv-p0 brott 1)
- fas 2 nr 12 start med för många kontroller (33 blir 7)
- fas 2 nr 15 menyn med 19 poster (8 poster)
- fas 2 nr 16 sidan säger aldrig vad den är (en mening vid första besöket)
- fas 2 nr 17 samtidighet har ingen egen gest (hemvy, regeln 'något led', synlig knapp)
- fas 2 nr 19 levereras men visas aldrig (de 126 animationerna och 3D-figurerna ut ur provläget)
- fas 2 nr 20 faktarutan med 16 skinn (ett kort)
- fas 1 F-02 Hoppa till år i liggande telefon (löst i p0)
- fas 1 F-16 och F-17 fokusfälla och Esc (löst i p0 för Källor, Hjälp och temaarket)
- fas 1 F-01 Gammal karta fryser sidan: göms, rättas inte

### Löser inte

- Laddvikten: 10,88 MB vid start och 19,5 MB för Hastings är oförändrade; bara källregistret i bitar (4-7 d) och radering (8-10 d till) sänker den.
- F-03 evig laddning, F-04 'källkontrollerad' med 0 källor, F-05 temakort utan källa (de åtta temana är en ny indelning utan egen källa: skulden halveras men löses inte), F-06 till F-09 hårdkodad svenska, F-18 Skicka förslag som 67 px remsa.
- nr 13 lärarmaterialet bara delvis (en ingång, inget lärarläge); nr 23 och 24 tilltal och AI-översatta språk; nr 21 'Större text' förstorar nästan ingenting enligt adv-p0; nr 18 små tryckytor så fort markörer finns på globen (28 px).

### Risker

- Sju villkor från advokaten och historikern är det som kostar; utan dem 'slå ut' (adv-p0): hemvy, Visste du?-kort som syns när något led ligger i temat, adress, Sök som följer temat, lärare och turer, översättning, källa på kortet.
- Prototypen lutar mot appens inre (window.__koncept, setInterval 500 ms, MutationObserver) och måste bli en riktig modul; 107 till 148 av 556 webbläsarkontroller skrivs om (arkitekten).
- Temanamnen lovar mer än datan ('Krig och fred' saknar 23 fredsslut som ligger i Makt; religion som 'berättelser'; 'vardag' med 14 händelser, his-p0).
- Ny gränssnittstext är bara svenska i prototypen (adv-p0 brott 12) och tyska Visste du?-kortet kapas mitt i meningen.
- 15 Tab till det enda valet på dator, skärmläsare läser upp statusraden om och om under uppspelning (adv-p0).
- Scenerna: 56 tragedy-animationer och 464 figurer är inte batchgranskade; provläge till standard är ett beslut.
- Uppspelningen pausar inte längre vid Visste du?-kort på mobil, så samtidighetsögonblicket kan 'flyga förbi' (p0).

### Grovt byggpris

28-42 dagar (GISSAT; Kombinatörens summa av arkitektens p0 14-18 d, källregister i bitar 4-7, hemvy och regeln 'något led' 2-4, notvisning och ärliga fel 3-5, scenindex 4-6, förvarning 1-2). Radering av död kod 8-10 d ytterligare, ej med.

### Krav före bygge (ur historikern)

- H1. Besluta hur samtidighet bor i ett tema: Visste du?-kort visas när minst ett led ligger i temat plus raden 'Samtidigt i andra teman', eller ett eget Samtidigt-läge jämställt med temana; mät efteråt hur många av de 106 korten som syns per tema (blockerar, his-p0 K1).
- H2. Visste du?-kortet ska ha källa inom ett tryck (källtitlar eller 'Källor' direkt på kortet för varje led); tryck på kortet pausar uppspelningen (blockerar, his-p0 K2).
- H3. 'Källorna skiljer sig' syns i samma ögonkast som statusraden, provat på Avignon, Djingis khan och Cannae i 400 px utan scroll (his-p0 K3).
- H4. Historikern går igenom de 35 'two-sources' med 'disagreement' och sätter source-checked där oenigheten gäller år eller plats, eller skriver i noten att den gäller något annat (minst sju gäller år eller plats) (his-p0 K4).
- H5. Historiker och språkpass fastställer temanamn och gruppering (neutralt namn för religion, 'Krig och konflikter' eller flytta fredsslut, 'vardag', varför Sport och Människans ursprung delar tema) och en mening i temaarket: 'Temana är en visningsgruppering, inte en tolkning' (his-p0 K5).
- H6. Varje temas extra lager (riken, krigsområden, religioner, rutter, spridning) granskas av historiker med geograf och förhistoriker; legendtexter visas vid temastart (his-p0 K6).
- H7. Delat tema ur k= eller l= syns som aktivt eller återställs; tidstätheten i krigstemat redovisas; alla antal räknas om ur datan vid bygget (Jorden 505, inte 504) (his-p0 K7, K8).
- H8. Ny UI-text till en, de, es och fr i samma pull request; inga fakta ändras (his-p0 K9).
- Dessutom scenkraven S1 till S7.

### Varför den kom med

Kravet (a) och (b): den enda av de tre som är nära dagens sajt, och den enda där figurerna och animationerna kommer in utan ny arkitektur. Advokaten gav den som enda prototyp 'behåll med ändring', arkitekt och historiker 4 av 5. Den löser flest av de 25 värsta fynden per arbetsdag och riskerar minst: vinsten är färre val (33 till 7 kontroller, tema på 2 tryck, Sök som knapp), inte lägre laddvikt.

### Vad valet innebär för DasKrokodil

- Provläge till standard för de 126 animationerna och 464 figurerna efter historikerbatch (DasKrokodils beslut; utan det är k1 bara en rensning).
- Ordet och indelningen för de åtta temana (visningsgruppering av kategorierna, inga nya kategorier).

### Lånade idéer (för bildarket)

- **från p6-rummet:** S1: hemvy med mammuten och pyramiden som startbild, 0 tryck till flaggskeppet, i stället för tom glob. Visas: Förebild: f3/p6-rummet/bevis/p6-rummet-start-mobil.png (Hem). I k1-bildarket: p0-kopian (f3/p0-forsiktig/index.html) på 400x800 med året satt till 2550 f.Kr. (#y=-2549) så att Visste du?-kortet visas, som i p0:s bevis/mobil-05-samtidighet.png; märk 'montage: hemvyn är inte byggd i p0'.
- **från p8-scenen:** F1 och F2: scenmotorn i faktarutan ('Spela ögonblick') och samtidighetsscen med två scener. Visas: f3/p8-scenen/index.html?e=slaget-vid-hastings (scenen) och ?sam=1 (samtidigt); redan fotat i f3/p8-scenen/bevis/p8-scenen-hastings-scen-mobil.png och p8-scenen-samtidigt-mobil.png. Läggs som figur-mobil i en ram av p0:s Hastings-kort; märk 'montage'.
- **från p5-berattaren:** K1 och K2: källraden under texten och 'Källorna skiljer sig' öppet på kortet, samt källa på Visste du?-kortets led. Visas: Förebild: f3/p5-berattaren/bevis/p5-berattaren-hastings-mobil.png och p5-berattaren-samtidighet-spar-mobil.png. I k1: p0:s Visste du?-kort med en källrad under varje led (montage på p0 bevis/mobil-05).
- **från p2-inga-knappar:** S6: långt tryck eller Enter öppnar Samtidigt, med en synlig knapp som alternativ. Visas: Förebild: f3/p2-inga-knappar/bevis/p2-inga-knappar-samtidighet-mobil.png. I k1 visas den synliga knappen 'Samtidigt: alla teman' överst i temaarket (finns redan i p0:s bevis/mobil-02-temaval.png); långt tryck kan inte fotas och nämns i bildtexten.

### Bildark (7 vyer)

- start-mobil: p0-kopian vid 2550 f.Kr. med Visste du?-kortet synligt (hemvy), Sök och 'Välj ett tema' i toppen; 400x800; märk 'montage' (hemvyn ej byggd)
- hastings-mobil: p0 efter Sök, 'Hastings', träff: kortet med raden 'Källor och osäkerhet, 2 källor, två källor stämmer' under datumet (som bevis/mobil-03-hastings-kort.png); prototyp
- samtidighet-mobil: Visste du?-kortet om Cheopspyramiden och mammutarna öppet; lägg en källrad under varje led (H2) som montage ovanpå bevis/mobil-05-samtidighet.png
- tema-mobil: temaarket med de nio raderna (Samtidigt: alla teman och de åtta), sedan Krig och fred aktivt; p0 bevis/mobil-02-temaval.png och mobil-06-tema-krig.png; prototyp
- figur-mobil: Spela ögonblick i faktarutan för Slaget vid Hastings. Bäst: p0-kopian i en egen kopia med PROVLAGE = true i js/prova-bygge.js och ?prova=animationer,figurer (ej provat av mig att det fungerar i p0-kopian); annars p8-scenens bild (p8-scenen-hastings-scen-mobil.png) i en ram av faktarutan; märk 'provläge i dagens app' respektive 'montage'
- start-dator: p0 bevis/dator-01-start.png (1280x800); prototyp
- hastings-dator: p0 bevis/dator-04-hastings-kallor.png; prototyp
- figurer och animationer i bildarket: Som vyn figur-mobil: faktarutan för Slaget vid Hastings (slaget-vid-hastings) med knappen 'Spela ögonblick' och scenen. Helst fotad i en egen kopia av p0-forsiktig med provläget påslaget (PROVLAGE = true i js/prova-bygge.js och ?prova=animationer,figurer; det har jag inte provat i p0-kopian), annars p8-scenens egen bild (f3/p8-scenen/bevis/p8-scenen-hastings-scen-mobil.png) lagd i en ram av p0:s faktaruta. Bildtext: 'Provläge i dagens app' respektive 'Montage: så här blir det när scenerna lyfts ur provläget, ej byggt'. Om plats finns: samtidighetsrutan med två scener (p8-scenen ?sam=1) som extra bild.

## k2. Föremålet: ett klot, ett vred och källan på en skärm

Nyckel `k2-foremalet-med-klotet`. Bas: `p6-rummet` (prototypmappen f3/p6-rummet). Kombinatörens B. Föremålet på riktiga globen. Vildhet: medel (besökaren vrider).

**En mening.** Historia-globen blir ett föremål med en riktig three.js-glob, ett vred och två knappar: åtta rum, pyramiden och mammutarna som startbild, och en sidoskärm som alltid visar källan, spelar scenerna och går att köra som apparat för projektor och en framtida fysisk glob.

**Det vilda eller nya.** Produkten är föremålet och sajten är dess skärmdubbel: vredet väljer rum (tema), epok och händelse, tryck byter läge, håll in spelar temat från första till sista händelsen. Knappen Samtidigt släcker temat och tänder världens samma stund; startbilden är samtidighet i stället för tom glob. Rummet byter ljus med tiden (en idé som inte är mätt). Nytt mot prototypen: det riktiga klotet (js/globe.js) i stället för prototypens per-pixel-projektion, en liten årsruta så att tiden inte bara är grov epok, appens egen årsformatering och förvarning, och scener på sidoskärmen.

### Slaktlista (16 punkter)

1. Lager-panelen med 22 lager och 'Behåll mina lager' (ingen blandning av lager).
2. De 8 förvalen.
3. De 22 teman som egen lista (blir kapitel inne i de åtta rummen).
4. De 15 kategorifiltren som synligt val (cirka 30 knappar i två paneler).
5. De 33 turerna som egen toppknapp och lista (kapitel och Spela ersätter dem; de 4 källkritikturerna är inte med).
6. Tidsreglaget, årtalsfältet, +/- 1, 10 och 100, uppspelningsfarterna, Hoppa till år, tidsintervallet och Jämför två tider (ersätts av 14 epoker plus en liten årsruta).
7. Menyn och menygrupperna Visa, Om och Dela (19 poster; Hjälp, Om, Integritet och Skicka förslag saknar hem i prototypen och behöver ett).
8. De elva Sök-flikarna (blir en ruta på skärmdubbeln, tangenten /).
9. Lektionsläget, de 21 lektionerna, Quiz, Dagens fråga, Samtidighetsjakten och För lärare.
10. Kartlägena Platt vy, Gammal karta och regionvyn.
11. Rikena, gränserna, religionerna och krigsområdena som egna kartlager.
12. De 12 bildlagren (terräng, skog, nattljus, istidens kust med flera).
13. Börja här-bubblan, Kom igång och Visste du?-romberna på tidslinjen.
14. Händelsebilderna i gränssnittet (1 609 bilder, 141 MB enligt fas 2).
15. Fokusläget för korta krig.
16. Personer och Kvinnors historia som egna teman (blir filter i Sök, ej byggt).

Lista ur p6:s 18 punkter och Kombinatörens B. Språkväljaren tas INTE bort i bygget (prototypen är bara svensk, men appens fem språk måste finnas). Allt görs som egen sida bredvid dagens app (mönstret affisch-a.html och spel.html) och dagens app är orörd tills DasKrokodil valt; då kan upp till 90 % av js raderas (278 filer, 54 560 rader enligt arkitekten) i ett eget steg.

### Före och efter (advokaternas oberoende mätningar)

| Mått | Dagens | Efter | Art |
|---|---|---|---|
| Synliga kontroller vid start, mobil 400x800 | 33 (34 med canvas) | 4 synliga (5 tabbstopp, kortet är ett); 5-6 med årsruta och Sök (GISSAT) | UPPMÄTT adv-p6 |
| Tryck: Hastings med källa | 9 | 3 tryck + 3 vridtag (9 vridsteg, 11 tangenter); källraden syns redan efter 2 tryck; via Sök på skärmdubbeln: / + Enter + skriven text | UPPMÄTT adv-p6 |
| Tryck: samtidighet | 4 | 0 från startbilden (Hem är samtidighet); från Hastings 1 tryck (S) ger 9 av 87 | UPPMÄTT adv-p6 |
| Tryck: ett tema från start till slut | 4 | 2 tryck + 2 vridtag (Enter, Mellanslag = Spela) för Mat och grödor, 30 händelser; 6 steg med cirkelkunskap, 20 utan; Krig (661) vore en timme att spela | UPPMÄTT adv-p6; spelningstiden LÄST ur f3-översikten |
| Fri yta vid start, mobil | 53,4 % (annat mått) | 83 % räknat som 1 minus reglagepanelen (136 av 800 px), men själva innehållskortet är 34 % av höjden: siffran är missvisande och inte jämförbar med k1 | UPPMÄTT adv-p6 |
| MB vid start (okomprimerat) | 10,88 | 6,87 (prototypen, som ritar klotet själv i 2D utan three.js); 7,55 efter Hastings; 9,51 efter hela temat Mat. Med three.js-klot, figurer och scener: EJ MÄTT, högre | UPPMÄTT adv-p6 för prototypen |

Fri yta mäts olika i varje koncept och är inte jämförbar mellan koncepten. Siffrorna gäller basprototypen, inte det färdiga konceptet.

### Hur de tre uppgifterna går till (400x800)

- **Hastings med källa.** Vrid två steg till Krig och fred, tryck, vrid till epoken 1000-1200, tryck, vrid till post 3 av 19 (Slaget vid Hastings). Källraden syns utan tryck ('Battle of Hastings, Wikipedia (CC BY-SA 4.0), kontrollerad 2026-11-15, 1 till, två källor jämförda'); knappen Källa visar båda källorna och kalendernotisen. Väg 2 på skärmdubbeln: Sök, skriv 'hastings', tryck träffen.
- **Samtidighet (pyramiderna och mammutarna).** Startbilden är samtidighet: Cheopspyramiden och De sista ullhårsmammutarna med sidans eget kort och båda källorna, 0 tryck. Från ett annat rum: vrid till rummet, epok, händelse, tryck Samtidigt (nio händelser från alla rum, minst 1 500 km isär).
- **Ett tema från start till slut.** Vrid fem steg till Människan, tryck, vrid till kapitlet Mat och grödor, håll in ratten: Spela går igenom alla 30 händelser med källrad (0 av 30 utan) och stannar med 'slut på temat'. Cirka 10 minuter i standardtakt (f3-översikten).

### Figurer och animationer

Behålls under ett villkor: three.js-klotet (js/globe.js) används, inte prototypens 2D-projektion; då kan de 126 animationerna (4 362 rader) och figurerna (58 filer, 13 220 rader) ligga kvar. Plats 1 på sidoskärmen: stilla 3D-figur och 'Spela ögonblick' (3-6 d; kräver ett beslut om en sjätte kontroll). Plats 2: Spela temat spelar scenerna. Samtidighetsscen är inte designad i p6 (ej provat). På en fysisk glob utan skärm följer 3D-objekten inte med; scenerna lever bara på sidoskärmen. Scenkraven S1 till S7 gäller.

### Löser av fas 2:s och fas 1:s värsta fynd

- fas 2 nr 6 för många sätt att välja (ratten väljer rum, epok och händelse)
- fas 2 nr 12 start med för många kontroller (33 blir 4; 5-6 med årsruta och Sök, GISSAT)
- fas 2 nr 9 globen börjar tom (startbilden är mammutarna och pyramiden)
- fas 2 nr 17 samtidighet (knappen Samtidigt och startbilden)
- fas 2 nr 5 tio namn på Källor (källraden alltid synlig, en Källa-knapp)
- fas 2 nr 3 dialoger utan fokusfälla (nästan inga dialoger kvar)
- fas 2 nr 15 menyn (borta, men Hjälp, Om, Integritet och Skicka förslag saknar hem)
- fas 2 nr 19 scener ut ur provläget (3-6 d)
- fas 1 F-01 Gammal karta (borta), F-02 Hoppa till år (borta), F-16 och F-17 (dialogerna borta)

### Löser inte

- nr 13 lärarmaterialet faller helt; nr 23 och 24 språk (prototypen är bara svenska); nr 1 Tillbaka bara med adress per vy (L5).
- Nya brister advokaten fann: Enter och Mellanslag på Sök-knappen och sökträffarna styr ratten i stället; piltangenter, PageUp/Down och mushjul kapar skrollen; 320 px klipper Källa och Samtidigt; liggande telefon och 400 % zoom krymper kortet till 16 px; skärmläsare ser bara 'Ratt'; webbläsarens textstorlek ignoreras (adv-p6; alla nivå 3 till 4, lösbara men inte lösta).
- Hårdvaran är spekulativ (adv-p6): QR-rutan är ett slumpmönster som inte går att skanna; arkitekt och historiker är oense om huruvida riktig QR kräver ett nytt bibliotek.

### Risker

- Ratten är sämre än en lista för den som vet vad den söker: Hastings 9 vridsteg, Mat och grödor 20 steg utan cirkelkunskap, Idéer 43 varv (772 händelser), Krig 661.
- Bryter beslut 3 (ett tidsläge styr allt) i bokstaven; kräver beslutsfil och DasKrokodils ok (arkitekten).
- Källpolicyn: Förintelsevarningen visas aldrig i prototypen (kodfel; temat ligger i tre rum); egen årsformatering felvisar öppna intervall; 'Källorna skiljer sig' (850 händelser) ligger under vecket på mobil, 178 helt dolda och 545 avkortade; mammutarna visas som 'ca 3000-2000 f.Kr.' fast startåret är en visningsgräns (adv-p6, his-p6).
- Samtidigt-regeln är egen: 720 av 4 364 fönster krymper till mitten, personer och delhändelser ingår, golv saknas före 10 000 f.Kr. (his-p6).
- Rumsindelningen är ogranskad och kapitlen läcker (his-p6).
- En fysisk glob utan sidoskärm saknar källa och figurer, alltså precis det DasKrokodil vill behålla.

### Grovt byggpris

32-48 dagar (GISSAT; arkitektens p6 28-40 d plus scener på sidoskärmen 3-6 d plus årsruta 1-2 d).

### Krav före bygge (ur historikern)

- H1. Återanvänd appens formatEventTime och dess översättningar för alla år; prov över alla 4 365 händelser ('cirka', 'till', 'sedan'); ingen egen omräkning (his-p6).
- H2. Förvarning per händelse via datafält (#4183) före vridning, Spela och Sök-träff; Spela går aldrig in i förvarnat innehåll utan Fortsätt; testa alla tre rum Förintelsen ligger i.
- H3. Samtidigt-regeln skrivs som text och granskas av historiker och förhistoriker: precisionsstyrt fönster, golv som appen före 10 000 f.Kr., ingen krympning, personer och delhändelser (partOf) ut, minsta överlapp mot dateringsosäkerheten, regeln visas en gång på skärmen med källa per rad; rätta off-by-one på rad 204.
- H4. Historikern med geograf och förhistoriker granskar rumsindelningen (Människan, Jorden och himlen, hälsa utanför Uppfinningar, kapitel utan läckage eller med öppen not, ordval enligt #4324 och Krig och fred).
- H5. Visa alla notiser (alla sex typer) vid källraden och behåll 'Källorna skiljer sig' öppet; statusraden en gång.
- H6. Definiera källan på själva föremålet (sidoskärm som krav eller annan lösning) och få DasKrokodils ok för QR-bibliotek innan hårdvara beställs.
- H7. Automatiskt källprov i CI: varje visad händelse har slagbar källa, noten visas när den finns, 'two-sources' visas aldrig med en not om oenighet om år eller plats utan att noten syns.
- H8. Fyra språk för alla nya strängar och språkets egen årsformatering; epoketiketter utan överlapp.
- Dessutom scenkraven S1 till S7.

### Varför den kom med

Kravet (b) och (d): det andra konceptet där figurerna och animationerna kan leva (med three.js-klotet), och det som ger DasKrokodil ett verkligt annat val än rensningen: en produkt som är ett föremål, med projektets idé (mammut och pyramid samtidigt) som startbild och en väg mot den fysiska globen. Historikern gav basen 4 av 5 (källa utan tryck, alla notiser på kortet, 4 365 av 4 365 täckta), arkitekten 3 av 5 med klotet behållet. Det är en satsning: advokaten slog ut prototypen och k2 lever bara med kraven ovan.

### Vad valet innebär för DasKrokodil

- Att bryta beslut 3 (ett tidsläge styr allt) i bokstaven: tiden blir 14 epoker plus en årsruta, och lärarläget, lektionerna och menyposterna måste få nya hem eller släppas.
- Om en fysisk glob är ett mål som ska styra designen (då måste källan lösas utan skärm).

### Lånade idéer (för bildarket)

- **från p8-scenen:** F1: scenmotorn på sidoskärmen (stilla 3D-figur och 'Spela ögonblick') ovanpå det riktiga klotet. Visas: f3/p8-scenen/index.html?e=slaget-vid-hastings; fotat i f3/p8-scenen/bevis/p8-scenen-hastings-scen-mobil.png och -dator.png. I bildarket: sidoskärmens yta i p6:s dator-vy (p6-rummet-hastings-dator.png) ersätts av p8:s scenbild; märk 'montage'.
- **från p0-forsiktig:** Årsruta (årtalsfält) och Sök som synlig knapp med ord och ikon, så att tiden inte bara är grov epok. Visas: f3/p0-forsiktig/bevis/mobil-01-start.png (årtal överst, Sök och Meny) och mobil-07-sok-rom.png (Sök öppen). I k2: en liten årsruta bredvid epokerna i p6:s start-mobil; märk 'montage'.
- **från p5-berattaren:** K2: notisen 'Källorna skiljer sig' och övriga noter öppet intill källraden i stället för under vecket. Visas: Förebild: f3/p5-berattaren/bevis/p5-berattaren-hastings-mobil.png (noter öppna på kortet). I k2: p6:s Hastings-vy (p6-rummet-hastings-kalla-mobil.png) med kalendernotisen flyttad in i källraden; montage.

### Bildark (7 vyer)

- start-mobil: p6 'Hem' (pyramiden och mammutarna, källraden, de fyra kontrollerna) 400x800; f3/p6-rummet/bevis/p6-rummet-start-mobil.png; prototyp (klotet ritas där av prototypen, inte av three.js)
- hastings-mobil: p6 på Slaget vid Hastings med källraden synlig utan tryck; p6-rummet-hastings-mobil.png; prototyp
- samtidighet-mobil: p6-rummet-samtidighet-mammut-mobil.png (Samtidigt-listan med mammutarna) eller startbilden; prototyp
- tema-mobil: p6 tema Mat och grödor, Spela, 'slut på temat'; p6-rummet-tema-mat-mobil.png och -slut-mobil.png; prototyp
- figur-mobil: sidoskärm med stilla figur eller animation för Slaget vid Hastings; saknas i p6, tas från p8-scenens scenvärd i en 400x800-ram av p6:s sidoskärm; märk tydligt 'montage, ej byggt'
- start-dator: p6 på 1280x800 med klot, vred och sidoskärm; p6-rummet-start-dator.png; prototyp
- hastings-dator: p6-rummet-hastings-kalla-dator.png (sidoskärmen med källraden); prototyp
- figurer och animationer i bildarket: Som vyn figur-mobil: sidoskärmen med en stilla figur eller animation för Slaget vid Hastings. p6 kan inte visa dem (egen 2D-projektion), så bilden är en montage: p8-scenens scenbild (f3/p8-scenen/bevis/p8-scenen-hastings-scen-mobil.png, scenvärden körs av appens egna moduler) lagd i sidoskärmen i p6:s ram. Bildtext: 'Montage, ej byggt: scenerna kräver att three.js-klotet behålls; på en fysisk glob utan skärm syns de inte'.

## k3. Tidskriften: ett tema är ett nummer med kapitel och slut

Nyckel `k3-tidskriften-med-scener`. Bas: `p5-berattaren` (prototypmappen f3/p5-berattaren). Kombinatörens C. Tidskriften med levande bilder. Vildhet: medel till vild (besökaren läser).

**En mening.** Ett tema läses som ett nummer med kapitel och slut, där Visste du?-uppslaget visar samtidigheten som parallella remsor ur datans kuraterade fönster, en liten glob visar var, och scenerna spelas på tryck i en ruta.

**Det vilda eller nya.** Det vilda: ingen tidsreglage och inga kartlager, och ett nummer har ett slut; skrollen och kapitlen är ordningen, årtalet i toppen är en avläsning och globen krymper till ett frimärke (44 px på mobil) som vrids dit man läser. Man blir färdig med ett nummer, i stället för att aldrig bli klar med ett verktyg. Nytt mot prototypen: åtta kategoriteman som nummer (alla 4 365 händelser nåbara; p5 hade 22 handplockade och Hastings låg i inget), Sök som tar årtal, samtidighetsremsor ur datans kuraterade fönster i stället för p5:s egen regel, innehållsförvarning som i appen, och scener i en ruta med lat 3D-visare. Ljust tryckt papper i stället för mörkt tema är ett ägarbeslut och kan väljas bort.

### Slaktlista (16 punkter)

1. Tidsreglaget med det stora årtalet, Hoppa till år, +/- 1, 10 och 100 och tidsintervallet (årtalet i toppen blir en avläsning).
2. Uppspelningen (25 år per sekund, auto-pausen och de två Fortsätt).
3. Lager-panelen med 22 lager och 'Behåll mina lager'.
4. De 8 förvalen (data/vyer.json används inte).
5. De cirka 30 kategoriknapparna som filter (kategorin blir färgkant på kortet).
6. Hela menyn med undermenyerna Visa, Lager, Teman, Sök och Hjälp (sidhuvudet har två kontroller: tillbaka och sök).
7. Globen som kontrollyta: dra, zooma, klickbara markörer och bågar som 3D-objekt, three.js i startvägen (kvar: ett 2D-frimärke; three.js hämtas bara när en scen spelas).
8. Turerna som eget läge (33 turer och tur-spelaren; blir kapitel).
9. Fokusläget för korta krig, de två tidsreglagen och Platt vy och affisch som läge.
10. Alla dialoger med fokusfälla (Källor, Hjälp, Lager, Samtidigt-panelen) ersätts av vanliga sidor med egen adress.
11. De elva Sök-flikarna (blir ett sökfält med en träfflista).
12. Kom igång och Börja här, Gammal karta och bildlagren.
13. Lektioner och Quiz som egna lägen (kan bli en egen avdelning, finns inte i prototypen).
14. Det mörka temat som enda tema (om ljust papper väljs).
15. Fem av sex ingångar till Källor och statusmärket som upprepas (källorna står under varje kort, en ingång).
16. Visste du?-romberna och Jämför-läget (uppslaget ersätter dem).

Ur p5:s 15 punkter och Kombinatörens C. Allt görs som egen ingång bredvid dagens app tills DasKrokodil valt; arkitekten: raderbart är cirka 95 % av js men inget raderas före valet. Lärarmaterialet har inget hem ('lektioner hör inte hemma i en tidskrift').

### Före och efter (advokaternas oberoende mätningar)

| Mått | Dagens | Efter | Art |
|---|---|---|---|
| Synliga kontroller vid start, mobil 400x800 | 33 (34 med canvas) | 4 (omslaget kräver hög skärm) | UPPMÄTT adv-p5 |
| Tryck: Hastings med källa | 9 | 2 tryck + 1 skrivning; källorna ligger 1 355-1 533 px ned, alltså cirka en skärm skroll; första skärmen visar 0 px av själva Hastings-texten | UPPMÄTT adv-p5 |
| Tryck: samtidighet | 4 | 1 (Visste du?-kortet på omslaget med 'Se de två spåren'), källor på första skärmen | UPPMÄTT adv-p5 |
| Tryck: ett tema från start till slut | 4 | 1 för Mat och grödor (förvalt på omslaget) + skroll 39 skärmhöjder för 30 kort; annat tema 2 tryck + 1,9-2,6 skärmars listskroll; stora teman är 144-180 skärmar (Krig 661 händelser) | UPPMÄTT adv-p5 |
| Fri yta vid start, mobil | 53,4 % (annat mått) | 80 % räknat som 1 minus kontrollrutorna (20 %); alla synliga element täcker 57,6 %; inte jämförbart med k1 | UPPMÄTT adv-p5 |
| MB vid start (okomprimerat) | 10,88 | 1,13 | UPPMÄTT adv-p5 |
| MB värsta uppgiften | ca 19,5 (p0:s oförändrade vikt; dagens ej separat mätt) | 7,77 efter Hastings; 7,37 samtidighet; 9,54 efter temat Mat (sources.json 3,45 MB hämtas vid första källvisningen) | UPPMÄTT adv-p5; med three.js för scener: EJ MÄTT, högre |

Fri yta mäts olika i varje koncept och är inte jämförbar mellan koncepten. Siffrorna gäller basprototypen, inte det färdiga konceptet.

### Hur de tre uppgifterna går till (400x800)

- **Hastings med källa.** Tryck 'Sök en händelse' på omslaget (1), skriv 'Hastings', tryck träffen (2). Kortet visar årtal, plats, text, bild med bildtext, och under texten källorna med länk, licens och kontrolldatum (Battle of Hastings, Wikipedia och Wikidata). Tangentbord: /, skriv, pil ned, Enter. Krav: Sök måste ta årtal; i prototypen gav '1066' 0 träffar.
- **Samtidighet (pyramiderna och mammutarna).** Tryck på Visste du?-kortet på omslaget (1): uppslaget visar mammuten och pyramiden som parallella remsor med båda källorna. Kravet är att remsorna ritas ur datans kuraterade fönster (funfacts.show) med noten vid sidan av stapeln, inte ur p5:s egen regel.
- **Ett tema från start till slut.** 'Börja läsa' på omslaget öppnar Mat och grödor (förvalt): 30 kort i kapitel med källrad under varje kort och 'Slut på numret'. Annat tema: Byt nummer (lista), 2 tryck. Tidigare var 'Byt nummer' en lista på 34 rader; den ersätts av åtta teman med antal och färgprickar.

### Figurer och animationer

Behålls men får det svagaste hemmet av de tre: ingen glob på sidan, så scenen måste ha en egen lat 3D-visare (+6-10 d; arkitekten, p5 som byggd lämnar 126 animationer och 58 figurer utan scen). Fyra platser: (1) kortet: 'Spela' öppnar en ruta med scenen; (3) uppslaget med två scener för kuraterade par; (4) globfrimärket blir den lätta Globen (ingen detaljglob, 2048-textur, paus utanför bild, dispose vid stängning); (5) träffar märkta 'ingen scen ännu'. Eftersom 87 av 100 kort saknar scen syns scenerna sällan i en läsvy. Scenkraven S1 till S7 gäller. Detta är etapp sist i bygget och kan strykas utan att resten faller.

### Löser av fas 2:s och fas 1:s värsta fynd

- fas 2 nr 6 för många sätt att välja (ett nummer är ett tema)
- fas 2 nr 12 start med för många kontroller (33 blir 4)
- fas 2 nr 1 Tillbaka lämnar sidan (varje vy har adress)
- fas 2 nr 3 dialoger utan fokusfälla (nästan inga dialoger kvar)
- fas 2 nr 5 tio namn på Källor (en källrad under varje kort)
- fas 2 nr 8 Sök gömd tre nivåer ned (sökrutan på omslaget)
- fas 2 nr 16 sidan säger aldrig vad den är (omslaget)
- fas 2 nr 17 samtidighet (Visste du?-kortet och uppslaget)
- fas 2 nr 19 scener ut ur provläget (med lat 3D-visare)
- fas 1 F-01 Gammal karta (borta), F-02 Hoppa till år (borta), F-16 och F-17 (dialogerna borta)

### Löser inte

- nr 13 lärarmaterialet (lektioner 'hör inte hemma i en tidskrift'); nr 23 och 24 språk (p5 är bara svenskt); fri jämförelse av två tider och att dra i tiden.
- Nya brister advokaten fann (adv-p5): 200 % zoom ger sidoscroll i läsvyn; texten är i px så systemets stora text slår inte igenom; årtalsraden klipps vid 360 och 320 px; omladdning mitt i läsningen hoppar till toppen; 122 Tab genom ett nummer, ingen hopplänk, Esc gör inget i läsvyn; ett misslyckat anrop cachas för alltid och felskärmen har noll kontroller; snabba tryck under laddning låter ett sent svar skriva över den nyare vyn.

### Risker

- Ingen fri tid: 'skrollen är tiden' är falskt när tiden nollställs sju gånger i ett nummer (adv-p5). Utan reglage och med 22 teman nådde sök 69 % av händelserna; med åtta teman nås alla, men Hastings och andra enskilda händelser nås fortfarande mest via sök, som alltså måste ta årtal.
- Stora teman är hundratals skärmar (Krig 661, Idéer 772; 144-180 skärmar). Ett tema som nummer fungerar för de handplockade kapitlen (30 till 149 kort) men inte som 'läs allt'; hur åtta teman delas i kapitel är ogranskat och GISSAT här.
- Samtidighetsurvalet i p5 är en egen regel (76 % major, 49 % av valen spänner 300 år eller mer, advokaten) och 'Samtidigt på andra håll'-raderna inne i källbelagda kort saknar egen källa (7 av 30 kort har dessutom trasiga parenteser); ska ersättas av kuraterade fönster (his-p4).
- Staplar och årtal ritar visningsgränser som källuppgift (mammutarna, neandertalare, denisovaner m.fl.); omslagsexemplet måste ändras eller rättas.
- Innehållsvarningen är svagare än appens och omslaget 'minns senaste numret' (Förintelsen intill mammutteasern); automatiskt 'samtidigt' på Förintelsekort ger smaklösa sidoställningar (adv-p5).
- Ljust papper bryter det mörka observatorietemat (CLAUDE.md, Utseende): ägarbeslut. En dragbar glob på ljus yta är inte provad.
- Scenerna: lat 3D-visare i en läsvy, 126 animationer och 58 figurer utan scen i p5 som byggd; det snurrande klotet på omslaget kostar processor.

### Grovt byggpris

38-58 dagar (GISSAT; arkitektens p5 30-45 d plus lat 3D-visare 6-10 d plus remsor och ny temaindelning 2-3 d). Arkitekten: betyg 2 om principerna ska stå kvar, 4 om DasKrokodil friger dem.

### Krav före bygge (ur historikern)

- H1. Samtidighetsregeln (simul) godkänns av historiker och geograf på ett stickprov om minst 100 värdhändelser, med ärliga rubriker ('Pågick samtidigt', 'Närmast i tid') och synligt gap och spann; helst bara kuraterade fönster (his-p4).
- H2. Öppen start och pågår hanteras via edtf; inga staplar eller rubrikdatum från visningsgränser (mammutar-wrangel, neandertalare, denisovaner, en sjö i Gobiöknen m.fl.); omslagsexemplet ändras eller rättas.
- H3. Kategorinummer bygger inte på major; täckande teman (åtta) görs ur öppnade källor med historiker.
- H4. Innehållsvarning som i appen (#4183) före varje nummer och uppslag med känsligt innehåll, även via sök och kategori; 'Nästa nummer' väljs manuellt.
- H5. Inledningar skrivs om i data med källa eller bara det som står på händelserna (sv, en, de, es, fr); ingen klientredigering av text.
- H6. Wikidata-länk via Q-id (i dag startsidan för 1 227 händelser) och beslut om förklaringen av etiketten 'Två källor' (Wikipedia plus Wikidata för 67 %).
- H7. Kapitel som fält i data, granskade.
- H8. Alla bilder visar credit och licens; kontroll av alla 724 CC BY-bilder; alt-text.
- H9. Årsformatet provkört på alla 4 366 händelser, inte bara de visade.
- Dessutom scenkraven S1 till S7.

### Varför den kom med

Kravet (d): det vildaste av de tre och det enda som är en rak 'ja' på huvudfrågan i bemärkelsen att ett tema är den enda vägen genom innehållet (ett nummer är ett tema, med slut). Det enda av de tio som löser laddvikten och startkomplexiteten på riktigt (1,13 MB, 4 kontroller, ett tryck till samtidighet och tema), och historikern gav basen 4 av 5 (visar bara data, källa på varje kort, 'Källorna skiljer sig' öppet). Kostnaden är att det ger upp globen som kontrollyta, fri tid och (om ljust väljs) det mörka temat, och att figurerna får det svagaste hemmet; det är den ärliga prislappen för DasKrokodil att väga mot k1 och k2.

### Vad valet innebär för DasKrokodil

- Att frige CLAUDE.md punkt 3 (ett tidsläge styr allt) och punkt 5 (lagertyperna) för en produkt där tiden är en avläsning och kartlagren borta.
- Ljust tryckt papper eller det mörka observatorietemat (U1; bildarket visar prototypen som den är byggd, ljus).

### Lånade idéer (för bildarket)

- **från p8-scenen:** F1, F2 och F3: scen i en ruta på kortet, två scener i samtidighetsuppslaget och en lätt glob som platsnål. Visas: f3/p8-scenen/index.html?e=slaget-vid-hastings och ?sam=1; fotat i f3/p8-scenen/bevis/p8-scenen-hastings-scen-mobil.png och p8-scenen-samtidigt-mobil.png. I bildarket: scenbilden i en ram av p5:s Hastings-kort; märk 'montage, ej byggt'.
- **från p0-forsiktig:** V1: åtta kategoriteman med antal händelser och kategoriprickar som val av nummer, och Sök som tar årtal. Visas: f3/p0-forsiktig/bevis/mobil-02-temaval.png (temaarket med de åtta raderna) och mobil-07-sok-rom.png; i k3 ersätter raderna p5:s 'Byt nummer' (f3/p5-berattaren/bevis/p5-berattaren-bytnummer-mobil.png, 34 rader). Montage.
- **från p6-rummet:** S1: mammuten och pyramiden som omslagets Visste du?-kort och flaggskeppet i samtidighetsuppslaget. Visas: Förebild: f3/p6-rummet/bevis/p6-rummet-samtidighet-start-mobil.png. p5 har redan mammut och pyramid som samtidighetsexempel (p5-berattaren-samtidighet-spar-mobil.png); inget montage behövs.
- **från p7-utomstaende:** L3: spåret eller skenan som riktigt reglage (role=slider) och noter öppet på kortet. Visas: f3/p7-utomstaende/bevis/p7-utomstaende-start-mobil.png (spåret) och -hastings-mobil.png. I k3 visas det som en tunn kapitelskena i p5:s läsvy; montage och nämns bara i bildtexten.
- **från p3-ingen-glob:** S3: samtidighet som rader med gemensam axel och markerat överlapp. Visas: f3/p3-ingen-glob/bevis/p3-ingen-glob-samtidighet-mobil.png; i k3 redan delvis löst av p5:s uppslag (samtidighet-spar-mobil.png); ingen separat bild.

### Bildark (7 vyer)

- start-mobil: p5 omslag (fyra kontroller, sökruta, Visste du?-kort) 400x800; f3/p5-berattaren/bevis/p5-berattaren-start-mobil.png; prototyp (ljus; om tid finns även en mörk variant, då märkt 'montage')
- hastings-mobil: p5 Hastings-kortet med källor under texten; p5-berattaren-hastings-mobil.png; prototyp
- samtidighet-mobil: uppslaget med de parallella remsorna för mammut och pyramid; p5-berattaren-samtidighet-spar-mobil.png; prototyp
- tema-mobil: tema Mat och grödor med kapitel och 'Slut på numret'; p5-berattaren-tema-kapitel-mobil.png och -tema-slut-mobil.png; prototyp
- figur-mobil: kortet med en scen i en ruta; saknas i p5, tas från p8-scenens scenvärd i en ram av p5:s kort; märk tydligt 'montage, ej byggt'
- start-dator: p5-berattaren-start-dator.png (1280x800); prototyp
- hastings-dator: p5-berattaren-hastings-dator.png; prototyp
- figurer och animationer i bildarket: Som vyn figur-mobil: Hastings-kortet med en scen i en ruta ('Spela'). p5 har ingen scen, så bilden är en montage: p8-scenens scenbild (f3/p8-scenen/bevis/p8-scenen-hastings-scen-mobil.png) lagd i en ruta över p5:s kort. Bildtext: 'Montage, ej byggt: lat 3D-visare, +6-10 dagar; scen finns för 13,5 % av händelserna, övriga kort visar "ingen scen ännu"'.

## Gemensamma scenkrav (gäller alla tre)

- S1. Händelsens note (särskilt 'Källorna skiljer sig') visas vid scenen som synlig märkning; appens klass() i js/kallkritik.js återanvänds, ingen egen logik (his-p8 K1).
- S2. Animationens bildtext och 'Illustration, inte skalenlig' står i samma ruta hela tiden, även på mobil och i samtidighetsrutan (his-p8 K2; beslut 2026-12-24 punkt 6).
- S3. Förvarning enligt beslut 2026-12-20 på varje ingång till innehåll med contentWarning (lista, sök, direktlänk) innan något spelas; för tragedy-scener heter knappen 'Visa tid och plats', aldrig automatiskt vidare (his-p8 K3, K4).
- S4. Inget startar av sig självt (beslut 2026-12-24 punkt 4); autoplay kräver DasKrokodils uttryckliga ja och ingår inte i något av de tre.
- S5. Samtidighetsscen bara ur kuraterade fun facts med relationens egna ord (together, near, apart); ingen reservväg 'enligt årtalen' (his-p8 K5: 91 % av reservparen är ett eget ogranskat samband).
- S6. Historikerbatch av de 126 animationerna (56 tragedy, 24 slag, 17 katastrofer) och de 464 stilla figurerna innan något går ur provläget; de 7 minnena utan figur (Babyn Jar, Holodomor, herero och nama, Armenien, Rwanda) förblir utan figur (his-p8 K7). Riktlinjesökningen för zulu, nahua och nepalesisk avbildning (beslut 2026-12-25) görs före.
- S7. 'Ingen scen ännu' i stället för tomt eller tyst fel för de 86,5 % av händelserna utan scen; temats räknare 'N scener av M händelser' (his-p8 K8).

## Ej provat och gränser

- Ingen webbläsare i min roll: jag har inte sett eller kört någon prototyp. Alla tryck, kontroller, MB och 'öppnas utan fel' är LÅNADE ur advokaternas (oberoende) och konceptens mätningar.
- Ingen av de tre är byggd eller mätt som helhet. De tre är papper; före- och efter-siffrorna är basprototypens, inte konceptets. k1 mäter dagens sajt med en tillagd temalager, k2 mäter ett 2D-klot utan three.js, k3 mäter en prototyp med 22 teman, utan sök på årtal och utan scener.
- Dagar är GISSAT, summerade ur arkitekternas delposter; ingen arkitekt har räknat en kombination som helhet.
- Bildfrekvens (programvaru-GL), riktig telefon, skärmläsare, andra webbläsare, användartest och en fysisk glob: ej provat av någon i underlaget.
- Passformen mellan idéer är inte provad, till exempel att Visste du?-kort med källrad per led och en samtidighetsruta ryms i första bilden på 400 px (k1), eller att en årsruta och Sök ryms utan att vredet tappar sin renhet (k2).
- Ingen historiker har granskat temaindelningen (åtta teman), samtidighetsurvalet eller regionregeln; kraven står under varje koncept. Jag har inte öppnat någon källsida och påstår inga historiska fakta.
- Att ?prova=animationer,figurer fungerar i p0-kopian med PROVLAGE = true är inte provat av mig.
- Fri yta mäts med olika definitioner i varje koncept; siffrorna är inte jämförbara mellan k1, k2 och k3 och dagens 53,4 % är p0:s egen mätning, inte en advokats.

## Varför just dessa tre (två rader)

Varför just dessa tre: de är de enda hela produkterna där basen har historikerbetyg 4 (p0, p6, p5), där figurerna och animationerna kan få ett hem (three.js-klotet finns kvar i k1 och k2, lat 3D-ruta i k3), och som skiljer sig i vad besökaren gör (utforskar, vrider, läser), så att DasKrokodils val vid bildarken är ett verkligt val mellan försiktigt, medel och vilt.
Varför inte någon annan kombination: D (Ögonblicket) och E (Gissa först) fälldes av Kombinatören själv som sämre än sina delar (D: p9 historiker 2 och 2 till 4 WebGL-renderare på telefon; E: frågesport, poäng på tragedier och 'dra i tiden' borta), p1, p3 och p7 tar bort globen och därmed figurerna, och p2 blir p0 med gester ovanpå; deras bästa idéer (kuraterat ögonblick, ärliga fel, spåret som reglage, långt tryck) lever kvar som lånade idéer i de tre.

