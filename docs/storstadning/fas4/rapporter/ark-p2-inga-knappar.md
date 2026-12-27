# Arkitektens bedömning: p2-inga-knappar och p3-ingen-glob (Storstädningen fas 4)

Roll: arkitekt, ingen webbläsare. Underlag: konceptmapparna i f3, den rena kopian wt (importgraf, radräkning, git log i repot). **UPPMÄTT** = räknat av mig; **SETT** = läst i kod, inte körd; **GISSAT** = bedömning; **ej provat** anges. Prototypernas UX-mätningar är konceptens egna, inte mina. Inget i repot ändrat, inga issues eller PR.

## Sammanfattning

Ett tema i taget som enda val går att bygga utan att bryta något av de sex principerna om klotet behålls (p2) men kräver tre nya beslut även då: tid utan reglage (Timeline är DOM-bunden), gamla länkar och en heltäckande temamodell (22 teman täcker 20,8 %). Båda prototyperna importerar ingenting ur dagens kod och hårdkodar en egen samtidighetsdefinition som strider mot beslutet 2026-11-13; de bevisar UX, inte återanvändning. P2 (betyg 3): 31-44 dagar, 36-52 med figurer; klotets importkärna är ren (24 filer/6 147 rader), 266 av 302 js-filer kan raderas, figurer och animationer kan stanna för 5-8 dagar. P3 (betyg 4 som egen sida, 2 som ersättning): 20-28 dagar som extra sida, 26-38 som ersättning (konceptets egna 12-18 saknar region som data, samtidighetsregel, länkadapter, tillgänglighet och radering); raderar beslut 4, 5 och 6, figurer/animationer (17 582 rader) och riken, och passar bara som läge bredvid globen. Bägge kan byggas i reversibla etapper via egen ingång (spel.html-mönstret) eller dev-provläge innan något raderas; radering kräver frysning av parallella PR (style.css 335, tests/webblasare.mjs 904, data/ui/sv.json 345 commits sedan 1 dec). Obeaktat i båda: Skicka förslag, Integritet, Om källorna och språkväljaren försvinner med menyn.


## p2-inga-knappar (Globen är knappen): betyg 3/5

3 av 5. Klotkärnan är ren och går att återanvända (24 filer), data är orörd och etapperna är reversibla fram till steg 5. Betyget dras ned av att gestmotorn och upptäckbarheten är obeprövade på människor, att temaset är ett redaktionellt arbete som inte finns, att tre beslut (tid, länkar, samtidighet) måste fattas först, och att prototypen inte bevisar återanvändning av dagens kod.

### Kostnad (arbetsdagar, GISSAT)

GISSAT, grovt, en utvecklare som känner koden; allt utom redaktionellt arbete (historiker) och DasKrokodils test på riktiga telefoner. Konceptets egen siffra är 25-40 dagar (också gissad).

  - Huvudlös Timeline (dela timeline.js 1 308 rader i kärna + reglagevy), tillstånd/lägen förenklade, ny adressmodell + adapter för gamla länkar: 4-6 d
  - Gestmotor (axellås, fling, långt tryck, dubbeltryck, kanttryck, knip, tangentbordsmotsvarigheter) på riktiga fingrar: 4-6 d
  - Blad, remsa, spöke, källrad, aria-live, 400 px-golv, reducerad rörelse, sökikon + Om-länk (minimum): 5-6 d
  - Heltäckande temaset (kod: härledning + täckningstest 1-2 d; innehåll: 3-6 d med historiker, ej kod): 4-8 d
  - Samtidighet på långt tryck via js/samtidighet.js + funfacts (inte prototypens ±5 %): 2 d
  - Dela sources.json i genererade delfiler (tools/dela_data.py 397 rader, model.js loadSources, 30 filer i tools/tests/scripts nämner sources.json): 2-3 d
  - Mobilsökning (js/search-index.js 158 rader återanvänds, ny liten UI), språkval utan meny: 2-3 d
  - Översättning av nya strängar (5 språk), register i oversattning.json, pruning av döda nycklar: 2-3 d
  - Ny webbläsartestsvit (gester med riktiga pekarhändelser), enhetstester för gestlogik, jobb.json/kontrolltackning: 4-5 d
  - Radering i två vågor (js/ui, js/controllers, 15 av 19 lagerfiler, main.js, style.css, index.html, ~150 testfiler) med frysning av parallella PR: 5-8 d
  - Figurer och animationer: porta till ny app-kontrakt + Spela-väg (valfritt, se figurer_animationer): 5-8 d

  - Summa: utan figurer 31-44 (plus 3-6 redaktionellt) d, med figurer 36-52 d

### Återanvänds

- js/globe.js (960 rader; byggd på begäran: _needsRender globe.js:852,931) med klotets importavgränsning: 4 filer, 1 433 rader. UPPMÄTT ur importgrafen: globe.js drar inga ui- eller controllers-filer.
- js/texture-size.js (2048x1024 på telefon, 4096x2048 annars). Prototypen ritar fast 4096x2048 (app.js ca rad 100); på riktigt ska texture-size.js gälla: 4096x2048x4 B = 33,6 MB mot 11,0 MB.
- js/layers/basemap.js + events.js (625 rader) + registry.js, js/model.js (1 144 rader; closure 8 filer/2 395 rader), js/state.js (478), js/url-state.js (248, avkodaren orörd), js/i18n.js (293), js/search-index.js (158), js/samtidighet.js (159), js/controllers/facts.js-logik (men dess closure är 19 filer/3 584 rader via lager och religionskort: skriv om, återanvänd inte hela).
- All data/ oförändrad (funfacts 106 st: 57 together/37 near/12 apart; teman.json 22 teman; genererat/handelser*.json på 5 språk). tools/dela_data.py utökas, inte ersätts.
- UPPMÄTT kärna: 24 filer/6 147 rader (glob+bas+events+modell+state+url+i18n); 36 filer/7 750 rader med facts.js och ui/sources.js.
- Prototypens egen kod (app.js 434 rader + style.css 115) är en fristående spec: den importerar ingen av dagens moduler (grep: ingen import utom three.js; egen state S, egen fetch). Konceptets påstående att Timeline är 'motor under gesterna' är därför BARA PLAN, inte bevisat av prototypen.

### Raderas

- Utan figurer/animationer: 266 av 302 js-filer och 53 100 av 60 850 rader (UPPMÄTT, importgraf från ovan nämnd kärna). Med figurer/animationer kvar: 172 filer/35 812 rader (130 filer/25 038 rader behålls).
- js/main.js 1 559 rader, js/timeline.js (delas; reglagedelen raderas), js/ui/ 65 filer/15 908 rader, js/controllers/ 22 filer/4 603 rader, js/focus/ 9/878, 15 av 19 lagerfiler (linje, område, bild, tur, spridning m.fl.), css/style.css 6 725 rader/579 KB, index.html 1 209 rader (ersätts av ca 100-200).
- Tester: 150 av 246 node-testfiler (*.test.mjs) importerar minst en raderad modul (16 292 av 24 889 rader); med figurer kvar 109. tests/webblasare.mjs är 32 921 rader med 553 check(); minst 292 nämner raderade ytor (nyckelordssökning, grov). 96 Python-tester (data/verktyg) berörs i huvudsak inte (ej genomgångna en och en). 50 testfiler importerar ingen js-modul direkt (ANTAGANDE: vissa läser källtext och kan ändå gå sönder).
- data/ui/*.json: 2 151 sv-nycklar, huvuddelen blir döda (145 KB sv, 800 KB totalt). images/ (342 MB) oanvänt av ytan, riken (data/empires 15 MB), bildlager, turer (1,9 MB), routes: blir vilande data, inte raderad: beslut för Rikard.
- Obs ytor som inte får försvinna tyst: Skicka förslag (functions/api/feedback.js blir föräldralös), Integritet, Om källorna/källpolicy, licenser, språkval. ?lang= och sparat val finns men besökaren kan inte byta.

### Arkitekturbeslut som inte är fattade

- Beslut 3 (Timeline äger tiden): Timeline är DOM-bunden (timeline.js:189 konstruktor tar track/thumb/speedBtn och anropar speedBtn.addEventListener utan skydd). Utan reglage måste den delas i huvudlös kärna + vy, eller så skrivs beslut 3 om till 'tema + position bestämmer året'. Fokusläget i dagar (fine), intervallet och två reglage upphör.
  Krav: Beslutsfil + ändring av CLAUDE.md punkt 3 och docs/referens/arkitektur-beslut.md; Rikards ok (ändrad arkitektur).
- Bakåtkompatibla länkar: arkitektur-beslut 3 och url-state.js lovar att gamla länkar (y, f, l, k, t, s, u, j, m) fungerar. Prototypen använder #<tema>/<id> och ignorerar gamla länkar (app.js:427 regex kräver snedstreck). SETT i koden, ej körd.
  Krav: Rekommendation: lämna url-state.js decode orörd (458 rader test) och lägg adapter gammal->tema+händelse. Vilka som får brytas (lektionslänkar m=lektion, delade y=) är Rikards beslut; beslutsfil.
- Definitionen av 'samtidigt' (beslut 2026-11-13, #1311): en regel i js/samtidighet.js, 'nära i tid' med antal år, apart kallas aldrig samtidigt. Prototypen hårdkodar ±5 % (min 30, max 2 000 år) i app.js:268 och visar fakta[0] oavsett relation under rubriken Samtidigt.
  Krav: Antingen följa samtidighet.js (together/near/apart, gränser i data) eller nytt beslut som ersätter 2026-11-13; Rikards ok om definitionen ändras.
- Ett tema som enda urvalsmekanism ersätter lager (22), förval (8), kategorifilter, tag och fokustyperna. 22 teman täcker 906 av 4 366 händelser (20,8 %, UPPMÄTT) och 20 av 22 har noll källor på temat; prototypen har 8 teman + 2 kategoriteman. Heltäckande set är datamodellfråga (teman.json/teman.schema.json). Kategorierna är en fast lista (CATEGORIES, 15 st): kategoriteman härledda ur den kräver ingen ändring, nya grupper gör.
  Krav: Beslutsfil + Rikards ok (ny datamodell/nytt urvalsbegrepp); historikergranskning av temaindelningen i batch. Ersätter delar av besluten 2026-12-14 (temakort/bok/Spola tiden) och 2026-12-12 (förvarning).
- Innehållsvarning (#4183): temat Förintelsen har contentWarning i teman.json. Svep upp/ned kan landa där utan dialog; prototypen har ingen varning (grep: inget träff i app.js).
  Krav: Designbeslut + beslutsfil som ändrar 2026-12-12-tema-forvarning; Rikard.
- Beslut 5 (lager som moduler): bara basemap, events och tema-ring används; linje, område, bildlager och tur får ingen väg att visas (riken som områden, 33 turer). Registry-gränssnittet består men fyra av fem lagertyper blir vilande.
  Krav: Ingen kodändring, men CLAUDE.md punkt 5 och arkitektur-beslut.md ska uppdateras; Rikard (riken-förlusten).
- Beslut 4 (ekvirektangulär rendering), 6 (three.js 0.160.0), 1 (inget byggsteg): OBERÖRDA. Inget nytt beroende behövs (gestmotor egenskriven). Prototypens fasta 4096-canvas ska bytas mot texture-size.js.
  Krav: Inget beslut.
- Tillgänglighet: WCAG 2.5.7 (drag och knip kräver enpekaralternativ) och 2.5.1 gör att minst ett par synliga kontroller (sök, Om/hjälp, temabyte, språk) måste finnas. 'Noll knappar' är en riktning, inte ett mål.
  Krav: Rikards beslut om vilka kontroller som alltid står kvar; ux-tillganglighet i batch.

### Prestanda

- **laddvikt:** UPPMÄTT av konceptet (Chromium, lokal server, okomprimerat): 7,56 MB vid start. Min summering ur filerna: sources.json 3,45 MB (3 451 665 B, kontrollerat), genererat/handelser.json 1,60 MB, land.json 0,75, handelser-fkr 0,69, three 0,67. Dagens app: 12,2 MB enligt p3:s mätning (inte körd av mig). Efter delad sources.json: ca 4,1 MB (räknat, ej mätt). Cloudflare Pages-komprimering ej mätt (ANTAGANDE: lägre).
- **bildfrekvens_telefon:** Ej bedömd (programvaru-GL, ingen webbläsare här). Riskbedömning: MEDEL. Dagens globe.js ritar bara vid behov och har telefonstorlek på texturen, vilket mildrar. Prototypen använder THREE.Points i ett anrop; dagens events-lager använder en Sprite per markör (events.js:400,416): Krig har 661 händelser, rangeMarkerLimit/kluster finns men är obeprövade under gestdrag. Bladet som ändrar höjd flyttar globens ramstorlek (konceptets risk 5): setSize per bildruta vore dyrt, mät på riktig telefon.
- **minne:** Texturen 33,6 MB (4096) mot 11,0 MB (2048) per bas; ej provat på riktig telefon.
- **startstrackan:** Ett nytt skal slipper main.js (293 filer i closure) och style.css 579 KB; det är den enda stora vinsten. Gissat men starkt: startsträckan sjunker mest av sources-delningen och av att ui/ aldrig laddas.

### Tester

- Går sönder: 150 av 246 node-testfiler (om figurer/animationer behålls 109) plus de flesta av 553 webbläsarkontroller; tests/jobb.json och scripts/kontrolltackning.mjs (bevisar att varje kontroll ligger i exakt ett jobb) måste skrivas om.
- Bevisar inte: ingen riktig fingergest, bara skriptade pekarhändelser; kalibrerat i programvaru-GL; ingen skärmläsare; inga telefoner. Webbläsartestet bevisar i dag funktion i Chromium (Firefox/WebKit i releasekörning), inte upptäckbarhet eller användbarhet för människor.
- Behövs nytt: gestlogik som ren modul testad i node (som url-state/state), webbläsartest i stil med tests/affisch-a.webblasare.mjs, riktiga telefoner (DasKrokodil), skärmläsare.

### Översättning

Ca 40-70 nya UI-strängar (aria-beskrivning med alla tangenter, aria-live-mall per språk eftersom ordföljden skiljer, hjälptext, sökruta, fel, temanamn för kategoriteman via cat.<id> som finns) x 4 språk = 160-280 översättningar, 2-3 dagar inkl. tilltalsregeln (Sie/usted/vous; du för elever) och ordlistan. Händelsetexter, funfacts (sv/en/de/es/fr, UPPMÄTT) och teman.json (name/intro på 5 språk) finns redan; prototypen läser bara sv, så språkladdningen i model.js (loadEventDetails) måste kopplas in och provas. Språkväljaren försvinner: ?lang=, sparat val och webbläsarspråk gäller, men en tvåspråkig besökare kan inte byta. Antalet oöversatta får inte öka (oversattning.py baseline).

### Etapper (högst fem, reversibla)

1. **Grund utan synlig förändring** (8-12 d; Opus (arkitekt, beslut, datamodell); historiker + geograf i batch). Beslutsfiler (tid, länkar, samtidighet, temamodell, kvarstående kontroller). Huvudlös Timeline-kärna. Delad sources.json i genererat/. Temaset (kategoriteman härledda + kuraterade) med täckningstest. Inget raderas; dagens sida oförändrad. Återgång: Trivial: nya filer och en genererad mapp.
2. **Nytt skal som egen sida, bara dev** (10-14 d; Sonnet high för UI, Opus för gestmotorns design; ux-tillganglighet). gest.html + js/gest/*.js som importerar globe.js, layers/events.js, model.js direkt (inte main.js: 138 commits sedan 1 dec); gestmotor, blad, remsa, spöke, sök, aria. Följer provläge-mönstret (beslut 2026-12-23: dev, aldrig produktion) eller en egen sida som spel.html (UPPMÄTT: 9 filer nås inte från main.js, bl.a. spel.js och poster-a.js). Återgång: Ta bort sidan; ingenting annat berörs.
3. **Figurer och animationer in i skalet (valfritt)** (5-8 d; Sonnet high). Tunt app-kontrakt (refresh, select, startFocus, playback.startAt, jumpBack) + byte av DOM-ankare i animationer.js (#detail, .timebar, .masthead, .top-actions, flat-view; 26 DOM-uppslag) + Spela-väg. Återgång: Lätt, bor i egen modul.
4. **Översättning, länkadapter, telefonprov, DasKrokodils val** (5-7 d; Sonnet medium (översättning), Sonnet high (adapter)). Fem språk, adapter för gamla länkar, riktiga telefoner, skärmläsare, historiker/ux/översättning i batch. DasKrokodil provar på dev och säger ja eller nej. Återgång: Fortfarande ingen radering; nej kostar bara steg 2-4.
5. **Byt standard och radera i två vågor** (5-8 d; Sonnet medium med arkitektgranskning). index.html pekar på nya skalet (Rikards ok). Våg 1: js/ui, controllers, lager, main.js. Våg 2: css, testfiler, ui-nycklar. Frys öppna PR före varje våg: sedan 1 dec har style.css 335 commits, tests/webblasare.mjs 904, data/ui/sv.json 345, main.js 138, index.html 69 (UPPMÄTT, git log; 2 982 commits totalt). Återgång: Git revert av en PR per våg; efter våg 2 dyrt.

### Figurer och animationer

Passar: JA, till rimlig kostnad. Klotet och 3D-markörerna (arkitekturbeslut 4) finns kvar, så figurerna (58 filer/13 220 rader, stilla figurer vid markör #4681) och de 23 animationsscenerna (36 filer/3 889 rader + animationer.js 473 rader; 126 animationer i data/moments.json, 749 KB) kan ligga kvar. Allt bygger på THREE, R och latLonToVec3 ur globe.js (animationer.js:7, figurer.js ca rad 12). Kostnad 5-8 dagar för att porta dem: animationer.js hänger på dagens DOM (#detail, .timebar, .masthead, .top-actions, flat-view) och på app.refresh/select/startFocus/playback.startAt/jumpBack/flatMap som skalet saknar. Idag nås de bara via provlägen (PROVLAGE=false i källträdet, js/prova-bygge.js:3), alltså ser ingen användare i produktion dem; ingenting förloras för besökare om steg 3 skjuts upp. Spela-väg som passar 'noll knappar': tryck på den markerade pricken eller en liten textlänk Spela i bladet bara för de 126 händelserna; i dag startar inget av sig självt (animationer.js rad 4), ändring till autouppspelning är Rikards val; reducerad rörelse/Lugn rörelse visar slutbilden (finns redan).


## p3-ingen-glob (Världsremsan): betyg 4/5

4 av 5 som egen sida bredvid globen (enkel teknik, ingen WebGL, reversibelt, minsta risken för startvikt). 2 av 5 som ersättning för globen: raderar beslut 4, 5 och 6, figurer och animationer, riken som områden och lektionerna, och motsäger ägarens bild av projektet. Konceptet förtjänar att byggas som läge, inte som ersättning.

### Kostnad (arbetsdagar, GISSAT)

GISSAT. Konceptets egen siffra är 12-18 dagar; den saknar region som data, ny samtidighetsregel, länkadapter, tillgänglighetspass och radering.

  - Remsa, ögonblickskort, samtidighetsdiagram, skena, sök, källark (<dialog>), historik som riktiga moduler (js/remsa/*) + ny CSS; fem språks textlängder; 400 px/zoom/liggande: 7-9 d
  - Region (Afrika/Europa/Asien/Amerika/Oceanien) som genererad data i tools/dela_data.py + schema + test + geografgranskning (prototypens regler ligger i JS, app.js:24, 39 testpunkter): 2-3 d
  - Temagrupper (8 grupper över 15 kategorier) + 21 smalare teman som data; kuraterade ögonblick (prototypens mekaniska urval tappar Hastings, egen mätning): 2 kod + 3-5 redaktionellt d
  - Dela sources.json i genererade delfiler (se p2): 2-3 d
  - Samtidighetsregel enligt js/samtidighet.js + data i stället för prototypens max(15, 3 % av avståndet): 1-2 d
  - Översättning (60-90 strängar x 4 språk) och register: 1-2 d
  - Adapter för gamla länkar (y, f, t, m=lektion): 1-2 d
  - Ny webbläsartestsvit + node-test för region/ögonblick + tillgänglighetspass: 4-5 d
  - Radering (275 av 302 js-filer, three.js, css, ~156 testfiler) med frysning: 6-10 d

  - Summa: som extra sida 20-28 (utan radering; plus 3-5 redaktionellt) d, som ersättning 26-38 (plus 3-5 redaktionellt) d

### Återanvänds

- Mest data och pure-logik: data/ (allt), tools/dela_data.py, js/model.js (getJSON, loadEventDetails, isVisibleReview, CATEGORIES), js/i18n.js, js/samtidighet.js, js/search-index.js, js/url-state.js (avkodaren, för adapter), typsnitt och CSS-variabler, källpolicytester (Python).
- UPPMÄTT kärna: 11 filer/2 805 rader (modell+state+url+i18n+search-index); 27 filer/5 305 rader om controllers/facts.js och ui/sources.js dras med (de drar in lager- och religionskod: skriv om i stället).
- Prototypens kod (app.js 407 rader + app.css 105 + flow.js 80) importerar inga av dagens moduler (grep: bara fetch) och dubblerar källpolicyregler inline (review !== 'draft', app.js ca rad 47 i p2, motsvarande i p3) i stället för isVisibleReview. Den är en spec, inte en början på produktionskoden.
- Minst återvunnet av alla koncept: det är i praktiken en ny app på samma data.

### Raderas

- 275 av 302 js-filer och 55 545 av 60 850 rader (UPPMÄTT importgraf; globen, alla 19 lagerfiler, controllers, ui, timeline, main.js). Plus vendor/three (672 KB), css/style.css 6 725 rader/579 KB, index.html 1 209 rader.
- Figurer och animationer: 58 + 37 filer, 17 582 rader (UPPMÄTT) kan inte köras utan klot.
- Tester: 156 av 246 node-testfiler (16 918 rader) importerar raderad modul; flertalet av 553 webbläsarkontroller (minst 292 nämner raderade ytor, grov nyckelordsräkning).
- Produktförluster som konceptet själv listar: riken som områden (data/empires 15 MB), bildlager, resor över kartan, lektionsläget (21 lektioner, lärarverktyg, Quiz, Samtidighetsjakten), Platt vy/affischen, Jämför två tider, Gammal karta. Skicka förslag, Integritet, Om källorna och språkväljaren försvinner med menyn.
- Fysiska ytor: images/ 342 MB, data/empires, bildlager, turer och routes blir vilande.

### Arkitekturbeslut som inte är fattade

- Beslut 4 (ekvirektangulär rendering) och 6 (three.js 0.160.0) tappar sitt innehåll: ingenting ritas på ett klot. Motivet i beslut 4 (samma platta bild till Platt vy och en fysisk globskärm) faller. vendor/three och THIRD-PARTY-NOTICES blir döda poster.
  Krav: Beslutsfil + omskrivning av CLAUDE.md punkt 4 och 6 samt arkitektur-beslut.md; Rikards ok. Namnet Historia-globen och ägarens bild (globen) strider mot konceptet: konceptet själv säger att det inte tål det utan hans uttryckliga val.
- Beslut 5 (lager som moduler): alla fem lagertyper och registry.js får noll användning.
  Krav: CLAUDE.md punkt 5 omskrivs; Rikard.
- Beslut 3 (Timeline äger tiden): ingen global klocka; tiden är kortets år och rullningsposition. 'Ett år styr allt' blir 'ett ögonblick styr kortet'. Timeline (1 308 rader), fokusläge i dagar och intervall raderas.
  Krav: Beslutsfil + CLAUDE.md punkt 3; Rikard.
- Region är en härledd uppgift som inte finns i datan. Prototypen räknar den i JS (region(lon,lat), app.js:24) med enkla regler: Egeiska öarna, Kaukasus och västra Papua hamnar fel enligt konceptet självt. Regler i JS bryter 'data skild från kod'.
  Krav: Region som genererat fält eller datafil med gränser (tools/dela_data.py, schema, test), geografgranskning; ny härledd datamodell: Rikards ok.
- 8 temagrupper över de 15 kategorierna är författarens förslag. Kategorierna är en fast lista, nya kräver ok; gruppering är ny datastruktur. Prototypens urval av 40 ögonblick tappar Hastings (egen mätning), så kuratering kräver nytt fält (t.ex. stops i teman.json + teman.schema.json) eller en regel på major.
  Krav: Beslutsfil + Rikards ok; historikergranskning.
- Samtidighet: prototypen definierar fönster som max(15, round(3 % av avståndet till nutid)) (app.js:124) och visar EN händelse per världsdel som 'pågick då'. Beslut 2026-11-13 kräver en regel i js/samtidighet.js, 'nära i tid' med antal år och att apart aldrig kallas samtidigt. Temat Samtidigt filtrerar relation=together (57 av 106 funfacts, korrekt).
  Krav: Följ samtidighet.js eller nytt beslut; Rikard om definitionen ändras.
- Bakåtkompatibla länkar: prototypen läser tema/h/ar (URLSearchParams, app.js:403) och ignorerar y, f, t, m. Alla gamla delade länkar och QR till lektioner öppnar startvyn. SETT i koden, ej körd.
  Krav: Adapter + Rikards ok för vilka som får brytas; beslutsfil.
- Fysisk glob: konceptet ger ett JSON-kontrakt (ögonblicksposten: år, fönster, fem platser) i stället för bilden. Det är en ny gränssnittsdesign utan beslutsfil och kräver schema + test.
  Krav: Beslutsfil; Rikard (fysisk glob är hans område, utanför kod).
- Lektionsläget och lärarverktyg (skolan är 'en bonus', beslut 2026-11-08) tas bort; innehållsvarning #4183 finns i prototypen (app.js:225) men ersätter inte dialogen.
  Krav: Rikard.

### Prestanda

- **laddvikt:** UPPMÄTT av konceptet: 6,15 MB (okomprimerat, 2,5 s lokalt); sources.json 3,45 MB är 56 %. Efter delning ca 2,7 MB (räknat). Dagens 12,2 MB är konceptets mätning, inte min.
- **bildfrekvens_telefon:** Risk LÅG (gissat): ingen WebGL, ingen canvas på klotet, bara DOM + ett litet diagram. Risken flyttar till rullning: ett tema är ca 31 900 px på mobil (40 skärmar, konceptets mätning); 40-60 kort med diagram bör virtualiseras eller byggas lat (ej provat). Lyssna (WebAudio, 52 toner) ej hört och ej mätt; CSP och Permissions-Policy (microphone=()) stoppar inte oscillatorer (ANTAGANDE).
- **minne:** Betydligt lägre än dagens (ingen 33,6 MB-textur, ingen WebGL); ej mätt.
- **startstrackan:** Bäst av de två: ingen three.js (672 KB), ingen main.js, ingen style.css 579 KB.

### Tester

- Går sönder: 156 av 246 node-testfiler och flertalet av 553 webbläsarkontroller; tests/jobb.json och kontrolltackning.mjs skrivs om.
- Bevisar: funktion och 400 px/zoom/liggande utan sidscroll (konceptet kört, 8 bredder), Tab-ordning, fokusfångst i inbyggda <dialog>, Tillbaka stänger ruta. Bevisar inte: skärmläsare, riktig telefon, Safari/Firefox, kontrastkvoter, användare, ljud i örat.
- Nytt: remsa.webblasare.mjs i stil med affisch-a.webblasare.mjs (UPPMÄTT att den mallen finns), node-test för region och ögonblicksurval, testpunkter för region som data.

### Översättning

Konceptet säger ca 30 strängar x 4 språk; jag gissar 60-90 (dialoger, aria, regionnamn, temagruppnamn, diagramtexter, 'Inget i vår data inom ±N år' med plural, fel, Lyssna) = 240-360 översättningar, 1-2 dagar. Händelser (genererat/*.{de,en,es,fr}.json), funfacts och teman finns redan på alla fem språk (UPPMÄTT för funfacts/teman). Prototypen är bara svenska och har inte provat någon längre språkversion (tyska textlängder i 400 px, ej provat). Språkväljare: finns i prototypen? Nej, bara ?lang=/sparat val/webbläsarspråk gäller; samma lucka som p2.

### Etapper (högst fem, reversibla)

1. **Data och regler utan ny yta** (7-10 + redaktionellt 3-5 d; Opus (datamodell, beslut); historiker och geograf i batch). Beslutsfiler. Region som genererad data + test. Temagrupper och kuraterade ögonblick (data + schema). Delad sources.json. Samtidighetsregel via samtidighet.js. Inget raderas. Återgång: Trivial: genererade filer och nya fält.
2. **Remsa.html som egen sida bredvid globen** (7-9 d; Sonnet high; ux-tillganglighet). Fristående ingång som spel.html och affisch-a.html (UPPMÄTT: dessa nås inte från main.js), js/remsa/*.js, egen CSS, <dialog>. Länk från dagens sida bara på dev först. Återgång: Ta bort sidan; ingenting annat berört. Här är konceptet starkast.
3. **Språk, test, tillgänglighet, telefon** (5-7 d; Sonnet medium (översättning) + high (test)). Fem språk, webbläsartest, skärmläsare, riktiga telefoner, 400 px, zoom. DasKrokodil provar och väljer. Återgång: Som steg 2.
4. **Valfritt: Visa på globen i ett ark** (8-12 d; Opus (ny arkitekturgräns), Sonnet high). Montera globe.js (closure 4 filer/1 433 rader) i en <dialog> på begäran, med figurer/animationer. Gör konceptet till en hybrid och avstyr radering av klotet. Återgång: Lätt (tillägg).
5. **Byt standard + länkadapter + radera (bara om Rikard bestämmer sig för att globen går)** (8-13 d; Sonnet medium med arkitektgranskning). Adapter, index.html byts, radering i två vågor med frysning (style.css 335 commits, webblasare.mjs 904, data/ui/sv.json 345, main.js 138 sedan 1 dec, UPPMÄTT). Återgång: Dyrt efter radering: globen måste byggas om från historiken.

### Figurer och animationer

Passar INTE. De 126 animationerna och 3D-figurerna är objekt ovanpå klotet (animationer.js rad 1-3: 'ritar 3D-objekt ovanpå klotet') och hänger på THREE/R/latLonToVec3 ur globe.js. Utan klot finns ingenting att rita på. Två vägar: (a) tas bort ur bygget (94-95 filer, 17 582 rader); data (126 animationer i data/moments.json, 749 KB, plus data/animationer 772 KB) bor kvar vilande, och ingen besökare förlorar något i produktion eftersom de bara nås via provlägen (js/prova-bygge.js:3 PROVLAGE=false); (b) 'Visa på globen' som <dialog> med klotet monterat på begäran (etapp 4, 8-12 dagar): då är konceptet en hybrid och 'ingen glob' är fel rubrik. DasKrokodils önskemål att behålla dem uppfylls bara av (b). Rekommendation: (b) om han väljer detta koncept; annars bygg inte p3 som ersättning.


## Kräver Rikards beslut

- Får Timeline bli huvudlös eller ska tid ägas av tema + position? (CLAUDE.md punkt 3)
- Vilka gamla länkar får brytas (lektionslänkar, delade y=, QR)?
- Samtidighetsdefinition: följa 2026-11-13 eller ersätta?
- Temamodell: heltäckande temaset, nya grupper över kategorierna, kurerade stops.
- Vilka kontroller står alltid kvar (sök, Om/hjälp, språk, Skicka förslag, Integritet)?
- P3: får globen (beslut 4, 5, 6) ersättas, eller bara få en sida bredvid? Ska klotet kunna monteras i ett ark?
- Innehållsvarning vid svep in i Förintelsen-temat.
- Vad händer med vilande data (riken 15 MB, bildlager, turer, images/ 342 MB)?

## Beslutsfil eller CLAUDE.md

- docs/beslut/ (ny): tid utan reglage, länkkompatibilitet, temamodell, samtidighet, kvarstående kontroller; CLAUDE.md punkt 3 (p2, p3), punkt 4-6 (p3), punkt 5 (p2: vilande lagertyper); docs/referens/arkitektur-beslut.md följer.
- Utan beslutsfil: delad sources.json (genererad som handelser-<period>; ANTAGANDE att det räknas som genererat, inte som ändrad datamodell), egen ingångssida, nya tester.

## Modellnivå och agent

Opus + arkitekt för beslutsfiler, gestmotorns och Timeline-delningens design, temamodellen och regionmodellen. historiker och geograf för tema- och regionindelning (batch före release). Sonnet high för gränssnitt, gester, test och tillgänglighet (ux-tillganglighet i batch). Sonnet medium för översättning, radering och testrensning med arkitektgranskning (CLAUDE.md: dirigenten granskar arkitektur, säkerhet och functions/).

## Ej provat

- Ingen prototyp körd av mig; ingen webbläsare, inga telefoner, ingen skärmläsare, ingen bildfrekvens.
- Importgrafen är statisk (import och import()); dynamiska sökvägar och tester som läser källtext (50 testfiler utan direkt js-import) är ej granskade.
- Dagens appens laddvikt 12,2 MB är p3:s mätning. Dagsiffror är gissningar.


Filer: (arbetsmapp fas 4, ej incheckad) ark-p2-inga-knappar.json och .md
