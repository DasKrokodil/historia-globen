# ark-p6-rummet: arkitektgranskning av p6 Rummet och p7 Historielinjen (fas 4)

Roll: senior mjukvaruarkitekt, ingen webbläsare. Underlag: koncepten i f3, en ren kopia av dagens app (wt) och dess kod, docs/referens/arkitektur-beslut.md, CLAUDE.md. Rättade inget, skapade inga issues. Mina egna mätskript: `ark/closure.py` (statisk importnärmning), `ark/tests.py` (vilka tester som hänger på kvarvarande moduler), `ark/pixel.js` (CPU-tid för prototypens per-pixel-ritning, bara i Node). Märkning: UPPMÄTT = jag räknade eller körde det; GISSAT = bedömning; allt om hur prototyperna beter sig i webbläsare är hämtat ur koncepten och inte omkört.

## Sammanfattning

Båda koncepten går att bygga på riktigt utan att bryta källpolicyn, golvet (400 px, tangentbord) eller 'inga nya beroenden', och båda kan byggas som egen sida jämte globen innan något raderas (mönstret finns: affisch-a.html, spel.html). Skillnaden ligger i vad de kräver av besluten. RUMMET (betyg 3, 28–40 agentdagar): bryter beslut 3 (tid) i bokstaven och kräver data/rum.json (i dag hårdkodat i rummet.js), en avbildning av gamla länkar (prototypen skriver ingen adress) och ok för 'rum' som ny gruppering av de 15 kategorierna. Min viktigaste rekommendation: bygg inte prototypens per-pixel-projektion (jag mätte 28 ms per ritning vid 380 px och 71 ms vid 640 px på molnets CPU, GISSAT för telefon) utan behåll js/globe.js; då behövs inget beslut om beslut 4 och 6, figurerna (58 filer/13 220 rader) och animationerna (126, 4 362 rader) kan ligga kvar som valfritt etapp 4, och fysisk glob stöds av beslut 4:s motivering. HISTORIELINJEN (betyg 4 för teknik, 19–29 dagar): minst prestandarisk (ingen WebGL, cirka 2,1 MB över nätet GISSAT) men tar bort produktens definition: ingen glob, ingen tid som axel, ljust tema, nytt språkbruk. Det upphäver beslut 3, 4, 5 och 6 och CLAUDE.md:24; figurer och animationer försvinner helt; fysisk glob får nästan ingenting. Raderbart: Rummet 278 filer/54 560 rader js (90 %), Historielinjen 291 filer/57 902 rader (95 %) av 302/60 850 (UPPMÄTT, statisk närmning); tester: 176 respektive 186 av 246 *.test.mjs bryts, webblasare.mjs (32 921 rader) skrivs om i båda. Gemensamt före bygge: dela sources.json (3,45 MB) per period, flytta hårdkodad klassificering till data, besluta vad som händer med lärarläget, lektioner, turer, 1 609 händelsebilder (138 M) och orfana data, och pausa automatisk sammanslagning och parallella pull requests under nedmonteringen (index.html, js/, css/ och data/ui/*.json krockar). Lägg beslutsfilerna i docs/beslut/; ändring av CLAUDE.md punkt 3–6, 'Projektet' och 'Utseende' samt allt om lärarläget, namn och fysisk glob är Rikards beslut. Modellnivå: Opus för beslutsfilerna, rumsindelningen med historiker och adressavbildningen; Sonnet high för ratt, glob och tester; Sonnet medium för språk och nedmontering. Jag har ingen webbläsare och har inte kört någon prototyp: allt om prototypernas beteende är hämtat ur koncepten, deras kod och mina radräkningar; konceptens tryck-, kontroll- och MB-siffror är inte omkörda av mig.

## Gemensamt för båda

- Rader i dagens app (UPPMÄTT, wt): 302 js-filer, 60 850 rader; js/ui 65/15 908, controllers 22/4 603, layers 19/5 374, animationer 36/3 889, figurer*.js 58/13 220; style.css 6 725; index.html 1 209; 246 *.test.mjs (+ 17 andra .mjs), tests/webblasare.mjs 32 921 rader; 48 py-tester; data/ui 2 151 nycklar × 5 språk.
- Radantalen för 'raderas' är en statisk närmning (import-trädet ur valda startfiler), inte körning; dynamiska import() ingår inte.
- Mönstret att bygga som egen sida jämte appen finns (affisch-a.html, spel.html, build-site.sh). Inget behöver tas bort för att provbygga; det följer DasKrokodils beslut 2026-12-26.
- Båda skriver en egen adress och ger gamla delade länkar (js/url-state.js, 22 länkar i tests/lankarkiv.json) inget mål. Det är det mest förbisedda beroendet.
- Båda läser sources.json hel (3,45 MB, 13 323 poster) för att källraden ska synas; uppdelning per period är första åtgärden och tools/dela_data.py har redan mekaniken.
- Båda flyttar klassificering som i dag är hårdkodad i JS (rum, epoker, zoner, kategorinamn) – bryter beslut 2 – till data med schema.
- Filkrockar: nedmonteringen rör index.html, css/style.css, js/main.js, data/ui/*.json, tests/webblasare.mjs och docs; pull requests som rör dessa krockar. Data-pull requests (data/handelser/ och dess genererade filer) krockar inte. Pausa automatisk sammanslagning (beslut 2026-12-16) under bytet.

## p6-rummet

**Byggbarhetsbetyg: 3 av 5.** 3 av 5. Tekniskt görbart i etapper med befintlig glob, data och QR-kod, och reversibelt tills steg 5. Drar ned: tre beslut som saknas (tid, rum, länkar), prototypens egen ritväg är olämplig för telefon (28–71 ms per ritning, uppmätt CPU) och måste ersättas, ratten som enda ingång är obeprövad på människor, och hårdvaran ligger utanför kod.

### Vad det kostar (dagar)

Cirka 28–40 agentdagar (GISSAT; ur radantal och arbetspaket, ingen kalibrering mot tidigare leveranser). Uppdelat: A beslut, data, schema och uppdelad sources.json 5–7; B ratt och tillståndsmaskin med adress, tangentbord, mushjul, drag, långt tryck 4–6; C glob på befintlig three.js-glob med en punktlager-vy, flygning, Samtidigt-tändning 3–5; D sidoskärm, källrad, Källa med riktig QR (js/ui/qr.js finns), Samtidigt, Sök 4–6; E fem språk 1–2; F tester, validate-site.py, build-site.sh 4–5; G nedmontering, dokument, CLAUDE.md 4–7 (6–9 med gamla länkar och frysning). Figurer/animationer, valfritt: +3–6. Konceptets egna 12–18 dagar täcker bara B–D och lämnar tester, nedmontering och språk utanför. Hårdvaran (rund skärm eller projektion, vred med tryck, två knappar) är inte kod: minst veckor, GISSAT, utanför mitt underlag.

### Återanvänds

- All innehållsdata: data/genererat/handelser*.json, events.json, sources.json, funfacts.json, teman.json (som kapitel), land.json, genererat per språk. Prototypen läser bara dessa fem (rummet.js:42, :66, :70, :71) och skriver inget om (UPPMÄTT, läst ur koden).
- Kod som kan stå kvar (statisk importnärmning ur wt, UPPMÄTT): 24 filer, 6 290 rader av 302 filer/60 850 rader: js/globe.js (960), globe-detail.js, texture-size.js (telefon och svag enhet får redan 2048×1024), region-frame.js, model.js (1 144), i18n.js (293), state.js (478, mest ska trimmas), url-state.js (248, skrivs om), layers/events.js (625), basemap.js, registry.js (324), ui/qr.js (301, med oberoende prov tests/qr.test.mjs: ersätter prototypens QR-modell), date-events.js, footprint.js, global-events.js (en händelse saknar plats; den hanteras redan).
- Verktyg och datatester som inte rör gränssnittet: tools/dela_data.py (utökas att dela sources.json per period), tools/oversattning.py, tools/textlangd.py, 48 py-tester och 40 av 246 *.test.mjs som inte rör js alls (UPPMÄTT).
- Mönstret med egna ingångssidor jämte huvudsidan (affisch-a.html, spel.html) gör att Rummet kan byggas som egen sida innan något tas bort.
- Befintlig ordning av tid: data/perioder.json har bara 3 uppdelningar; prototypens 14 epoker (ERA_B/ERA_L, rummet.js:30–31) är hårdkodade och ska flyttas till data, inte återanvändas.

### Raderas

- Med three.js-globen kvar: cirka 278 filer och 54 560 rader js (90 %) av dagens 302/60 850 (statisk närmning, UPPMÄTT; dynamiska import() ej räknade). Per mapp: js/ui 65 filer/15 908 rader, js/controllers 22/4 603, js/layers 19/5 374 (utom events, basemap, registry), js/focus 9/878, js/animationer 36/3 889 + animationer.js 473, js/figurer*.js 58/13 220 (om de inte hålls kvar).
- css/style.css 6 725 rader och index.html 1 209 rader skrivs om till små filer; scripts/validate-site.py (2 255 rader, 28 funktioner) och build-site.sh har långa listor över filer och data som ska krympa.
- Tester: 176 av 246 *.test.mjs bryts eller raderas (30 överlever statiskt, 40 rör ingen js; UPPMÄTT, statisk närmning, några av de 30 testar lager som ändå tas bort). tests/webblasare.mjs (32 921 rader, cirka 556 check-anrop) och 8 andra webbläsartester skrivs om; de hänger på klotet, tidsreglaget, menyer och lager. Lärartester, turtester (tour.test.mjs 532 rader) och 35 animationstester/14 figurtester följer med om figurerna tas bort.
- Gränssnittstexter: data/ui har 2151 nycklar per språk i sv.json (UPPMÄTT), varav 218 'resa' och 187 'prova'; efter bygget återstår uppskattningsvis 150–300 (GISSAT). Cirka 1 900 nycklar × 5 filer blir föräldralösa och ska raderas (minskar översättningsskulden).
- Data som inte längre visas (slaktlistan punkt 11–14): data/empires 15 M, religions*.json 4,1 M, forntida-kust 5,9 M, routes 0,8 M, turer 1,9 M, bildlager 0,7 M, animationer + moments 1,5 M, images/events 138 M (1 609 händelsebilder), images/karta 185 M (UPPMÄTT med du -sh). Raderas inte ur git (historiken bevaras), men besluta: ta ur bygget och arkivera i en arkivgren, eller behåll? Verktygen i tools/ för dessa (riken.py, religioner*.py, bild_hamta.py m.fl.) blir utan mottagare.
- Lärarlägen: 21 lektioner, Quiz, Dagens fråga, Samtidighetsjakten, För lärare, 33 turer (slaktlistan punkt 5 och 9). Det är en produktbeslutsfråga, inte teknisk.

### Arkitekturbeslut som saknas

- Beslut 3 (Timeline äger tiden, ett år styr allt) bryts av konceptet: tillståndet är rum, epok eller kapitel och postindex (rummet.js:41 `S = {themeIdx, era, evIdx, mode}`); inget år, inget intervall, inget Hoppa till år. Kräver nytt beslut och Rikards ok, och ändring i CLAUDE.md punkt 3. Billigare variant: låt Timeline stå kvar som dold klocka (året = vald händelses år) så att Samtidigt, filter och adress kan lita på ett år. Rekommenderas; då bryts inte beslut 3 till bokstaven.
- Beslut 5 (fem lagertyper, registry): bara punktlagret och grundkartan finns kvar. Registry med två poster är överkonstruktion men skadar inte; kräver beslutsfil om registry ska tas bort, annars inget. Områden, linjer, bildlager och tur försvinner som produkt, vilket CLAUDE.md punkt 5 måste skriva.
- Beslut 4 (ekvirektangulär rendering) och 6 (three.js 0.160.0): prototypen ritar klotet med egen 2D-canvas och per-pixel-projektion (rummet.js:232–262, ritaBas), alltså en tredje ritväg utan three.js. Jag rekommenderar att den INTE tas till produktion: behåll js/globe.js. Då krävs inget nytt beslut om 4 och 6. Väljer Rikard ändå per-pixel-vägen krävs beslutsfil om att three.js tas bort (beslut 6) och att en ny ritväg läggs till beslut 4 (jämför regionvyn #1641).
- Beslut 2 (data skild från kod) är bruten i prototypen: KAT (kategori→rum), KAP (tema→rum), RUM, ERA_B, ERA_L, WARN och texterna ligger i rummet.js:30–37. Måste flyttas till en ny data/rum.json med schema i schemas/ och validering; kräver beslutsfil (ny datamodell).
- Kategorier och datamodell: de 15 kategorierna (CATEGORIES i model.js:26) ändras inte, men 'rum' är en ny gruppering ovanpå, 8 st, och CLAUDE.md kräver DasKrokodils ok för ändrade kategorier. Behandla som ok-fråga. Rumsindelningen är ogranskad av historiker (konceptets risk 1); Människan (303) blandar mat, sport och barn, Idéer, konst och språk är en enda kategori, 772 händelser.
- Adress och bakåtkompatibilitet: prototypen skriver ingen adress alls (ingen history, hash eller popstate i rummet.js; grep: 0 träffar på history.). Dagens delbara länkar (js/url-state.js, 248 rader, fälten y, y2, f, t, s, m, r, v, d, u, c, g, p, ma, och äldre ?tur=) har 22 länkar i tests/lankarkiv.json som facit (UPPMÄTT). Behövs: ny adress med stabila id (rum, kapitel, händelse-id, inte postindex) och en avbildning av gamla länkar (y och f till närmaste händelse eller rum; t och s till kapitel). Länkar med lektion eller lärare (m=lektion, r=teacher) har inget mål. Kräver beslutsfil: vilka gamla länkar ska fortsätta fungera.
- Språk: tangentbordsbruk, 400 px och källrad utan tryck är Rikards heliga och prototypen klarar dem (SETT/UPPMÄTT enligt konceptet; jag har ingen webbläsare). Men prototypen respekterar inte prefers-reduced-motion i js (grep rummet.js: 0 träffar; css 1), och ratten flyger 0,14 per bildruta oavsett. Måste in i bygget.
- Utseende: CLAUDE.md-utseendet (mörkt, mässing, IM Fell/Instrument Sans/IBM Plex Mono, mörkt endast) behålls i p6 men 'rummet byter ljus med tiden' är nytt. Ok från Rikard.
- Källpolicy kräver inget nytt beslut: källrad utan tryck, draft visas inte, temaingresser utan källa (20 av 22) visas inte. Men 'Samtidigt'-urvalet (högst nio, 1 500 km, rankat på överlapp, rummet.js:~118–135) är en egen heuristik och ska märkas som beräkning; kuraterade fun facts (funfacts.json) är de enda påståendena.
- Fysisk glob: beslut 4:s motivering (samma platta bild ska kunna skickas till en globskärm) är exakt konceptets stöd; det finns ändå ingen beslutad hårdvaruarkitektur. CLAUDE.md säger att hårdvara planeras utanför kod. Ett beslut om gränssnittet mellan kod och hårdvara (tillståndet som tre tal i adress, en sändning av 4096×2048-bilden) behövs först när hårdvara finns.

### Prestanda och risk

- Laddvikt: konceptets 6,9 MB okomprimerat vid start (inte omkörd av mig). Min egen jämförelse: produktionen mätt 2026-12-20 var 9,1 MB okomprimerat och 3,1 MB över nätet (docs/granskningar/2026-12-20-prestanda/rapport.md; UPPMÄTT av den rapporten), alltså kvot cirka 2,9. Samma kvot på 6,9 MB ger cirka 2,4 MB över nätet (GISSAT). Konceptets egna siffror för dagens sajt (12,2 och 10,8 MB i olika rapporter) mäts på olika sätt: jämför bara siffror med samma metod. sources.json 3,45 MB (13 323 poster) och handelser.json 1,6 MB står för det mesta; uppdelning per period (tools/dela_data.py har redan mekaniken) ger start under 3 MB okomprimerat (GISSAT).
- Per-pixel-projektionen: jag mätte bara CPU-tiden för funktionen ritaBas (samma kod utan canvas, i Node på molnets 4 kärnor): cirka 28 ms per ritning vid W=380, 71 ms vid W=640 (dpr 2 på 400 px bred skärm) och 108 ms vid W=760 (UPPMÄTT, 40 ritningar, relativt, inte telefon och inte bildfrekvens). Flygningen mellan händelser tar cirka 30–40 ritningar (k=0,14 i rummet.js:frame): med 71 ms per ritning blir det 2–3 s hackig rörelse på en CPU som den här (GISSAT för telefon, kan vara 2× bättre eller sämre). Risk: hög om vägen tas till produktion. three.js-globen med 2048×1024-textur på telefon använder GPU och kostar CPU bara per lagerritning.
- Perpetuell rAF: frame() körs alltid och ritar om hela överlägget varje bildruta, upp till 908 prickar i ett rum (rummet.js:ritaPrickar; 'alla = theme().ids'), och skriver window.__rummet varje bildruta. Dagens kritik k3 gällde samma mönster (vilande glob ritas om). Åtgärd: rita bara vid ändring och när pulsen behövs, stäng av vid reducerad rörelse. Ej mätt av mig.
- GPU-minne: dagens glob har två 4096×2048-texturer (cirka 89 MB, beräknat i prestandarapporten) och 2048 på telefon. Behåller man globen blir det kvar. Per-pixel-vägen har inget GPU-minne men 410 000 pixlar per ritning i JS.
- Hela temat Mat och grödor drar 9,5 MB enligt konceptet (periodfiler hämtas hela); samma lösning som ovan (dela per period eller per tema).
- Bildfrekvens på telefon: kan inte bedömas här (programvaru-GL). Ska mätas på riktig telefon i etapp 3.

### Tester

- tests/webblasare.mjs (32 921 rader, cirka 556 check-anrop) och 8 andra webbläsartester måste skrivas om; ENDAST/UTAN-mekaniken kan återanvändas. Nytt test bör täcka: de tre uppgifterna, 400 px utan sidoscroll, tangentbord (ratt, Källa, Samtidigt, Sök, Esc), källrad på varje visad händelse, adresser (nya och avbildade gamla), prefers-reduced-motion, att inga anrop går utanför egen domän.
- Enhetstester: 176 av 246 *.test.mjs bryts statiskt (UPPMÄTT), 30 överlever, 40 är dataprov. tests/url-state.test.mjs och tests/lankarkiv.json (22 länkar) måste ändras medvetet: lankarkivets regel är 'ändra aldrig ett facit utan ett beslut', så avbildningen av gamla länkar kräver beslut först.
- Bevis som saknas även efter bygget: riktig telefon och fingrar, skärmläsare (rummet.js använder aria-live 'live' men ingen provad skärmläsare), Safari och Firefox, användartest (bör vara grind före nedmontering). Konceptets 'Hastings 3 tryck och 3 vridtag' är stegräkning i Chromium, inte bevis för att ratten är begriplig.
- Datatester (validate-site.py kontrollerar att varje import finns och att data stämmer) måste få nya listor; bygget kopierar i dag allt under js/, så en kvarglömd modul syns direkt.

### Översättning (fem språk)

- Prototypen är bara svensk (index.html lang=sv, texterna i rummet.js). CLAUDE.md kräver sv, en, de, es, fr i samma pull request och 'antalet oöversatta texter får aldrig öka'.
- Nya texter: 8 rumsnamn, 14 epoknamn, tre lägesnamn, knappar (Källa, Samtidigt, Sök, Spela), statusrader, 'slut på temat', innehållsvarning, QR-förklaring, aria-etiketter: uppskattningsvis 70–100 strängar × 4 språk (GISSAT). Kapitelnamn kommer ur teman.json (som redan har översättningar? ej kontrollerat).
- Händelsetexterna är redan översatta per språk (data/genererat/*.en|de|es|fr.json; UPPMÄTT att filerna finns), så den stora volymen (konceptet: cirka 76 000 textobjekt) kräver inget nytt, bara att vyn väljer rätt språkfil.
- Ordval: 'Ratt', 'Rum', 'Spela', 'Samtidigt' kan bli nya Följ/Fokus (fas 2-kritiken); ordlistan docs/ordlista-oversattning.md bör kompletteras. Tilltal efter ålder gäller (du i elevtexter; lärare/elever får ingenting här).
- Minskar skulden: cirka 1 900 nycklar × 5 språk raderas.

### Etapper (högst fem)

- 1. Beslut och data utan att röra appen (5–7 d): beslutsfiler (Timeline som dold klocka eller inte, data/rum.json, avbildning av gamla länkar, vad som händer med lärarläget), data/rum.json + schema + validering, historikergenomgång av rum och kapitel (2–3 d, utanför kod), dela sources.json per period, stabila id i adress. Grind: Rikards ok på besluten.
- 2. Egen sida rummet.html på befintlig three.js-glob (10–14 d): ratt (tangentbord, hjul, drag, långt tryck), tre lägen, källrad, Källa med riktig QR, Samtidigt, Sök, fem språk, reducerad rörelse, adress. Huvudappen oförändrad; sidan bakom egen länk eller ?prova=, som spel.html.
- 3. Mätning och användartest (4–5 d): nytt webbläsartest, 400 px, riktig telefon och bildfrekvens, skärmläsare, 5–8 personer per grupp (k11 ber om det). Grind: DasKrokodils val; här kan konceptet falla utan att något raderats.
- 4. Valfritt, figurer och animationer (3–6 d): stilla 3D-figur vid vald händelse och 'Spela ögonblick' från sidoskärmen om DasKrokodil vill ha kvar dem (se nästa fält). Kräver beslut om en sjätte kontroll.
- 5. Byte av ingång och nedmontering (6–9 d, enda envägssteget): tagga v6-globen, frys andra pull requests (data/ui/*.json och index.html krockar annars), peka index.html på Rummet, redirect av gamla länkar, radera 278 filer, tester, data och dokument, skriv om CLAUDE.md och docs/arkitektur.md (712 rader) i en sammanhållen serie.

### Reversibilitet

God fram till steg 5: sidan byggs jämte appen (som affisch-a.html och spel.html), inget raderas före DasKrokodils val. Steg 5 är envägs i praktiken men kan återställas ur taggen v6-globen och arkivgrenen; data, källor och översättningar rörs inte. Risk: pull requests från Andreas och DasKrokodils agenter som rör index.html, js/, css/ och data/ui/ under nedmonteringen, och automatisk sammanslagning (beslut 2026-12-16) bör pausas under bytet.

### Figurer och animationer

Passar bara om three.js-globen behålls. 3D-figurerna (58 filer, 13 220 rader js/figurer*.js, 482 3D-former enligt fas 2) och animationerna (126 st, js/animationer/ 36 filer + animationer.js 473 rader = 4 362 rader, data/animationer 772 K, moments.json 732 K; UPPMÄTT) är three.js-objekt ovanpå klotet och hänger på globe.js (animationer.js importerar THREE, R, latLonToVec3 ur globe.js; figur3d.js likaså). Med prototypens egen 2D-canvas går de inte att visa alls, och då försvinner de. På en fysisk glob följer de inte med: beslut 4 sätter bara canvasbilden på globskärmen, 3D-objekt ovanpå är bara på skärmdubbeln. Förslag för DasKrokodils önskan: kvar i etapp 4 som 'Visa' på sidoskärmen (stilla figur vid vald händelse och animationens slutbild; kräver beslut om en sjätte kontroll eftersom långt tryck är Spela), behåll de 78 som tidens idé behöver och gör 48 till stilla kort enligt k3, och arkivera resten. Animationernas texter måste fortfarande ha källor (moments.json: ej kontrollerat av mig om varje animation pekar på sources). 35 animationstester och 14 figurtester överlever statiskt så länge globe.js behålls.

## p7-utomstaende

**Byggbarhetsbetyg: 4 av 5.** 4 av 5 för teknisk byggbarhet: litet skal, ingen WebGL, all data och sök finns, stabil adress redan i prototypen, minst prestandarisk, kan byggas som egen sida. Betyget gäller bara bygget. Produktbeslutet (ingen glob, ingen tid som axel, ljust tema, namn och domän) är det som avgör, och där är konceptet det mest ingripande av de två; konceptet erkänner själv att platsen är borta och att fysisk glob får nästan ingenting.

### Vad det kostar (dagar)

Cirka 19–29 agentdagar (GISSAT; konceptet säger 20–30 varav 5–8 nedmontering). Uppdelat: A beslut, data/linjer.json (zoner, bytesregel, dagens linje), sources uppdelad, stabil adress 3–5; B skal (topp, LED-utrop, linje, spår, två dialoger), tillgänglighet, autoplay med reducerad rörelse, svep 7–10; C Sök (js/search-index.js, 158 rader, finns), Samtidigt-lista, Källor 2–3; D fem språk 1–2; E tester, validate-site.py, build-site.sh 3–5; F nedmontering 5–8 (bara om globen tas bort). Utan nedmontering 13–21. Prototypen är 317 rader js + 109 css + 63 html; riktig version uppskattningsvis 1 500–2 500 rader (konceptets gissning, jag instämmer, GISSAT).

### Återanvänds

- All innehållsdata: handelser.json (index) och periodfiler, sources.json, funfacts.json, teman.json. Prototypen läser bara dessa (app.js:43–47, :56–58; UPPMÄTT ur koden).
- Kod: statisk närmning ur model.js, ui/qr.js, url-state.js, i18n.js: 11 filer, 2 948 rader (UPPMÄTT); därtill search-index.js (158) och delar av ui/sources.js (544) för källlistan. Ingen globkod, ingen three.js, inget lager. Notera att prototypen har egna kategoridefinitioner i app.js:11–17 (15 kategorier med namn och färger i JS): dubblerar CATEGORIES i model.js och bör läsas därifrån.
- Data- och översättningsverktyg (dela_data.py, oversattning.py, textlangd.py), 48 py-tester och 40 dataprov i *.test.mjs; 20 av 246 *.test.mjs överlever statiskt (UPPMÄTT), bland dem qr, search, state, global-events.

### Raderas

- Nästan allt: cirka 291 filer och 57 902 rader js (95 %) av 302/60 850 (statisk närmning, UPPMÄTT). three.js (vendor/three/0.160.0, 672 K), js/globe*.js, hela js/layers (19 filer, 5 374 rader), js/ui (65 filer, 15 908), controllers (22/4 603), figurer (58/13 220), animationer (36/3 889 + 473), region, platt vy, tidslinje (timeline.js 1 308 rader).
- css/style.css (6 725 rader) och index.html (1 209) ersätts med cirka 110 + 60 rader i prototypen (riktig version större); det mörka observatorietemat, IM Fell English och mässingen ersätts av ljust papper (slaktlistan punkt 11).
- Tester: 186 av 246 *.test.mjs bryts eller raderas (UPPMÄTT, statisk närmning); tests/webblasare.mjs (32 921 rader) och 8 andra webbläsartester skrivs om. Lärar-, tur-, animations- och figurtester försvinner (35 + 14 + tour 532 rader m.fl.).
- Data: samma som Rummet (riken, religioner, routes, bildlager, forntida-kust, turer, animationer, moments, 1 609 händelsebilder 138 M, images/karta 185 M) och dessutom koordinaterna används inte (platsen blir en textrad; händelsernas location finns kvar i data men visas inte), vilket förstärker föräldralösheten hos land.json, land-10m.json, platser.json (24 M), vatten.json och platsgränserna.
- Gränssnittstexter: samma ~1 900 nycklar × 5 filer raderas.
- Lärarlägen och Lär-delen raderas utan ersättning (konceptets slaktlista punkt 10).

### Arkitekturbeslut som saknas

- Konceptet tar bort produktens definition: CLAUDE.md:24 'Historia-globen är en snurrbar jordglob … man drar i tiden'. Utan glob och utan tid som axel är det inte längre samma produkt, och namnet, domänen historiagloben.se och 'ett hobbyprojekt med öppen källkod som på sikt kan visas på en fysisk glob' måste omprövas. Detta är Rikards produktbeslut, inte ett arkitekturbeslut; det måste fattas före allt annat.
- Beslut 3 (Timeline äger tiden): tiden avskaffas som axel, stationerna ligger med jämna avstånd (inget tidsreglage, ingen decennieskala). Samtidighet blir 'byte' enligt en egen regel (±2 % av avståndet till nutid, minst 25 år, epoker över 3 000 år räknas inte; app.js:89–95). Kräver nytt beslut och CLAUDE.md-ändring av punkt 3. Min bedömning: Timeline kan inte behållas ens som dold klocka utan att bli en tom klass; staten blir linje och stations-id.
- Beslut 4 (ekvirektangulär rendering), 5 (lager som moduler) och 6 (three.js som enda externa beroende): alla tre upphör att gälla (ingen glob, inga lager, inga externa beroenden alls). Kräver en beslutsfil som ersätter dem och ändringar i CLAUDE.md punkt 4–6 och i docs/referens/arkitektur-beslut.md samt docs/arkitektur.md (712 rader). Beslut 1 (inget byggsteg) och 2 (data skild från kod) berörs inte, men prototypen bryter 2 delvis: zoner (ZONER, app.js:20), kategorinamn och färger (CATS, app.js:11–17) och linjernas urval ligger i JS och ska flyttas till data/linjer.json med schema.
- Utseende: ljust tema, två typsnitt i stället för tre, bort med IM Fell English och mässing; CLAUDE.md-avsnittet 'Utseende' säger 'avsiktligt bara mörkt'. Ok från Rikard och ändring i CLAUDE.md.
- Datamodell: inga nya fält krävs; linjer är de 22 teman (täcker 906 av 4 366, 20,8 %) och de 15 kategorierna (täcker 4 365). Kategorilinjer utan indelning (Krig 661 stationer, Kultur 772) är en produktfråga. Zoner, bytesregeln och 'Dagens linje' (som väljer bland 22 teman utom Förintelsen) är redaktionella regler som ska i data och få historikergranskning.
- Adress och bakåtkompatibilitet: prototypen skriver #linje=<id>&st=<händelse-id>(&ak=0) (app.js:121), ett nytt, stabilt format som bygger på id och inte index (bättre än Rummet). Det krockar inte med js/url-state.js eftersom det är en ny sida, men dagens delade länkar (#y=…&f=…, tur, lektion; 22 länkar i tests/lankarkiv.json) förlorar sitt mål: år och kamera finns inte, fokus på krig/rike/religion/väg/plats finns inte. Avbildning: f=theme:… till linje, y till närmaste station (på vald linje?) kräver beslut. Länkkontraktet i lankarkivet kräver beslutsfil för varje ändrat facit.
- Källpolicy kräver inget nytt beslut: källan står på kortet (status och första källans titel och licens, 0 tryck), 'Källorna skiljer sig' visas, draft visas aldrig, och en händelse utan uppslagbar källa visas som 'källa saknas'. Jag har inte kört prototypen.
- Fysisk glob: beslut 4:s fysiska globskärm blir meningslös utan klot; konceptet självt bedömer det 'dåligt'. Dokumentera att den fysiska globen då är ett separat spår.
- Golv: konceptet säger att 12 px förekommer (zonetiketter) trots 14 px-kritiken och att 5 kontroller räknas på 400 px (UPPMÄTT av konceptet). Autoplay vid start ('tåget rullar när sidan öppnas') kräver att WCAG 2.2.2 (paus) uppfylls: Åk med/Stanna finns, prefers-reduced-motion stänger autoplay (app.js har 1 träff, ej provat med emulering).

### Prestanda och risk

- Laddvikt: konceptets 6,07 MB okomprimerat vid start, 12 anrop (inte omkörd av mig). Konceptets gzip-uppskattning 1,4 MB är optimistisk: produktionens uppmätta kvot okomprimerat/över nätet var cirka 2,9 (9,1 → 3,1 MB, prestandarapporten 2026-12-20), vilket ger cirka 2,1 MB (GISSAT). sources.json 3,45 MB och index 1,6 MB är större delen; uppdelning per period ger under 3 MB okomprimerat (GISSAT).
- Ingen WebGL, ingen textur, ingen GPU-last: stor förbättring på svaga telefoner jämfört med dagens två 4096×2048-texturer (cirka 89 MB beräknat). Bildfrekvens är inte frågan (DOM och CSS, ingen animationsloop). Skolmobilens uppmätta tid till glob redo (15,7 s första gången) skulle sjunka kraftigt (GISSAT).
- Byten: byten(ev) gör en linjär sökning över alla 4 365 händelser per anrop (app.js:90–94, UPPMÄTT ur koden); det räcker vid visning av en station men blir märkbart om det görs för varje station på en lång linje samtidigt (Krig 661 stationer, Kultur 772). Ej mätt. Spåret ritar 772 stationer som miniatyr: ej mätt.
- Lean-back-start hämtar bara det första kortets periodfil, men 'Dagens linje' måste hämta teman.json och händelseindex innan något syns; start 6 MB gör att första kortet kommer sent på 3G (ej mätt).
- Texten per station hämtas ur periodfiler på 300–690 K var (handelser-*.json) först när en station visas; en lång linje över flera perioder hämtar flera filer (som i dag).

### Tester

- Samma omskrivning som Rummet men enklare: ingen WebGL, så testet kan köras utan SwiftShader. tests/webblasare.mjs (32 921 rader) och 8 andra webbläsartester skrivs om; ENDAST/UTAN kan behållas.
- Enhetstester: 186 av 246 *.test.mjs bryts eller raderas, 20 överlever, 40 dataprov (UPPMÄTT, statisk närmning). Nytt behövs för bytesregeln (ren funktion, bör ligga i egen modul med prov), stationsordning, Dagens linje (deterministisk per dygn och tidszon), zoner, adress (linje, station, ak=0).
- Konceptets uppmätta tangentbord (Tab-fälla 0 av 30, Esc, Tillbaka) och 400/320 px är en bra grund men gjord i Chromium på en prototyp. Ej provat: riktig telefon och svep, skärmläsare (bara roller), liggande skärm och 150–200 % zoom, Safari och Firefox, användartest.
- Datatester och källpolicytest (varje visad händelse har uppslagbar källa; 0 av 4 366 saknar) bör bli bygggrind i validate-site.py.

### Översättning (fem språk)

- Prototypen är bara svensk. Konceptet räknar 4 språk × cirka 60 strängar (rimligt, GISSAT) plus 15 kategorinamn, 8 zoner, linjenamn (teman har namn per språk), LED-utropets mallar ('NÄSTA STATION · … · BYTE: …') och dialogtexter.
- Ordförrådet är nytt: Linje, Station, Byte, Zon, Åk med, Slutstation, Samtidigt. Tunnelbanemetaforen översätts inte ordagrant: 'byte' = Umsteigen/correspondance/transbordo/interchange och 'linje' = Linie/ligne/línea/line fungerar, men ordlistan (docs/ordlista-oversattning.md) måste kompletteras, och LED-utropet i versaler kan bli långt på tyska.
- Händelsetexter finns redan per språk; vyn måste välja språkfil. Kategorinamn finns i model.js (15 kategorier med namn per språk: ej kontrollerat), vilket är ännu ett skäl att läsa dem därifrån.
- Minskar skulden: cirka 1 900 nycklar × 5 språk raderas.

### Etapper (högst fem)

- 1. Beslut och data utan att röra appen (3–5 d): först Rikards produktbeslut om globen och tiden (se arkitekturbeslut), sedan data/linjer.json (zoner, bytesregel, Dagens linje och dess undantag) + schema, historikergranskning av bytesregeln, sources uppdelad per period, stabil adress (#linje, st).
- 2. Egen sida linjen.html (7–10 d): skal, spår med role=slider, LED-utrop, Sök (js/search-index.js), Samtidigt-lista, Källor, fem språk, svep, reducerad rörelse, ljust tema med egna CSS-variabler. Globen lämnas orörd.
- 3. Mätning och test (3–4 d): webbläsartest, 400/320 px, liggande och 200 % zoom, skärmläsare, riktig telefon, 5–8 personer; särskilt om stationerna utan plats och tid som axel förstås, och om Dagens linje-starten känns som film eller verktyg.
- 4. Grind och ingång (1–2 d): DasKrokodil väljer; om ja flyttas Historielinjen till startsidan och globen ligger kvar som egen sida (tre.js och lager orörda). Detta är fortfarande fullt reversibelt.
- 5. Nedmontering, bara om globen avvecklas (5–8 d, envägs): tagga och arkivera, frys pull requests, radera 291 filer, three.js, 186 tester, data och dokument, skriv om CLAUDE.md, namn och domänfrågor. Jag avråder från att göra detta i samma steg som 4.

### Reversibilitet

Etapp 1–4 reversibla fullt ut (egen sida). Etapp 5 är den enda envägsåtgärden och är större än Rummets (95 % av js och hela produktidén). Återställning ur tagg och arkivgren, men i praktiken skulle ett återtag efter publicering vara en ny byggnad. Bygg inte ihop etapp 4 och 5.

### Figurer och animationer

Försvinner. Utan glob och utan klot finns inget att ställa 3D-figurerna på (58 filer, 13 220 rader) eller att spela 126 animationer på (js/animationer/ + animationer.js 4 362 rader, data/animationer 772 K, moments.json 732 K). Det går inte att behålla delar utan att bygga en annan renderare. Det som kan bärgas är innehåll, inte rörelse: animationernas bildtexter (8 089 ord enligt fas 2, k3-006) kan bli stilla 'Visste du?'-rader på stationens kort om varje animation har egna källor (ej kontrollerat av mig), och slagfälts- och väsenfigurerna kan arkiveras i en arkivgren. Detta strider mot DasKrokodils önskan att behålla figurer och animationer om det går, så konceptet bör därför rankas lägre mot det kriteriet. Om han vill ha dem kvar är Historielinjen i praktiken utesluten.

## Vad som kräver beslutsfil i docs/beslut/ och vad som kräver Rikard

- Kräver Rikards beslut (produkt): ska globen och tiden som axel vara kvar (Historielinjen säger nej); lärarläget, de 21 lektionerna, turerna och Personer/Kvinnors historia; ljust eller mörkt tema; vad som händer med 1 609 händelsebilder och orfana data; namn och domän om globen försvinner; fysisk glob som eget spår.
- Kräver beslutsfil + ändring i CLAUDE.md: beslut 3 (tid; Rummet: dold klocka eller nytt tillstånd; Historielinjen: upphävt), beslut 5 (lager), för Historielinjen även 4 och 6 och rad 24 i CLAUDE.md; för Rummet bara om prototypens per-pixel-ritväg väljs.
- Kräver beslutsfil (datamodell): data/rum.json med rum, kapitel och epoker (Rummet); data/linjer.json med zoner, bytesregel och Dagens linje (Historielinjen); ok för att 'rum' grupperar de 15 kategorierna.
- Kräver beslutsfil (länkar): vilka gamla länkar som ska leva (länkarkivets regel: inget facit ändras utan beslut).
- Kräver inget beslut: dela sources.json per period; använda js/ui/qr.js i stället för QR-modellen; läsa kategorinamn ur model.js; stoppa perpetuell rAF; prefers-reduced-motion; bygga som egen sida.

## Vad jag inte har gjort

- Ingen webbläsare, ingen prototyp körd, ingen bildfrekvens, inget användartest. Konceptens egna siffror (tryck, kontroller, MB, fri yta) är inte omkörda.
- Dagsuppskattningarna är bedömningar ur radantal och arbetspaket, inte kalibrerade mot tidigare leveranser.
- Jag har inte kontrollerat om varje animation i data/moments.json pekar på egna källor, eller om temanamn och kategorinamn har alla fem språken.
- Pixelmätningen i Node är CPU-tid på molnets processor för samma kod utan canvas; den säger inget om telefonens bildfrekvens.
