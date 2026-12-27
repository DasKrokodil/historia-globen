# UX- och tillgänglighetsgranskning, storstädningen 2026-12-26/27 (main 06d17fe8)

Granskare: ux-tillganglighet. Allt nedan är mätt eller sett i Chromium (Playwright) mot en byggd kopia av läs-kopian: standardbygget (port 8147) och ett bygge med `INKLUDERA_PROVLAGE=1` för `?prova=amnen` (port 8148). Vyer: 400x800 (pekskärm), 1280x800 och 800x400 (liggande telefon). Skärmbilder: `/tmp/claude-0/s/497641744779/scratchpad/granskning/ux-bilder/`. Skript: `/tmp/claude-0/s/497641744779/scratchpad/granskning/ux-skript/`. Repot är orört (bygget lades i egna kataloger, se sist).

## De tre viktigaste fynden

1. **Ämnesvyn, Visste du?-kortet: källraderna och "Samtidigt i andra ämnen" är nästan oläsliga (stör, nära blockerar).** Ljus text på ljust kort: källänkarna har kontrast 1,2:1, källledets etikett ("Cheopspyramiden byggs:") 1,02:1 (osynlig) och raden "Samtidigt i andra ämnen" 1,9:1. Det är just den källa-under-texten som spår 2C skulle visa. Mobilen visar dessutom kortet i "stängt" läge (efter Dölj, eller när Samtidigt/Sök öppnas) med källraderna utsläppta under rubriken. (M1, M3, M5.)
2. **Ämnesvyn: Spela ämnet-rutan ligger ovanpå Sök och ovanpå globens övre del, och "Ämne"-knappen överlappar händelsekortet (stör).** Rutan går att trycka på medan Sök är öppet och täcker träffraden. Se fynd 3 och 4.
3. **Det viktigaste som fungerar:** Tillbaka stänger översta ytan, fokusfällan i dialoger, Esc med fokus tillbaka på knappen, Sök som toppknapp, Hoppa till år och Skicka förslag i liggande telefon, startfel med Försök igen. Ingen horisontell scroll i någon av 19 provade lägen vid 400 px, inga konsolfel (bara Chromiums WebGL-varning). Ämnesvyn är klart enklare: 13 kontroller mot 21 vid start (mobil). Men standardvyns sätt att nå "mammutarna och pyramiderna" är fortfarande svårt att hitta och Sök förstår inte årtal där.

## Räkning: hur många kontroller syns vid start?

Synliga, ej täckta, tabbbara kontroller (utan globens markörer; Visste du?-rombernas 12 respektive 57 små knappar på tidslinjen räknas separat):

| Vy | Standard | Ämnesvyn (`?prova=amnen`) |
|---|---|---|
| Mobil 400 px | 21 (+12 romber) | 13 (varav 1 är provlägets Stäng av, 12 för en besökare) |
| Dator 1280 | 27 (+57 romber) | 12 (+1 provläge) |
| Liggande 800x400 | 20 (+45 romber) | 11 (+1 provläge) |

Bedömning: ämnesvyn är enklare och har tydligare första steg (kort om mammut/pyramid, "Välj ett ämne", spela, tidslinje). Priset: stegknapparna (±1/10/100), hastighet och "Före 3000 f.Kr." är borta, så årsteg görs bara via tidslinjen eller Hoppa till år (antagande: avsikt, inte fel). Standardvyn har 7 knappar i sidhuvudet plus Börja här-lappen (3 kontroller) vid första besöket.

## Uppgift 1: tre uppgifter som förstagångsbesökare, mobil 400 px

**A. "Hitta mammutarna och pyramiderna"**
- Ämnesvyn: löst direkt. Första bilden är kortet "Medan Cheopspyramiden byggs lever det fortfarande ullhårsmammutar på Wrangelön" med två bilder (`amn-kallor-m.png`, `start-amn-m.png`). Bra. Men Wrangelön ligger på globens baksida; ett vitt streck går över Europa mot Giza utan förklaring (antagande: bågen mellan platserna, andra änden dold). Ingen markör visar var mammutarna levde.
- Standardvyn: svårt. Startkortet är Mansa Musa (1325). Sök "mammut" ger fyra händelser (Ljuba, Yuka, Saint Paul, ullhårsmammutarna) och Sök "pyramid" fem, men ingenting säger att de två hör ihop (`std-sok-mammut-m.png`, `std-sok-pyramid-m.png`). Vägen finns: tryck på första Visste du?-romben/hexagonen på tidslinjen, då visas listan "4 × Visste du? · 2651–2381 f.Kr." med just den meningen först (`std-diamant-m.png`). Träffytan är 18x16 px (fynd 12).
- Förslag: se fynd 12 (Sök efter "mammut pyramid" eller tydligare ingång). Produktfråga: ska hemvyns mammut-pyramid-kort vara standardens första kort? **Kräver DasKrokodils ja.**

**B. "Spela upp ett ämne"** (bara ämnesvyn)
Välj ett ämne (`amn-amnesark-m.png`), "Krig och konflikter" ger hemmet "Spela ämnet" (`amn-krig-valt-m.png`), start hoppar till första händelsen (1505 f.Kr.), faktarutan öppnas, "1 av 12" och Pausa visas (`amn-spela-1-m.png`). Fokus ligger kvar på Pausa. Fungerar. Problem: fynd 3 och 4. Dessutom är "Spela ämnet" aktivt även när "Inga händelser i ämnet nära det här året" står (hoppar då). Antagande: avsikt. Testade inte "Slut på ämnet" (tar cirka 2 minuter per ämne).
Standardvyn har ingen motsvarighet; närmast är Teman/Turer.

**C. "Öppna Sök och hitta ett årtal"**
- Ämnesvyn: skriv 1066, 30 träffar, Slaget vid Hastings först, "cirka 1066–1099" och "1065–1072" med; "1500 f.Kr." fungerar; tom sökning ger "Inget namn innehåller …" (`amn-sok-1066-m.png`). Ett tryck på träffen hoppar till 1066 och stänger Sök, fokus tillbaka på Sök-knappen (`amn-sok-trak-m.png`). Bra.
- Standardvyn: **"1066" ger 0 resultat** ("Inget namn innehåller "1066"") (`std-sok-1066-m.png`). Sök-toppknappen är synlig, men en besökare som skriver ett årtal får ett återvändsgränd. Förslag: släpp årtalssökningen i standardvyn också, eller visa under tomt resultat "Vill du hoppa till året 1066?" (länk till Hoppa till år). Kräver DasKrokodils ja (sökbeteende).

## Numrerade fynd

### Blockerar
Inga fynd som hindrar en besökare helt. Det närmaste är fynd 1 (oläsliga källor) och fynd 2.

### Stör

**1. Källrader i ämnesvyns Visste du?-kort har oläsbar kontrast** (stör, M1/M3)
- Var: `.ff-kallor a` (226,200,151) på kortets krämfärg (234,221,192) = 1,21:1; `.ff-kalla-led` (236,223,194) på samma = 1,02:1; "Samtidigt i andra ämnen" (169,160,140) = 1,93:1; skiljetecken "·" lika. Krav: 4,5:1. Mätt med skript `s30.js` (beräknar sammansatt bakgrund). Syns i `amn-kort-kallor-m.png` och `amn-kort-kallor-d.png`.
- Orsak (antagande, jag läste inte CSS-raden): ljusa temafärger (för mörk bakgrund) används på det ljusa faktakortet; beslutet 2026-12-27 "ett faktakort för alla tidsåldrar" gör kortet ljust överallt.
- Förslag: använd kortets mörka textfärg (bruna) för länkar och källetiketter, samma som "Källor"/"Hoppa till" i kortets fot (dessa är läsbara).

**2. Ämnesvyn, hopfällt Visste du?-kort på mobil läcker innehåll** (stör, M5)
- Steg: öppna `?prova=amnen` på 400 px, tryck Dölj, eller tryck Samtidigt eller Sök. Förväntat: bara "Visste du? 1" (som i standardvyn). Faktiskt: raden "Visste du? 1" följd av alla fyra källänkar och "Samtidigt i andra ämnen: …" i ett 265 px högt kort (`amn-dolj-m.png`, `amn-samtidigt-3s-m.png`). Klassen är `ff-s-closed`. På dator är kortet 0 px högt och ser rätt ut (`amn-dolj-d.png`).
- Länkarna är dessutom tabbstopp som syns delvis. Hela kortets innehåll ligger i en rullningsyta som ligger kvar.
- Förslag: dölj `.ff-amnen` och `.ff-kallor` när kortet är `ff-s-closed` på alla bredder.

**3. "Spela ämnet" ligger över Sök och över globen** (stör, M5)
- Steg: ämnesvyn, välj ett ämne, tryck Sök. Rutan (16..152 px x, y=155..207) ligger ovanpå Sök-panelen och täcker träffraden "N resultat" (`amn-sok-under-amne-m.png`). Den går att trycka på; då startar uppspelningen bakom Sök. Under uppspelning täcker rutan även en händelseetikett på globen (`amn-spela-1-m.png`).
- Förslag: dölj rutan när Sök, Meny, Samtidigt eller ämnesarket är öppet (samma regel som andra flytande kontroller), eller flytta den intill "Ämne: …"-knappen längst ned (där hör den hemma: knappen "Ämne: Krig" ligger vid y=572 men "Spela ämnet" vid y=159, långt från varandra).

**4. "Ämne: …"-knappen överlappar händelsekortets nederkant under uppspelning** (stör, M5)
- Steg: spela ett ämne. Faktarutan (301..635 px) och knappen `.amne-knapp` (y=616) överlappar cirka 19 px; textrader i kortet skärs av under knappen ("sin seger i sten" delvis dold) (`amn-spela-1-m.png`). Raden "1 händelser i ämnet nära det här året" ligger då under knappen och ger fel böjning ("1 händelser", antagande: ingen pluralregel).
- Förslag: placera knappen under kortets underkant (eller lyft kortet), och böj "1 händelse".

**5. Liggande telefon, ämnesvyn: "Dölj tidsknapparna" täcker knappen "Hoppa till 491 f.Kr."** (stör, M5)
- 800x400: `#time-fold` (44x22 px, x=740..784, y=260..282) ligger över `#ff-surprise` (x=665..768, y=236..280) i Visste du?-kortets fot (`start-amn-l.png`). Delar av knappen går inte att trycka på. Kortet täcker dessutom nästan hela globen. `time-fold` är 22 px hög (under 44) även i standardvyn.
- Förslag: göm `time-fold` i ämnesvyn (inga tidsknappar finns där att dölja) eller lägg kortets fot ovanför den.

**6. Standardvyn: Sök förstår inte årtal** (stör, M1) — se uppgift C ovan. Samtidigt är Sök nu synligt som toppknapp, så fler provar det.

**7. Samtidigt-panelen stängs inte av Tillbaka** (stör, M5; känd begränsning i beslutet 2026-12-27)
- Steg (400 px): tryck "+1 år" så att året blir 1326, öppna Samtidigt, tryck webbläsarens Tillbaka. Faktiskt: panelen ligger kvar öppen och året går tillbaka till 1325 (vyn ångras) (`s14.js`). Samtidigt är den vanligaste ytan på mobil och Escape stänger den. Dokumenterat i beslutet ("följer i en egen pull request om DasKrokodil vill ha den"); jag föreslår att den tas med före release.
- Övriga ytor: Sök, Meny, Språk, Hoppa till år, Turer, Inställningar, Källor, Hjälp, Skicka förslag och ämnesarket stängs av Tillbaka (Sök, Språk och ämnesark testade med `goBack`), adressen och året rubbas inte.

### Kosmetiskt

**8. Provläget i bygget:** provlägesnotisen ("Provläge: amnen / Stäng av") täcker en händelseetikett på globen i sidhuvudets hörn (`amn-spela-1-m.png`). Bara dev-bygget; känt som F-20, inte release-kritiskt.

**9. Startfelet visar fel text om det är en datafil:** kod och test: när en grunddatafil saknas visas först "datafilen" (rätt, snabbt), men tidsgränstimern (25 s) skriver sedan över texten med "Det tar längre tid än vanligt" eftersom `show('data')` inte rensar timern (`js/start-vakt.js`; såg det i `fel-events-m.png`, med gränsen satt till 6 s). Följd: besökaren får den mindre exakta texten. Fokus flyttas inte till Försök igen men rutan har `role="alert"`, vilket läses upp. Knappen är 96x31 px (under 44). Bakom "Laddar"-rutan ligger resten av gränssnittet (Händelser 0, stegknappar) kvar och går att trycka på. Förslag: `clearTimeout` när `data` visas, knapp med minst 44 px.

**10. Mikrotext, små tryckytor i det nya (alla under 44 px, ingen blockerar):**
- Källraden under datumet i faktarutan (`.detail-source-row`) 28-39 px hög, (i)-knappen vid osäkerhet 24x24.
- Visste du?-kortets Dölj (`ff-min`) 44x26 px.
- Skicka förslag i liggande: Skicka förslag 111x34, Avbryt 39x24.
- Hoppa till år: Gå 43x40, inmatningsrutan 40 px.
- Sök "Rensa allt"/resultatrad 11,5 px text (under 12 px) i ämnesvyn (`.focus-clear`, `.focus-active-text`).
- Visste du?-romberna på tidslinjen är 18x16 px och inte i tabbordningen (känt F-44/F-46).

**11. Temakort "Källa: saknas"** (`std-tema-kalla-saknas-m.png`): visas ärligt som en grå rad allra sist i kortet, efter en lista på 19 punkter, utan förklaring och utan länk. En första besökare hittar den inte; den som hittar den kan läsa det som ett fel. Förslag: "Källa: saknas" tillsammans med "Källor och osäkerhet" överst som raden under rubriken (som händelsekortet) och en mening om vad det betyder. Frågan "ska det synas som tydlig brist?" **kräver DasKrokodils ja.**

**12. Standardvyn, Visste du?-romberna är den enda vägen till mammut/pyramid** (se uppgift A): 18x16 px träffyta, 12 hexagoner med bara en siffra ("4", "2") utan förklaring ("Visste du?" står bara i teckenförklaringen längst ned, som är 12 px och ligger bredvid tidslinjen).

**13. "Händelser" + pillret "av"** i sidhuvudet (standard): "Händelser av" läses på svenska som "händelser av (något)"; aria-label har samma text ("Händelser av: markörerna på globen"). `aria-pressed=false` bär läget, men visuellt och för en skärmläsare som hoppar över knappen blir det tvetydigt. Antagande: gammalt, inte del av storstädningen.

**14. "Sök" står kvar i Meny (standard, gruppen Visa) trots toppknappen:** upprepning (bedömning, kan vara avsiktligt som reservingång). Ämnesvyns platta Meny har rätt innehåll (Hjälp, För lärare, Språk, Större text, Om projektet, Källor, Inställningar, Om dina uppgifter, Skicka förslag, alla 44 px).

**15. Etiketten "Stor text (projektor)" i Inställningar (standard)** stämmer dåligt med att samma val nu ger 125 % på telefon (anmärkningen under säger det). Tre ord för samma sak: "Stor text (projektor)" i Inställningar, "Större text" i ämnesvyns Meny. Förslag: ett ord ("Större text") på båda ställena.

**16. Stor text på 400 px:** fungerar, ingen horisontell scroll, men "1300-TALET" bryts till "1300-/TALET" och hastighetsknappen visar "25/s" (kapad "25 år/s") (`stor-text-std.png`). Ämnesvyns Meny med Större text intryckt visar tydligt läge (fylld knapp, `aria-pressed`).

## Uppgift 2: tangentbord (dator 1280, `s13.js`, `s25.js`, `s26.js`)

Mätt, inte antaget:
- **Fokusmarkering synlig** på alla 33 (standard) respektive 23 (ämnesvy) unika tabbstopp: alltid `outline` 2 px, ljus på mörkt (rgb 214,176,106 mässing eller 236,223,194), mörkbrun (74,47,16) på ljusa kort. Inget stopp utan markering.
- **Tabbordning:** standard: globen, Hoppa till år, Språk, Samtidigt, Händelser, Turer, Sök, Meny, Börja här (Kom igång, Stäng), Visste du?, stegknappar, ▶, hastighet, "← Före 3000 f.Kr.", "3000 f.Kr.–i dag", tidslinjen. Logisk, och F-28 (hoppande ordning) är löst. Ämnesvyn: globen, år, Samtidigt, Sök, Meny, Visste du?-kortet (bildkort, Dölj, källlänkar, rader, Källor, Hoppa till), Välj ett ämne, ▶, tidslinje. Logisk.
- **Fokusfälla i modala dialoger:** Om källorna (`aria-modal=true`), Skicka förslag (`aria-modal=true`) och ämnesarket (`<dialog>`): 30 Tab-tryck, 0 hamnar utanför (standard och ämnesvy). Inställningar: också 0. Hjälp: 0, men saknar `role="dialog"` (se nedan).
- **Esc:** stänger Meny, Sök, Språk, Samtidigt, Hoppa till år, Turer, Källor, Inställningar, Hjälp, Skicka förslag, ämnesarket. Fokus går tillbaka till knappen som öppnade (Meny, Sök, Språk, Samtidigt, Hoppa till år (knappen "1325"), Turer, ämnesknappen), i både standard och ämnesvy. Efter att fokus har lämnat Meny/Sök/Samtidigt (flera Tab) går det vid Esc till en närliggande knapp i stället: ofarligt, inte en fälla (ej modala ytor).
- **Ämnesarket:** första fokus hamnar på första ämnet, inte på Stäng-krysset (Stäng 44x44 finns uppe till höger): rimligt.

## Uppgift 3: skärmläsare

- Dialoger: `role="dialog"`, `aria-modal` och `aria-labelledby` finns på Källor, Skicka förslag, Inställningar (modal=false), ämnesark (`<dialog aria-labelledby>`). **Hjälp** (`#help`) saknar `role="dialog"` i mätningen (rollbaserad sökning hittade ingen), men Esc, fokus och fälla fungerar: önskvärt att lägga roll och namn.
- `aria-live`/`role=alert`: startfel (`#loading-fel`, `role=alert`), `#data-fel` (`role=alert`, plus `say(...)`), Spela ämne ("1 av 12", `aria-live=polite`) och "Om händelsen: …" meddelas. Provat att rutorna finns och har rätt innehåll; provade inte med en riktig skärmläsare (antagande att uppläsningen fungerar).
- Ämnesarket: varje ämne är en knapp med `aria-pressed` (+ `aria-current` på valt), "Turer i ämnet (n)" som `<details>`. Etiketten "Ämne: Krig och konflikter" och "Gå till närmaste: 1505 f.Kr." är tydliga.
- Sök-toppknappen har `aria-label`, `aria-expanded`, `aria-controls`, `aria-haspopup` (men `aria-haspopup="true"` anger en meny; ytan är ett sökfönster: bedömning, ofarligt).
- Ämnesradens text ("N händelser i ämnet nära det här året") kontrollerade jag inte i koden (antagande: den saknar `aria-live`, så ändringen vid årsbyte meddelas inte). Värt att kontrollera.
- Dolda källänkar i det hopfällda kortet (fynd 2) är tabbstopp utan synlig plats: dålig skärmläsar- och tangentbordsupplevelse.

## Uppgift 4: kontrast och tryckytor i nya delar

Se fynd 1, 10. Dessutom mätt: ämnesarkets rader 332x53–98, ämnesrelaterade under-knappar 44 px, Spela ämnet 112x44/Pausa 69x44, "Gå till närmaste" 164x44, "Ämne: …" 229x44, Meny-raderna 350x44, Källor-knappen 44x44, Sök 44x44, Stäng i ämnesark/dialoger 44x44. Text under 12 px: bara i fynd 10 (11,5 px). Kontrast i ämnesarket, Sök, Meny och Spela: ingen text under AA (skript `s30.js`).

## Uppgift 5: horisontell scroll vid 400 px

Ingen, i 19 lägen (`s32.js`): standard: start, Sök, Meny, Samtidigt, Språk, Hoppa, Visste du? öppet, händelsekort, Turer, Stor text. Ämnesvy: start, Sök, Meny, Samtidigt, ämnesark, Hoppa, Källor, Spela ämne, Stor text. Liggande 800x400: ingen scroll heller (start, Hoppa, Meny, Skicka förslag).

## Uppgift 6: konsolfel

Inga fel i standardvyn eller ämnesvyn i något av flödena ovan (bara "GPU stall due to ReadPixels", en WebGL-varning från Chromium utan grafikkort i miljön). Med spärrade filer: `three.module.min.js` ger ett fel (förväntat), `data/events.json` ger två–tre fel (förväntat), båda med synligt besked och Försök igen (fynd 9).

## Kontroll av de ursprungliga felen (urval)

- F-02 (Hoppa till år i liggande telefon): rättat. Rutan är 384 px hög, rullbar, knapparna åtkomliga (`std-hoppa-l.png`). "Idag 2026 e.Kr." ligger sist, kräver rullning.
- F-03 (Laddar globen för evigt): rättat med tidsgräns och Försök igen (fynd 9 är en detalj).
- F-16/F-17 (fokusfälla, Esc till Meny): rättat (se tangentbord).
- F-18 (Skicka förslag i liggande telefon): rättat: 384 px hög, rullbar, sidfot med knapparna synlig (`std-forslag-l.png`).
- F-05 (temakort utan källa): visar nu "Källa: saknas" (fynd 11).
- F-12 (rå felmeddelandetext): ersatt, men se fynd 9.

## Vad jag inte kunde bedöma

- Riktig skärmläsare, riktig pekskärm och fysisk telefon.
- "Slut på ämnet" i Spela ämne (tar cirka två minuter per ämne).
- Ingen text, data eller fakta i appen har ändrats av mig.
- Hela sökkvaliteten (böjningsformer, engelska, flera ord): ligger enligt beslutet i egna issues.
- Ämnesvyns Meny > Språk-raden (tryckte den inte), Platt vy och turer i ämnesvyn.

## Tillstånd: konstiga kombinationer (fråga 4)

- Ämnesvyn: ämne valt utan händelser nära året ger "Inga händelser i ämnet nära det här året" och länken "Gå till närmaste: 1505 f.Kr." (rätt) (`amn-krig-valt-m.png`). Spela ämnet är aktivt trots det (hoppar). Samtidigt visar "0 pågår, 0 nära": konsekvent.
- Ämnesvyn + Sök under valt ämne: träffar i andra ämnen märks "Annat ämne: …" (rätt enligt beslutet), tomt resultat ("Inget namn innehåller xyzzy") har ingen väg vidare utöver knappen "Rensa allt".
- Ämnesvyn + Spela ämne + Sök öppet: fynd 3.

## Frågor 6 (öppet/stäng), kort

Hoppa till år, Meny, Språk och Turer har inget synligt kryss (de stängs med Esc, knappen igen eller tryck utanför; Meny-knappen blir mässing och fungerar som kryss). Alla modala dialoger, Sök, Samtidigt, ämnesarket, Inställningar, Hjälp, Skicka förslag har kryss 44x44. Ingen yta täcker en annan stängknapp i de nya delarna utom: Spela ämnet över Sök (fynd 3), time-fold över Hoppa till (fynd 5). Jag körde inte `tools/anvandartest/stangmatning.mjs` (kräver annan uppsättning), utan egna mätningar enligt ovan; **föreslår att den körs före release och jämförs mot föregående mätning.**

## Föreslagen ordning före release

1. Fynd 1 och 2 (kontrast, läckande hopfällt kort): bara CSS i provläget; gör ämnesvyn läsbar.
2. Fynd 3, 4, 5 (flytande kontroller): ytor som krockar.
3. Fynd 7 (Samtidigt och Tillbaka) och fynd 6 (årssökning): beslut av DasKrokodil.
4. Fynd 9 (startfelet), 10 och 15: små rättningar.

## Praktiskt

Jag skapade `dist/` i läs-kopian (`wt/dist`) vid bygget, enligt uppdraget. Ett annat bygge verkar ha tagit bort och återskapat `wt/dist` under min körning (tillfälligt saknad `index.html`); därför byggde jag om standardvyn till `/tmp/claude-0/s/497641744779/scratchpad/granskning/dist-std` och provläget till `/tmp/claude-0/s/497641744779/scratchpad/granskning/dist-prova` och körde alla mätningar efter det mot dem. Mina webbservrar (8147, 8148) är stoppade.

Nya issues skapade: nej (inga nya skapades i den här körningen)
Kvar att ta i den här tråden: inga (rapport levererad; fynd 1-5 och 7-9 behöver var sin åtgärd av dirigenten)
