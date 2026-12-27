# k4-formsprak: Formspråksgranskaren (Storstädningen fas 2)

Port 8824, kopia av main. Ingenting i repot ändrat. Rörelse och bildfrekvens är inte bedömda (programvaru-GL i molnet).

## Helhetsutslag

Huvudgränssnittet (sidhuvud, paneler, menyer, dialoger) har ett sammanhängande formspråk: mörkblå yta med 10 px hörn, en kantlinje (--control-line), mässing som accent, IM Fell för titlar och mono för siffror; ytor i 19 datorvyer använder bara tre radier och fem skuggor. Det som får appen att se ut som flera produkter är fem saker: (1) faktarutans 16 tidsåldersramar, (2) tre eller fyra bildspråk för samma händelse (riktiga bilder, 33 AI-bilder i 14 efterhärmade stilar, 3D-figurer, tecknad Tick), (3) att 3D-figurerna (482 former, 3 377 färger, hörn 12 till 196 287) saknar gemensam stil och dessutom inte syns i produktion, (4) fem knappformer och nio stäng-varianter, och (5) jordens läge, spel.html och affisch-a.html som egna produkter. Tokens (36 px-storlekar mot en skala på fem, 32 radier, 56 skuggor) är den osynliga orsaken. Mest att vinna: ta bort ramvarianterna, AI-bilderna och 3D-systemet och slå ihop knappar och stäng till tre respektive en komponent. Rörelse och riktig bildfrekvens är inte bedömda (programvaru-GL).

## Rangordnade fynd (1 = värst)

### k4-formsprak-001 [allvar 1, sett] Faktarutan byter utseende 16 gånger efter tidsålder: ser ut som 16 olika produkter

Område: Faktarutan (detaljkortet), css/style.css rad 3079-3163, data/styles.json

Faktarutan är det kort besökaren ser mest, och dess ram väljs av händelsens år och plats (#129). Det finns 16 ramar (grotta, forntid, egypten, antik, tidig-medeltid, kina-brons, yoruba, akan, sahel, etiopien, medeltid, renassans, barock, 1800-tal, affisch, rymdalder) och 26 stilposter i data/styles.json. Ramarna skiljer sig i kantbredd (1-9 px), kanttyp (solid, dotted, ridge, double, border-image med tegelrandigt mönster, guldgradient, bronsränder, etiopiska trefärgsränder), hörnradie (0, 2, 3, 4, 8 och 16 px, samt 18/8/22/10 px i grotta-ramen) och botten (mörk natt, lera, papyrus med fiber, pergament, kopparstick, tidningspapper, art deco-marin med guld, rymdålderns orange/turkos). I bildserien byter kortet från hugget grått till tegelmönster till röd pergamentsram till guldbaroc till rundad orange/turkos i samma panel och på samma plats. Det går inte att läsa ut att det är samma app: rubrikstorlek, linjer, accentfärg och ljus/mörk botten byter med varje sekel. Jämförelse mot panelerna runt omkring (Lager, Teman, Hjälp: samma 10 px-hörn, 1 px --control-line) gör kontrasten tydligast: allt utom faktarutan följer en form, faktarutan följer sexton. Ramarna kräver dessutom egna färgvariabler (--clay, --papyrus, --tile-*, --gold, --vellum, --engraving-*, --newsprint, --deco-*, --ethio-*, --bronze-*, --space-*), 42 av 132 färgvariabler i :root.

**Förslag:** Behåll EN ram: den mörka panelens form (10 px, 1 px kontrollinje, samma skugga). Låt tidsåldern synas bara i texten (årtal, plats) och i bilden, inte i kortets ram och botten. Ta bort ramvarianterna och deras färgvariabler. Alternativt, om tidskänslan ska behållas: en enda accentfärg per tidsålder på rubrikens understrykning, aldrig ny kantform eller ny botten.

Bevis: (arbetsmapp, ej incheckad) bevis/k4-vagg-faktarutans-ramar.png, (arbetsmapp, ej incheckad) bevis/k4-d-06-faktaruta.png, (arbetsmapp, ej incheckad) bevis/k4-d-08-turkort.png, arbetskopia av main 0aeb1e00/css/style.css:3079-3163, arbetskopia av main 0aeb1e00/data/styles.json

### k4-formsprak-002 [allvar 2, sett] Tre olika bildspråk för samma händelse: riktiga bilder, 33 AI-bilder i 14 efterhärmade stilar och 3D-figurer

Område: Bilder i faktarutan och på klotet: images/events, js/figurer*.js, data/handelser

En händelse kan visas som (1) riktigt foto, kopparstick eller karta (1 576 bilder, kind historisk), (2) AI-genererad illustration (33 bilder, kind illustration, märkta "AI-genererad med ChatGPT"), eller (3) lågpoly-3D-figur på klotet (482 former, bara på dev). De 33 AI-bilderna härmar tio-femton olika stilar ("i stil med portolankarta från 1400-talet", "kinesisk tusch", "tidningsillustration från 1970-talet", "persisk miniatyr", "grekisk vasmålning", "dokumentär tidningsillustration") och ser därför ut som 14 olika konstnärer, och de står bredvid äkta museifoton i samma kort. Två av dem (Upproret i Goma 1998, Bougainvilles självständighetsförklaring) är dramatiserade scener av verkliga, nutida våldshändelser i en stil som inte går att skilja från de äkta bilderna om bildtexten inte läses. I spel.html (dev) finns ett fjärde språk: tecknad Gemini-bild med maskoten Tick. Bilderna förmedlar enligt CLAUDE.md stämning, inte fakta, men formspråket blir en blandning av dokument och pastisch.

**Förslag:** Ett bildspråk: bara riktiga bilder (foto, kopparstick, karta) med källa. Händelser utan fri riktig bild får kategorins symbol (CAT_ICON), inte en genererad bild. Ta bort de 33 AI-illustrationerna ur data och images/events, och spel.html med dess Gemini-bilder.

Bevis: (arbetsmapp, ej incheckad) bevis/k4-vagg-illustrationer.png, (arbetsmapp, ej incheckad) bevis/k4-d-08-turkort.png, (arbetsmapp, ej incheckad) bevis/k4-dev-spel.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-figurer-manniskor.png, (arbetsmapp, ej incheckad) bevis/k4-dev-jorden-dinosaurietur.png, arbetskopia av main 0aeb1e00/data/handelser (image.kind)

### k4-formsprak-003 [allvar 2, uppmätt] 3D-figursystemet har ingen gemensam stil: 482 former, 3 377 olika färger, hörnantal 12 till 196 287, tre skuggningsmodeller

Område: js/figurer*.js (58 filer, 13 220 rader), js/jordens-figurer.js, js/animationer/ (bara dev)

Jag renderade samma 482 former som appen bygger (FORMER i js/figurer.js, samma gemensamStil) med en enda egen kamera och ett enda ljus och mätte dem. UPPMÄTT: hörnpunkter per figur min 12 (pyramid), median 22 662, max 196 287 (malörtskvist): spridning över 16 000 gånger; 301 av 482 består av högst fem delar. Material: 243 former med Lambert, 58 med Standard, 20 med Basic (oljus), 211 med textur. Färger: 4 276 färgliteraler (3 377 olika) i figurkoden mot 114 (72 olika) i all övrig JS; ingen gemensam palett. SETT i bildväggarna: krigare är typfigurer med ansiktslösa huvuden och enhetlig stenton (ny design #4906), medan faraomasken och Nefertiti har mättade guld- och blåtexturer, Davidsstatyn är en ansiktslös grå figur, "Tänkaren" är grön brons, Christus-statyn en liten korsformad gestalt, och djuren går från pälsstrukturerad mammut till platt brun ko (dairy-cow) och bleka lamadjur. Byggnader går från detaljerade texturerade tempel till en 12-hörnig pyramid. Kodens egna kommentarer säger upprepat "så att de inte ser ut som leksaker": tolv omgångar (omgang3 till omgang12) omritningar syns som nivåskillnad mellan modulerna. Tre grupper har identisk geometri och färg (printed-book, music-note, numeral-book-page och eye-pinhole-ray är samma uppslagna bok; ghana-flag och brazil-1822-flag; hairy-star och two-tailed-comet). Figurerna syns inte i produktion: js/prova-bygge.js har PROVLAGE = false, så ?prova=figurer ignoreras, men 2,3 MB figur-, jordens- och animationskod följer ändå med i varje bygge (SETT i kod, ej provat i ett riktigt produktionsbygge).

**Förslag:** Lägg inte mer arbete på 3D-figurerna: ta bort hela systemet (js/figurer*.js, js/jordens-figurer.js, js/animationer/figur*.js, seriefigur.js, data-fältet figure) eller frys det utan att det byggs in. Ingen besökare i produktion har sett det, och det går inte att göra 482 former visuellt jämna. Behåll i så fall högst en handfull ikoniska former (pyramid, skepp) med EN gemensam palett.

Bevis: (arbetsmapp, ej incheckad) bevis/k4-vagg-figurer-manniskor.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-figurer-djur.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-figurer-farkoster.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-figurer-byggnader.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-figurer-moduler-a.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-figurer-moduler-b.png, (arbetsmapp, ej incheckad) bevis/k4-mat-figurer.json, (arbetsmapp, ej incheckad) skript-k4-formsprak/g1_galleri.js, (arbetsmapp, ej incheckad) skript-k4-formsprak/g4_dubbletter.js, arbetskopia av main 0aeb1e00/js/prova-bygge.js:3

### k4-formsprak-005 [allvar 2, uppmätt] Fem knappformer och 97 knappstilar för ungefär tre roller

Område: Knappar och kontroller i alla vyer, css/style.css (43 klasser som slutar på -btn, -x, -pick eller -go)

UPPMÄTT över 55 produktionsvyer (dator och mobil): 12 olika hörnradier på knappar, 97 kombinationer av radie, botten, kant, typsnitt, storlek, vikt och versaler, 85 olika klasser på synliga knappar. Fem formfamiljer finns: piller (999 px; toppchip, Meny, menyval, Starta turen), rektangel med 8 px (steg -10/+10, hastighet, Spela, f.Kr./e.Kr., zoom +, Affisch, tema- och lagerrader), cirkel 50 % (stäng, Gå), 4 px (språkmenyns val) och ren understruken text (Kom igång, Avbryt). Samma roll ritas i olika form: den fyllda mässingsknappen "primär" är 8 px-rektangel i Spela och e.Kr. men piller i Gå, Nästa och Skicka förslag; menyvalen är piller medan Hoppa till år-rutans epokknappar och Platt kartans zoomknappar är 8 px-rektanglar. Bildväggen visar 36 kontroller ur 12 vyer. Dessutom ligger Hoppa till år-rutan i en egen form: årtalet blir ett helt mässingsblock när rutan öppnas, medan Samtidigt och Meny bara får mässingsfyllning som markerat läge. I koden heter rollerna btn-primary, btn-secondary, btn-tertiary, chip-btn, link-btn men 43 klasser på -btn, -x, -pick och -go finns, och 22 regelblock för knappliknande element sätter egen radie och egen botten (till exempel map-pick, level-btn, jump-go, lesson-exit, duk-btn, place-go, quote-go, species-go, tour-start-btn).

**Förslag:** Tre knappar: Primär (mässingsfylld piller), Sekundär (kantad piller) och Text (understruken). Plus EN ikonknapp (kantad cirkel). Allt annat byts till dessa. Tidsstegen (-10, +10, hastighet) blir Sekundär.

**Tar bort två:** de 22 regelblock som sätter egen radie och botten på knappliknande element; radierna 12, 16, 4, 6 och 10 px på knappar

Bevis: (arbetsmapp, ej incheckad) bevis/k4-vagg-knappar-desktop.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-formkontroller.png, (arbetsmapp, ej incheckad) bevis/k4-mat-vyer.json, (arbetsmapp, ej incheckad) skript-k4-formsprak/agg.py, (arbetsmapp, ej incheckad) skript-k4-formsprak/s9_knappar.js

### k4-formsprak-004 [allvar 3, uppmätt] Nio olika sätt att stänga, över 20 CSS-klasser för stäng och lämna

Område: Stäng- och lämna-knappar i paneler, dialoger, kort, lektionsläge och provlägen

UPPMÄTT ur datorns och mobilens beräknade stilar: (1) transparent kryss i Arial 44 px (borja-har-x), (2) kryss i kantad cirkel 32/44 px med genomskinlig botten (menu-x, panel-x), (3) kryss i fylld cirkel 30 px eller 44 px (panel-x i Kom igång och quiz, detail-close i faktarutan), (4) liten piller-knapp "Stäng" 62x31 (Om källorna), (5) helbreddsknapp "Stäng" 336x44 med antingen --control-line- eller mässingsram (Hjälp, Om projektet, För lärare, Om dina uppgifter), (6) mässingskantad piller-knapp "Lämna lektionen" 123x30, (7) stor duk-knapp "Lämna lektionen" 141x44, (8) understruken textlänk "Avbryt" (Skicka förslag), (9) kryss i Arial 24 px med 0 eller 3 px hörn i provlägena (prova-*-stang). I CSS finns 20 klasser för detta (borja-har-x, compare-exit, detail-close, el-close, ff-cluster-close, help-foot-close, just-nu-x, lang-notice-close, lesson-exit, menu-x, panel-x, place-exit, presentation-exit, print-exit, qs-close, range-exit, range-x, rl-hint-close, theme-exit, tour-close). Kryssets tecken "×" står som text på 123 ställen i JS; ikonbladet har en egen symbol i-stang men den används på ett enda ställe (index.html rad 924).

**Förslag:** En komponent: kryss i kantad cirkel (44 px på pekskärm), alltid uppe till höger, ritad med symbolen i-stang. Helbredds-"Stäng" i foten tas bort (kryss räcker, Esc finns). Lektionens "Lämna lektionen" får vara en vanlig sekundärknapp.

**Tar bort två:** de 19 övriga stäng-klasserna i css/style.css; de 123 inbyggda "×"-tecknen i JS och prova-*-stang-knapparna

Bevis: (arbetsmapp, ej incheckad) bevis/k4-vagg-knappar-desktop.png, (arbetsmapp, ej incheckad) bevis/k4-d-14-kallor.png, (arbetsmapp, ej incheckad) bevis/k4-m-10-hjalp.png, (arbetsmapp, ej incheckad) bevis/k4-d-23-lektion.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-d-dialoger.png, (arbetsmapp, ej incheckad) skript-k4-formsprak/agg.py, (arbetsmapp, ej incheckad) skript-k4-formsprak/tmp/inv-d-14-kallor.json

### k4-formsprak-006 [allvar 3, uppmätt] Typsnittsskalan finns på papper (5 steg) men 36 olika px-storlekar används

Område: Typografi, css/style.css

Rotblockets kommentar säger "typskala i fem steg: 12/14/16/20/28 px, löpande hjälptext minst 14 px". UPPMÄTT i CSS: font-size anger 386 gånger 74 olika värden (68 % via --fs-1..5), och 518 font-genvägar sätter storlek i px direkt; tillsammans 36 olika px-storlekar mellan 9 och 76 px (9, 9,5, 10, 10,5, 11, 11,5, 12, 12,5, 13, 13,5, 14, 14,5, 15, 15,5, 16 ... 76). UPPMÄTT i beräknade stilar (55 produktionsvyer): 28 olika storlekar, tolv av dem mellan 11 och 16 px med steg om en halv pixel eller mindre (11, 11,5, 12, 12,5, 13, 13,33, 13,5, 14, 15, 15,2, 15,36, 16). 61 % av textnoderna är 12 px; det inkluderar tidsskalans etiketter och klustersiffror, så siffran överdriver läsbar löptext. Tre familjer används: IBM Plex Mono (60 % av textnoderna), Instrument Sans (33 %), IM Fell English (7 %). h3 betyder två olika saker: IBM Plex Mono 12-14 px versal etikett (23 förekomster) och IM Fell 19-37 px titel (10); h2 finns i fyra storlekar (11,5, 20, 24, 25 px). Stor årtalsvisning i människans läge är IBM Plex Mono 76 px, i jordens läge IM Fell English 40 px (dev). Två fokusfärger: --focus-ring (mörkbrun) på ljusa ytor och mässing på mörka, 130 :focus-visible-regler med tolv olika outline-uttryck. Bokstavsavståndet har åtta olika värden (-.02 till .1 em, 100 deklarationer).

**Förslag:** Tvinga skalan: fem storlekar och ingenting annat (12, 14, 16, 20, 28; stora årtalet som egen token). Två typsnitt räcker (IM Fell för titlar, Instrument Sans för text); IBM Plex Mono begränsas till siffror (årtal, tidsskala). Alla font-genvägar skrivs om till var(--fs-N).

**Tar bort två:** de 31 av 36 px-storlekarna utanför skalan; IBM Plex Mono som etikett- och metatext (cirka 1 900 textnoder)

Bevis: (arbetsmapp, ej incheckad) bevis/k4-mat-css.json, (arbetsmapp, ej incheckad) bevis/k4-mat-vyer.json, (arbetsmapp, ej incheckad) skript-k4-formsprak/css_mat.py, (arbetsmapp, ej incheckad) skript-k4-formsprak/agg.py

### k4-formsprak-007 [allvar 3, sett] Tre ikonfamiljer plus textsymboler plus kategorisymboler: 1,4/1,5/1,6 i linjetjocklek, hårdkodade färger

Område: Ikoner: index.html ikonblad, img/icons, img/flags, CAT_ICON i js/model.js

Det finns (1) ikonbladet med 26 symboler, 24-ruta, linje 1,5, ärver textfärgen (index.html rad 44-72), (2) 83 egna SVG-filer i img/icons (teman, riken, religioner), samma 24-ruta men linje 1,6, hårdkodad #ecdfc2 i 102 attribut, och sju av dem fyllda (black-banner, om, tricolour, white-banner, battle-flag, hammer-sickle, yin-yang), (3) fyra små inbäddade SVG:er med linje 1,4 i 16-ruta (årtalspennan, hela världen), (4) textsymbolerna × (123 ställen), → (72), ← , ↗, ▾ och ▶ som tecken, (5) 15 kategorisymboler på markörerna (CAT_ICON) som ritas på kartan, (6) 435 flaggfiler i img/flags som visas på kartans riken. SETT: Teman-menyn visar ikoner (pelare, dokument, stråle) av en tjocklek bredvid Meny-menyns ikoner av en annan; flaggor i heraldiska färger sitter på kartan bredvid mörka medaljongmarkörer.

**Förslag:** En ikonuppsättning: ikonbladets 26. Teman och riken får ikonbladets stil eller ingen ikon (rubriken räcker). Flaggorna på kartan tas bort (landnamn i text räcker).

**Tar bort två:** img/icons (83 filer); img/flags (435 filer)

Bevis: (arbetsmapp, ej incheckad) bevis/k4-vagg-knappar-desktop.png, (arbetsmapp, ej incheckad) bevis/k4-d-04-teman.png, (arbetsmapp, ej incheckad) bevis/k4-d-23-lektion.png, arbetskopia av main 0aeb1e00/img/icons, arbetskopia av main 0aeb1e00/index.html:44-72

### k4-formsprak-008 [allvar 3, sett] Kartans markörer talar fyra formspråk samtidigt

Område: Markörer på glob, platt karta och tidslinje (js/layers/events.js, empiremarks.js, wars.js; dev: js/medaljer.js)

SETT på globen och tidslinjen: (1) vita rombmarkörer för Visste du? i tidslinjen (13x13 px, 97 st vid start) och små cirklar för händelser, (2) mörka numrerade kluster med flerfärgad ring i upp till 15 kategorifärger, (3) enkla medaljonger med korsade svärd, beteckning och mässingsring för krig, (4) flaggrektanglar (Storbritannien, Frankrike) på rikesmärken, (5) i dev som standard: runda fotomedaljer i guldring som hänger i trådar utanför klotet (medaljer, på som standard i dev via PA_PA_DEV). Vid zoom i regionvyn tillkommer ortnamn i kursiv antikva med ljus kant. UPPMÄTT: kategorifärgerna ligger tätt, CIE76 ΔE är 15,6 mellan vetenskap och klimat, 18,1 mellan ekonomi och hälsa, 21,2 mellan natur och ekonomi, 22,3 mellan civilisationer och sport; kategorin bärs därför även av form och symbol (CAT_SHAPE, CAT_ICON) som är en andra och tredje kodning.

**Förslag:** EN markör: kluster-ringen (numrerad vid flera, en prick vid en). Krig, riken och Visste du? skiljs med symbol i samma medaljong, inte med egen form. Fotomedaljerna (dev) tas bort.

**Tar bort två:** flaggmarkörerna på kartan; fotomedaljerna (js/medaljer.js, på som standard i dev)

Bevis: (arbetsmapp, ej incheckad) bevis/k4-d-06-faktaruta.png, (arbetsmapp, ej incheckad) bevis/k4-d-23-lektion.png, (arbetsmapp, ej incheckad) bevis/k4-dev-medaljer.png, (arbetsmapp, ej incheckad) bevis/k4-mat-farg.json, (arbetsmapp, ej incheckad) skript-k4-formsprak/farg.py

### k4-formsprak-009 [allvar 3, sett] Jordens läge (dev) ser ut som en annan app: egen årtalsrad, rektangelknappar, tur som sida och vita bildrutor

Område: Jordens läge, ?prova=jorden (js/geologic-preview.js, js/ui/jordens-*.js)

SETT: årtalet är IM Fell English 40 px ("cirka 250 miljoner år sedan") mot IBM Plex Mono 76 px i människans läge; kontrollerna "Tur: Pangea" osv. är mässingskantade rektanglar (8 px) i en rad under en vanlig reglageskjuta, i stället för tidslinjens tick-skala och pillerknappar; turen läggs som en sidbred textkolumn längst ned (rubrik, brödtext, bild till höger) i stället för det svävande mörka turkortet i människans läge; "Rekonstruktion"-bilden är en vit ruta med djuret frikopplat från sin bakgrund, bredvid en texturerad 3D-dinosaurie på klotet, så att samma djur står i två stilar i samma bild.

**Förslag:** Ta bort jordens läge ur appen eller gör det om till en vanlig tur med samma turkort och samma tidslinje. Dinosauriefigurerna och de vita rekonstruktionsbilderna tas bort.

Bevis: (arbetsmapp, ej incheckad) bevis/k4-dev-jorden.png, (arbetsmapp, ej incheckad) bevis/k4-dev-jorden-dinosaurietur.png, (arbetsmapp, ej incheckad) bevis/k4-d-08-turkort.png

### k4-formsprak-010 [allvar 4, uppmätt] Länkar i Kom igång och Dagens citat har webbläsarens standardfärg (#9e9eff), inte mässing

Område: Länkar utan klass i js/ui/intro.js-innehåll och js/ui/citat.js

UPPMÄTT: beräknad textfärg rgb(158, 158, 255) på länkar i Kom igång (2 st) och Dagens citat (1 st), på både dator och mobil. Alla andra länkar (Källor, Hjälp, Om projektet) är mässing eller understruken pergamentfärg. SETT i bild: lavendelblå understruken länk mitt i en mässingsdominerad rutan. Det är tecken på en länk som bryter ur designsystemet (color-scheme: dark ger UA-färgen).

**Förslag:** En länkregel: a { color: var(--brass-light) } med understrykning; ta bort alla lokala länkfärger.

Bevis: (arbetsmapp, ej incheckad) bevis/k4-d-17-citat.png, (arbetsmapp, ej incheckad) bevis/k4-d-11-komigang.png, (arbetsmapp, ej incheckad) skript-k4-formsprak/tmp/inv-d-17-citat.json

### k4-formsprak-011 [allvar 4, sett] affisch-a.html är en ljus, egen produkt med egen CSS, egna typstorlekar och inbyggda kontroller, men ligger i roten

Område: affisch-a.html, css/affisch-a.css, js/affisch-a.js, js/poster-a.js

SETT och UPPMÄTT: ljust papper, 40 av 45 textnoder i Instrument Sans, tio egna typstorlekar (11-34 px), 15 egna hex-färger, native select och knapp med standardformat och 4 px hörn, och en gul "Prototyp"-remsa överst. Sidan nås inte från appen (appens Affisch-knapp i Platt vy sparar en PNG via js/ui/poster.js), men den ligger i webbroten och svarar på adressen. Det är en tredje utskriftsyta bredvid appen och spel.html.

**Förslag:** Antingen ta bort prototypen (affisch-a.html, affisch-a.css, affisch-a.js, poster-a.js, data/affisch-a.json) och behåll den nuvarande PNG-affischen, eller gör den till appens enda affisch.

Bevis: (arbetsmapp, ej incheckad) bevis/k4-d-27-affisch.png, (arbetsmapp, ej incheckad) bevis/k4-d-28-affisch-i-appen.png, arbetskopia av main 0aeb1e00/css/affisch-a.css

### k4-formsprak-012 [allvar 4, sett] Kartlagrens paletter är tio egna system: 32 färgvariabler för odling, zoner, skog, biom, istid och gammal karta

Område: Kartlager och bildlager, :root i css/style.css

UPPMÄTT i :root: odling (3 steg), klimatzoner (5), skog förr (4), BIOME 6000 (8, Okabe-Ito), istidens kust (4: shelf, shelf-ink, ice, ice-edge) och gammal karta (8: discovery-*), tillsammans 32 samt politiska ytor i pastell (rosa, orange, blå) med kursiv antikvaskrift. SETT: Gammal karta (sepia med vindros och portolanlinjer) lägger mörka kluster- och etikettmarkörer ovanpå, och Makt och gränser lägger pastellfärgade stater med flaggor ovanpå den pergamentfärgade grundkartan. Grundkartan är annars enhetlig (pergament på djupblått). 15 av variablerna används inte i CSS alls (discovery-*, region-water, map-*-label, toxic, ochre, space-cream), troligen från JS.

**Förslag:** En grundkarta (pergament på blått) och högst en tematisk färgskala per lager (en sekventiell mässing-till-djupblå). Ta bort Gammal karta-läget och de egna palettvariablerna.

Bevis: (arbetsmapp, ej incheckad) bevis/k4-d-30-gammal-karta.png, (arbetsmapp, ej incheckad) bevis/k4-d-23-lektion.png, (arbetsmapp, ej incheckad) bevis/k4-mat-css.json

### k4-formsprak-013 [allvar 4, uppmätt] Ljus pergament i en mörk app: två ytsystem med två fokusfärger

Område: Visste du?-kortet, faktarutans ljusa ramar, citatrader, tidslinjen

SETT: appen är medvetet mörk, men Visste du?-kortet (pergament, serifftext i IM Fell, brun mono-rad) och faktarutan i fem av sexton ramar (lera, papyrus, pergament, kopparstick, tidningspapper) är ljusa kort på mörk botten. De har därför egna textfärger (--card-ink, --parchment, #22190c, #7a5a1f), en egen mässing (--ff-brass) och en egen fokusring (--focus-ring, mörkbrun) bredvid mässingsringen på de mörka ytorna. UPPMÄTT: fyra olika brunsvarta textfärger (rgb 34,25,12; 46,36,22; 29,26,20; 78,71,58), två mässingsröda (107,74,18 och 122,90,31) och en röd mono-datumfärg (156,42,30) används bara på ljusa kort. Röd mono-text för datum (faktarutan) är ensam i appen; alla andra metarader är mässing eller dämpad pergamentfärg.

**Förslag:** Ett ytsystem: mörka paneler. Visste du?-kortet och faktarutan blir mörka (eller helt ljusa, men inte båda).

Bevis: (arbetsmapp, ej incheckad) bevis/k4-d-06-faktaruta.png, (arbetsmapp, ej incheckad) bevis/k4-d-01-start.png, (arbetsmapp, ej incheckad) bevis/k4-mat-vyer.json

### k4-formsprak-014 [allvar 5, uppmätt] CSS-token-drift: 32 hörnradier, 56 skuggor, 140 hexvärden och 41 rgba som skrivs för hand

Område: css/style.css (6 725 rader, 573 kB)

UPPMÄTT: 418 border-radius-deklarationer med 32 olika värden (50 % 65 st, 8 px 64, 6 px 45, 999 px 39, var(--r) 39, 3 px 36, 4 px 30, 2 px 30 ...); 73 box-shadow med 56 olika värden; 189 hexvärden (140 olika) och 72 rgba (41 olika) i filen totalt; 61 hexvärden ligger utanför variabeldefinitioner och 17 av dem saknas som variabel (till exempel #22190c, #ffdc94, #04070c, #6b5a3a). Av de 215 definierade variablerna används 15 aldrig i CSS. På skärmen är drift mindre än talen antyder: ytorna i huvudgränssnittet använder bara tre radier (10, 8, 0 px) och fem skuggor (uppmätt på 89 ytor i 19 vyer), det är knapparna, ramarna och dev-ytorna som driver.

**Förslag:** Fem radier (0, 4, 8, 10, 999) och tre skuggor som variabler; förbjud nya literaler (en kontroll i tests som räknar hex och px i CSS).

**Tar bort två:** de 27 radievärden som inte är 0/4/8/10/999; de 53 skuggvärden utöver tre

Bevis: (arbetsmapp, ej incheckad) bevis/k4-mat-css.json, (arbetsmapp, ej incheckad) skript-k4-formsprak/css_mat.py, (arbetsmapp, ej incheckad) skript-k4-formsprak/tmp/inv-d-03-lager.json

## Mätningar (uppmätt)

| Mått | Värde | Källa |
|---|---|---|
| Olika px-storlekar för text i CSS (font-size och font-genväg) | 36 (skala: 5) | k4-mat-css.json |
| Olika px-storlekar för text och knappar i 55 prod-vyer | 28 | k4-mat-vyer.json |
| font-size som går via --fs-1..5 | 261 av 386 (68 %) | k4-mat-css.json |
| Knappstilar (radie+botten+kant+familj+storlek+vikt+versaler), 55 prod-vyer | 97 (grov: 48) | k4-mat-vyer.json |
| Hörnradier på knappar, prod | 12 | k4-mat-vyer.json |
| Klasser på synliga knappar, prod | 85 | k4-mat-vyer.json |
| CSS-klasser som slutar på -btn/-x/-pick/-go eller btn-* | 43 | agg/skript |
| Stäng-varianter (utseenden) / CSS-klasser | 9 / 20 | k4-vagg-knappar-desktop.png |
| border-radius: deklarationer / olika värden | 418 / 32 | k4-mat-css.json |
| box-shadow: deklarationer / olika värden | 73 / 56 | k4-mat-css.json |
| Hex i CSS: totalt / olika; utanför variabeldefinitioner | 189 / 140; 61 (17 saknas som variabel) | k4-mat-css.json |
| rgba i CSS: totalt / olika | 72 / 41 | k4-mat-css.json |
| Variabler definierade / aldrig använda i CSS | 215 / 15 | k4-mat-css.json |
| Ytor i 19 datorvyer: olika radier / skuggor | 3 / 5 | inv-d-*.json |
| Faktarutans ramar / stilposter | 16 / 26 | css rad 3079-3163, data/styles.json |
| Typsnittsfamiljer (textnoder prod) | Plex Mono 60 %, Instrument Sans 33 %, IM Fell 7 % | k4-mat-vyer.json |
| Figurformer / färgliteraler (olika) i figurkod | 482 / 4 276 (3 377) | k4-mat-figurer.json |
| Figurer: hörn min / median / max | 12 / 22 662 / 196 287 | k4-mat-figurer.json |
| Figurformer med Lambert / Standard / Basic / textur | 243 / 58 / 20 / 211 | k4-mat-figurer.json |
| Ikonbladet / img/icons / img/flags | 26 / 83 / 435 | filer |
| Kategorifärger närmast: vetenskap-klimat (ΔE76) | 15,6 | k4-mat-farg.json |

## Täckning

- Startvy dator 1280x800 och mobil 400x800 (sidhuvud, årtal, toppchips, Visste du?-kort, tidsstyrning, tidsskala): typsnitt, knappformer, markörer, färger. Bevis: (arbetsmapp, ej incheckad) bevis/k4-d-01-start.png, (arbetsmapp, ej incheckad) bevis/k4-m-01-start.png, (arbetsmapp, ej incheckad) skript-k4-formsprak/tmp/inv-d-start.json
- Meny (dator tvåkolumn, mobil dragspel): knappformer, ikoner. Bevis: (arbetsmapp, ej incheckad) bevis/k4-d-02-meny.png, (arbetsmapp, ej incheckad) bevis/k4-m-02-meny.png
- Lager, Teman, Samtidigt, Turer, Sök (paneler): hörnradier, ikoner, stäng, typografi. Bevis: (arbetsmapp, ej incheckad) bevis/k4-vagg-d-paneler.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-m-1.png
- Faktaruta (detaljkort) för sex och tio tidsåldrar: ramar, färger, typsnitt, bildspråk. Bevis: (arbetsmapp, ej incheckad) bevis/k4-vagg-faktarutans-ramar.png, (arbetsmapp, ej incheckad) bevis/k4-d-06-faktaruta.png
- Tur- och lektionsläge (turkort, band, duk, quiz): knappformer, stäng, ytor. Bevis: (arbetsmapp, ej incheckad) bevis/k4-d-08-turkort.png, (arbetsmapp, ej incheckad) bevis/k4-d-23-lektion.png, (arbetsmapp, ej incheckad) bevis/k4-d-24-duk.png, (arbetsmapp, ej incheckad) bevis/k4-d-25-quiz.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-d-lektion-quiz-spel.png
- Dialoger och ark: Hjälp, Kom igång, För lärare, Om projektet, Om källorna, Inställningar, Om dina uppgifter, Dagens citat, Skicka förslag (dator och mobil): stäng, länkfärg, knappformer, native-kontroller. Bevis: (arbetsmapp, ej incheckad) bevis/k4-vagg-d-dialoger.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-m-2.png, (arbetsmapp, ej incheckad) bevis/k4-d-17-citat.png
- Hoppa till år, språkmeny, Platt karta med zoomknappar, Jämför två tider: knappformer, hörnradier. Bevis: (arbetsmapp, ej incheckad) bevis/k4-vagg-formkontroller.png, (arbetsmapp, ej incheckad) bevis/k4-d-22-jamfor.png, (arbetsmapp, ej incheckad) bevis/k4-d-21-platt.png
- Gammal karta, politisk karta (Makt och gränser) och markörer: kartpaletter, markörer, flaggor. Bevis: (arbetsmapp, ej incheckad) bevis/k4-d-30-gammal-karta.png, (arbetsmapp, ej incheckad) bevis/k4-d-23-lektion.png
- Knappar (36 kontroller ur 12 vyer, bildvägg): knappstilar, former. Bevis: (arbetsmapp, ej incheckad) bevis/k4-vagg-knappar-desktop.png
- 3D-figurer: människor, djur, farkoster, byggnader (renderade med egen kamera, 4 bildväggar) och 12 omgångar: figurstil, detaljnivå, färger, material. Bevis: (arbetsmapp, ej incheckad) bevis/k4-vagg-figurer-manniskor.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-figurer-djur.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-figurer-farkoster.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-figurer-byggnader.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-figurer-moduler-a.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-figurer-moduler-b.png, (arbetsmapp, ej incheckad) bevis/k4-mat-figurer.json
- Bilder i data (33 AI-illustrationer, 1 576 historiska bilder, rad för rad i data/handelser): bildspråk. Bevis: (arbetsmapp, ej incheckad) bevis/k4-vagg-illustrationer.png
- Provlägen i dev (24 st via ?prova=, plus spel.html): avvikande formspråk. Bevis: (arbetsmapp, ej incheckad) bevis/k4-vagg-dev-1.png, (arbetsmapp, ej incheckad) bevis/k4-vagg-dev-2.png, (arbetsmapp, ej incheckad) bevis/k4-dev-spel.png, (arbetsmapp, ej incheckad) bevis/k4-dev-sprakbord.png, (arbetsmapp, ej incheckad) bevis/k4-dev-medaljer.png
- Jordens läge (dev) med dinosauriefigur: typsnitt, knappformer, layout. Bevis: (arbetsmapp, ej incheckad) bevis/k4-dev-jorden.png, (arbetsmapp, ej incheckad) bevis/k4-dev-jorden-dinosaurietur.png
- affisch-a.html och appens Affisch-knapp: egen produkt. Bevis: (arbetsmapp, ej incheckad) bevis/k4-d-27-affisch.png, (arbetsmapp, ej incheckad) bevis/k4-d-28-affisch-i-appen.png
- CSS i sin helhet (style.css, spel.css, affisch-a.css): variabler, radier, storlekar, skuggor, färger: tokens. Bevis: (arbetsmapp, ej incheckad) bevis/k4-mat-css.json, (arbetsmapp, ej incheckad) skript-k4-formsprak/css_mat.py
- Beräknade stilar för alla synliga knappar och textnoder i 81 vyer (55 prod, 26 dev): knappstilar, storlekar, färger, familjer. Bevis: (arbetsmapp, ej incheckad) bevis/k4-mat-vyer.json, (arbetsmapp, ej incheckad) skript-k4-formsprak/agg.py
- Kategorifärgerna (15) parvis i CIELAB: färger. Bevis: (arbetsmapp, ej incheckad) bevis/k4-mat-farg.json, (arbetsmapp, ej incheckad) skript-k4-formsprak/farg.py

## Provat

- Skärmbilder (programvaru-GL, 1280x800 och 400x800, deviceScaleFactor 1, nedskalade till högst 1000 px) av 22 tillstånd per storlek i produktionsläge: start, meny, Lager, Teman, Samtidigt, faktaruta, Turer, turkort, Sök, Hjälp, Kom igång, För lärare, Om projektet, Om källorna, Inställningar, Om dina uppgifter, Dagens citat, Skicka förslag, språkmeny, Hoppa till år, Platt karta, Jämför.
- Lektionsläge (andra världskriget) och duk, quiz, spel.html och affisch-a.html (dator och mobil), Gammal karta 1500, appens Affisch-knapp.
- Beräknade stilar (getComputedStyle) för alla synliga knappar, länkar, fält och textnoder i 81 tillstånd, samt ytor (radie, kant, skugga) på 89 ytor i 19 datorvyer.
- Alla 482 figurformer byggda och mätta (hörn, delar, material, färger); över 150 renderingar (90 i fyra kategoriväggar, 70 i två modulväggar) med egen kamera och eget ljus (inte appens belysning).
- 24 provlägen med ?prova=<namn> i dev (PROVLAGE omskrivet i en route i webbläsaren, ingenting i repot ändrat), jordens läge med dinosauriefigur.
- Tio ramar i faktarutan (grotta, forntid, antik, tidig medeltid, medeltid, sahel, barock, 1800-tal, affisch, rymdålder) som elementbilder.
- Statisk CSS-analys (python, regex) av tre stilfiler; färganalys av kategorierna i CIELAB (ΔE76); 33 AI-illustrationer och stilfördelning ur data/handelser.
- Lokala servern på port 8824 startades och stoppades via sin pid; inga fel i konsolen och inga sidfel i något av tillstånden.

## Ej provat

- Rörelse och verklig bildfrekvens: programvaru-GL i molnet, så animationer, figurrörelse, övergångar och hovringsstilar är inte bedömda.
- Sex av sexton ramar (egypten, kina-brons, yoruba, akan, etiopien, renassans) och bildstilarna kina-tusch, japan-ukiyoe, islamisk, miniatyr, aztekisk-kodex, inka, benin, korea-joseon, indien-relief och stilla-havet-gravyr fotograferades inte: bara läst ur CSS och data/styles.json.
- Animationerna i ?prova=animationer (126 st, 36 modulfiler) renderades inte: knappen "Spela animationen" hittades inte i test, så figurer i rörelse, skisser och skyltlägen är ej bedömda.
- Appens egen belysning av 3D-figurerna (på globen med skugga och mark); bildväggarna använder en egen kamera och ett eget ljus, så skillnader i ljussättning mellan figurer är inte bedömda, bara geometri, färg och detalj.
- Jordens figurer (jordens-figurer.js, dinosaurier) renderades bara som en enda bild; ingen bildvägg över alla former.
- Riktig telefon, touch-hovring, mörkt/ljust läge i operativsystemet, utskrift (@media print), andra språk än svenska, Stor text och Duken på mobil (knappen svarade inte).
- Spelsidan spel.html efter första skärmen (spelloopen) och Språklabbets övriga lägen.
- Produktionsbygget: jag verifierade bara i källträdet att PROVLAGE är false; om 2,3 MB figurkod ändå levereras i dist/ är inte mätt.

## Bildväggar

Alla i (arbetsmapp, ej incheckad) bevis/: k4-vagg-knappar-desktop.png, k4-vagg-faktarutans-ramar.png, k4-vagg-formkontroller.png, k4-vagg-figurer-*.png, k4-vagg-illustrationer.png, k4-vagg-d-paneler.png, k4-vagg-d-dialoger.png, k4-vagg-m-1.png, k4-vagg-m-2.png, k4-vagg-dev-1.png, k4-vagg-dev-2.png.
