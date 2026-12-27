# Arkitekt: p8-scenen och p9-samtidighetsteatern (nyckel ark-p8-scenen)

Art: UPPMÄTT = räknat ur wt-kopian/prototypfilerna; RÄKNAT = aritmetik ur koden; SETT = sett i prototypernas skärmbilder; GISSAT/ANTAGANDE = ej körd. Ingen webbläsare, inget ändrat i repot.

## Sammanfattning

Båda koncepten bygger på samma kärna som redan finns och körs: scenkärnan är 107 js-filer, 21 088 rader (35 % av koden), och 126 animationer och 545 figurer återanvänds oförändrade; figur- och animationsserien kan därför fortsätta under bygget. Dagens kod som blir över är 195 js-filer / 39 762 rader, 144 av 246 enhetstester och alla 556 webbläsarkontroller. Min bedömning: p8 Scenen kan byggas på riktigt (betyg 3, cirka 33-45 dagar, varav 6-8 är radering) som en additiv ny ingång bakom ?prova=scenen med fyra reversibla etapper och en sista oåterkallelig. p9 Samtidighetsteatern är dyrare och osäkrare (betyg 2, cirka 37-53 dagar) och dess nya del, 2-4 samtidiga renderare, bör provas på en riktig telefon innan något annat byggs; den automatiska regissören kräver ett källpolicybeslut. Svaret på huvudfrågan ur arkitekturs synvinkel: ett tema kan inte vara det ENDA valet med dagens data, eftersom 414 av 590 scener (70 %) ligger i inget tema och 4 teman saknar scener; sök och Samtidigt blir andra vägar, eller så måste datan i teman.json byggas ut (kräver historiker och Rikards ok). Samtidighetsbilden är kuraterad i bara 28 par med scen i båda leden; resten är härlett ur årtal och kräver beslut om källpolicyn. Beslut som bara Rikard kan fatta innan något byggs: (1) att Timeline inte styr scenläget (CLAUDE.md punkt 3), (2) att provläge blir standard för animationer och figurer efter historikergranskning, (3) vad som händer med lärarläget, de 21 lektionerna och gamla elevlänkar, (4) källpolicy för härledd samtidighet, (5) vad besökaren ser för de 86,5 % av händelserna som saknar scen. Modellnivå och agent: Opus för beslutsfilerna, värdens utdragning ur animationer.js, och ev. Globe-ändring; Sonnet high för valruta, föreställning, tester och tillgänglighet; Sonnet medium för översättning och mekanisk radering; historiker och ux-tillganglighet i batch före release. Oprövat av mig: allt på riktig telefon, bildfrekvens, GPU-minne, Safari och Firefox, skärmläsare, gzip-storlek, om scener fungerar på 2048-textur, hur gamla länkar används i verkligheten, vilka js-filer spel.html och affisch-a.html delar med radering-kandidaterna.

## Gemensamma fakta (UPPMÄTT ur wt)

- **kodtrad_dagens_app:** 302 js-filer, 60 850 rader, 4,62 MB (UPPMÄTT ur wt/js). index.html 1 209 rader. css 6 894 rader.
- **scenkarnan_som_finns:** 107 js-filer, 21 088 rader, 2,19 MB: js/globe.js (960), js/model.js (1 144), js/animationer/ (36 filer, 3 889 rader, 342 KB, laddas per scentyp med import()), js/figurer*.js (66 filer, 13 220 rader, 1,62 MB), region-frame, i18n m.fl. Räknat som importträd från globe, model, figurer, region-frame, i18n och animationer/* (UPPMÄTT).
- **utanfor_scenkarnan:** 195 js-filer, 39 762 rader: js/ui 65 filer/15 908 rader, js/ 80 filer/12 999 rader (bl.a. timeline 1 308, main 1 559, jordens-*), js/layers 19/5 374, js/controllers 22/4 603, js/focus 9/878. Det är KANDIDATER till radering; jag har inte kontrollerat vilka som spel.html och affisch-a.html delar (UPPMÄTT räkning, ANTAGANDE om delning).
- **data_om_scener:** 590 av 4 366 händelser har en scen (animation eller figur, synlig granskning, med plats) = 13,5 %. 126 animationer (23 scentyper, median 25,5 s, 23 över 40 s, längst 61,5 s), 545 händelser med fältet figure (UPPMÄTT ur wt/data). Animationernas 641 steg och 126 bildtexter finns på alla fem språk i datan (UPPMÄTT).
- **teman_och_scener:** Av 590 scener ligger 414 (70 %) i INGET av de 22 teman; bara 906 av 4 366 händelser (20,8 %) ligger i något tema. Scener per tema: seder-och-ritualer 30, bildkonst 24, transport-kommunikation 22, teknik 19, byggnadsverk 16, krigare-och-vapen 13, sprak-skrift 13, himlen 7, scenkonst-och-film 6, politisk-historia 5, kvinnor 5, miljo 5, mat 5, musik 4, utbildning 4, mytologi 3, forintelsen 2, spel 1, personer 0, litteratur 0, filosofi 0, manniskoarter 0 (UPPMÄTT). Konsekvens: 'ett tema som enda val' räcker inte för att nå scenerna; sök och Samtidigt blir andra och tredje sätt att välja.
- **samtidighet_i_datan:** Av 106 Visste du?-poster har 28 två eller flera led som BÅDA har scen och 71 minst ett led med scen (UPPMÄTT). Det är hela det kuraterade, källbelagda samtidighetsmaterialet i bild. Allt utöver det är härlett ur årtal och plats (p8: ±25 år och över 2 500 km; p9: fönster 30-5 000 år efter tidsdjup och minst 1 500 km).
- **kallor_for_scener:** Källorna som scenerna behöver är 1 720 av 13 323 poster, 444 KB av 3,51 MB sources.json (UPPMÄTT). Båda prototyperna läser hela sources.json.
- **tester_dagens:** tests/webblasare.mjs: 32 921 rader, 556 check(), alla mot den byggda index.html, delade i tre CI-jobb via tests/jobb.json och scripts/kontrolltackning.mjs; åtta fler *.webblasare.mjs. 246 *.test.mjs: 144 importerar moduler utanför scenkärnan (skulle gå sönder eller raderas), 63 importerar bara kärnan (överlever), 39 importerar inga js-moduler (heuristik över importrader, grov). 48 python-tester rör data och verktyg (UPPMÄTT, utom att uppdelningen är grov).
- **ladd_och_cache:** _headers sätter Cache-Control: no-cache på /js/*, /css/*, /data/*: varje besök kontrollerar varje modul (107 filer i scenträdet) med villkorligt anrop. Prototypernas uppmätta laddvikt: p8 11,84 MB / 94 filer, p9 11,5 MB mobil och 16,4 MB dator / 97-98 filer (mätt av prototypens skapare, INTE omräknad av mig).
- **globe_per_ruta:** js/globe.js rad 114: varje Globe skapar en egen WebGLRenderer (antialias, pixelRatio upp till 2), rad 129-130 två ekvirektangulära canvaser (bas och överlägg) plus GlobeDetail med två till, och rad 185 en egen setAnimationLoop. Ingen hantering av webglcontextlost i globe.js (bara i himlaklot.js och compare.js). Texturbredd 4096 på dator, 2048 om canvasen är högst 760 px bred OCH högre än bred eller enheten är svag (rad 861-866). Räknat med 4 byte per pixel: 2 x 33,5 MB = 67 MB canvasminne per Globe på 4096, 2 x 8,4 MB = 17 MB på 2048, före GPU-kopior (RÄKNAT ur koden, inte mätt).

## p8-scenen (Scenen): betyg 3/5

Kärnan finns och körs (värd på 190 rader, 126/126 animationer och 464/464 figurer utan fel, UPPMÄTT av skaparen), arkitekturbesluten är få och hanterbara, och byggandet går att göra additivt och rulla tillbaka. Avdraget: produktändringen (ingen tid, inget lärarläge, 70 % av scenerna utanför teman, 86,5 % av händelserna utan scen) är större än koden, och bildfrekvens och figurkvalitet är oprövade.

### Kostnad: 33-45 arbetsdagar för en agent plus granskning (GISSAT). Utan radering 27-37; själva raderingen och rensningen 6-8. Konceptets egen siffra är 20-25; mina tillägg är scenindex och uppdelad figurinläsning (4-6), historik och länkar som egen del, och att raderingen är mer än att ta bort filer.

- Scenvärd för produktion: porta placeraLappar, regionram, paus/omspelning, minskad rörelse, städning av GPU-minne, kontextförlust (prototypens spelare.js är 192 rader och hade ett eget städfel). Extrahera ur js/animationer.js (473 rader) i stället för att kopiera, annars finns två värdar som glider isär: **4-5 d**
- Lätt Globe för scener: ingen GlobeDetail, inga markörer, 2048-textur, paus utanför bild, dispose: **2-3 d**
- Valruta (dialog) med sök (återanvänd search-index.js) och teman: **2-3 d**
- Föreställning: akter, autoavancering med paus som utgångsläge, en historikpost per akt, direktlänkar, temaintro och urvalsreservation: **4-5 d**
- Samtidigt: kuraterat par först (28 par med scen i båda leden), reservväg efter historikerbeslut, två scener på 400 px: **3-4 d**
- Källark och status (återanvänd källdata, ej prototypens egen lista): **2 d**
- Scenindex (genererad fil, 590 händelser + 1 720 källor + moments) med generator i tools/, schema, test; uppdelad inläsning av figurerna per familj med import() (nu en enda statisk import av 66 filer, 1,62 MB): **4-6 d**
- Språk: cirka 40 nya texter x 5 språk, tilltal, oversattning.py: **2-3 d**
- Tester: nytt webbläsartest som eget CI-jobb, kontrolltäckning, enhetstester för akt- och partnerurval, tillgänglighetskörning, provkörning på riktig telefon: **4-6 d**
- Radering, omdirigering av gamla länkar, docs/arkitektur.md, README, filstruktur, validate-site.py, build-site.sh, jobb.json: **6-8 d**

### Återvinns
Allt i scenkärnan oförändrat: js/globe.js, js/model.js, js/i18n.js, js/region-frame.js, js/animationer/* (36 filer), js/figurer*.js (66 filer, 13 220 rader), 126 animationer, 545 figurhändelser, alla data/*.json inklusive moments, funfacts, teman, sources, ui/*, typsnitt, three 0.160.0, färgvariablerna. Det betyder att den pågående figurserien (tolv omgångar, en pull request var) och animationsserien kan fortsätta orörda under bygget. Prototypens värd (190 + 237 rader) är en skiss, inte kod att slå ihop.

### Raderas
Kandidater: 195 js-filer / 39 762 rader (timeline, main, alla js/layers, js/controllers, js/focus, js/ui inklusive lektion, tur, sources, funfact, panel, layers). index.html (1 209 rader) och större delen av css/style.css (6 894 rader) ersätts av en sida på cirka 60 rader och en liten css (prototypen: 83 rader). 144 av 246 enhetstester och alla 556 webbläsarkontroller. Data som blir föräldralös men inte måste bort: data/turer (36 filer), uppdrag.json, vyer.json, quiz, resa, spel, affisch. Regeln 'antalet oöversatta texter får aldrig öka' gör att borttagna gränssnittsnycklar (2 151 sv) tas bort i alla fem språkfilerna samtidigt.

### Arkitekturbeslut som inte är fattade

- Punkt 3, 'ett år styr allt, Timeline äger tiden': scenläget har ingen Timeline; tiden är en händelse och en klocka inom en animation. Förslag: precisera som ett eget läge liknande jordens läge (domain), där Timeline inte är aktiv, hellre än att ta bort Timeline. Alternativ: behåll en liten tidsrad (konceptets egen mildare väg).
  - **Krav:** Beslutsfil i docs/beslut/ OCH ändring av CLAUDE.md (punkt 3) och docs/referens/arkitektur-beslut.md. Rikards ok krävs (CLAUDE.md: 'ändrad arkitektur utan DasKrokodils ok').
- Punkt 5, lager som moduler: scenläget går förbi lagerregistret (ingen update(state)/drawOverlay). Animationsscenerna har redan ett eget gränssnitt, skapa({globe, grupp, post, ...}) (docs/animationer.md). Förslag: beslutsfil som säger att scenvärden inte är ett lager och att registry.js är oförändrat.
  - **Krav:** Beslutsfil. CLAUDE.md-ändring bara om 'fem lagertyper' ska skrivas om. Rikards ok.
- Punkt 4, ekvirektangulär rendering: inte bruten (grundkartan ritas på en canvas, 3D-objekt ovanpå, fast kamera), men en Globe per scen gör att varje scen har egen 2048/4096-canvas. Beslut 390 (#4248) om texturstorlek behöver kompletteras med en regel för scener (förslag: alltid 2048, antagande att det räcker för en regionvy, ej provat).
  - **Krav:** Beslutsfil (tillägg till beslut 390). Rikards ok om CLAUDE.md-texten ändras; annars dirigenten.
- Provläge blir standard: beslut 2026-12-24 (animationer-ramverk-4739) säger 'DasKrokodil bedömer innan något går ur provläget'; js/prova-bygge.js och scripts/validate-site.py underkänner produktionsbygge med provlägen på. Alla 126 animationer och 464 stilla figurer (UPPMÄTT: 545 med figur, 464 utan animation) har inte genomgått batchgranskningen för release.
  - **Krav:** Rikards beslut. Därefter historiker-batch (fakta i 126 animationer, varsamhetsreglerna för katastrofer i #4739) och ux-tillganglighet. Beslutsfil.
- Länkar och bakåtkompatibilitet: gamla delade länkar använder #y=&c=&l=&t=&m=lektion m.fl. (js/url-state.js, med reserverade fält). Elevlänkar och lärarlänkar finns utskrivna och delade. Scenläget behöver nya fält (e, a, sam) reserverade i url-state.js och ett beslut om var gamla länkar landar.
  - **Krav:** Beslutsfil. Rikards beslut eftersom lektionsläget (21 lektioner, uppdrag, duk) försvinner i konceptet.
- Källpolicy för reservvägen i Samtidigt ('enligt årtalen i datan', ±25 år, över 2 500 km) är en härledd jämförelse utan kuraterad källa. Fun facts som jämför kräver källa för alla led (CLAUDE.md källpolicy 5). Förslag: reservvägen visas bara som 'två händelser med överlappande årtal i datan', med båda händelsernas källor, utan påstått samband; trösklarna ligger i data, inte i JS.
  - **Krav:** Rikards beslut (källpolicy) och historikerns granskning av regeln.
- Täckning: 414 av 590 scener ligger i inget tema. Antingen läggs de i teman (data/teman.json, kräver historiker och eventuellt nya teman, och nya kategorier/teman kräver Rikards ok) eller så är sök och Samtidigt de enda vägarna dit. Vad ser besökaren för de 86,5 % av händelserna som saknar scen? Prototypen visar en tom scen med namnskylt.
  - **Krav:** Rikards beslut (produkt och datamodell).
- Data skild från kod: prototypen har cirka 40 hårdkodade svenska texter (STATUS, 'Välj tema', 'Pausa', reservationsrader) och hårdkodade trösklar (HALL 4 500 ms, ±25 år, 2 500 km, START-tema). I produktion till data/ui/*.json x 5 och en liten data/scen.json.
  - **Krav:** Ingen beslutsfil; följer befintlig regel.

### Prestanda (riskbedömning)

- **laddvikt:** Prototypen mätt av skaparen: 11,84 MB / 94 filer (inte lägre än dagens 10,8-14,5 MB, eftersom loadAll() hämtar allt). Min uppskattning för ett scenindex (GISSAT): statiskt cirka 5-6 MB okomprimerat (js-träd 2,19 MB varav figurerna 1,62 MB, three 0,67, land 0,74, moments 0,73, källor 0,44, typsnitt 0,26, händelseindex för 590 poster ej mätt); cirka 4 MB om figurerna delas upp per familj med import(). Konceptets egen gissning 3-4 MB är rimlig men ej byggd. Gzip är inte mätt av någon.
- **startstrack:** no-cache på /js/ betyder att 107 moduler kontrolleras vid varje besök; importträdets djup avgör antalet serierade anrop (ANTAGANDE, ej mätt). figurer.js importerar statiskt alla 47 figurfiler, så 1,62 MB js tolkas även för en scen utan figur.
- **bildfrekvens_telefon:** Ej bedömd (programvaru-GL i molnet). Riskbedömning: en Globe på 2048-textur är lugn nog i princip; Samtidigt kör två renderare med var sin rAF-loop och två texturpar (2 x 17 MB canvasminne på 2048, 2 x 67 MB på 4096 om scenrutan är bredare än hög, t.ex. liggande telefon eller dator, RÄKNAT). Slagfälten har hundratals trupper (InstancedMesh används, 6 ställen i slagfalt.js). Cannae gav 6 bilder/s i en tidigare mätning enligt p9 (ej verifierad av mig). Ingen kontexthantering vid förlust. Måste provas på en riktig, svag telefon före beslut; webbläsartestet kan inte avgöra det.
- **minne:** Städning vid scenbyte är ett riskställe (prototypens eget fel i materialstädning). Kräver test som byter 50 scener i följd och kontrollerar att antalet geometrier/texturer inte växer (kan göras i Chromium, siffran går att mäta även med programvaru-GL).

### Tester
Det webbläsartest som finns (556 kontroller mot index.html) går inte att behålla: det mesta testar tidslinje, lager, menyer, fokus, lektion. Ett nytt test för scenläget bevisar: sidan laddar utan konsolfel, ingen sidoscroll på 400 px, tangentbordsordning, fokusfälla i dialog, att varje scentyp startar och slutar, att källor syns inom ett tryck (prototypen mätte 3 tryck). Det bevisar INTE: bildfrekvens, GPU-minne, hur figurerna ser ut (126/126 animationer och 464/464 figurer 'kördes utan fel', men bara cirka ett tiotal är sedda), riktig mobil, Safari/Firefox, skärmläsare. Kontrolltäckningsskriptet och tests/jobb.json måste skrivas om eller få ett nytt jobb. Enhetstester för akturval, partnerurval och URL-schema blir nya; 31 animation-*-tester och figurtester överlever.

### Översättning
Prototypen är bara svensk. Cirka 40 nya texter x 4 språk (prototypens uppskattning, stämmer med de hårdkodade raderna jag läste) plus temaintron (finns redan på alla fem språk i data/teman.json, UPPMÄTT för tema 1) och reservationsraderna. Animationernas steg (641) och bildtexter (126) är redan på fem språk. Tilltal: du-form för elever upp till 13 år, annars artigt tilltal (beslut 2026-11-08); lärarläget försvinner så du-fallet minskar. Räkna 2-3 dagar inklusive tools/oversattning.py och data/oversattning.json.

### Fysisk glob
Passar bra tekniskt: scenvärden är en ren funktion av (händelse, tid), och tillståndet är bara (tema, akt, partner). Det går att köra på en skärm vid globens fot och driva från en fysisk 'vrid till plats'-sensor. Textmängden och Källor hör till en mobil via QR. Beroendet av WebGL i webbläsare kvarstår.

### Reversibilitet
Hög till och med etapp 4: allt byggs som ny ingång (scen.html eller ?prova=scenen via befintliga js/prova.js) i nya filer under js/scen/ utan att den gamla appen rörs; den enda delade ändringen är att värden extraheras ur animationer.js. Etapp 5 (radering) är den enda svåra att ångra (git revert går men testerna och dokumenten har då ruttnat). Parallella pull requests: nya filer krockar inte; delade filer är data/ui/*.json (5 st), docs/arkitektur.md, README.md, CLAUDE.md, tests/jobb.json. Under etapp 5 behövs en frysperiod för js/ui, js/layers, js/controllers och tests/webblasare.mjs (32 921 rader, krockar nästan säkert).

### Etapper

- 1. Beslut och skelett (8-10 d): beslutsfil (läge utan Timeline, scen är inte ett lager, provläge ?prova=scenen, URL-fält reserverade); scen.html med en scen, värden utdragen ur animationer.js, lätt Globe på 2048, scenindex med generator, Källor ett tryck, fem språk för de första texterna. Inget i den gamla appen ändras utom utdraget.
- 2. Valruta och föreställning (8-10 d): dialog med sök och teman, akter, paus som utgångsläge, historikpost per akt, direktlänkar, temaintro och urvalsreservation, tangentbord och fokusfälla.
- 3. Samtidigt och laddvikt (6-8 d): kuraterat par först, två scener på 400 px, reservväg bara efter historikerbeslut, uppdelad figurinläsning, minnesprov med 50 scenbyten.
- 4. Granskning och provkörning (3-5 d): historiker-batch för 126 animationer, ux-tillganglighet, översättningspass, nytt webbläsartest som eget jobb, körning på Rikards och en svag telefon. Här väljer Rikard om scenen blir startsida. Stopp möjligt här utan skada.
- 5. Radering (6-8 d, frysperiod): omdirigering av gamla länkar, bort med 195 filer och 144 tester, dokument och filstruktur. Görs först när Rikard har sagt ja till att lärarläget, tidslinjen och utforskandet försvinner.

### Figurer och animationer
Behålls till 100 % och blir produkten. Alla 126 animationer och 545 figurer återanvänds oförändrade (modulerna rörs inte) och nås via en värd. Det som saknas: (1) release-granskning (de ligger bakom ?prova= i dag), (2) animationernas längd (median 25,5 s, 23 över 40 s) mot en föreställning som går av sig själv, (3) figurernas utseende: jag har sett tre figurer och två djur/byggnader i prototypens bilder (mammuten och pyramiden på 400 px är läsliga men stela, SETT i p8-scenen-samtidigt-mobil.png); skaparen kallar krigarna manekänger. 'Mer människolika och levande' är enligt konceptet 8-15 dagar konstnärligt arbete (GISSAT) utöver bygget och bör inte ligga på den kritiska vägen. Täckningen är 13,5 %; teman utan scener (personer, litteratur, filosofi, människoarter) får ingen föreställning.

## p9-samtidighetsteatern (Samtidighetsteatern): betyg 2/5

Samma byggstenar som p8 men fler olösta delar: renderarbudget för 2-4 kontexter, en automatisk regissör som skapar härledda samband (källpolicy), 190 px breda rutor på 400 px, en 'Mer'-sida som inte finns och tre ark utan fokusfälla. Dyrare (37-53 mot 33-45 dagar) och osäkrare. Idén är starkast när den är kuraterad, och då är den i praktiken p8:s Samtidigt-läge.

### Kostnad: 37-53 arbetsdagar för en agent plus granskning (GISSAT). Utan radering 31-45. Konceptets egen siffra är 15-25; skillnaden är mest renderarbudgeten (3-8), att menyn 'Mer' inte är designad, regissörens granskning och att tre ark saknar fokusfälla, historik och språk.

- Scenregissör (akter ur tema och Visste du?, automatiskt urval) som ren, testad modul, med regeln i data och historikergranskad: **4-5 d**
- Rutvärd för två till fyra rutor, stödglob och layouter på 400 px, 760 px och dator (på 400 px blir en ruta cirka 190 px bred, SETT i p9-samtidighetsteatern-start-mobil.png): **5-6 d**
- Renderarbudget: antingen tak på två rutor på mobil, 2048-textur, paus utanför bild och en aktiv Globe åt gången (2-3 d), eller delad renderare med flera vyer (scissor) som kräver omskrivning av js/globe.js, 960 rader som ägs av alla lager (5-8 d): **3-8 d**
- Tema, Sök, Spela, Scen-reglage, Källor: dialoger med fokusfälla, historik (Tillbaka lämnar i dag sidan), reglage på minst 44 px (prototypens är 30 px): **4-5 d**
- Källark per ruta och regelrad: **2 d**
- Sidan 'Mer' för Hjälp, Lärare, Inställningar, Integritet, Förslag, Om, Citat, Dela, Stöd (ej designad i prototypen, 19 menyposter i dag): **1-2 d**
- Scenindex + uppdelad figurinläsning (som p8): **4-6 d**
- Språk: prototypens egna texter, regissörens genererade rad ('Händelserna börjar inom N år av varandra') med tal och tilltal på fyra språk, 3 ark: **3-4 d**
- Tester: flera WebGL-kontexter i CI är bräckligt (programvaru-GL), nytt jobb, tillgänglighet, urvalstester: **5-7 d**
- Radering och omdirigering (som p8, dessutom hela tidslinjen): **6-8 d**

### Återvinns
Som p8: scenkärnan (107 filer, 21 088 rader, 2,19 MB) och all data oförändrade. Därtill återanvänds prototypens regissörslogik delvis (cirka 120 av teater.js 370 rader är urval och akter), men den måste skrivas om till en ren, testbar modul med trösklar i data.

### Raderas
Samma kandidater som p8 (195 filer / 39 762 rader, 144 av 246 enhetstester, alla 556 webbläsarkontroller, index.html, större delen av style.css). Skillnad: tidslinjens 'Hoppa till år' och alla steg försvinner helt (p8 behåller åtminstone året som text); lagermenyn, förval, turer och lektioner försvinner lika.

### Arkitekturbeslut som inte är fattade

- Samma som p8 för punkt 3 (ingen Timeline; här ersätts tiden av ett årsspann per scen och ett Scen-reglage), punkt 5 (lager förbigås), provläge till standard, länkar och lärarläge.
  - **Krav:** Beslutsfil + CLAUDE.md (punkt 3) + Rikards ok, som p8.
- Punkt 4 och 6, renderingsbudget: 2-4 samtidiga WebGL-renderare per vy är ett nytt mönster. Beslutet om vilken väg (tak på rutor + paus utanför bild, eller delad renderare i js/globe.js) påverkar Globe, som alla lager bygger på. three.js-versionen är oförändrad.
  - **Krav:** Beslutsfil (arkitektur). Rikards ok om Globe skrivs om. Webbläsarnas gräns för antal aktiva kontexter ej kontrollerad av mig (ANTAGANDE: 8-16 beroende på webbläsare), så budgeten måste provas på riktig enhet.
- Den automatiska regissören producerar härledda sambandsrutor på skärmen (prototypens eget exempel: Isandlwana bredvid kakaoplantering). Det är en ny sorts uppgift utan kuraterad källa och går emot andan i källpolicy 5 (jämförelser kräver källa för alla led) även om regeln står öppen. Förslag: bara kuraterade Visste du?-poster ger 'samtidigt'-scener (28 par har scen i båda leden, 71 i minst ett led; UPPMÄTT), övrigt är en ren tidsordning utan ihopparning.
  - **Krav:** Rikards beslut (källpolicy). Historikern granskar urvalet.
- Tema som enda val med 'Samtidigt: utvalda' som hemvy är i praktiken ett 23:e tema utan intro och urvalsreservation. Nya teman kräver Rikards ok. Dessutom ligger 70 % av scenerna utanför teman; regissören fyller ut över temagränser så att temat inte längre är en avgränsad mängd (Mat: 30 händelser, 5 med scen, UPPMÄTT).
  - **Krav:** Rikards beslut (datamodell/teman).
- Ny sida 'Mer' (menyposter), språkväxling och tilltal ej designat.
  - **Krav:** Designbeslut av Rikard efter bildark; ingen arkitekturändring.
- Data skild från kod: regissörens fönster (30-5 000 år, 1 500 km, 3,5 s) och texter hårdkodade i teater.js.
  - **Krav:** Följer befintlig regel; ligger i data/ui och data/scen.json.

### Prestanda (riskbedömning)

- **laddvikt:** Mätt av skaparen: 11,5 MB mobil och 16,4 MB dator, 97-98 filer (dator hämtar dessutom land-10m.json 4,9 MB när en ruta zoomar in). Alltså sämre än p8 på dator. Samma förbättringsväg som p8 (scenindex, uppdelade figurer) ger GISSAT 4-6 MB.
- **startstrack:** Som p8, plus att 2-4 rutor laddar varsin scenmodul och varsitt spår (data/animationer/*.json) samtidigt.
- **bildfrekvens_telefon:** Störst risk i hela uppsättningen. Fem renderare (fyra rutor + stödglob) med var sin rAF-loop på en telefon; på 4096-textur 5 x 67 MB = 335 MB canvasminne enbart på dator (RÄKNAT; rutorna på mobil får 2048 enligt Globe:s regel, men liggande telefon och surfplatta räknas som 'inte mobil' och får 4096). Prototypens skapare bedömer inte bildfrekvens (programvaru-GL) och nämner 6 bilder/s för Cannae i en tidigare mätning. Ingen kontextförlusthantering i globe.js. Min bedömning: kräver riktig enhet och sannolikt tak på två rutor på mobil, annars risk för krasch (GISSAT).
- **minne:** Fem Globes x (bas + överlägg + GlobeDetail) och fyra scenmoduler samtidigt; städning vid akt-byte måste vara perfekt, annars växer minnet för varje akt i ett tema på 21 akter.

### Tester
Som p8, men svårare: flera kontexter går inte att prova meningsfullt i CI med programvaru-GL, och 'rutorna ser rätt ut' går bara att avgöra med ögon. Bevisar: ingen sidoscroll på 400 px, tangentbordsordning (fem kontroller), tryckantal, att varje ruta startar. Bevisar inte: bildfrekvens, minne, hur fyra rutor läses på 400 px, Tillbaka-knappen (prototypen lämnar sidan), fokusfälla (saknas i alla tre ark, enligt skaparen), reduced-motion-vägen (kördes inte). Reglaget är 30 px högt på mobil, under 44 px-golvet. Samma 144 enhetstester och 556 kontroller faller bort.

### Översättning
Prototypen är svensk. Egna texter: tre ark, rutornas etiketter, regissörens genererade rad (tal och böjning på fem språk; svårare än fasta texter), Plats-etiketten, 'Illustration' och statusrader. Cirka 40-60 texter x 4 språk (GISSAT). Rutornas titlar och sammanfattningar följer händelsens egna språkversioner (genererade filer finns på fem språk). Räkna 3-4 dagar.

### Fysisk glob
Det bästa idémässigt: den fysiska globen blir stödkartan, skärmen visar rutor i färgerna A-D och globen lyser på platserna. Tekniskt kräver det en datakanal från scenen till globens belysning (ej designad, ej provad) och att tid bärs av skärmen. Samtidigt är det konceptet som mest förutsätter att samtidigheten är kuraterad, så att den fysiska globen inte pekar ut falska samband.

### Reversibilitet
Medel. Etapp 1-2 är additiva (ny ingång, nya filer). Men renderarbudgeten kan kräva ändring i js/globe.js, som den gamla appen delar; då är bygget inte längre fristående och en regression syns i båda. Mildras om Globe får ett valfritt 'lätt' läge i stället för omskrivning. Radering sist och enda svåra att ångra, som p8.

### Etapper

- 1. Beslut och skelett (8-10 d): beslutsfil (läge utan Timeline, regissörsregel enligt källpolicyn, renderarbudget), scenindex och utdragen värd, en ruta + Källor + Mer-sida i minimal form.
- 2. Två rutor och regissör (8-10 d): kuraterade par (28 med scen i båda leden) först, ren regissörsmodul med trösklar i data, 2048-textur, paus utanför bild, mobil max två rutor. Provkörning på en svag telefon här, före allt annat.
- 3. Tema, sök, Scen-reglage, historik och språk (10-12 d): dialoger med fokusfälla, 44 px-reglage, fem språk inklusive regissörens rad.
- 4. Tre till fyra rutor på dator (4-8 d), bara om etapp 2 visar att budgeten håller; annars stannar konceptet vid två rutor och blir i praktiken p8 med två scener som startvy.
- 5. Granskning (historiker, ux-tillganglighet, översättning), nytt webbläsartest, därefter radering i frysperiod (6-8 d), och Rikards val av startsida.

### Figurer och animationer
Behålls och är huvudmotivet, men belastar mer än i p8: fyra animationer eller figurer ska köras samtidigt, så minne och bildfrekvens avgör, och 'leksaksintrycket' syns oftare (skaparens egen bedömning, och jag instämmer efter att ha sett mammut och pyramid i p9-samtidighetsteatern-start-mobil.png: små och stilla på 190 px). 126 animationer och 545 figurer återanvänds oförändrade; samma release-granskning som p8. Många rutor blir 'Plats' (ring på kartan) när händelsen saknar figur (13,5 % täckning), vilket urvattnar konceptets bärande bild; Saknas-listan blir en förutsättning, inte en bonus. Mänskligare figurer och arbetsrörelser: konstnärligt arbete utanför koden (GISSAT 8-15 dagar för en liten uppsättning, enligt p8).
