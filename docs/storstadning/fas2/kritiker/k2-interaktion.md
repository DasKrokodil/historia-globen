# Interaktionskritiken (k2-interaktion), Storstädningen fas 2

Underlag: kopia av main, Chromium (Playwright) i molnet, programvaru-GL. Mobil 400x800 med pek, dator 1280x800 och 1920x1080. Skript: `f2/skript-k2-interaktion/`, bevis: `f2/bevis/k2-interaktion-*`. Inget i repot är ändrat. Skillnaden mellan UPPMÄTT, SETT och GISSAT anges per fynd. Rörelse och riktig bildfrekvens går inte att bedöma här.

## Utslag

Interaktionen fungerar i det man ser, men är för djup, för dubblerad och för olik sig själv. Värst: (1) Tillbaka lämnar sidan med öppet ark, (2) tre fullskärmsdialoger fångar inte tangentbordsfokus, (3) tid har åtta vägar och 73 % av startkontrollerna, (4) tyst hopp i tiden vid Sök och Kom igång, (5) Samtidigt och Händelser är en halv koppling, (6) nio vägar att välja vad globen visar med Turer på ett ställe och Teman/Lager/Sök på ett annat. Åtta uppgifter: 7+1, 2+1, 1, 4 (6 för enskilt lager), 4, 3, 2, 3 tryck mot fas 0:s 9, 3, 1, 4, 4, 3, 2, 3. Förslag: ett val (tema) på första nivån, ett tidsreglage, en utgång, ett 'Källa'-tryck, och Tillbaka som stänger översta ytan.

## Åtta uppgifter, tryck på mobil (första besök) jämfört med fas 0

| Uppgift | Fas 0 | Nu | Kortare väg (förslag) |
|---|---|---|---|
| 1 Hastings och nå källan | 9 | 7 tryck + 1 skrivning | Sökikon i överkanten, fält med fokus, Enter, 'Källa'-knapp på kortets första skärm: 3 |
| 2 Året 1066 | 3 | 2 tryck + 1 skrivning | Redan kort (fältet har fokus) |
| 3 Spela | 1 | 1 (men 2,5 år/s effektivt) | 1, utan auto-paus |
| 4 Krig på kartan | 4 | 4 (enskilt lager 6) | Tema 'Krig' på första nivån: 2 |
| 5 Tema | 4 | 4 | 2 |
| 6 Starta tur | 3 | 3 | 2 (Starta direkt på raden) |
| 7 Engelska | 2 | 2 (+ omladdning 4,7 s) | 2, utan omladdning |
| 8 Om källorna / sök Rom | 3 / 5 | 3 / 4 + skrivning | Källa som liten knapp: 1-2 |

Tangentbord (dator): Hastings till källa kostar 38 tangenttryck (Tab 7, Enter, Tab 6, Enter, skriv, Tab 17, Enter, Tab 4).

## Fynd, värst först

### k2-interaktion-001 [1] Webbläsarens Tillbaka (och telefonens Tillbaka-gest) lämnar sidan när en ruta, meny eller Platt vy är öppen
- Område: Navigering, historik. Art: uppmätt.
- Paneler, menyer, dialoger och kartlägen skapar inga poster i webbläsarens historik. pushState används bara för år, lager, fokus, tur och intervall (js/controllers/address.js:215, isNewStep i js/url-state.js). Alla 16 provade menyval (Glob, Platt karta, Jämför, Lager, Teman, Sök, Hjälp, Kom igång, För lärare, Om projektet, Källor, Inställningar, Om dina uppgifter, Dagens citat, Dela, Förslag) lämnade history.length oförändrad (2) utom Kom igång och Jämför, som flyttar år respektive läge och därför får en post. Med Hjälp öppen efter ett besök på en annan sida (robots.txt) gav Tillbaka robots.txt, alltså lämnade sidan. På en telefon är Tillbaka det man trycker för att stänga ett ark, så besökaren kastas ut ur globen och tappar läget. Tur och sök fungerar bra (Tillbaka stegar tur-stegen och sedan ut ur turen), så mönstret finns men gäller bara tid och fokus. Rörelsen på riktiga telefoner är inte provad (emulerad webbläsare).
- Förslag: Regel: ett Tillbaka stänger den översta ytan (ark, meny, dialog, Platt vy) innan det rör tid eller lämnar sidan. Genomförs med en gemensam history-post per öppen yta i stängregistret js/surfaces.js, som redan vet vilken yta som är överst.
- Tar bort: De handskrivna Escape-lyssnarna per yta (js/ui/help.js:26, js/ui/sources.js:143, js/ui/routepop.js:51, js/ui/panel.js:877, js/ui/quiz.js:438) ersätts av registret; Kryssknappar som är ensamma stängvägar i smal skärm får bli en enda gemensam stängknapp i arkets rubrik
- Bevis: k2-interaktion-bakat-lamnar-sidan.txt, k2-interaktion-menyval-bakat-esc-dubbel.jsonl, k2-interaktion-tur-bakat.txt

### k2-interaktion-002 [2] Fullskärmsdialogen Källor (aria-modal=true), Hjälp och Lager fångar inte tangentbordsfokus: efter 22 Tab hamnar fokus bakom dialogen
- Område: Tangentbord, fokus. Art: uppmätt.
- I Källor (täcker hela 400x800) lämnade fokus dialogen vid Tab nr 23 och 23 av 25 följande fokusstopp låg täckta av dialogen (osynligt fokus). På dator 1280x800 var 32 av 45 Tab-tryck utanför rutan för Hjälp, 23 för Källor och 31 för Lager; Inställningar och Förslag fångar däremot fokus korrekt. Samma sorts ruta beter sig alltså olika. Golvet 'går att använda med tangentbord' bryts för skärmläsare- och tangentbordsanvändare. Efter Esc hamnar fokus på Meny-knappen i alla fall (jämnt, men inte på knappen som öppnade).
- Förslag: Alla dialoger som täcker skärmen ska vara modala med fokusfälla och inert bakgrund; Lager och Hjälp ska vara antingen modala eller stänga sig när fokus lämnar. En fokusfälla i surfaces.js i stället för olika lösningar per ruta.
- Tar bort: Skillnaden mellan 'dialog' och 'panel' som ruttyper i surfaces.js (modal ja/nej per ruta) tas bort: alla fullskärmsrutor är modala; aria-modal='false' på Inställningar som ändå fångar fokus (motsägelse) tas bort
- Bevis: k2-interaktion-fokus-fangas-inte.txt, k2-interaktion-kallor-fokus-bakom.txt, k2-interaktion-kallor-fokus-bakom.png

### k2-interaktion-003 [2] Åtta sätt att ändra tiden; 24 av 33 synliga kontroller på mobil gäller bara tid
- Område: Tid, dubbla vägar. Art: uppmätt.
- Vid start på 400x800 är 33 kontroller synliga: 12 tidskontroller (årtal, 6 stegknappar, spela, hastighet, 2 skalknappar, spår) plus 12 Visste du?-romber på tidslinjen, alltså 24 av 33 (73 %). Allt annat (språk, Samtidigt, Händelser, Turer, Meny) är 5. På dator 1280x800: 124 synliga varav 97 romber. Tid ändras på minst åtta sätt: (1) årtalet och Gå/Enter, (2) 9 epokknappar i samma ruta, (3) intervallformuläret, (4) 6 stegknappar -100/-10/-1/+1/+10/+100, (5) spela med hastighetsknapp, (6) spåret (tryck/drag; 1 px = cirka 21 år: x=100,101,102 gav 278, 256, 235 f.Kr.), (7) två skalknappar (Före 3000 f.Kr. / 3000 f.Kr.–i dag), (8) romber och Visste du?-kortets 'Hoppa till' och rader, och därtill sök, tema, tur, Tillbaka till-knappen, Jämför och Kom igång (hoppar till 1889). Romberna är 18x16 px (12 kluster med 2–25 kort vardera, tätt placerade). Tangentbord: Home/End och piltangenter på spåret.
- Förslag: Ett tidsreglage (spår med tydligt år, ±1 och ±10 som enda stegknappar, spela) plus årsrutan. Ta bort epokknappar, intervallformulär i årsrutan (flytta till en egen funktion eller bort), ±100, skalknapparna (spåret zoomar själv) och rombraden som egen kontrollrad (Visste du?-kort hör till kortet).
- Tar bort: Rombraden Visste du? på tidslinjen (12 mål på mobil, 97 på dator, 18x16 px); Epokknapparna i Hoppa till år-rutan (9 st) och Välj ett tidsintervall
- Bevis: k2-interaktion-kontroller-per-skarm.txt, k2-interaktion-start-mobil.png, k2-interaktion-aratal-vagar.txt, k2-interaktion-romb-kluster.png, k2-interaktion-arhopp.png

### k2-interaktion-004 [2] Sök och Kom igång hoppar i tiden tyst och tänder lager; Teman gör det med besked: tre olika regler för samma sak
- Område: Sök, tid, lager. Art: uppmätt.
- Sök 'Hastings' flyttade året 1325 till 1066, tände lagret Händelser (68 markörer; hashen l=funfacts,moments blev events,funfacts,moments) och ersatte kameran, utan någon rad som säger det och utan Tillbaka till 1325 (inget jump-back-button i listan efter resultattrycket). Teman 'Språk och skrift' hoppade 1325 till 3400 f.Kr. och visade en rad 'Vi hoppade från 1325 till 3400 f.Kr.' med Tillbaka till 1325. Kom igång (Börja här-ballongen och Meny > Hjälp) hoppar året 1325 till 1889 utan besked och året står kvar efter dialogen (Tillbaka-knappen i webbläsaren ångrar). Besökaren kan alltså hamna i ett annat år utan att veta varför.
- Förslag: En enda regel: ingen interaktion flyttar tiden eller tänder lager utan att visa en rad med Tillbaka; helst flyttar sök bara kameran och visar hur tiden förhåller sig (knapp 'Gå till 1066'). Kom igång ska inte flytta året.
- Tar bort: Tillbaka-raden som bara finns för teman (en regel gäller alla hopp); Kom igång-dialogens eget år (1889)
- Bevis: k2-interaktion-hastings-efter-resultat.png, k2-interaktion-tema-valt.png, k2-interaktion-menyval-bakat-esc-dubbel.jsonl

### k2-interaktion-005 [2] Samtidigt och Händelser är två knappar för samma markörer och kopplingen är ensidig
- Område: Överkant, dubbla vägar. Art: uppmätt.
- Tryck på Samtidigt öppnar listan OCH slår på Händelser (markörer 80 st); tryck Samtidigt igen stänger listan men markörerna står kvar. Tryck på Händelser medan Samtidigt är öppen släcker markörerna men listan står kvar. Sekvens uppmätt: start av/stängd, Händelser på, av, Samtidigt: lista + markörer på, Samtidigt igen: lista stängd, markörer kvar på, Samtidigt på + Händelser: markörer av, lista kvar. Knappen heter 'Händelser av' men säger också 'Händelser 80'. Händelser är också en rad i Lager (förval Alla händelser) och en kategorifilterrad.
- Förslag: En kontroll: antingen en lista (Samtidigt) vars markörer alltid följer listan, eller markörer utan lista. Ta bort Händelser-knappen som egen kontroll.
- Tar bort: Knappen Händelser i överkanten (växlar markörer som Lager redan gör); Sidoeffekten att Samtidigt tänder Händelser
- Bevis: k2-interaktion-samtidigt-handelser.txt, k2-interaktion-teman-samtidigt.png

### k2-interaktion-006 [2] Fyra (i praktiken nio) vägar att välja vad globen visar, utan gemensam plats: Turer ligger överst, Teman, Lager och Sök gömda under Meny > Visa
- Område: Val av vy, dubbla vägar. Art: uppmätt.
- Vägar att få krig på kartan: (1) Lager > förval Makt och gränser (4 tryck), (2) Lager > Fler val > grupp Makt, tro och gränser > Krigsområden (6 tryck), (3) Lager > Fler val > Kategorier > Krig, (4) Sök > Krig > ett krig, (5) Teman, (6) Turer under Krig, (7) Samtidigt-filter, (8) Visste du?-kortets 'Visa stater och områden'/'Fler lager', (9) Händelser-knappen. Datan: 33 turer, 9 förvalskort, 24 lagerrutor (21 i 5 grupper + 3), 15 kategorier, 22 teman, Sök har sju grupper som dubblerar teman, resor, krig och religioner. Menyplatsen är inkonsekvent: Turer är en knapp i överkanten (1 tryck), Teman/Lager/Sök kräver 3 tryck (Meny, Visa, X) och ligger under en grupp 'Visa'. På mobil är Meny en dragspelsmeny med 5 grupper (ett tryck extra per val), på dator en 3-kolumnsmeny. Gruppen 'Hjälp' innehåller 'Hjälp', gruppen 'Dela' innehåller 'Dela'.
- Förslag: Besökaren väljer ETT tema (krig, religion, kultur …) på en första nivå (1-2 tryck). Förvalen, lagerrutorna och kategorifiltren blir inställningar inne i temat, inte en egen väg. Sök blir en ikon för att hitta en sak, inte ett femte sätt att välja vy.
- Tar bort: Förvalskorten i Lager (9 st) och dragspelsgruppen Visa i Meny; Gruppen Kategorier och Historiskt perspektiv (12 rutor) som egen väg i Lager
- Bevis: k2-interaktion-lager-oppen.png, k2-interaktion-lager-flerval.png, k2-interaktion-sok-oppen.png, k2-interaktion-turer-oppen.png, k2-interaktion-menygrupp-Visa.png, k2-interaktion-tryckantal.json

### k2-interaktion-007 [3] Språkbyte laddar om hela sidan (4,7 s lokalt) och stänger det som var öppet; öppet kort och Platt vy går inte att dela
- Område: Språk, delad länk. Art: uppmätt.
- Språkbyte är 2 tryck men sidan laddas om (4,7 s i lokal server, utan nätfördröjning): ett öppet händelsekort (Hastings) var stängt efteråt. Den delade länkens adress bär bara år, kamera, lager, fokus och tur; ett nytt fönster med samma hash öppnade inget kort. Platt vy skrivs inte i adressen (hashen oförändrad) och Tillbaka lämnar sidan. Språkmenyns rader är 170x40 px.
- Förslag: Byt språk utan omladdning (texter finns redan som data) och låt länken bära det öppna kortet och kartläget.
- Tar bort: Omladdningen vid språkbyte; Särskild stängning av alla ytor vid språkbyte
- Bevis: k2-interaktion-sprakbyte-laddar-om.txt, k2-interaktion-sprak-kort-efter.png, k2-interaktion-sprak-oppen.png

### k2-interaktion-008 [3] Uppspelningen går i praktiken tio gånger långsammare än 25 år/s och har två 'Fortsätt'-knappar
- Område: Uppspelning. Art: uppmätt.
- Spela från 1325 nådde 1419 efter 37 s, alltså cirka 2,5 år/s mot angivna 25 år/s. Den pausar vid varje Visste du?-kort (1351, 1367, 1405, 1419 …) i 6–13 s nedräkning ('Fortsätter om 13 …'). Under pausen finns två knappar med samma etikett: spelaknappen (aria 'Fortsätt', ikon ▶) och pause-go 'Fortsätt'; i tur står spelknappen som 'Fortsätt' men är avstängd. De sju pausvalen (Visste du?, krig, rike, resa, tema, 'Fortsätt själv'…) ligger i Meny > Om > Inställningar (4 tryck), inte vid uppspelningen. Ett snabbt dubbeltryck på Spela startar och pausar (provat: 2 tryck gav stopp). Riktig bildfrekvens och rörelsens flyt går inte att bedöma i programvaru-GL.
- Förslag: Spelknappen spelar utan att stanna, och pausar bara när besökaren valt det vid knappen (en liten 'pausa vid kort'-växel bredvid hastigheten). En Fortsätt-knapp.
- Tar bort: Pauskortet 'Fortsätter om N' och knappen pause-go; De sju pausvalen i Inställningar (en växel räcker)
- Bevis: k2-interaktion-uppspelning-paus.txt, k2-interaktion-uppspelning-effektiv-hastighet.txt, k2-interaktion-spela-paus.png

### k2-interaktion-009 [3] Lager-arket täcker hela tidsreglaget och öppnas så att rubrik och kryss ligger över innehåll
- Område: Lager, överlapp. Art: uppmätt.
- Med Lager öppet (16,440 368x360) är alla stegknappar, spela, hastighet, skalknappar, spår och romber täckta (BLOCKED i träfftest, samtliga tidskontroller), så man kan inte flytta tiden medan man väljer lager. Efter 'Fler val' lades kryss-knappen över ett förvalskort och rubriken var avklippt uppe. Sök och Teman ligger i samma yta. Sidan visar att lager och tid hör ihop men går inte att ändra tillsammans.
- Förslag: Val av tema/lager ska göras utan att tidsreglaget täcks (ark med max halva höjden, eller en förhandsvisning av globen i bild).
- Tar bort: Det separata 'Fler val'-läget i Lager (en yta, ett läge); Kryssknappen som flyter ovanpå innehållet i arken
- Bevis: k2-interaktion-lager-oppen.png, k2-interaktion-lager-flerval.png, k2-interaktion-teman-oppen.png

### k2-interaktion-010 [3] Utgångar ur teman och turer: fem namn för samma sak och fokus hamnar fel
- Område: Teman, turer, utgångar. Art: sett.
- Efter att ha valt tema syns fyra ytor samtidigt: Just nu-raden ('Tema: Språk och skrift' med ×, 'Förval ändrat' med ×), hoppraden med 'Tillbaka till 1325', ett temakort (X) och Följ-raden med 'Lämna Följ'. Namnen för att lämna: Lämna Följ (id focus-exit), Ta bort Tema (×-chip), Tillbaka till 1325, Stäng (kortet) och Förval ändrat (×). 'Följ', 'Fokus', 'Tema', 'Sök och följ' används växelvis. Tur: Lämna turen; Esc kräver två tryck (andra inom fem sekunder, js/ui/tour.js:150); under en tur är Turer och Meny aktiva och ett tema som väljs ersätter turen utan fråga; tidsknapparna står kvar som avstängda (time-locked) och spelknappen visar ▶ med etiketten Fortsätt. Efter att ha valt ett sökresultat flyttas fokus till Meny-knappen, inte till kortet. Överlapp: globens etikett skrivs ovanpå hoppnotisens text (tema-valt.png).
- Förslag: Ett läge, en utgång: samma knapp och samma ord (Stäng) för tema, tur och fokus, och en enda ruta som visar vad man är i.
- Tar bort: Just nu-raden med ×-chips (dubblerar Lämna Följ); Hoppnotisen 'Vi hoppade från … Tillbaka till' som egen rad (slås ihop med utgången)
- Bevis: k2-interaktion-tema-valt.png, k2-interaktion-tur-steg1.png, k2-interaktion-turer-under-tur.png, k2-interaktion-tema-under-tur.png

### k2-interaktion-011 [3] Sök: ett fält som inte får fokus på pek, fjorton val mellan fältet och resultatet och avklippta chips
- Område: Sök. Art: uppmätt.
- Sök öppnas utan fokus i fältet (activeElement = div#focus-menu), så pek kräver ett extra tryck (fältet) innan man skriver: 4 tryck före skrivning. Mellan fältet och resultaten ligger 10 filterchips, 3 sorteringschips, ett 'Gruppera efter' och en förklaring ('Vad är det här?'): 17 Tab från fältet till första resultatet på tangentbord, och radens chips är avklippta vid högerkanten ('Krig' delvis synlig, resten kräver sidled rullning). Sju hopfällda grupper (Teman 22, Länder 310, Krig 66, Stater 731 …) visas före sökning. Chips är 40 px höga. Enter i fältet väljer första träffen (bra). Tangentbord Hastings till källa: 38 tangenttryck.
- Förslag: Sökfältet fokuserat vid öppning, resultat direkt under fältet, filter bakom en knapp 'Filter'. Sök som en ikon i överkanten.
- Tar bort: Sorteringschipsen (Relevans, Kronologiskt, Alfabetiskt) och 'Gruppera efter'; De sju grupperna med 1 200 rader som visas före första bokstav
- Bevis: k2-interaktion-sok-oppen.png, k2-interaktion-sok-hastings.png, k2-interaktion-tangentbord-hastings.txt, k2-interaktion-tryckytor.txt

### k2-interaktion-012 [3] Sex olika 'Källor'-ingångar med samma ord för olika saker
- Område: Källor, dubbla vägar. Art: uppmätt.
- 'Källor' finns som (1) Meny > Om > Källor (globala dialogen, 3 tryck; första källänken 1134 px ned, dialoghöjd 679 px), (2) 'Om källorna' i Om projektet, (3) Visste du?-kortets Källor, (4) turkortets Källor, (5) faktarutans sidfot 'Källor' som öppnar globala dialogen (js/ui/panel.js:516, aria-controls=sources-dialog) och (6) 'Källor och osäkerhet · 2 källor' som fäller ut kortets egna källor. Ordet betyder alltså både alla källor och den här uppgiftens källor. Hastings till källlänk: 7 tryck + skrivning (källlänkarna syns först efter att faktarutan dragits upp, tryck 6, och 'Källor och osäkerhet' fällts, tryck 7). Källpolicyn kräver en källa 'inom ett tryck': hittills 2 tryck från ett öppet kort, inte 1.
- Förslag: Kortets källa är en synlig liten knapp på kortets första skärm (1 tryck) med eget namn ('Källa för den här uppgiften'). Global källdialog under Om med eget ord.
- Tar bort: Ingången 'Om källorna' i Om projektet och Visste du?-kortets Källor (båda leder till samma dialog); Faktarutans sidfotslänk 'Källor' som motsäger kortets egen 'Källor och osäkerhet'
- Bevis: k2-interaktion-hastings-efter-resultat.png, k2-interaktion-hastings-kallor.png, k2-interaktion-kallor-oppen.png, k2-interaktion-tryckantal.json

### k2-interaktion-013 [4] Sidans hjälp finns på åtminstone sju ställen och förslag/integritet på fyra vardera
- Område: Hjälp, dubbla vägar. Art: sett.
- Hjälp/lär dig: Börja här-ballongen, Meny > Hjälp > Hjälp, Meny > Hjälp > Kom igång, Vad är det här?-knappar i Teman och Turer (index.html:857, 870) och Sök, symbolförklaringen 'Tecken' under tidslinjen, 'Vad betyder symbolerna?' i Lager och Hjälp, ordlistan i Hjälp. Skicka förslag: Meny > Dela > Skicka förslag, Hjälp, Om projektet, Om dina uppgifter (fyra knappar) plus Rapportera faktafel i varje kort. Om dina uppgifter: Meny, Inställningar, Om projektet, förslagsformuläret (fyra). Meny-gruppen 'Hjälp' innehåller 'Hjälp'.
- Förslag: Hjälp som ett enda '?' som beror på sammanhanget och en kort första-gången-visning.
- Tar bort: Börja här-ballongen vid start; Dubbla ingångar till Skicka förslag och Om dina uppgifter inne i Hjälp, Om projektet och Om dina uppgifter
- Bevis: k2-interaktion-menygrupp-Hjälp.png, k2-interaktion-menygrupp-Om.png, k2-interaktion-menygrupp-Dela.png

### k2-interaktion-014 [4] Pekytor under 44 px: markörer 28x28, romber 18x16, chips 40 px, språkmeny 40 px, Tecken 49x14
- Område: Tryckytor. Art: uppmätt.
- Uppmätt 400x800: markörer på globen 28x28 (18 träffbara vid 1066) och 34x28; Visste du?-romber 18x16; Gå-knappen 43x40, årsfältet 40; 8 sökchips 40 px; Samtidigt-flikarna 36 px och handtaget 28 px; Visste du?-handtaget 36 px; språkmenyns rader 40 px; 'Tecken' 49x14; 'Välj ett tidsintervall' 112x24. Alla under 44 px; flera ligger tätt (klustren på tidslinjen). Läsbar och användbar för vuxna, men svårt för barn och på en riktig telefon (ej provat).
- Förslag: Ett minimum av 44 px för allt klickbart, och färre men större mål (romberna försvinner som kontroller).
- Tar bort: ingenting läggs till
- Bevis: k2-interaktion-tryckytor.txt, k2-interaktion-romb-kluster.png, k2-interaktion-marker-tryck.png

### k2-interaktion-015 [4] Svep och ark: Visste du?-kortet och faktarutan går att svepa, men Lager, Teman, Turer, Sök och dialogerna går inte
- Område: Gester, ark. Art: uppmätt.
- Provat med riktiga pekhändelser (CDP): drag och nypning på klotet fungerar (55 000–98 000 av 200 000 ändrade pixlar per gest), liksom på Platt vy; dubbeltryck zoomar 1,6 gånger. Visste du?-kortet svepas upp (handtag y 568 till 326) och ned; faktarutan expanderar och kollapsar med svep på handtaget men stängs aldrig av svep ned (tre svep, kvar halvt). Svep ned på Lager-arket stängde inte det (bara kryss eller Esc); svep upp scrollade listan. Svepet fanns alltså på två av de tre arken jag provade (Lager-arket, Visste du?-kortet och faktarutan); Teman, Turer, Sök och dialogerna provades inte med svep. Enkeltryck på land ger inget kort.
- Förslag: Alla ark får samma gest: svep ned stänger (efter svep halvt). Eller inga gester alls och bara en stängknapp, men samma överallt.
- Tar bort: Tvåläget i faktarutan (halvt/fullt) som kräver handtaget
- Bevis: k2-interaktion-gester-montage.png, k2-interaktion-gester.txt, k2-interaktion-svep-montage.png

### k2-interaktion-016 [4] Dator och mobil har olika menyer: dragspel med fem grupper (extra tryck) mot tre kolumner
- Område: Menyer. Art: sett.
- På 400 px är Meny en dragspelsmeny där bara en grupp är öppen (Karta, Visa, Hjälp, Om, Dela); varje val kostar ett tryck mer än på dator (1280x800: tre kolumner, alla 18 val synliga direkt). 'Glob' står som menyval även när globen visas; vid Platt vy finns ingen synlig Glob-knapp, utgången är Meny > Karta > Glob (3 tryck) eller Esc. Esc stänger menyer och returnerar fokus till Meny-knappen; Meny som växel fungerar (ett till tryck stänger).
- Förslag: Samma struktur på båda: ingen gruppnivå på mobil, 6–8 val i en lista.
- Tar bort: Gruppnivån Karta/Visa/Hjälp/Om/Dela på mobil; Menyvalet Glob när man redan är i globen
- Bevis: k2-interaktion-menygrupp-Karta.png, k2-interaktion-dator-meny.png, k2-interaktion-platt.png

### k2-interaktion-017 [5] Gammal karta, Lärarpanelen, quiz, jakt, lektion, duk, regionvy och provlägen ej provade för interaktion
- Område: Täckning. Art: gissat.
- Dessa ytor provades inte här (se ej_provat). Fas 1 fann att Gammal karta hänger sidan i 50–60 s (F-01); det ändrar vad Meny > Karta > Gammal karta är värt som väg.
- Förslag: Provas i nästa körning; Gammal karta bör avgöras innan tryckantal räknas för Karta-gruppen.
- Tar bort: ingenting läggs till
- Bevis: k2-interaktion-menyval-bakat-esc-dubbel.jsonl

## Dubbla vägar som kan tas bort

| Sak | Antal vägar nu | Behåll | Ta bort |
|---|---|---|---|
| Tid / år | 8+ (årsruta, 9 epokknappar, intervall, 6 steg, spela, spår, 2 skalknappar, romber/Visste du?-hopp) | Spår, ±1/±10, spela, årsruta | Epokknappar, ±100, skalknappar, romber som kontroller |
| Plats | Sök, klotets markörer, Samtidigt-flikar, 'Visa på globen', dubbeltryck, resa/tur-flygningar | Sök + markörer | Samtidigt-flikar som egen väg |
| Tema/vy | 9 (se fynd 006) | Ett tema som val | Förval, kategorifilter som väg |
| Tur | Turer, Teman, Sök > Resor, För lärare, Börja här | Turer | Resor som sökgrupp |
| Språk | Språkikon (Inställningar har inget val) | Ikonen | Omladdningen |
| Källa | 6 | Kortets 'Källa' + Om | 'Om källorna' i Om projektet, Visste du?-källor, sidfotslänk |
| Hjälp | 7+ | ett '?' | Börja här-ballong, Kom igång-dubblett |
| Förslag | 4 + Rapportera faktafel | Rapportera + Om | Knappar i Hjälp/Om projektet/Integritet |
| Markörer | Händelser-knapp, Samtidigt, Lager-förval, kategorifilter | Samtidigt | Händelser-knappen |
| Utgång ur läge | 5 namn | Stäng | Lämna Följ, Avsluta, Ta bort, Tillbaka till |

## Täckning

- Överkant: årtal, språk, Samtidigt, Händelser, Turer, Meny (mobil 400 px, dator 1280 och 1920): Fokusordning (Tab 7 till Meny), måttstorlek, samband Samtidigt/Händelser, dubbeltryck (k2-interaktion-kontroller-per-skarm.txt, k2-interaktion-samtidigt-handelser.txt, k2-interaktion-start-mobil.png)
- Meny: 5 grupper på mobil, 3 kolumner på dator, alla 16 leaf-val som öppnar något: Öppnas/stängs, Esc, tryck två gånger, webbläsarens Tillbaka, fokus efter Esc (k2-interaktion-menyval-bakat-esc-dubbel.jsonl, k2-interaktion-menygrupp-Visa.png, k2-interaktion-dator-meny.png)
- Hoppa till år (årsruta, Gå, Enter, epokknappar): Tryck, skrivning, autofokus i fältet, dubbeltryck, 9 epokvägar (k2-interaktion-aratal-vagar.txt, k2-interaktion-arhopp.png, k2-interaktion-arhopp-fyllt.png)
- Tidsreglage: 6 steg, spela, hastighet, skalknappar, spår, romber: Antal vägar, målstorlek, upplösning (21 år/px), drag på spåret, klusterlista (k2-interaktion-kontroller-per-skarm.txt, k2-interaktion-romb-kluster.png, k2-interaktion-tryckytor.txt)
- Uppspelning: Effektiv hastighet, auto-paus med nedräkning, dubbeltryck (k2-interaktion-uppspelning-paus.txt, k2-interaktion-uppspelning-effektiv-hastighet.txt, k2-interaktion-spela-paus.png)
- Sök: Fokus vid öppning, tryckantal, Enter-genväg, tangentbord 38 tryck, chips avklippta, Rom-sökning (k2-interaktion-sok-oppen.png, k2-interaktion-sok-hastings.png, k2-interaktion-tangentbord-hastings.txt)
- Lager (9 förvalskort, Fler val, 5 grupper): Täcker tidsreglaget, tryckantal 4 resp 6, antal vägar (k2-interaktion-lager-oppen.png, k2-interaktion-lager-flerval.png, k2-interaktion-lager-grupp-makt.png)
- Teman: Tryckantal 4, utgångar, hopp med Tillbaka, fyra samtidiga ytor, byte under tur (k2-interaktion-teman-oppen.png, k2-interaktion-tema-valt.png, k2-interaktion-tema-under-tur.png)
- Turer (33): Tryckantal 3, dubbeltryck Starta, Nästa, webbläsarens Tillbaka (stegar), Esc (två tryck), Turer/Meny under tur (k2-interaktion-tur-steg1.png, k2-interaktion-turer-under-tur.png, k2-interaktion-tur-bakat.txt, k2-interaktion-turer-oppen.png)
- Samtidigt-panelen: Öppnar/stänger, biverkan på Händelser, mål under 44 px (k2-interaktion-teman-samtidigt.png, k2-interaktion-samtidigt-handelser.txt)
- Faktarutan (händelsekort) och Källor och osäkerhet: Tryck till källa (7), svep upp/ned, fokus efter val, två Källor-betydelser (k2-interaktion-hastings-efter-resultat.png, k2-interaktion-hastings-uppdragen.png, k2-interaktion-hastings-kallor.png)
- Visste du?-kortet och Börja här: Svep upp/ned, auto-öppning vid uppspelning, Kom igång som hoppar till 1889 (k2-interaktion-svep-montage.png, k2-interaktion-intro-1.png, k2-interaktion-spela-paus.png)
- Globen: drag, nypa, dubbeltryck, enkeltryck på land och på markör: Pekhändelser via CDP, pixeldiff, markörstorlek 28 px, klusterlista (k2-interaktion-gester-montage.png, k2-interaktion-gester.txt, k2-interaktion-marker-tryck.png)
- Platt vy: Drag, nypa, Esc, Tillbaka lämnar sidan, adressen bär inte läget (k2-interaktion-platt.png, k2-interaktion-gester.txt)
- Dialoger och ark: Källor, Hjälp, Lager, Inställningar, Förslag (fokus): Tab-fälla, aria-modal, fokus efter Esc (k2-interaktion-fokus-fangas-inte.txt, k2-interaktion-kallor-fokus-bakom.txt)
- Webbläsarens Tillbaka (historik): 16 menyval, tur, sök, tema, Platt vy, robots.txt-prov (k2-interaktion-bakat-lamnar-sidan.txt, k2-interaktion-menyval-bakat-esc-dubbel.jsonl, k2-interaktion-tur-bakat.txt)
- Delade länkar: 8 länkformer (tur, fokus, trasigt fokus, år, trasigt år, jämför, intervall, jordens läge) och kort/Platt som inte bärs (k2-interaktion-lankar-montage.png, k2-interaktion-sprakbyte-laddar-om.txt)
- Språkbyte: Tryck 2, omladdning 4,7 s, stängt kort, länk (k2-interaktion-sprak-oppen.png, k2-interaktion-sprakbyte-laddar-om.txt, k2-interaktion-sprak-kort-efter.png)
- Tangentbord: Tab-ordning på mobil och dator, fokusindikering synlig för alla stopp, Hastings till källa 38 tryck (k2-interaktion-tangentbord-hastings.txt, k2-interaktion-kontroller-per-skarm.txt)
- Pekmål: Måttstorlekar start, Sök, Samtidigt, Hoppa till år, romber (k2-interaktion-tryckytor.txt)
- De åtta vanliga uppgifterna (tryckantal): Omräknat på mobil första besök, jämfört med fas 0 (k2-interaktion-tryckantal.json)

## Provat

- Chromium (Playwright) 400x800 med pek (hasTouch, isMobile), 1280x800 och 1920x1080 utan pek, programvaru-GL, lokal server på port 8822, deviceScaleFactor 1
- Alla 8 vanliga uppgifter omräknade på mobil, första besök, med tryckloggar
- Alla 16 menyval som öppnar något: tryck, tryck igen, Esc, webbläsarens Tillbaka, fokus
- Pek via CDP Input.dispatchTouchEvent: drag, nypning, dubbeltryck och svep på klotet, Platt vy, Visste du?-kortet, faktarutan och Lager-arket
- Tillbaka med öppen Hjälp efter besök på robots.txt, i tur, efter sök, tema och Platt vy
- Tab-ordning på mobil och dator (hela sidan, 160 tryck som mest) samt fokusfälla i Hjälp, Källor, Lager, Inställningar och Förslag
- Åtta delade länkformer, språkbyte med öppet kort, dubbeltryck på Starta tur, Meny, Samtidigt, Händelser, +10, årtalet
- Uppspelning 70 s med nedräkning, Samtidigt/Händelser-kopplingen i sex steg, Enter i sökfältet, sökning Rom och Hastings
- Fyra mätfällor upptäcktes och rättades i mätningen innan fynd skrevs: adressens c-fält ändras inte direkt (lag, inte fel), dubbeltryck på tema Musik var offscreen i mitt skript, '52 tryck för att spela klart' var skriptets egna Fortsätt-tryck, och Esc i en tur kräver två tryck med flit. Inget av dem är räknat som fel.

## Ej provat

- Riktig telefon och riktiga gester (iOS Tillbaka-svep, Android Tillbaka, skärmtangentbord, tumpositioner); alla gester är emulerade och rörelsens flyt går inte att bedöma i programvaru-GL i molnet
- Gammal karta (Fas 1 F-01 hänger sidan, ej körd igen), Jämför två tider i drag, regionvyn, Fokus på krig/rike/religion, jordens läge
- För lärare: quiz, Dagens fråga, jakt, lektion, duk, QR, affisch, utskrift, spel.html (bara dev)
- Förslagsformuläret skickas inte (Turnstile, /api/feedback)
- Liggande telefon, surfplatta, projektor, Stor text, Lugn rörelse, andra språk än svenska/engelska i navigeringen
- Skärmläsare och rörelse mitt i animationer
- Alla provlägen (?prova=…)
- Långsamt nät, avbruten laddning
