# Följ en plats och tryck Spela, på telefon (#3557)

Datum: 2026-12-13. Del av #3557. Ingen kod, ingen data och inga verktyg är ändrade; det här är ett underlag med förslag. Roll: `ux-tillganglighet` (lins 1 och 7), genomgång per yta med de sex frågorna. Mål: **M1** (förstå på tio sekunder), **M2** (tid och glob först), **M5** (fungerar på mobil och med lugn rörelse), **M6** (rimligt att underhålla, därför små steg först).

Mätt på `main` `cf747c80a` (2026-12-13), Chromium via Playwright med pekskärm (`hasTouch`, `isMobile`), egen port, three.js från lokal kopia. **Det är inte riktig Safari.** Flödet: Meny, Sök och följ, sök, tryck på träffen, tryck Spela, mät och ta skärmbilder. Två huvudfall: **Småland** (landskap, öppnar platsens karta själv, sex händelser) och **Kazakstan** (land, sju händelser, visas på globen med platskortet). Sverige (14 stopp) som jämförelse. Skärmbilderna (före) ligger på grenen `skarmbilder`, mappen `issue-3557/` ([lista längst ned](#skärmbilder-före)).

## Kort version

1. **Det du såg stämmer, och det är värre i Safari än på 852 px höjd.** En iPhone 14 Pro har i Safari ungefär 393 × 660 px synligt (Playwrights egen profil för enheten har samma mått). Med Småland, hjälptexten öppen och pausen igång lämnar sju lager över kartan **140 px kartyta av 660 (21 %)**. I liggande (852 × 393) syns kartan på **11 % av ytan**.
2. **Pausen är 2 sekunder, hårdkodat, och bara för platser med färre än tolv händelser.** Den syns 2,7–2,9 s och följer inte valet "Fortsätt själv". Större platser (Sverige), krig och resor väntar på Fortsätt. Med en meny öppen fortsätter spelningen bakom menyn.
3. **Den klippta skärmen har tre orsaker, och ingen är att sidan flödar i sidled** (`scrollWidth` = `innerWidth` i alla mätningar): etiketten vid markören är cirka 440 px bred på en 393 px bred skärm, Följ-raden i liggande telefon (852 px bred layout) går över båda kanterna, och sökfältet i Sök och följ är 14 px, vilket sannolikt får Safari på iPhone att zooma in sidan (antagande, ej provat på riktig iPhone).
4. **Rekommendation (A):** ett följark i botten i stället för Följ-rad, pausruta och stegrad, pausen i arket över knapparna, stegknapparna borta när Föregående och Nästa händelse finns, pausen lika lång som läsningen (minst 6 s, håll kvar med ett tryck, "Fortsätt själv" gäller alla), och sju små rättelser först. **Alternativ (B):** bara de små rättelserna plus att pausrutan byter plats med Följ-raden.
5. **Gnällpasset missade det** av sex skäl (5.1): ingen uppgift, ingen persona följde en plats i platsens karta, ingen landskapsuppgift i något personakort, ingen liggande telefon med bred layout, inget som mäter tid och inget läge i mätverktygen. Förslag på testtäckning står i 5.2.

---

## 1. Mätningar

### 1.1 Lager över kartan och hur mycket karta som finns kvar

Småland, platsens karta öppen, första besöket (hjälptexten öppen). **Lager** = separata rutor över kartan: årtalsraden med knappar och Just nu-raden, rutan "Stäng platsens karta", zoomknapparna, Följ-raden, pausrutan, stegraden, tidslinjen (plus platskortet och Visste du?-kortet när de syns). **Fri karta (höjd)** = avståndet mellan underkanten av översta rutan och överkanten av Följ-raden. **Fri yta** = andel av skärmen där ingen ruta ligger (rutnät med `elementFromPoint`).

| Enhet | Lager (start, paus) | Fri karta, höjd (start, paus) | Fri yta (start, paus) |
|---|---|---|---|
| iPhone stående 393 × 852 | 6, 7 | 424 px (50 %), 332 px (39 %) | 62 %, 52 % |
| iPhone i Safari 393 × 660 | 6, 7 | **232 px (35 %), 140 px (21 %)** | 51 %, **36 %** |
| Liten Android 360 × 740 | 6, 7 | 295 px (40 %), 203 px (27 %) | 54 %, 41 % |
| iPhone liggande 852 × 393 | 6, 8 | (en remsa mellan ruta, zoom och kort) | 43 %, **11 %** |
| Dator 1366 × 768 | 7, 8 | – | 54 %, 49 % |

Efter första gången är hjälptexten hopfälld (rutan 54 px i stället för 117 px, beslut #3345): fri yta 68 % och 58 % (393 × 852), 59 % och 44 % (393 × 660).

Kazakstan (platsen följs på globen, platskortet öppet tills man trycker Spela):

| Enhet | Lager (start, paus) | Fri karta, höjd (start, paus) | Fri yta (start, paus) |
|---|---|---|---|
| iPhone 393 × 852 | 5, 5 | 145 px (17 %), 308 px (36 %) | 40 %, 54 % |
| iPhone i Safari 393 × 660 | 5, 5 | **15 px (2 %)**, 116 px (18 %) | 30 %, 41 % |
| Android 360 × 740 | 5, 5 | 69 px (9 %), 196 px (26 %) | 33 %, 47 % |
| iPhone liggande 852 × 393 | 5, 6 | – | 24 %, **14 %** |
| Dator 1366 × 768 | 5, 6 | – | 60 %, 58 % |

Vad som tar plats (393 × 660, Småland, paus): årtal och knappar med Just nu-raden 91 px, rutan med hjälptext 117 px, Följ-raden 106 px, pausrutan 71 px, stegraden 44 px och tidslinjen med teckenförklaring cirka 68 px. **Allt under kartan är 302 px, 46 % av höjden.** I Kazakstan på globen är Just nu-raden tre rader (94 px) och årtalsrutan 150 px, 23 % av höjden på 660 px.

Dina fem rutor (Lämna platsens karta, hjälptexten, kartan, baren, reglagearket) blir **sju** lager när man räknar med zoomknappar, stegrad och tidslinje, och **åtta** med etiketten vid markören.

### 1.2 Pausen: vilken regel, vilket värde

Tidtagning i sidan (`MutationObserver`), Småland, 393 × 852, maskinen belastad:

| Paus | Syns | Regel (kodrad) |
|---|---|---|
| Stopp i en plats med färre än tolv händelser (Småland 6, Kazakstan 7) | **2,7–2,9 s** (nedräkningen visar "2", sedan "1") | `const secs = 2`, `js/controllers/playback.js:152`; beslut 2026-12-01 (#2554) |
| Stopp i en plats med tolv eller fler (Sverige, 14) | väntar på Fortsätt (provad i 14 s, ingen nedräkning) | `nextPlaceEvent()` och `activePlaceSequence()` finns bara för glesa platser (`playback.js:24–29`); #1620 |
| Visste du?-kortet (vanligt läge; i Följ bara om valet är på) | 3–15 s efter textens längd, ett ord per tredjedels sekund | `readingSeconds()`, `playback.js:464`; beslut 2026-11-05 (#578) |
| Krigets stora händelser och slutkort, resans stopp, religionens grundande, rikets nyckelår | väntar på Fortsätt | `showWarStop`, `showRouteStop` m.fl. |

Tre saker kring pausen som mätningen visade:

- **Valet "Fortsätt själv efter Visste du?-kortet" gäller inte platsens paus.** Med valet av (`hg-pause` `ffAuto:false`) gick Småland vidare efter 2,8 s ändå (`playback.js:484` frågar `layers.pause.theme`, inte `ffAuto`). Den som behöver mer tid kan bara stänga av *alla* platspauser. Det strider mot WCAG 2.2.1 (en tidsgräns ska kunna stängas av eller förlängas).
- **Det går inte att hålla kvar pausen.** Tryck på tom karta och på pausens text avbröt inte nedräkningen (och ett tryck på en markör gjorde det inte heller i ett försök). Bara Samtidigt-kortet, faktarutan, Föregående och Nästa händelse och byte av vald händelse stoppar den (`playback.js:495–502`).
- **Med Meny öppen går spelningen vidare.** Med menyn öppen (kontrollerad: `aria-expanded` sant) gick Småland från 1397 till 1742, tre stopp på 4,5 s, bakom menyn.

Längsta rubriken i Småland ("Kalmarunionen: Danmark, Norge och Sverige får en gemensam kung") har elva ord, 3,7 s i samma läshastighet som Visste du?-kortet. Pausen är alltså kortare än texten. På telefon öppnas dessutom inget händelsekort vid stoppet (`panel.showDetail(hit, matchMedia('(min-width: 761px)').matches)`, `playback.js:158`): pausrutan visar bara rubriken.

### 1.3 Var pausen ligger

`#pause-note` ligger i `<footer class="timebar">` (`index.html:743–753`), först i tidsraden. Följ-raden (`#focus-bar`) är absolut placerad och flyttas upp när pausrutan syns (`css/style.css:2641–2647`, `.app.focusing:has(.pause-note:not([hidden])) .focus-bar { bottom: … }`). Ordningen uppifrån blir därför: karta, **Följ-rad (106 px, med Fortsätt)**, **pausruta (71 px)**, stegrad, tidslinje. Pausmeddelandet ligger under knapparna, längst ned, där blicken inte är. Det är byggt så med avsikt (#2491: Fortsätt ska finnas en gång, i Följ-raden; kommentaren vid `style.css:2192`).

I Kazakstan på globen står "1860 · Står still" synligt i Följ-raden (i platsens karta i stående telefon är det dolt sedan #3345). Följ-raden är där 194 px hög med sex knappar (Fortsätt, Föregående, Nästa, Om platsen, Platsens karta, Tillbaka till hela tiden).

### 1.4 Stegknapparna

I Följ-läget är den vanliga spelknappen (`#btn-play`) dold (0 × 0 px; "Spela" finns i Följ-raden), men raden −100, −10, −1, +1, +10, +100 och hastighet står kvar. Vad de gör (provat i Småland): två tryck på +100 flyttar året från 1325 till 1525, och Spela går då till nästa händelse efter det året (Dackefejden 1542) och **hoppar över Kalmarunionen 1397**. De fungerar som att dra i tidslinjen men kringgår det Följ-läget finns till för. Hastighetsknappen ("95 år/s") styr inget i glesa platser: övergången mellan stopp är fast 350 ms (`playback.js:409`; kodläsning, inte tidtagning). Där är Föregående och Nästa händelse stegen.

### 1.5 Flödar något i sidled, och vad är det som klipps?

- **`scrollWidth` = `innerWidth` i alla mätningar** (393, 360, 852 och 1366 px bred; start och paus). Ingen horisontell scroll och ingen zoomad sida i Chromium.
- **Etiketten vid den valda markören** (`.glabel.region-label`, `white-space: nowrap`, centrerad på markören, ingen begränsning mot skärmkanten; `js/ui/region-marks.js:495–510`): "3 · Kalmarunionen: Danmark, Norge och Sverige får en gemensam kung" är cirka 440 px bred och klipps till vänster ("almarunionen: …") på 393 och 360 px. Det är det som liknar din skärmbild ("texten börjar mitt i orden åt vänster").
- **Följ-raden i liggande (852 px, bred layout):** `.focus-bar { width: max-content }` (`style.css:2633`) ger 846 px och en knapp som slutar 7 px utanför skärmen ("Sluta följa Småland", 714–859 px) och etiketten "FÖLJER" klipps till "ÖLJER" (−3 till 46 px). Bild: `fore-smaland-liggande-852x393-paus`.
- **Liggande, Kazakstan:** årtalsrutan hamnar vid y = −37 och överkanten på siffrorna klipps.
- **360 px:** "Nästa: Dackefejden (15…" klipps med ellips i pausrutan.
- **Sökfältet i Sök och följ är 14 px** (`.focus-search`, `style.css:554`; alla andra textfält är 16 px, mätt). iOS Safari zoomar in sidan när ett fält under 16 px får fokus och zoomar inte tillbaka av sig själv. Det passar "klippt i sidled efter Sök och följ" och förklarar att Chromium inte visar det. **Antagande, ej provat på riktig iPhone.** Du kan kontrollera det genom att nypa ihop skärmen efter sökningen.

### 1.6 Vad är öppet, och hur stänger jag det (fråga 6)

Småland, 393 × 660, efter Spela:

| Vad | Stängsätt | Träffyta | Anmärkning |
|---|---|---|---|
| Platsens karta | Stäng platsens karta | 154 × 44 | Escape 1 lämnar kartan; fokus hamnar på globen |
| Det man följer | Sluta följa Småland (Följ-raden) | 116 × 50 | Följ-raden stängs inte av Escape (uttalat undantag, stängregel del 3) |
| Det man följer, en andra väg | × i "Plats: Småland ×" (Just nu) | **28 × 28** | under 44 px på pekskärm |
| Återställning | "Återställ vyn" i Just nu | **28 px hög**, delvis utanför bild (raden rullar i sidled) | samma sak finns i Meny |
| Platskortet | Escape 2 | – | fokus hamnar på årtalsknappen, inte på Om platsen |
| Hjälptexten | ?-knappen | 44 × 44 | stängs inte av sig själv medan man spelar |

**Fyra synliga sätt att lämna för två betydelser** (lämna kartan, sluta följa) plus återställ. Escape fungerar men i två steg.

Delmätning med `stangmatning.mjs` (`--ytor place-card,foljband,event-card,funfact --utan-par`, mot `main` `cf747c80a`): mobil 400 px 0 problem på fyra ytor; dator 1280 ett (`event-card`: två ytor öppna). Mot baslinjen 2026-12-12: Följ-bandets träffyta är nu 121 × 46 (var 142 × 34) och Visste du?-kortets Dölj 62 × 44, alltså rättat i #3522. **Stängmätningen mäter inte platsens karta och inte pausrutan** (inget recept i `RECEPT`), så den såg inget av detta.

### 1.7 Vad jag inte kunde mäta

Riktig Safari och iPhone (zoom, verktygsfältet som ändrar höjden, safe area i liggande), pekförskjutning med riktiga fingrar, VoiceOver, och hur DasKrokodils dev-version såg ut. Hans texter ("Lämna platsens karta", "Står still" synligt, hjälptext öppen) stämmer **inte** med main i stående telefon: sedan #3345 (2026-12-11 14:12) heter knappen "Stäng platsens karta" och "Står still" är dolt där. Troligast var dev-bygget äldre än #3345 (kontrollen "Cloudflare Pages" kan ha varit röd, `docs/DEPLOYMENT.md` rad 157). **Antagande.** Då är en del av hans punkt 1 redan mindre på main, men mätningarna ovan visar att det som återstår fortfarande är för mycket.

---

## 2. Genomgång med de sex frågorna

| Fråga | Svar (Följ Småland och Kazakstan, Spela) | Allvar | Mål |
|---|---|---|---|
| 1 Förväntan | Man väntar sig att Spela berättar platsens historia från början. Spela startar där året står (1325): i Kazakstan hoppas två av sju händelser över (Botaifolket, Guldmannen) utan att det sägs. Man väntar sig tid att läsa; det finns 2,8 s. Man väntar sig att kunna hålla kvar pausen; det går inte. | viktigt | M1, M2 |
| 2 Först | Första synfältet är fyra rutor över varandra (årtal och Just nu, hjälptext, Följ-rad, pausruta), inte kartan. I Kazakstan på 660 px finns 15 px karta innan man trycker Spela. Händelsens markör syns inte alltid: vid Ybyraj Altynsarin (1860) visas ingen markör i bild. | blockerar (liggande), viktigt | M2, M5 |
| 3 Ointressant | Rubriken står tre gånger (pausrutan, etiketten vid markören, och på dator och liggande även i kortet). "Pausad vid" är fyllnad. "Står still" i Kazakstan. "Visar 171 år före och efter" och "Alla kategorier" i Just nu-raden säger inget för en plats med egen tidsram. Hjälptexten står öppen medan man spelar. Stegknapparna och hastigheten fyller ingen funktion i glesa platser. | viktigt | M1, M5 |
| 4 Tillstånd | Spelningen går vidare bakom öppen meny. Valet "Fortsätt själv" av ändrar inget för platser. +100 före Spela hoppar över händelser. Året står vid 1325 oavsett platsens första händelse. Tom lista: ej provad. | viktigt | M5 |
| 5 Läsbarhet och mobil | Texterna är 12 px eller mer. Träffytor: × i Just nu 28 px, Återställ vyn 28 px, övriga 44 px. Etiketten, Följ-raden (liggande) och årtalet (liggande, Kazakstan) klipps. Sökfältet 14 px. | viktigt | M5 |
| 6 Öppet och stänga | Fyra vägar ut för två betydelser (1.6), hjälptexten stänger inte av sig själv, Escape i två steg med oväntat fokus, spelningen fortsätter bakom meny. | önskvärt–viktigt | M1, M5 |

---

## 3. Rekommendation A: ett följark, pausen i arket, stegknapparna borta

![Nu och förslag A, stående](skisser/folj-plats-a-staende.webp)

Skiss: `docs/ux-review/skisser/folj-plats-a-staende.webp` (vänster är en riktig skärmbild av dagens läge, höger är skissen). Liggande: `folj-plats-a-liggande.webp`. Måtten i skissen är de som skulle byggas.

**Princip:** på en telefon är kartan huvudsaken. Över den får det högst ligga en rad uppe (årtal och menyer), en liten ruta (Stäng platsens karta) och **ett** ark i botten som både är Följ-raden och pausen. Fyra lager i stället för sju.

### 3.1 Vilka rutor som slås ihop eller tas bort (stående telefon, plats som följs)

| Ruta idag | Förslag | Skäl |
|---|---|---|
| Just nu-raden ("Plats: Småland ×", "Visste du?", "Visar … år", "Alla kategorier", "Återställ vyn") | **Dold medan en plats följs i platsens karta på telefon.** I Kazakstan (globen) en enda rad som rullar i sidled, som den redan gör i platsens karta | Samma ord står i Följ-raden och i rutan. × (28 px) och Återställ vyn (28 px) är för små för tummen och finns på ett annat ställe. 36–94 px vunna |
| Hjälptexten (117 px öppen) | **Fälls ihop av sig själv vid första Spela eller tryck på kartan.** Bakom ? som förut | Beslut #3345 punkt 1 vill att den syns första gången; den ska inte ligga kvar medan man spelar. 63 px vunna |
| Stäng platsens karta och ? | Oförändrade (54 px) | Beslut #3345 punkt 4: de två utgångarna ska skilja sig |
| Följ-rad (106 px) och pausruta (71 px) | **Ett ark**: rad 1 plats, år, Om platsen och Sluta följa; rad 2 pausen (rubrik, nästa, tid kvar); rad 3 Föregående, Fortsätt, Nästa | Pausen hamnar över knapparna och nära kartan. Fortsätt finns en gång |
| Stegrad (44 px) | **Borta när Föregående och Nästa händelse finns** (glesa platser), kvar i övriga Följ-lägen | 3.2 |
| Tidslinje och teckenförklaring (68 px) | Oförändrad; teckenförklaringen (20 px) kan döljas i Följ plats | Önskvärt, rör tidsreglaget; inte nödvändigt |
| Etikett vid markör | **Bryts på två rader och hålls inom skärmen** | Orsaken till det klippta (1.5) |
| Zoomknapparna (+, −, ramen, Affisch) | Oförändrade i det här förslaget | Affisch hör till #3496 och #2555; flaggas bara |

Resultat (skissens mått, 393 × 660, pausad, hjälptext hopfälld): fri karta **cirka 306 px (46 %)** mot 140 px (21 %) i dag, och utan paus cirka 370 px (56 %) mot 232 px (35 %).

### 3.2 Stegknapparna

**Dölj −100 till +100 och hastigheten i glesa platser, behåll dem i övriga Följ-lägen.** Skäl: (1) i en gles plats flyttar Spela mellan händelser på fast tid, så hastigheten styr inget; (2) Föregående och Nästa händelse är stegen och hoppar inte över något; (3) +100 före Spela hoppar över händelser utan förvarning; (4) raden tar 44 px i den trängsta delen av skärmen. I platser med tolv eller fler händelser, krig och rike går spelningen år för år och hastigheten behövs; där behålls raden (klassen sätts i `updatePlaceEventButtons`). Den som vill till ett visst år har tidslinjen och "Hoppa till år".

### 3.3 Var pausen ligger

**I arket, direkt ovanför knapparna** (rad 2 i skissen), med en tunn linje som visar hur lång tid som är kvar. "Pausad vid" tas bort ur den synliga texten (kvar för skärmläsare i `aria-live`), eftersom Fortsätt-knappen och etiketten "PAUS · 1397" redan säger det. I liggande ligger pausen i händelsekortet som redan visas uppe till höger (rubriken står där), och Fortsätt visar tiden kvar ("Fortsätt · 7").

### 3.4 Hur länge pausen varar: en regel

Idag: 2 s (liten plats), 3–15 s (Visste du?), obegränsat (resten). **Förslag:**

1. **Tid att läsa.** En pause som räknar ned är aldrig kortare än **6 s** och följer texten: ett ord per tredjedels sekund (som Visste du?-pausen i dag), högst 20 s. Visste du?-pausen får samma golv. Siffran står på Fortsätt-knappen och som linje; skärmläsaren får "Fortsätter själv om N sekunder" en gång (som i dag).
2. **Håll kvar.** Ett tryck eller en tangent på arket, pausen eller markören, eller att en meny öppnas, **stoppar nedräkningen**, och pausen står tills man trycker Fortsätt. Texten blir då "Står still tills du trycker Fortsätt".
3. **Valet "Fortsätt själv efter en paus" gäller alla nedräkningar** (platser och Visste du?). Av betyder att allt väntar på Fortsätt. Valets text ändras från "efter Visste du?-kortet".
4. **Det som väntar i dag fortsätter vänta:** stora platser, krig, resor, religioner och riken (de har kort med text att läsa).

En liten plats räknar alltså alltid ned minst 6 s, och den som vill ha mer tid trycker någonstans. Småland tar då 6 stopp × minst 6 s = minst 36 s i stället för 17 s.

**Kräver DasKrokodils ja:** punkt 1 och 3 ändrar beslutet 2026-12-01 (#2554, "två sekunders automatisk paus"). **Alternativ i samma fråga:** "alltid vänta på Fortsätt" för platser (Spela blir då ett tryck per händelse, som Sverige). Jag rekommenderar punkterna 1–3, eftersom spelningen då fortfarande är den bildspelsvisning som godkändes i #2554, men med tid att läsa och en väg ut.

### 3.5 Liggande (852 × 393)

![Nu och förslag A, liggande](skisser/folj-plats-a-liggande.webp)

Idag tar Följ-raden, pausen, stegraden och tidslinjen cirka 215 px av 393 (55 %), kartan är 11 % av ytan, och Följ-raden går över båda kanterna. Förslaget: **en rad** i botten (plats, år, Föregående, Fortsätt med tid, Nästa, Om platsen, Sluta följa) som får plats på 820 px, pausen i händelsekortet uppe till höger, stegraden borta, tidslinjen 44 px. Fri karta över raden cirka 290 px (74 %). Safari i liggande har mindre höjd än 393 (verktygsfältet): verklig höjd är sannolikt 340–360 px, så sidan ska prövas på det måttet.

### 3.6 Vad som ändras i koden (grova drag) och storlek

**Steg 1 (liten, var för sig, ingen produktfråga utom de markerade):**

| Rättelse | Filer | Storlek |
|---|---|---|
| Sökfältet 16 px i smal skärm (iOS-zoom) | `css/style.css` (`.focus-search`) | liten |
| Etiketten vid markör: `max-width`, radbrytning, begränsa x mot kartans kant | `css/style.css`, `js/ui/region-marks.js` (`_place`) | liten |
| Följ-raden i bred liggande layout: `max-width: calc(100vw - 16px)` och radbrytning i stället för `width: max-content`; årtalet vid y = −37 i Kazakstan liggande | `css/style.css` (rad 2633 och `.focusing.focus-var .masthead`, rad 3788) | liten |
| Hjälptexten fälls ihop vid Spela och tryck på kartan | `js/controllers/region.js` (lyssna på `userplay`) | liten |
| Just nu-raden: en rad som rullar i sidled i alla Följ på telefon (regeln finns för platsens karta), dold för plats i platsens karta. **Kräver ja** | `css/style.css` (rad 416), `js/ui/justnu.js` | liten |
| Stegraden och hastigheten dolda i glesa platser. **Kräver ja** | `js/controllers/playback.js` (`updatePlaceEventButtons` sätter en klass), `css/style.css` | liten |
| Pausen: 6 s golv, `readingSeconds`, `ffAuto` gäller platser, håll kvar. **Kräver ja** | `js/controllers/playback.js` (`showThemeStop`, `startCountdown`, rad 152 och 484), `index.html` (valets text), `data/ui/` | liten–medel |

**Steg 2 (medel–stor): följarket.** `index.html` (pausrutan in i `#focus-bar`), `css/style.css` (Följ-radens rader; de ungefär femton `:has(.pause-note …)`-reglerna, bland annat rad 2641–2647, 2861–2863 och 3279–3289, tas bort eller förenklas), `js/controllers/playback.js` (pausens text utan prefix, linjen), `js/controllers/region.js`, ett par nya korta texter (Föregående, Nästa, "Fortsätter om {secs} s") och många webbläsarkontroller i `tests/webblasare.mjs` som mäter Följ-radens plats. Det rör alla Följ-lägen (krig, resa, rike, religion), så steg 2 bör börja med plats och tema.

Texterna blir sv först; en, de, es och fr kommer i samma pull request som texterna (artigt tilltal utom för elever upp till 13 år).

### 3.7 Berörda beslut (läst)

| Beslut | Vad förslaget gör |
|---|---|
| `2026-12-01-gles-platsuppspelning-2554` | **Ändrar** pausens längd (2 s) och att valet ska gälla. Kräver DasKrokodils ja |
| `2026-11-05-samtidigt-nedrakning-578` | Följer: samma läshastighet och samma val; golvet 6 s i stället för 3 s. Kräver ja |
| `2026-12-11-platsens-karta-staende-mobil-3345` | Rör punkt 1 (hjälptexten fälls ihop tidigare) och punkt 5 (Följ-raden blir tre rader i ett ark). Punkt 4 (utgångarnas ord) behålls |
| `2026-12-12-just-nu-rad` (#3466) | **Ändrar**: raden döljs för plats i platsens karta på telefon (som i låg liggande yta redan) och blir en rad i övriga Följ. Kräver ja |
| `2026-12-12-stangregel-del-3-kort` | Följ-bandet förblir utan Escape med synlig utgång; träffytan 48 px behålls |
| `2026-11-18-namn-pa-platsens-karta-1948` | Namnen oförändrade |
| `2026-11-29-landskap-oppnar-platsens-karta-2509`, `2026-12-02-landskapsvy-2509-alternativ-a` | Oförändrade |
| `2026-11-14-viktiga-handelser-platser-1620` | Oförändrat: stora platser väntar som förut |
| Stegknapparna (#3519, 2026-12-12) | Raden ryms redan; förslaget döljer den bara i glesa platser |

---

## 4. Alternativ B: städa runt Följ-raden, ingen ny ruta

![Förslag B, stående](skisser/folj-plats-b-alternativ-staende.webp)

Skiss: `skisser/folj-plats-b-alternativ-staende.webp`. Behåll Följ-raden som den är, gör hela steg 1 ovan och byt dessutom plats på pausrutan och Följ-raden så att **pausen ligger över Följ-raden, vid kartan** (CSS: de `:has(.pause-note)`-reglerna byter ordning, ingen ny DOM). Fri karta cirka 266 px (40 %) pausad, mot 306 px (46 %) i A. **Storlek: liten–medel**, ingen ny text; beslutsfrågorna är samma som i A (pausens längd, Just nu-raden, stegknapparna).

Skillnad mot A: pausen och Fortsätt ligger fortfarande i två rutor, Följ-raden är fortfarande 106 px, och i liggande är raden fortfarande en bred rad som måste krympas. **Jag rekommenderar A men steg 1 först**: det är samma arbete som B, och efter det syns om steg 2 behövs.

---

## 5. Varför gnällpasset missade det, och hur nästa pass täcker det

### 5.1 Verifierat i loggarna och verktygen

- **Gnällpasset hade ingen uppgift med flit** (`docs/ux-review/personer/g1–g6`: "Du har ingen uppgift att lösa", cirka 20 minuter, högst 90 handlingar). De sex körningarna blev 25–89 handlingar och 226–504 s. Vad de provade styrdes av vad som syntes först.
- **Ingen följde en plats i platsens karta.** "Platsens karta" nämns i en logg (Malin, steg 17 och punkt 14 i listan), som en knapp hon inte tryckte på. Landskap öppnar kartan själva, men bara om man följer ett landskap; ingen sökte ett.
- **De som följde något följde Sverige och Rom** (Malin, steg 16 och 43–46). Sverige är ett land utan automatisk karta och med fjorton stopp som väntar på Fortsätt; Rom är ett rike. Malin noterade ändå pausen ("dök upp mellan knapparna och sköt ner tidslinjen", steg 45) och två paneler över varandra. Ali och Noel tryckte Spela i vanligt läge (Visste du?-pausen), inte i Följ.
- **Ingen persona har en uppgift om land eller landskap:** orden "landskap", "ett land" och "platsens karta" finns inte i något av de 26 personakorten; den enda Följ-uppgiften är "Följ ett krig" (p1 Maria).
- **Enhetsprofilerna täcker inte din telefon i liggande.** Stående används `iphone13` (390 × 664), nära 393 × 660. Liggande telefon har `iphone13-liggande` (750 × 342), och ingen av de sex gnällkörningarna eller de tidigare personkorten använde den. 750 ligger under brytpunkten 761 px, så den breda layouten (där Följ-raden går över kanten) nås aldrig. En riktig iPhone i liggande har 844–852 px bredd med `viewport-fit=cover` (antagande, ej provat). Surfplatta liggande (1080 × 810) testas, men den har en annan layout än en telefon.
- **Inget mäter tid.** Agenten får en skärmbild efter varje handling; svarstiden mellan två handlingar är längre än pausen (2,8 s), så agenten ser tillståndet efter pausen. `vanta MS` finns i `ut.mjs`, men inget personakort säger att den ska användas, och loggen får inga klockslag.
- **Mätverktygen har inget läge för att följa en plats i platsens karta.** `RECEPT` i `stangmatning.mjs` har inget recept för regionvyn; `kollisionskarta.mjs` öppnar cirka tjugo lägen men inget där man spelar.

### 5.2 Förslag (görs inte här)

1. **Nytt personakort `p13-folj-plats-telefon.md`** (`enhet: iphone14pro`, `budget: 45`) med uppgifter i ordning:
   1. Sök och följ **Småland**, tryck Spela och **vänta i minst en minut** (`vanta 5000`, tolv gånger) utan att röra något annat. För varje paus: klockslag, hur länge den stod, om du hann läsa.
   2. Följ **Kazakstan** (land, öppnar ingen karta), tryck Spela och vänta en minut. Skriv hur många rutor som ligger över kartan och om du ser var händelsen är.
   3. Följ **Sverige** och spela en minut. Skriv skillnaden mot Småland.
   4. Tryck −100 och +100 och skriv vad du trodde att de gjorde.
   5. Lämna: hur stänger du platsens karta, hur slutar du följa?
   6. Skriv ned allt som klipps i sidled eller som du inte hinner läsa.

   Körs på tre enheter: `iphone14pro` (393 × 660), `iphone14pro-liggande` (**852 × 340**) och `android` (360 × 740).
2. **Enhetsprofiler** i `tools/anvandartest/enheter.mjs`: lägg till `iphone14pro` (393 × 660) och `iphone14pro-liggande` med 852 × 340 (inte Playwrights 734 × 343 eller 750 × 342, som ligger under 761). Ändra inte de befintliga.
3. **Obligatorisk grundrunda i alla gnällpass** (i `forbered.mjs`, före den fria delen, tio minuter): "Följ ett landskap och ett land och **spela i minst en minut**; öppna Meny medan det spelar; ta dig ut ur allt". Den fria delen finns kvar. Då täcker varje pass de flöden där man stannar kvar över tid.
4. **Klockslag och pauser i mätningen:** `ut.mjs` loggar varje `vanta` med tid och skriver `matning/pauser.json` (när `#pause-note` syns och försvinner, och texten). Då syns pausens längd utan att agenten behöver mäta.
5. **Nya lägen i verktygen:** `kollisionskarta.mjs` får "följ-plats-spela" (Småland, Kazakstan, Sverige; fyra enheter; fri yta och höjd mellan översta och nedersta ruta, som i 1.1). `stangmatning.mjs` får recept för platsens karta (`h.app.focusMenu.onPick('place:smaland')`) och för pausrutan.
6. **Webbläsarkontroller** (`tests/webblasare.mjs`), när steg 1 är byggt: inget synligt element går utanför `innerWidth` i Följ plats, stående och liggande 852 × 340; en nedräkning i Följ varar minst 6 s och följer valet; fri karta minst 40 % av höjden i Följ plats pausad på 393 × 660.
7. **Rad i `docs/ux-review/fynd-som-missades.md`** (ej gjord här, föreslås): *2026-12-13 | Följ plats + Spela på telefon (iPhone 14 Pro, Safari) | sju lager över kartan, pausen under Följ-raden och bara 2 s, klippt etikett och Följ-rad | 4 Tillstånd (ett läge öppet medan ett annat pågår, spelning över tid), 2 Först, 5 Läsbarhet och mobil; saknades som uppgift och som enhetsprofil (liggande 852 px) | #3557*. Och en ny fråga under fråga 4: *"Spela i minst en minut i varje läge man kan följa: hur många rutor ligger över kartan, hur länge står varje paus, går något vidare bakom en öppen meny?"*

---

## 6. Oklart eller ej mätt

- **Kräver DasKrokodils ja:** pausens längd och val (3.4), Just nu-raden på telefon (3.1), att stegknapparna döljs i glesa platser (3.2), och om Spela ska börja vid platsens första händelse eller där året står (fråga 1: i Kazakstan hoppas Botaifolket och Guldmannen över).
- Riktig Safari, riktig iPhone, VoiceOver och Firefox är inte provade. iOS-zoomen från sökfältet är ett antagande. Dev-bygget DasKrokodil såg är okänt.
- Kazakstan på globen visar ingen markör för Ybyraj Altynsarin (1860) i bild vid pausen; orsaken (kamera eller markör utanför bild) är inte utredd.
- Tryck på en markör under nedräkningen avbröt den inte i ett enda försök; mer prov behövs innan det räknas som fel.
- Liggande med verklig höjd (340–360 px) är inte mätt; 393 px är en övre gräns.
- Mätningarna gjordes på en belastad maskin utan grafikkort; tider i sekunder kan avvika något på en riktig telefon, men värdena i koden (2 s, `readingSeconds`) är desamma.

## Skärmbilder (före)

Bas: `https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/issue-3557/` plus filnamn. Alla WebP under 100 kB, Chromium med pekskärm, svenska, startår 1325.

| Fil | Vad |
|---|---|
| `fore-smaland-393x660-start.webp` | Småland, platsens karta, före Spela (hjälptext öppen, 117 px ruta) |
| `fore-smaland-393x660-paus.webp` | Samma, första paus (Kalmarunionen): sju lager, klippt etikett, pausen under Följ-raden |
| `fore-smaland-393x660-3s-efter-paus.webp` | Tre sekunder senare: spelningen har gått vidare |
| `fore-smaland-393x852-paus.webp` | Samma på 393 × 852 |
| `fore-smaland-360x740-paus.webp` | 360 × 740: etiketten klipps, "Nästa: Dackefejden (15…" |
| `fore-smaland-liggande-852x393-paus.webp` | Liggande: Följ-raden går över kanterna ("ÖLJER"), kartan en remsa |
| `fore-smaland-dator-1366x768-paus.webp` | Dator: fungerar, pausen under Följ-raden |
| `fore-kazakstan-393x660-start.webp` | Kazakstan på globen, före Spela: Just nu tre rader, platskortet täcker kartan |
| `fore-kazakstan-393x660-paus.webp` | Första paus: fyra rutor, 116 px karta, ingen markör för händelsen |
| `fore-kazakstan-393x852-paus.webp` | Samma på 393 × 852 |
| `fore-kazakstan-liggande-852x393-paus.webp` | Liggande: årtalet klipps uppe, kartan syns knappt |
