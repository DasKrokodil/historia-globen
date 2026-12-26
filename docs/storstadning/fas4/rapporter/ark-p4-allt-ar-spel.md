# Arkitektgranskning: ark-p4-allt-ar-spel (p4 Dimman och p5 Berättaren)

UPPMÄTT = räknat ur filer i arbetskopia av main 0aeb1e00 (rader, filer, byte, gzip -9, importer i tester). SETT = läst i konceptfilerna och prototypkoden. GISSAT = dagar, mobilprestanda, vilka filer jag räknar som återvunna. Inget är körat i webbläsare; ingen bildfrekvens bedömd.

## Sammanfattning

Båda koncepten är byggbara men dyra: grovt 34-50 dagar för p4 och 30-45 för p5 (GISSAT, båda mer än formgivarnas 20-30 respektive 12-20, eftersom tester, länkar, täckande teman och fem språk inte var inräknade). Gemensamt och oberoende av valet: dagens teman täcker bara 906 av 4 366 händelser, sources.json (3,45 MB) måste delas som genererad skugga (52 filer nämner den), och banor/nummer måste ha källor och historikerbatch. P4 behåller three.js-klotet, året i state.js och lagergränssnittet (dimman blir ett lager på overlayCanvas) och bryter därför ingen av de sex principerna; bara CLAUDE.md punkt 3 behöver skrivas om (reglaget försvinner), punkt 5 behöver ett klargörande för dimman, och produktens kärna byter karaktär. Prototypens 2D-per-pixel-glob får inte skeppas (bryter beslut 4, oprovad på telefon). Figurer och animationer passar p4 väl som belöning efter facit (3-5 dagar för adapter; tonfråga för 56 tragedy-animationer). P5 är enklast tekniskt och lättast på telefon men kräver att Rikard friger punkterna 3 och 5, mörkt tema (CLAUDE.md Utseende), troligen punkt 6 (three.js), lägger tre ritvägar vid sidan av beslut 4, raderar 95 % av js, och lämnar 126 animationer och 58 figurer utan scen (lat 3D-visare +6-10 dagar). Betyg: p4 = 3, p5 = 2. Båda bör byggas i etapper som egen ingång med gamla appen orörd tills Rikard valt, så att varje steg går att rulla tillbaka. Modellnivå: Opus för beslutsfiler, datamodell, banindelning och poängregler; Sonnet high för gränssnitt, globlager och tester; Sonnet medium för översättning och avveckling.

## Dimman (spel) (p4-allt-ar-spel) - byggbarhetsbetyg 3 av 5

**Dagar:** 34-50 agentdagar (GISSAT; en dag = en PR-stor leverans med tester). Utan figurer/animationer i facit: 31-45. Prototypens egen siffra 20-30 räknar inte med de delar som står som 'tester', 'länkar', 'three.js-globen' och 'figurer' nedan.

| Del | Dagar |
|---|---|
| sources.json delad per period som genererad skugga (master kvar; tools/dela_data.py, validate-site, license_manifests, laddare i model.js rad 763 och ui/sources.js). 52 filer nämner sources.json, därför skugga och inte ersättning | 3-4 |
| Täckande banor: 8-9 banor så att alla 4 366 händelser nås (teman täcker 906 unika av 4 366 = 20,8 %, UPPMÄTT ur data/teman.json), schemat i teman.json utökas, källa per bana (2 av 22 teman har sources i dag), historikerbatch | 5-8 |
| Spelregler som data (data/spel.json + schemas/ + rena regelfunktioner med enhetstest, mönster quiz-rules.js 277 rader), poäng- och marginalbalans, speltest | 3-4 |
| Tillstånd, adress (nytt fält i url-state), Tillbaka på alla nivåer, mappning av gamla länkar (tests/lankarkiv.json har 22 länkar, RESERVED_HASH_FIELDS) | 2-3 |
| Gränssnitt: start, banlista, kort, facit, slutskärm med kalibrering, läsvy, sök, samtidighetsvy, källdialog, regler; 400 px, 44 px pekytor, tangentbord, dialog med fokusfälla | 6-8 |
| Globen i spelet på three.js-klotet: dimma och röda moln som nytt lager på overlayCanvas (inte prototypens 2D-per-pixel-glob), flyg till plats, streckad båge, 400 px-layout för region-frame | 3-5 |
| Figurer och animationer i facit: adapter för det app-gränssnitt js/animationer.js använder (app.refresh, select, jumpBack, flatMap, liftAnimation, tackt, animationNara, relift, dold), layout via region-frame | 3-5 |
| Översättning till en, de, es, fr: cirka 60-100 nya gränssnittssträngar x4, introtexter för 8-9 banor x4, ordlista, du-form/Sie | 2-3 |
| Tester: nya webbläsarkontroller (i dag 558 kontroller i 32 921 rader, 27 CI-jobb i tests/jobb.json) skrivs om till kanske 60-90 nya, enhetstest rättas | 4-6 |
| Avveckling av gammal kod, döda nycklar i data/ui, docs, README-filstruktur, beslutsfiler, CLAUDE.md-förslag | 3-4 |

### Återanvänds

- **art:** UPPMÄTT = räknat ur /storstadning/wt (302 js-filer, 60 850 rader). Vilka filer som räknas som återvunna är min bedömning (GISSAT).
- **js_core:** 41 filer, cirka 8 970 rader (15 %): model.js, i18n.js, state.js, url-state.js, globe.js, base-map.js, region-frame.js, date-events.js, search-index.js, place-search.js, quiz-rules.js, samtidighet.js, layers/registry+index+basemap+events+images, ui/sources.js, ui/funfact.js, ui/status.js, bildtext.js, controllers/address+selection+render, texture-size.js m.fl.
- **figurer_och_animationer:** 95 filer, 17 582 rader (58 figurer*.js = 13 220 rader, js/animationer/ + animationer.js = 4 362 rader) behålls eftersom klotet i three.js behålls; 82 av 94 av dem importerar THREE.
- **data:** Allt i data/ (handelser, funfacts.json 106 st, teman.json, sources.json 13 323 poster, moments.json med 126 animationer, quiz.json, ui/ x5, land*.json), tools/dela_data.py (397 rader), oversattning.py, schemas/ utom teman, fonts/, vendor/three/0.160.0.
- **css:** Variabler och typsnitt (2 087 rader använder var(--...)), källdialog, scenyta; cirka 1 500-2 000 av 6 725 rader (GISSAT).
- **tester:** Rena regeltester som inte rör raderad kod: cirka 190 av 311 testfiler (UPPMÄTT: 121 importerar raderad kod, 93 saknar js-import).

### Raderas

- **js:** 150 filer, cirka 30 900 rader 'övrigt' (inkl. main.js 1 559, timeline.js 1 308, ui/panel.js 2 065, ui/tour.js 1 191, ui/flatmap.js 949, 22 controllers = 4 603, 9 focus = 878, 19 layers minus 5 kvar, resten av ui/ = ca 13 800) plus 16 filer / 3 392 rader jordens/rymd/himlaklot (provläge, blir föräldralösa utan Timeline-domänen). Tillsammans 166 filer och cirka 34 300 rader = 56 % av js.
- **html_css:** index.html 1 209 rader ersätts av cirka 100-200; css/style.css 6 725 rader krymper till cirka 1 500-2 000. spel.html, affisch-a.html (+ js/css/data) och 22 lektionsturer ur data/turer är lärarflödet som faller bort (kräver beslut).
- **tester:** 121 av 311 testfiler importerar raderad kod och skrivs om eller tas bort; tests/webblasare.mjs (32 921 rader, 558 kontroller) skrivs i praktiken om: min sökordsklassning ger att över 400 av 558 kontroller drivs via tidsreglage, fokus, meny, tur eller lager.
- **text:** Cirka 2 151 gränssnittsnycklar i data/ui/sv.json (2 231 i övriga) blir till största delen döda; ta bort dem i samma PR så att antalet oöversatta inte ökar.

### Arkitekturbeslut som inte är fattade

- Produktens kärna byter från verktyg ('dra i tiden och se') till spel (gissa, poäng). 'Nya funktioner, ändrat utseende och allt som kräver beslut' är beslut-krävs enligt CLAUDE.md.
  - Kräver: Rikards beslut + beslutsfil i docs/beslut/. Hänger ihop med produktinriktningen 2026-11-08 (punkt 1: inspiration från spel; punkt 12: källkritik lärs ut aktivt) som talar för, men inget av dem säger att tidsaxeln ska bort.
- CLAUDE.md punkt 3 'Ett tidsläge styr allt, Timeline äger tiden'. Rekommendation: behåll store.year (js/state.js har 0 DOM-anrop, js/timeline.js har 38) som ensam källa; gissningsreglaget är en inmatning, och först vid facit sätts året så att lager lyssnar. Då bryts inte principen, bara Timelines DOM-del (1 308 rader) tas bort.
  - Kräver: Beslutsfil som säger att tidsläget lever kvar utan reglage; CLAUDE.md-punkt 3 och docs/referens/arkitektur-beslut.md (reglage, intervall, fokusläge) skrivs om: bara DasKrokodil ändrar CLAUDE.md. Skulle spelet i stället äga ett eget tillstånd vid sidan av året är det ett brott mot punkt 3 och kräver Rikards ok.
- CLAUDE.md punkt 4 (ekvirektangulär rendering). Prototypens 2D-per-pixel-glob bryter mot punkt 4 (ritar inte på baseCanvas/overlayCanvas och lägger dem på sfären) och får inte skeppas. Dimman byggs som lager som ritar på overlayCanvas.
  - Kräver: Inget nytt beslut om klotet behålls i three.js. Skeppas prototypens 2D-glob: Rikards ok och ändring av punkt 4 och 6.
- CLAUDE.md punkt 5: fem lagertyper. Dimma/moln är en ny sorts overlay (ritas över hela klotet, inte punkt/linje/område/bild/tur). Kan klassas som bildlager med dynamisk källa, annars sjätte typ.
  - Kräver: Beslutsfil som anger hur dimman passar lagergränssnittet (update/drawOverlay, registry.js) och lageskontraktets test (#1251). Sjätte typ = CLAUDE.md-ändring, Rikards ok.
- Datamodell: banor som täcker alla händelser (teman.json får regel eller kategoriurval, sources, review), nytt data/spel.json (poäng, bredder, marginaler), eventuell källskugga i data/genererat.
  - Kräver: 'Ändrad datamodell' kräver DasKrokodils ok: beslutsfil + schemas/teman.schema.json + docs/datamodell.md. Spelmarginalerna är spelregler och märks som det (källpolicy); banornas introtexter är ny text med källa, historikerbatch före release.
- Poäng och rött moln på mörka händelser (krig, epidemier, folkmord). 56 av 126 animationer har tragedy:true; temat Förintelsen har contentWarning (js/ui/content-warning.js, fältet är en nyckel, återanvändbart). Spärr ska vara data (contentWarning/tragedy), inte handlistad kod som i prototypen.
  - Kräver: Rikards beslut om ton och spärr. Animation + poäng på tragedy:true bör inte kombineras.
- Gamla länkar: 22 arkiverade länkar i tests/lankarkiv.json, lektionslänkar (m=lektion, r=lararen) som lärare kan ha delat, och delade #y=-länkar.
  - Kräver: Rikards beslut: bevara (nytt läge tar emot y/f/t och landar på närmaste motsvarighet, trasig länk går till startvyn utan fel enligt dagens regel) eller släpp. Beslutsfil och testarkivet skrivs om.
- Lärarflödet (21 lektioner, tour.js 1 191 rader, print-sheet, QR) har ingen plats i spelet. Skolan är 'bonus' (beslut 2026-11-08 punkt 3) men skolpiloten (beslut 2026-11-07) finns.
  - Kräver: Rikards beslut: frys, flytta till egen ingång eller släpp.
- Inget byggsteg (punkt 1): inget i konceptet kräver bundler. Skuggfilerna för sources.json följer dela_data.py-mönstret (genererat, incheckat) som redan används för händelser (data/genererat, 25 MB); scripts/build-site.sh kopierar bara.
  - Kräver: Ingen ny regel; en rad i beslutsfilen räcker. Not: 'ingen server' hålls; daglig bana ur UTC-datum kräver ingen backend.
- three.js 0.160.0 (punkt 6) och fysisk glob: oförändrade om klotet behålls. Fysisk glob är parkerad (beslut 2026-11-08 punkt 10), beslut 1 består.
  - Kräver: Inget.

### Prestanda (riskbedömning, inget mätt i webbläsare)

- **laddvikt:** Prototypen vid start 2,73 MB (UPPMÄTT av formgivaren, okomprimerat). Med three.js på startvägen (vendor 670 681 byte rått, 166 748 gzip -9, UPPMÄTT här) blir start cirka 3,4 MB rått och cirka 0,9 MB gzip (BERÄKNAT från formgivarens 0,7 MB gzip + 0,17). Första källvisning +3,45 MB rått / 0,68 MB gzip (UPPMÄTT filstorlek) tills sources.json delats; Hastings 6,88 MB uppmätt i prototypen. Dagens app 12,2 MB (fas 1).
- **bildfrekvens_telefon:** RISKBEDÖMNING, ej mätt (programvaru-GL i molnet). Prototypens egen glob loopar 90 000-210 000 pixlar i JS varje bildruta (spel.js renderGlobe, N*N med atan2/asin per pixel): sämre än three.js-sfär på svag telefon (GISSAT). Bygget på three.js-klotet tar bort den slingan. Kvarvarande: dimman ritas bara vid svar (inte per bildruta), pulserande moln ska hållas av under prefers-reduced-motion. texture-size.js ger redan 2048 bred canvas på telefon och svaga enheter (läst i koden).
- **minne:** Två 4096x2048-canvaser vid dator, 2048 på telefon (texture-size.js). Dimman som egen lågupplöst canvas (1024x512 som i prototypen) och en drawImage per ändring.
- **positivt:** Fas 1 fann 51 s blockerad huvudtråd i layers/area-style.js; den koden ligger i de lager som raderas. Ett spel som ritar ett par prickar och en dimma har färre lager än dagens 22.

### Tester

Webbläsartestet bevisar inte spelglädje, poängbalans eller telefonprestanda. Går sönder: 121 av 311 testfiler (UPPMÄTT), tests/webblasare.mjs i princip helt (558 kontroller), 27 CI-jobb i tests/jobb.json och scripts/kontrolltackning.mjs som bevisar att varje kontroll ligger i exakt ett jobb, tests/lankarkiv.json (22 länkar), farger/css-variabler (delvis). Överlever: regel- och datatester (cirka 190 filer). Nytt behövs: regelfunktioner för poäng (enhetstest), banor täcker alla speltbara händelser, varje kort har minst en källa före visning, ingen sidoscroll på 320/400/liggande, pekytor, fokusfälla.

### Översättning

Fem språk krävs i samma PR. Prototypen är bara svenska (cirka 60 nya strängar enligt formgivaren). Händelsetexter finns redan på en/de/es/fr via data/genererat/handelser-*.{lang}.json, så kortinnehållet följer med. Nytt: banornas namn och intron (8-9 x4), spelets etiketter (Säker/Ungefär/Vet knappt), poängtexter, tidsskalans uttryck per språk (fmtYear är svenskt hårdkodat i prototypen: 'f.Kr.', 'miljoner år sedan' måste in i data/ui), du-form för elever men artigt tilltal i övrigt. Ordlistan docs/ordlista-oversattning.md behöver 'dimma', 'bana', 'säkerhet'.

### Fysisk glob

Bättre än vad prototypen visar: om dimman är ett lager på samma ekvirektangulära canvas kan en fysisk globskärm visa den platta bilden (beslut 4 hålls). Dimma och moln blir ljus och mörker på skärmen. Gissning på separat enhet. Parkerat enligt beslut 2026-11-08. 2D-ortografiska prototypen går inte att skicka till en globskärm.

### Reversibilitet

God om man bygger på en separat ingång (mönstret spel.html + PROVLAGE/?prova= i js/prova.js, beslut 2026-12-23) och först efter godkänt speltest byter index.html. Data-etappen (skuggfiler, täckande banor) är ren tillägg och går att rulla tillbaka genom att ta bort filerna. Avvecklingen görs sist, i egna PR, med git-tagg på sista versionen med gamla appen. Gamla appen kan under en release ligga på /gammal/ (antagande, ej provat med Cloudflare Pages).

### Figurer och animationer

- **passar:** Bra: klotet i three.js behålls och är scenen. 126 animationer (data/animationer/ 126 filer, 772 kB, 126 animation-poster i moments.json) och 58 figurfiler passar som belöning efter facit: 'du gissade 1919, se vad som hände'. Alla animationer har källa och noter i sin track-fil, så källkravet håller. Animationen får aldrig synas före svaret (texterna avslöjar år).
- **kostnad:** 3-5 dagar för adaptern (9 app-medlemmar), layout via region-frame, ögonblickslagret (layers/moments.js) och strängar. Ligger kvar bakom ?prova=animationer tills DasKrokodil öppnar dem; i dag visas de aldrig för besökare.
- **risker:** 56 av 126 animationer är tragedy:true: poäng + animation av en katastrof är en tonfråga. Mobil: 3D-scener ovanpå klotet är inte mätta på telefon (ej provat).
- **frysa_alternativ:** Om etapp 3 skärs bort: lämna figurer/animationer orörda i repot och ogenomförda i spelet; inget i spelet importerar dem.

### Etapper (högst fem)

1. **Data före gränssnitt** (11-16 d). Källskuggor per period (master sources.json kvar), 8-9 täckande banor med källa och historikerbatch, data/spel.json + schema + regelfunktioner med enhetstest. Beslutsfiler för teman-schemat och spelreglerna. Tillbaka: Rena tillägg; gamla appen orörd; ta bort filerna.
2. **Spelet i en dev-ingång** (8-11 d). Ny ingång och js/spel/ (mönstret spel.html + PROVLAGE): tillstånd, adress, Tillbaka, gamla-länkar-mappning, klotet med dimmelager, start, bana, kort, facit, slut, läsvy, sök. Svenska. Tillbaka: Ta bort ingången; inget i produktion berört.
3. **Fullborda** (8-11 d). Samtidighet, källdialog, figurer/animationer i facit, fem språk, tillgänglighet, nya webbläsarkontroller i egna CI-jobb vid sidan av de gamla. Tillbaka: Som steg 2.
4. **Granskning och omkoppling** (2-3 d). Batchgranskning (historiker, ux-tillgänglighet, översättning), DasKrokodils speltest, byte av index.html, omdirigering av gamla länkar, gammal app kvar under tagg eller /gammal/ en release. Tillbaka: Byt tillbaka index.html (en fil) eller git revert.
5. **Avveckling** (3-5 d). Radera cirka 166 js-filer, gamla tester, döda gränssnittsnycklar, style.css-rester; stäm av docs, README, CLAUDE.md-förslag och beslut. Separata PR per område för att hålla filkrockar små. Tillbaka: git revert, taggen från steg 4.

### Filkrockar mellan parallella PR

Gemensamma filer som flera PR rör: index.html, js/main.js, css/style.css, data/ui/*.json (fem filer), data/teman.json, data/oversattning.json, docs/tackningsrapport.md. En separat ingång och egna filer (js/spel/*, css/spel-*.css, data/ui-spel) i steg 2-3 minskar krocken; steg 5 bör ske när inga andra PR är öppna mot de filerna. Dela data/ui-strängar i en egen fil per språk för spelet vore enklast men är en ändring av i18n-laddningen (GISSAT).

### Betyg

3 av 5. Tekniskt närmast dagens arkitektur: klotet, three.js, lagergränssnittet och året kan behållas, och figurer och animationer får en naturlig plats. Det som drar ned är innehåll och regler, inte kod: täckande banor med källor, poängbalans och ton på mörka händelser, samt att produktens 'dra i tiden' försvinner. 4 om klotet i three.js behålls och DasKrokodil godkänner ton och poäng; 2 om prototypens 2D-glob skulle skeppas (bryter beslut 4 och är oprovad på telefon).

---

## Berättaren (tidskrift) (p5-berattaren) - byggbarhetsbetyg 2 av 5

**Dagar:** 30-45 agentdagar (GISSAT) utan 3D-visare. Med en lat 'Se på klotet'-visare som behåller figurer/animationer: +6-10. Prototypens egen siffra 12-20 utelämnar avveckling, länkar, ljust tema med kontrasttester, översättning av omskrivna teman och att ett läsflöde behöver täckande teman.

| Del | Dagar |
|---|---|
| Nummergenerering: nytt läge i tools/dela_data.py (397 rader) som skriver en fil per tema med poster, källposter och bilddimensioner; bildernas width/height saknas i datan (0 av 1 609 händelsebilder har mått, UPPMÄTT), annars hoppar sidan (formgivarens mätning 27 444 till 33 552 px) | 2-3 |
| Täckande teman (8-15) så att allt nås, kapitelfält i teman.json, omskrivna inledningar (20 av 22 har hänvisningar till kartlager som inte finns), källa per tema, historikerbatch | 6-10 |
| Samtidighetsurval: formgivarens egen regel (min 1 500 km, max 2 per kategori, fönster tills sex) som ren funktion med test i js/samtidighet.js (159 rader finns) och historikerprövning | 3-4 |
| Router och adress: hash-rutter (#/l/<tema>, #/u/<id>) vid sidan av eller i stället för dagens #y=...-format; Tillbaka och scrollåterställning; mappning av gamla länkar | 2-3 |
| Läsvy, omslag, uppslag med parallella spår och tidsstaplar, sök, byta nummer, källrad per kort, innehållsförvarning, 400/320/267 px, tangentbord, långa teman (Politisk historia 149 kort) utan trög DOM | 4-6 |
| Frimärksgloben (2D, 44 px mobil): en ritväg till bredvid de två befintliga; bör läsa samma ekvirektangulära källa | 1-2 |
| Ljust papper som nytt tema: nytt variabelset, kontrastberäkning (tests/farger.test.mjs, farg-berakning.mjs, css-variabler.test.mjs skrivs om), typsnitt oförändrade | 3-4 |
| Översättning: cirka 80-120 nya strängar x4, 22+ omskrivna teman x4, ordlista | 3-4 |
| Tester: 558 webbläsarkontroller ersätts av cirka 50-80 nya; 186 av 311 testfiler skrivs om eller raderas | 3-5 |
| Avveckling av three.js-vägen och gammal kod, docs, README, beslut, CLAUDE.md-förslag | 3-4 |

### Återanvänds

- **art:** UPPMÄTT = räknat ur wt; urvalet av återvunna filer är min bedömning.
- **js_core:** Cirka 16 filer, 2 809 rader (4,6 % av 60 850): model.js, i18n.js, search-index.js, place-search.js, samtidighet.js, date-events.js, area-kind.js, lander.js, kallkritik.js, content-warning.js, bildtext.js, status.js m.fl.
- **data:** Allt i data/ (4 366 händelser, 106 funfacts, 22 teman, sources.json, land.json 751 kB, ui x5, översättningsfiler), tools/dela_data.py, översättningskedjan, fonts/, färgvariablernas namn.
- **css:** Typsnitt, mässingsaccent som variabel; resten skrivs om (cirka 129 rader i prototypen mot 6 725 i dag).
- **tester:** Regel- och datatester som inte rör raderad kod: cirka 125 av 311 testfiler (UPPMÄTT: 186 importerar raderad kod).

### Raderas

- **js:** Cirka 286 av 302 filer och cirka 58 000 av 60 850 rader (95 %): globe.js 960 + globe-detail, alla layers/ (5 374), alla controllers/ (4 603), focus/ (878), ui/ (15 908), timeline.js 1 308, main.js 1 559, figurer (13 220), animationer (4 362), jordens/rymd (3 392). three.js (vendor 672 kB) kan tas bort helt om inget 3D behålls.
- **html_css:** index.html 1 209 rader och css/style.css 6 725 rader ersätts av cirka 20 + 130 i prototypen (växer i verkligheten till kanske 800-1 200 CSS). spel.html, affisch-a.html, tur- och lektionsflödet (22 lektionsturer) faller bort.
- **tester:** 186 av 311 testfiler importerar raderad kod; tests/webblasare.mjs och 27 CI-jobb byts ut.
- **text:** Drygt 2 000 gränssnittsnycklar per språk dör; ska tas bort i samma PR.

### Arkitekturbeslut som inte är fattade

- Produkten byter från verktyg till tidskrift med slut. Ny funktion och ändrat utseende.
  - Kräver: Rikards beslut + beslutsfil.
- CLAUDE.md 'Utseende': mörkt observatorietema, 'avsiktligt bara mörkt'. Berättaren är ljust tryckt papper.
  - Kräver: Rikards beslut + ändring av CLAUDE.md-avsnittet Utseende och beslutsfil. Färgtesterna skrivs om.
- CLAUDE.md punkt 3 (Timeline äger tiden, ett tidsläge styr allt). Det finns ingen fri tid, ingen Timeline och inget tidsintervall; årtalet i toppen är bara en avläsning av läsplatsen. Principen finns inte längre.
  - Kräver: Rikards beslut: punkt 3 tas bort eller skrivs om till 'läsordningen styr'. CLAUDE.md-ändring, docs/arkitektur.md avsnitten om reglage, intervall och fokus faller.
- CLAUDE.md punkt 5 (lager som moduler, fem typer). js/layers/ raderas; den arkitekturen har inget kvar att styra.
  - Kräver: Rikards beslut: punkt 5 tas bort; lageskontraktets test (#1251) och registry.js försvinner.
- CLAUDE.md punkt 4 (ekvirektangulär rendering) och 6 (three.js). Frimärksgloben är en 2D-ritväg som sampler en ekvirektangulär mask men aldrig lägger den på en sfär; regionvyn #1641 är ett precedent som 'inte bryter mot' punkt 4. Utan three.js och utan Platt vy finns ingen konsument kvar av skälet bakom beslut 4 ('kan skickas till en fysisk globskärm').
  - Kräver: Rikards beslut: antingen formellt behålla punkt 4 som dataformat (baseCanvas byggs) eller släppa den. Tas three.js bort helt ändras punkt 6, vendor/, THIRD-PARTY-NOTICES och 'inga andra externa beroenden'-raden.
- Adressen: nytt hash-format (#/l/mat, #/u/<id>) mot dagens #y=&c=&f=&l=&k=&t=&s=&g=&j=&m=&r=&d=&ma=. js/url-state.js, RESERVED_HASH_FIELDS och 22 länkar i tests/lankarkiv.json. Lektionslänkar (m=lektion).
  - Kräver: Beslutsfil. Rikards beslut om gamla länkar bevaras (mappning y -> uppslag nära året, f=theme: -> nummer, t= -> närmast kapitel eller startsida) eller släpps.
- Datamodell: kapitelfält, täckande teman, omskrivna inledningar, bilddimensioner, nytt samtidighetsurval som redaktionell regel ('samtidigt' kan läsas som 'hänger ihop').
  - Kräver: Beslutsfil + schemas/teman.schema.json + datamodell.md; historikerbatch. Teman är redaktörens urval: ändrad datamodell kräver DasKrokodils ok.
- Inget byggsteg (punkt 1). Förbyggda per-nummer-filer följer dela_data.py-mönstret (genererade, incheckade; scripts/build-site.sh kopierar bara). Ingen bundler. Formgivaren skriver 'byggsteg' men menar förgenerering.
  - Kräver: Förtydligande rad i beslutsfilen; ingen ändring i punkt 1 så länge allt är incheckat.
- Lärarflödet och Quiz/Dagens fråga/Samtidighetsjakten: formgivaren säger 'egen avdelning, ej byggt'.
  - Kräver: Rikards beslut; skolan är bonus enligt 2026-11-08 men skolpilot och 21 lektioner finns.
- Källskuld: 20 av 22 teman har ingen egen källpost; konceptet synliggör det öppet men löser det inte. Samtidighetsstaplar kan överdriva (ullhårsmammutens 2999 f.Kr. är en visningsgräns, inte en källuppgift).
  - Kräver: Källpolicyn gäller den som skriver: öppnade källor per tema, historikerbatch. Ingen beslutsfil men blockerar release.

### Prestanda (riskbedömning, inget mätt i webbläsare)

- **laddvikt:** Start 1,13 MB rått (UPPMÄTT av formgivaren; varav land.json 0,75 MB för ett 44-px-frimärke, 260 kB gzip -9 enligt UPPMÄTT filstorlek här). Konceptet laddar i prototypen appens råa data: Hastings 7,8 MB, ett tema 9,5 MB. Med förgenererade nummerfiler beräknar formgivaren 14 kB gzip för Mat och grödor (BERÄKNAT, ej mätt över nät) och med per-period-delad sources.json hamnar Hastings under 0,1 MB. Detta byggs i verkligheten: utan den delningen är konceptet tyngre än dagens startvikt vid första källa (3,45 MB / 0,68 MB gzip).
- **bildfrekvens_telefon:** RISKBEDÖMNING, ej mätt. Ingen WebGL alls, vilket är det lättaste för svaga telefoner (jämfört med p4 och dagens app; övriga koncept har jag inte läst). Frimärket ritar 44-240 px per pixel i JS; hålls litet. Skrollens risk är DOM-längd: Mat och grödor 42 skärmhöjder, Politisk historia 149 kort; bilder utan mått ger layoutskift (UPPMÄTT av formgivaren: +6 108 px). Kräver content-visibility eller etappvis laddning (GISSAT).
- **minne:** Inga 4096x2048-canvaser; bara ett 1024x512-maskfält i minnet. Sökindex över 4 366 händelser (handelser.json 1,6 MB rått, 344 kB gzip) parsas på telefon: ej mätt.

### Tester

Webbläsartestet bevisar inte läsbarhet i längden, att samtidighetsurvalet är rimligt eller telefonprestanda; skärmläsare är inte prövad. Går sönder: 186 av 311 testfiler (UPPMÄTT), tests/webblasare.mjs (558 kontroller) och alla 27 CI-jobb i tests/jobb.json, texture-size, base-map, area-*, layer-*, alla controller-, focus- och ui-tester, lankarkiv.json, färg-/kontrasttesterna. Överlever: data-, översättnings- och regeltester (cirka 125). Nytt behövs: nummer täcker alla händelser (annars 79 % bakom sök), varje kort har källa, inga kartlagerhänvisningar kvar i texter, bilddimensioner finns, ingen sidoscroll vid 267/320/400/liggande, pekytor 44 px, kontrast i det ljusa temat (prototypen: bläck på papper 14,2:1 beräknat), router-test med gamla länkar.

### Översättning

Fem språk i samma PR. Prototypen är bara svenska; formgivaren listar språkbyte som obyggt. Mest text av de två koncepten: 22 teman omskrivna (inledningar utan kartlagerhänvisningar) + 8-15 nya teman, kapitelrubriker, innehållsförteckningar, samtidighetsrubriker, 'Slut på numret', förvarningar, cirka 80-120 gränssnittssträngar. Händelsetexter finns redan på alla fem. Tilltal enligt beslut 2026-11-08 (artigt utom åk F-6). Årsformatet ('f.Kr.', 'e.Kr.', 'milj. år sedan') är svenskt hårdkodat i prototypen och måste in i data/ui.

### Fysisk glob

Formgivaren säger 'bättre än dagens sajt' (kassett: ett tema, början och slut, en ratt). Som idé håller det, men utan sfär-ritning och Platt vy finns ingen färdig ekvirektangulär utbild kvar att skicka till en globskärm; frimärket följer läsningen, men den fysiska globen blir 'berättelsespelare', inte kartverktyg. Parkerat (beslut 2026-11-08 punkt 10). Läsflöde på skärm bredvid globen är det som behövs; den delen är lättare här än i p4.

### Reversibilitet

Svagare än p4: konceptet tar bort tre av sex principer och mörka temat, och avvecklingen är 95 % av js. Går att bygga som egen ingång (nummer.html, PROVLAGE) med gammal app orörd och först byta när ägaren valt; data-etappen (täckande teman, nummerfiler) är ren tillägg. Men efter steg 5 är återgång en git revert av en mycket stor ändring (cirka 58 000 raderade rader) och en ångrad three.js-borttagning kräver ny vendor-sync.

### Figurer och animationer

- **passar:** Passar dåligt. Globen är ett 44-px-frimärke, 126 animationer och 58 figurfiler (50 importerar THREE) ritar 3D-objekt på ett klot (beslut 4) och styr kameran (narbild, globeFrame); det finns ingen scen. Tas bort med globen om inget görs.
- **alternativ:** Lat 'Se på klotet' i uppslaget som laddar three.js och js/animationer.js med dynamisk import först vid tryck (three.js hamnar då inte på startvägen). Kräver ett mini-klot i en ruta och ett app-gränssnitt (refresh, select, jumpBack, flatMap, liftAnimation ...). 6-10 dagar (GISSAT) och behåller beslut 6 samt delar av 4 och 5. 56 av 126 animationer är tragedy:true, vilket ändå passar tidskriftens ton bättre än poäng.
- **frysa_alternativ:** Lämna figurer och animationer oanvända i repot utan att ta bort dem tills DasKrokodil valt; i så fall publiceras inte data/animationer/ (772 kB) av bygget.

### Etapper (högst fem)

1. **Data och regler före gränssnitt** (12-18 d). Täckande teman med kapitel, källa och omskrivna inledningar x5 språk, samtidighetsurval som ren funktion med test, nummerfiler via dela_data.py, bilddimensioner, sources.json som skugga. Beslutsfiler för teman-schemat och urvalsregeln. Tillbaka: Tillägg; gamla appen orörd.
2. **Läsaren i en dev-ingång** (9-12 d). Egen ingång (nummer.html + js/nummer/*, PROVLAGE), hash-router, omslag, läsvy, uppslag, sök, byta nummer, 2D-frimärke, ljust tema som variabelset. Svenska. Tillbaka: Ta bort ingången. Kräver att Rikard godkänt ljust tema och att principerna 3/5 släpps innan start.
3. **Fullborda och testa** (5-7 (+6-10 för 3D) d). Fem språk, tillgänglighet, nya webbläsarkontroller i egna CI-jobb, kontrastprov, laddning av långa teman, valfri lat 3D-visare. Tillbaka: Som steg 2.
4. **Omkoppling** (1-2 d). Granskning (historiker, ux-tillgänglighet, översättning), byt index.html, mappning av gamla länkar, gammal app kvar under tagg. Tillbaka: Byt tillbaka index.html.
5. **Avveckling** (3-5 d). Radera cirka 286 js-filer, three.js i vendor (om inget 3D behålls), gamla tester, gränssnittsnycklar; stäm av docs, README, THIRD-PARTY-NOTICES, CLAUDE.md-förslag. Separata PR per område. Tillbaka: git revert och taggen från steg 4.

### Filkrockar mellan parallella PR

Samma delade filer som p4 (index.html, main.js, style.css, data/ui/*.json, data/teman.json, data/oversattning.json, tackningsrapport.md) men i större mängd eftersom nästan alla 22 teman skrivs om och nya tillkommer i data/teman.json och data/ui: en enda fil som alla temaändringar rör. Teman och nummerfiler bör därför göras av en agent i taget eller delas i en fil per tema.

### Betyg

2 av 5. Tekniskt enkelt (statisk läsning, ingen WebGL, bäst startvikt och telefonrisk) men det kräver att tre av sex arkitekturprinciper, three.js och det mörka temat släpps, tar bort 95 % av js-koden och lämnar 126 animationer och 58 figurfiler utan scen. 4 om Rikard uttryckligen friger principerna 3, 5 och mörkt tema (då är det en enklare produkt att bygga); 2 om principerna ska stå kvar. Täckande teman är en förutsättning och kräver samma historikerarbete som p4.
