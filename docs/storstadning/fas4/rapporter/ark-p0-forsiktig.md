# Arkitektgranskning: p0-forsiktig och p1-temat-egen-varld (nyckel ark-p0-forsiktig)

Arkitekt (ingen webbläsare). Allt nedan är UPPMÄTT ur arbetskopia av main 0aeb1e00 (räknat med wc/grep/python) om inget annat står; GISSAT = min uppskattning; ANTAGANDE = inte provat. Konceptens egna mätvärden (laddvikt, tryck, kontroller) är deras, inte omkörda av mig.

## Sammanfattning

p0 (betyg 4) är byggbart i fem etapper på cirka 14-18 arbetsdagar (min uppskattning, konceptet säger 8-12 och glömmer testomskrivningen av 107-148 av 556 webbläsarkontroller) och rör ingen arkitekturprincip: globen, 4096x2048, Timeline, lagerregistret, three.js och adresserna lever kvar, och figurerna och animationerna är orörda och oberoende. Tre brister bör rättas i bygget: temana ligger i JS (ska in i data), ordet 'tema' kolliderar med data/teman.json och fokustyp theme (beslutet 2026-11-08), och prototypens hakar (window.__koncept, setInterval 500 ms, MutationObserver) ska bytas mot en riktig modul med tema härlett ur k=/l= så att gamla länkar och QR-koder fortsätter fungera. Laddvikten sjunker inte (10,77 MB) förrän en radering på ytterligare cirka 8-10 dagar görs efter Rikards beslut. p1 (betyg 2) är en ny produkt: 56-66 dagar för fem världar (konceptet 25-35) och 80-105 med full täckning, upphäver beslut 3, 4 och 5 och CLAUDE.md:s produktdefinition, når bara 21 % av händelserna, bryter alla gamla länkar, passar en fysisk glob för två av fem världar, och gör figurerna och animationerna oanvändbara (three.js på globen); prototypen själv bryter data-kod-separationen och språkregeln (30 .sv-läsningar, regex på svenska titelord). Ska p1 prövas ska det ske som egen ingångssida (som spel.html) efter att Rikard avgjort täckning, gemensam tid och länkar. Rekommendation ur arkitektsynpunkt: bygg p0:s golvrättningar och temadata först (nästan oberoende av valet), håll p1 som idématerial för enskilda världar (Mat och Himlen kan bli teman i p0 om data finns).

## Mätt underlag (wt)

- **js_totalt**: 302 filer, 60 850 rader (js/**/*.js)
- **js_figurer_animationer_lazy**: figurer*.js + jordens-*.js + animationer.js + animationer/*.js + musik/spela-par/medaljer = 19 522 rader (32 %), 2,1 MB; laddas bara via dynamisk import bakom isProva() i js/main.js:1350-1408; PROVLAGE=false i produktion (js/prova-bygge.js:3)
- **js_andra_delar**: ui/ 65 filer 15 908 rader; layers/ 5 374; controllers/ 4 603; focus/ 878; main.js 1 559; panel.js 2 065; timeline.js 1 308; model.js 1 144; css/style.css 6 725
- **data**: data/ 156 MB; events.json 4 366 poster (16,7 MB), data/genererat 25 MB, sources.json 13 323 poster (3,45 MB, laddas först vid första källklick: js/model.js:746-765), data/turer 36 filer 1,9 MB, data/ui/*.json 800 KB, 2 151 gränssnittsnycklar i sv.json
- **tester**: tests/ 315 filer; tests/*.test.mjs 246 (CI: node --test); tests/webblasare.mjs 32 921 rader, 556 namngivna kontroller (await check), fördelade på 27 jobb i tests/jobb.json; scripts/kontrolltackning.mjs kräver att varje kontroll ligger i exakt ett jobb
- **heuristik_kontroller_som_ror_dolda_ytor**: p0: 107 (utan Platt/lektion) till 148 (med) av 556 kontroller nämner btn-layers/btn-themes/btn-tour/layer-menu/theme-menu/tour-menu/btn-speed/btn-events/data-cat/btn-lang/btn-flat/btn-compare/lesson i sin kropp. p1: minst 343 av 556 nämner globe-canvas/#track/timeline/year-jump/btn-play/lager/tur/Platt. Texträkning, inte körning: överskattar något och underskattar något.
- **nodtester_beroende**: 145 av 246 *.test.mjs importerar js/ui|layers|controllers|focus|globe|timeline|state|figurer|animationer; 49 handlar om figurer/animationer

## p0-forsiktig: Dagens sajt, rensad (åtta kategoriteman, platt meny, golvrättningar)
**Byggbarhetsbetyg: 4/5.** Byggbart nu, i etapper, utan att bryta en enda arkitekturprincip; rörliga delar är Tillbaka-historiken och testomskrivningen. Avdrag för: prototypen lutar mot appens inre (window.__koncept, ff.minimized, layers.set, panel.setFilters), temana hårdkodade i JS, 'tema' som ord kolliderar med befintligt tema-format, och att laddvikten inte sjunker förrän radering.

### Dagar
- **min_total_utan_radering**: 14-18 arbetsdagar (GISSAT, uppdelat nedan). Konceptets egen siffra är 8-12.
- **delar**:
  - A. Temadata i data/ (inte i JS), schema, validering, temat härleds ur state.filters (k=) så ingen ny adress behövs: 1,5-2 d
  - B. Temaark och temarad som egen modul med eget tillstånd i store (inte MutationObserver/setInterval-hack), fem språk: 3 d
  - C. Platt meny (19 poster blir 8) och Sök som toppknapp i riktig markup i index.html i stället för CSS-dolt: 1-1,5 d
  - D. Golvrättningar som riktig kod: Tillbaka stänger översta ytan (js/surfaces.js + address.js popstate, svårast, 1,5 d), gemensam fokusfälla, liggande Hoppa till år, Större text på mobil, källraden under datumet utan DOM-flytt: 3-4 d
  - E. Dölja eller ta bort gamla ytor ur index.html och skriva om 107-148 webbläsarkontroller, tests/jobb.json, node-tester: 4-6 d (konceptets 2 d för tester är för lågt, GISSAT)
  - F. Historikergranskning av temaindelningen och översättningspass: 1-1,5 d
- **ovanpa_radering**: Slaktarens fulla radering av död kod och data (de dolda ytorna, 1 037 bilder, provlägen) är ett eget projekt: cirka 8-10 d i 5-8 små pull requests (konceptets egen gissning, jag har ingen bättre).

### Återvinns
- **sammanfattning**: Allt utom ytterkanten: globen, three.js, 4096x2048-ritvägen, Timeline, lagerregistret (js/layers/registry.js, Z-ordningen, flödesmotorn), händelse- och rikesdata, källkort, Sök (js/ui/focusmenu.js), uppspelning, adressen (js/url-state.js, js/controllers/address.js), figurer och animationer i provläge. Ungefär 90-95 % av de 60 850 raderna är oförändrade.
- **nyckelfynd**: Mekanismen finns redan: data/vyer.json har 8 'views' med {id,name,description,layers,tag}, och js/ui/layers.js:358 härleder aktiv vy ur lager+tagg (currentView). Ett tema = en vy med ett nytt fält categories, som tillämpas med panel.setFilters (js/ui/panel.js:881). Prototypen hårdkodar i stället TEMAN i js/koncept/forsiktig.js:11-20 (brott mot beslut 2, 'data skild från kod'); ett riktigt bygge ska flytta dem till data.
- **temadata_8**: Siffrorna räknade ur data/events.json: makt 908, krig 661, tro 298, handel (ekonomi 304 + upptackter 131) 435, manniskan (167 + sport 122 + barn 14) 303, jorden (natur 165 + klimat 80 + katastrofer 148 + rymden 113) 506, ideer (kultur) 772, uppfinn (vetenskap 333 + halsa 150) 483 = 4 366; konceptet räknar 4 364 (två utkast), samma sak. Varje kategori i exakt ett tema, CATEGORIES (js/model.js:26-45) oförändrad.

### Raderas
- **i_prototypen**: Ingenting raderas: 14 ytor döljs med display:none !important i css/koncept.css (151 rader); js/koncept/forsiktig.js är 267 rader och hakar in via window.__koncept (+3 rader i js/main.js). Laddvikten är oförändrad (10,77 MB, 236 resurser, konceptets mätning).
- **i_riktigt_bygge_etapp_1_4**: Bara markup och CSS tas bort ur index.html; modulerna ligger kvar (de äger fortfarande delade länkar, se bakåtkompatibilitet). Inget går förlorat.
- **kandidater_for_radering_etapp_5**: Mätt storlek (rader): Turer 1 818 (ui/tour.js 1 191, tour-format.js 380, story, uppdrag) + data/turer 36 filer 1,9 MB; Lager-UI 1 085 (layers.js 457, thememenu.js 89, legend.js 539); Lektion/lärare/quiz/utskrift/QR/duk 2 017; Platt karta/jämför/region 3 734 (varav region 2 097 delas med Platt vy och kan behövas); tidsreglagets stegknappar (del av timeline.js 1 308). Cirka 8 500 rader utan Platt-delen och ändå utan data och bilder. Raderas bara efter beslut (se kräver_rikards_beslut).

### Arkitekturbeslut som saknas
- INGET av de sex arkitekturbesluten bryts: globen, 4096x2048, Timeline, lagerregistret, three.js 0.160.0 och 'inget byggsteg' är orörda (UPPMÄTT i diffen mot p0-orig-for-diff: bara index.html 2 rader, js/main.js 3 rader, nya css/koncept.css och js/koncept/forsiktig.js).
- Beslut 2 (data skild från kod) bryts av prototypen: temanamn, kategorikoppling och ny UI-text ligger i JS. Rättas i bygget genom data/vyer.json eller ny fil (se nedan). Kräver INTE ändrat beslut, bara att bygget följer det.
- Nytt beslut som behövs (docs/beslut/, Rikard ok): hur ordet 'tema' används. data/teman.json har redan 22 teman som lista med händelser och fokustyp 'theme' (docs/beslut/2026-11-08-temaformat-398.md, länk #f=theme:<id>). Åtta kategoriteman är en annan sak med samma ord. Förslag: kalla de åtta 'Ämne' eller 'Värld' i UI, eller slå ihop (22 gamla blir nivå två under de åtta). Annars två 'teman' i koden och i hjälptexterna.
- Nytt beslut som behövs (docs/beslut/, Rikard ok): vad som händer med de 22 gamla temana, 33 turerna, 21 lektionerna och 8 förvalen. Docs/beslut/2026-11-14-lugn-startvy-och-forval-1574.md (Standard, Översikt, Framsteg-taggen #555/#1379) och 2026-11-14-lager-som-forvalskort-1574.md påverkas; Framsteg-vyn är enda ingången till taggen 'framsteg' enligt det beslutet.
- Tillbaka-beteendet (en egen pushState-post per öppen yta) ändrar historikmodellen i docs/beslut/2026-11-05-adress-501.md och 2026-11-08-adress-version.md (address.js:215 pushState vid ny tur/steg, 216 replaceState): kräver beslutsfil, inte CLAUDE.md.
- Ändrad tolkning av CLAUDE.md-raden 'Ett byte av tidsdomän avslutar tur, lektion, fokus och intervall': oförändrad, men ett tema ska också avslutas/ersättas vid sådant byte; ej provat.
- Datamodell/kategorier: CLAUDE.md kräver Rikards ok för ändrade kategorier. Konceptet ändrar inte listan, bara en grupperingsvy; jag bedömer att det inte räknas som kategoriändring men Rikard bör bekräfta (en mening i beslutsfilen).
- Typografin: p0 byter alla mono-etiketter till Instrument Sans (css/koncept.css). CLAUDE.md 'Utseende' nämner IBM Plex Mono för årtal och metadata: ändring av utseende kräver Rikards ok (beslut 2026-12-21 om årtalet står kvar).

### Länkar och bakåtkompatibilitet
- **bra**: Inget nytt adressfält behövs om temat härleds ur k= (kategorier) och l= (lager), samma mönster som currentView(). Gamla länkar y=, c=, f=, l=, k=, g=, t=, s=, u=, m=lektion, j= tolkas av oförändrad js/url-state.js (248 rader, node-testad i tests/url-state.test.mjs). Okända fält ignoreras redan.
- **risk**: Utskrivna QR-koder och lärarlänkar (m=lektion&t=…, js/ui/print-sheet.js, qr-sheet.js) måste fortsätta fungera även när knapparna är borta: raderas lektion/tur-koden brister länkar som redan delats. Därför: radera inte tur- och lektionskoden i etapp 1-4. Prototypen sade själv att 'l=/k= från gamla systemet kan ge lager utan tema' (koncept.md rad 126, ej provat). Lösning: härled tema ur k=/l= (visar 'Eget urval' när ingen träff).

### Prestanda (riskbedömning)
- **laddvikt**: Oförändrad så länge inget raderas: 10,77 MB / 236 resurser (konceptets mätning), 10,76 MB / 235 i dagens app; en annan agent (p1) mätte dagens app till 11,69 MB / 239: tre mätningar av samma sak skiljer 0,9 MB, så jämför bara inom samma skript (ANTAGANDE: olika cache/språk). Tyngst är data, inte kod: data/genererat 25 MB totalt (fem språk), handelser.json 1,6 MB, och källregistret 3,45 MB hämtas redan lat.
- **startsträcka**: Oförändrad kedja: model.js laddar → globe.js + three → basemap. Tillägget lägger 267 rader JS och 151 rader CSS. Risk (GISSAT): setInterval(…,500) och en MutationObserver på hela #app-subträdet (js/koncept/forsiktig.js) går på batteri på mobil; ska bort i riktigt bygge (store.subscribe räcker).
- **bildfrekvens_mobil**: EJ BEDÖMD (programvaru-GL i molnet). Riskbedömning (GISSAT): oförändrad globritning; konceptet ändrar att uppspelningen inte pausar vid Visste du?-kort på mobil, så globen animerar mer tid än i dag: mer jobb per sekund på svaga telefoner, mindre väntan. Bör provas på riktig telefon.
- **canvasstorlek**: Oförändrat 4096x2048 för bas och lager plus flödesbilden (1024x512): minneskostnad kvar på mobil, samma som dagens app.

### Tester
- **gar_sonder**: Webbläsartestet: 107-148 av 556 kontroller (heuristik) klickar på ytor som döljs eller flyttas: Lager (btn-layers 77 träffar i testfilen, layer-menu 174), Teman (btn-themes 43, theme-menu 33), Turer (btn-tour 40, tour-menu 49), Platt (btn-flat 80), hastighet (btn-speed 21), språk (btn-lang 21), Händelser-växeln (btn-events 14), kategoriknappar (data-cat 16), lektion (332 rader nämner lesson). 'Sök' (btn-focus, 135 träffar) flyttas till toppen men behåller id: troligen oförändrat men ej provat.
- **node_tester**: De flesta av 246 *.test.mjs testar regelmoduler (state, url-state, date-events, quiz-rules…) och går inte sönder om modulerna ligger kvar. De 49 om figurer/animationer rörs inte.
- **nytt_som_behovs**: Kontroller för: temaarket (öppna, välj, byt, Gå till närmaste), Tillbaka stänger yta (flera kanter: snabbt Tillbaka, delad länk), fokusfälla (Tab cirkulerar, Esc, fokus till Meny), liggande 800x400 Hoppa till år, Större text utan sidoscroll vid 400 px, källrad inom ett tryck. Plus datavalidering för temadata i scripts/validate-site.py och schemas/ (nytt schema).
- **vad_webblasartestet_inte_bevisar**: Konceptets bevis är Chromium med mus, programvaru-GL, ingen riktig touch eller skärmläsare. Tillbaka-logiken (popstate-ordning mellan address.js och tillägget) är bevisad bara i några vägar. Teman utan data i de fyra grupperna utan tur är inte en testfråga utan en produktfråga.
- **ci**: tests/jobb.json delar kontrollerna på jobb och kontrolltackning.mjs kräver exakt ett jobb per kontroll: varje raderad eller ny kontroll kräver att fördelningen hålls; annars blir CI rött av formella skäl.

### Översättning
Ny UI-text finns bara på svenska i prototypen. Behövs i data/ui/{sv,en,de,es,fr}.json (CLAUDE.md: i samma PR, antalet oöversatta får inte öka): cirka 20-25 strängar (Välj ett tema, Tema: {namn}, 8 temanamn, 'Samtidigt: alla teman', 3 statusrader med plural, Gå till närmaste: {år}, Större text, Språk:, Sök, Stäng, förklaringsraden, första-besöksmeningen finns redan: brand.tagline) = cirka 100-125 nya poster över fem filer (GISSAT, räknat 20-25 x 5). Risk: långa ord på de/es/fr i temaraderna, ej provat. Du-form/Sie-regel gäller (beslut 2026-11-08-tilltal-efter-alder). Tools/oversattning.py och data/oversattning.json ska köras. Temanamnen är redaktionell text utan källa: historikern (CLAUDE.md, granskning i batch) bör se indelningen. Gamla 22 temas intro (20 av 22 utan källor, fas 1 F-05) berörs inte.

### Fysisk glob
Passar mycket bra. Beslut 4 finns just för att samma 4096x2048-bild ska kunna skickas till en fysisk globskärm, och den vägen är orörd. Ett tema som ETT val av åtta är dessutom hårdvaruvänligt (ett vred med åtta lägen). Uppspelning och tidsreglage ligger kvar som tillstånd, inte som beroende av pekskärm. Ej provat mot någon hårdvara.

### Reversibilitet
Hög. Etapp 1-4 kan byggas bakom en flagga eller som dold yta utan att modulerna rörs (samma mönster som PROVLAGE i js/prova-bygge.js och dev-bygget scripts/provlage.py, inget byggsteg i appen), och backas genom att CSS/markup-ändringen återställs. Radering (etapp 5) är det enda oåterkalleliga, och görs sist och en modul i taget. Enkel testbarhet: gamla ytor hålls bakom ?avancerat=1 så att de 107-148 kontrollerna kan köras mot flaggan medan nya kontroller skrivs (förslag, ej provat).

### Etapper
- 1. Golvrättningar som inte beror på valet (Tillbaka stänger ytan, gemensam fokusfälla, liggande Hoppa till år, Större text mobil, källrad under datumet, Sök som toppknapp): 5-6 d, egna små PR. Filkrock: js/surfaces.js, js/controllers/address.js, js/ui/panel.js, css/style.css, index.html, data/ui/*.json, tests/webblasare.mjs.
- 2. Tema som data: schema, validering, 8 teman i data/vyer.json (eller ny fil), historikergranskning av indelningen, härledning ur k=/l=, 5 språk: 2-3 d. Beslutsfil för ordet 'tema' och för de gamla förvalen.
- 3. Temaark + temarad + platt Meny som riktiga komponenter (js/ui/tema.js), gamla ytor bakom ?avancerat=1 eller dolda i markup: 4-5 d.
- 4. Skriv om webbläsarkontroller och tests/jobb.json, mobil och dator, översättningspass, UX-/tillgänglighetsgranskning: 4-5 d.
- 5. Radering i omgångar efter Rikards beslut: Turer, Lager-UI, lektion/lärare, Platt-delar, död kod och bilder; en PR per modul: 8-10 d, inte samma sprint.

### Figurer och animationer
Orörda och oberoende. De 126 animationerna (data/animationer, 126 filer; spelaren js/animationer.js 'ritar 3D-objekt ovanpå klotet (arkitekturbeslut 4)') och 3D-figurerna (64 figur*/jordens*-filer, 14 841 rader + animationer 4 362) ligger bakom isProva(…) och PROVLAGE=false och laddas inte i produktion, så p0 varken hjälper eller stör dem. Att släppa ut dem på riktigt är ett eget beslut (validate-site.py underkänner produktionsbygge med provlägen): efter det passar de p0 väl: de är 3D-objekt på globen och knutna till en händelse via moments.json, så ett tema som filtrerar kategorier visar dem naturligt (ANTAGANDE, ej provat). Rikards önskan 'behåll om det går' är uppfylld utan kostnad.


## p1-temat-egen-varld: Fem världar (Krig, Mat, Himlen, Människoarter, Samtidigt)
**Byggbarhetsbetyg: 2/5.** Tekniskt görbart men det är en ny produkt, inte en ändring: bryter beslut 3, 4 och 5, tar bort globen, tappar 79 % av datans nåbarhet, alla delade länkar och lärarmaterialet, och prototypen följer inte datakod-separationen eller språkregeln. Betyg 3 om den byggs som separat ingångssida med full täckning efter att Rikard har fattat de fyra besluten.

### Dagar
- **min_total**: 56-66 arbetsdagar för fem produktionsklara världar på fem språk med tester (GISSAT, uppdelat nedan); konceptets egen siffra är 25-35. Plus 25-40 d (konceptets, jag har ingen bättre) för att täcka resterande kategorier, alltså 80-105 d totalt för en produkt som visar all data.
- **delar**:
  - A. Beslut, CLAUDE.md/arkitektur-docs omskrivna, produktbeslut om täckning (79 % av 4 366 händelser saknar dörr): 2-3 d
  - B. Dörrhall, hash-router, Tillbaka, språkval, länkmappning för gamla adresser: 4 d
  - C. Gemensam 2D-kartkärna (panorera, zooma, touch, flyTo, träffprov); delvis återanvändning av js/platt-projektion.js + js/region-frame.js (cirka 2 100 rader regionvy): 5 d
  - D. Fem världar: Krig 5 + Mat 4 + Himlen 5 + Människoarter 3 + Samtidigt 5 = 22 d (konceptets 18 d + data- och språkarbete som prototypen hoppat över)
  - E. Data: nya fält för gröda, tidsålder och glyf i JSON i stället för reguljära uttryck i JS, schema, delning per värld av händelser och källregister, dela_data.py, validate-site.py, build-site.sh: 4-5 d
  - F. Språk: cirka 30 hårdkodade .sv-läsningar i varldar.js och uppskattningsvis 150 gränssnittssträngar x 5 språk: 5-6 d
  - G. Tillgänglighet och mobil (fokusfälla, skärmläsare, reducerad rörelse och ljusväxling vid förmörkelsen, 400 px): 5 d
  - H. Test: ny svit på 60-100 kontroller, avveckla minst 343 gamla, jobb.json: 8-10 d

### Återvinns
- **sammanfattning**: Data och datalagret: hela data/ (händelser, källor, teman.json, funfacts.json, arter.json, land.json, data/ui), js/model.js (1 144 rader: laddare, språk, formatYear), js/i18n.js (293), date-events.js, year-clamp.js, kanske platt-projektion.js och region-frame.js, typsnitten, valideringsverktyg (tools/ 82 filer, scripts/validate-site.py), node-testerna mot data. Cirka 4 000-6 000 rader av 60 850 (GISSAT utifrån läsning av vad prototypen behöver).
- **prototypens_egen_kod**: 459 rader JS + 156 CSS + 50 HTML, ren statisk sida. Den går inte att bygga vidare på: den läser title.sv direkt 30 gånger (UPPMÄTT med grep), har ingen språkväxling, hårdkodar 'sv-SE', glyfen i Himlen gissas ur svenska titelord (/förmörkelse/, /komet/ i varldar.js:352) och gröda ur id med reguljära uttryck (varldar.js:293-294). Det är en skiss av känslan, inte en grund.

### Raderas
- **oppnat_eller_foraldralost**: Nästan allt i js/ utom datalagret: globe.js 960, globe-detail, layers/ 5 374, controllers/ 4 603 (fokus, uppspelning, adress), focus/ 878, ui/ 15 908 (utom källkort), timeline.js 1 308, main.js 1 559, figurer/jordens/animationer 19 522, css/style.css 6 725 (mest). Totalt cirka 50 000+ rader av 60 850 (GISSAT för exakt gräns), plus three.js (vendor/three, 672 KB) som inte längre används.
- **data_som_blir_osynlig**: 4 366 händelser i data finns kvar men 79 % nås inte (konceptets mätning: 917 av 4 366 nås); 106 funfacts nås via Samtidigt men mellan världar finns ingen koppling; 33 turer, 21 lektioner, 22 lager, kartor (Gammal karta, Platt vy), rikeslagret och religionerna har inget hem.

### Arkitekturbeslut som saknas
- Beslut 3 (ett tidsläge styr allt, Timeline äger tiden) upphävs: konceptet har ingen gemensam tid, 'Lämnar man en värld finns den inte längre'. Kräver beslutsfil och ändring av CLAUDE.md punkt 3 och av texten under 'Projektet' ('Man drar i tiden och ser vad som hände samtidigt på olika håll').
- Beslut 4 (ekvirektangulär rendering till klot) upphävs för fyra av fem världar: Krig och Mat ritar platta kartor, Himlen, Arter och Samtidigt har ingen karta. Skälet till beslut 4, 'ska kunna skickas till en fysisk globskärm', faller.
- Beslut 5 (lager som moduler, registry.js, update/drawOverlay) upphävs: fyra olika ritkoder i stället för ett gränssnitt. Kräver ny regel för vad en 'värld' är (gränssnitt, tillstånd, data).
- Beslut 6 (three.js 0.160.0) blir meningslöst, men raderas inte av sig självt: vendor/three och THIRD-PARTY-NOTICES.md; beslut krävs om det ska bort. Beslut 1 (inget byggsteg) och 2 (data skild från kod) består men prototypen bryter mot 2 (se ovan) och bygget måste rätta det.
- Datamodell: konceptet behöver nya fält i data (värld, gröda, tidsålder, glyf, ordning) och en ny fil per värld (data skild från kod). Ny schema, nytt beslut. Kategorierna behöver inte ändras men blir osynliga som val.
- Adress: ett helt nytt adressformat (#krig, #mat, #himlen, #arter, #samtidigt/<id>). Alla gamla länkar (#y=…&f=…, #t=…, #m=lektion…, utskrivna QR-koder) bryts: prototypen läser bara hash 'krig/mat/…' (varldar.js:170-171, 459). Kräver beslut om länkmappning eller medvetet avbrott.
- Språkregeln (fem språk, samtidigt) bryts av prototypen; en värld kan inte släppas före översättning (CLAUDE.md).

### Länkar och bakåtkompatibilitet
- **bra**: Inget: ingen gammal länk öppnar något relevant. En #y=1066-länk saknar motsvarighet eftersom det inte finns något gemensamt år; närmast vore 'Samtidigt' eller 'Krig' utan år.
- **risk**: Utskrivna lärarlänkar och QR-koder går inte att rädda (lektioner utan hem). Delade länkar till figurer/fokus/riken faller. Webbplatsens sitemap/OG och manifest ska också skrivas om.

### Prestanda (riskbedömning)
- **laddvikt**: Start 0,14 MB / 6 filer (UPPMÄTT av konceptet), Hastings med källa 6,56 MB, Samtidigt 5,88 MB, Mat 6,57 MB: därav källregistret 3,45 MB (UPPMÄTT sources.json) och periodfil. Alltså sjunker startvikten enormt men vikten till första kort är cirka 55-60 % av dagens ~11 MB, inte en tiondel. Bitar per värld (konceptets förslag, ej gjort) skulle ge under 1 MB per uppgift (GISSAT).
- **startsträcka**: Utmärkt (ingen three, inga 4096-canvaser) på papperet. Risk: första kortet väntar på 3,4 MB källregister över 3G (ej provat).
- **bildfrekvens_mobil**: EJ BEDÖMD (programvaru-GL, ingen telefon). Riskbedömning (GISSAT): 2D-canvas är lättare än WebGL, men Himlens helskärmsparallax med mörkläggning och krigskartans kameraflygningar ritas om per bildruta utan gemensam ritväg. Mörkläggningen vid förmörkelse är en ljuskänslighets- och tillgänglighetsrisk (konceptet erkänner det).
- **canvasstorlek**: Inga 4096x2048-ytor; fyra olika canvaser i skärmstorlek. Lägre minne på mobil.

### Tester
- **gar_sonder**: Minst 343 av 556 webbläsarkontroller (heuristik: nämner globe-canvas, #track, year-jump, btn-play, lager, tur, Platt, btn-focus) och troligen merparten av 246 node-testerna som importerar js/ui|layers|controllers|focus|globe|timeline|state (145 filer) tillsammans med 49 om figurer/animationer. Hela CI-uppdelningen tests/jobb.json (27 jobb) och kontrolltackning.mjs måste göras om.
- **nytt_som_behovs**: En ny webbläsarsvit för hall, fem världar, tangentbord (konceptet provade bara Hastings-flödet), 400 px, reducerad rörelse, språkbyte; schema- och datatester för nya fält; test för att varje händelse som visas har källa inom ett tryck (källpolicyn).
- **vad_webblasartestet_inte_bevisar**: Konceptet har prövat bara Chromium med mus; tangentbord utom Hastings, skärmläsare, 320 px, liggande, 200 % zoom, färgkontrast, riktig telefon, Safari/Firefox, användartest och offline är ej provade. En historiker har inte sett grödgrupperingen, tidsåldrarna eller glyferna.

### Översättning
Hela gränssnittet är på svenska och prototypen läser title.sv, summary.sv och note.title.sv direkt (30 .sv-användningar, 2 'sv-SE'). Fem språk betyder: nya UI-strängar för fem världar, dörrar, filter, kortlayout och uppspelning (GISSAT 150 x 5 = cirka 750 poster) och att händelsetexter läses via t() ur model.js. Gröda, tidsålder och glyf måste få namn på fem språk i data. Dessutom löser konceptet inte språkvalets plats (blir en sjätte kontroll). Översättningspass och Sie/vous-regeln gäller. Nuvarande samlade översättningsarbete för tema, lager och turer (tour 50, layer 60, theme 42, lesson 13, teacher 62, quiz 33 nycklar i sv.json) blir övergivet.

### Fysisk glob
Dåligt. Bara Krig och Mat är geografiska; Himlen, Människoarter och Samtidigt har ingen kartform. Beslut 4 (ekvirektangulär) bryts, så samma bild kan inte skickas till en globskärm. Konceptet säger själv 'två världar, inte fem'. En fysisk glob skulle kräva att kartkärnan i C görs ekvirektangulär igen.

### Reversibilitet
Möjlig men bara om den byggs vid sidan av: precedens finns i spel.html (22 rader) och affisch-a.html (18 rader) som egna ingångssidor. Bygg Fem världar som world.html med egen ingång, och låt index.html vara kvar tills Rikard väljer att byta (eller en omdirigering 302). Då kan allt rullas tillbaka genom att peka om ingången. En in-place-ersättning (radera globen, byta main.js) går inte att rulla tillbaka utan git revert av tiotals pull requests.

### Etapper
- 1. Beslutspaket: Rikard avgör täckning (hur når de 79 % en värld?), gemensam tid, språk, fysisk glob, lärarmaterial; skriv beslutsfiler och uppdatera CLAUDE.md. Utan detta ska inget byggas: 2-3 d (+ Rikards tid).
- 2. Fundament vid sidan av: world.html, router, hall, data/ui-nycklar, kartkärna, model.js som datalager, dolt bakom egen adress: 9-10 d.
- 3. Två världar först (Krig och Samtidigt, de som bär mest data och idén) på fem språk, med nya data-fält, schema och tester: 20-25 d.
- 4. De tre andra världarna (Mat, Himlen, Människoarter) och sjunde etappens tillgänglighetspass: 15-18 d, ev. först efter ny datainsamling (Himlen 35, Mat 30, Arter 8 fynd är tunna).
- 5. Täckning för resterande kategorier, länkmappning och beslut om att byta ingång eller radera globen: 25-40 d. Radering först efter Rikards val.

### Figurer och animationer
Går inte att behålla utan nybygge. De 126 animationerna ritar enligt js/animationer.js:1-4 3D-objekt ovanpå klotet med three.js (221 three-träffar i js/animationer/*.js; 84 av 101 figur-/animationsfiler nämner three eller THREE), och 3D-figurerna (64 filer, 14 841 rader + jordens 605) är three.js-meshar på globen. Utan glob och three.js är de oanvändbara; datan (data/animationer 126 filer, 772 KB, moments.json) kan återanvändas för en ny 2D-spelare (cirka 15-25 d, GISSAT) eller släppas. Rikards önskan 'behåll om det går' är alltså INTE uppfylld av p1 som den är byggd: figurerna och animationerna tas bort eller byggs om.

## Kräver Rikards beslut
- p0: (1) vad som händer med de 22 gamla temana, 33 turer, 21 lektioner och 8 förvalen: göms, tas bort eller flyttas till ?avancerat; berör Framsteg-taggens enda ingång (#555/#1379). (2) ordet 'tema'/'ämne' och indelningen i åtta (visningsgruppering, inte kategoriändring). (3) typsnittsregeln (alla mono-etiketter blir Instrument Sans). (4) att Visste du?-kortet inte längre pausar uppspelningen på mobil. (5) radering i etapp 5 och lärarlänkarnas framtid.
- p1: (1) upphäva beslut 3, 4, 5 och ändra 'Projektet'-avsnittet i CLAUDE.md. (2) acceptera att 79 % av händelserna inte nås, eller välja åtgärd. (3) att gamla länkar och utskrivna QR-koder slutar fungera. (4) att globen, three.js och figurerna/animationerna tas bort eller byggs om. (5) fysisk globs framtid.

## Kräver beslutsfil eller CLAUDE.md-ändring
- **p0**: Beslutsfil i docs/beslut/ för: temadata (var den bor, ordet tema), Tillbaka-historiken (ändrar 2026-11-05-adress-501), platt meny/Lager-borttagning (påverkar 2026-11-14-lugn-startvy-och-forval-1574 och 2026-11-14-lager-som-forvalskort-1574), typografin. CLAUDE.md ändras bara om radering i etapp 5 ändrar arkitekturpunkt 5 (lagertypen tur) eller filstrukturen i README.md; punkterna 1-6 orörda.
- **p1**: Beslutsfiler för varje upphävd arkitekturpunkt (3, 4, 5, ev. 6) plus CLAUDE.md-ändring av Projektet, Arkitektur, datamodell (nya fält) och 'Testa innan du är klar'; även docs/referens/arkitektur-beslut.md och docs/arkitektur.md.

## Filkrockar mellan parallella pull requests
- **delade_filer_p0**: index.html (1 209 rader), css/style.css (6 725), js/main.js (1 559), js/ui/panel.js (2 065), js/surfaces.js, js/controllers/address.js, data/ui/{sv,en,de,es,fr}.json (alla pull requests med ny text), tests/webblasare.mjs (32 921 rader), tests/jobb.json. Etapp 1 och 3 krockar med varje öppen UI-PR; kör dem när få UI-PR är öppna eller hål filerna i små steg. Ny kod i js/ui/tema.js och data/vyer.json krockar lite.
- **delade_filer_p1**: Nästan alla: allt i js/ui, js/layers, js/controllers raderas eller ersätts, så varje parallell PR mot dem blir spill. Fryser parallellt UI-arbete tills beslut fattats. Bygget vid sidan av (world.html) minskar krocken men data/ui och data/-schema krockar ändå.

## Agent och modellnivå
- **p0**: Etapp 1 (Tillbaka, fokusfälla, popstate-ordning): Opus eller Sonnet high, arkitekturbeslut. Etapp 2 (temadata): Sonnet high + historiker för indelningen. Etapp 3-4: Sonnet high (gränssnitt), Sonnet medium för testomskrivning och översättningar. Etapp 5 radering: Sonnet medium per modul med Dirigentens arkitekturgranskning.
- **p1**: Etapp 1 och beslut: Opus (arkitektur, källpolicy, datamodell). Etapp 2-4: Sonnet high för världsritning, Opus för dataformat och kartkärna. Källpolicykontroll av nya värld-texter: historiker.
