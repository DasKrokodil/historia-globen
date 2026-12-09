<p align="center">
  <img src="img/favicon.svg" width="96" height="96" alt="Historia-globens ikon, en vindros i mässing">
</p>

<h1 align="center">Historia-globen</h1>

<p align="center"><strong>Dra i tiden och se vad som hände samtidigt i hela världen.</strong><br>
Pyramiderna byggs medan de sista mammutarna lever på Wrangelön. Oxford undervisar redan när Tenochtitlan grundas.</p>

<p align="center"><a href="https://historiagloben.se"><strong>Prova globen på historiagloben.se →</strong></a></p>

![Globen år 1325 med Samtidigt-kortet: Mansa Musa når Kairo, Ibn Battuta ger sig av från Tanger och Tenochtitlan grundas](docs/bilder/readme-1-samtidigt.webp)

## Det här får du

- **En snurrbar jordglob genom människans tid.** Tidslinjen har två reglage, "Före 3000 f.Kr." och "3000 f.Kr.–i dag", och en växlare mellan dem. Dra i tiden, eller tryck ▶ och se världen förändras.
- **Visste du?-kortet.** Oväntade samband dyker upp av sig själva, till exempel att Mansa Musa och Ibn Battuta var på väg mot Mecka med ett års mellanrum.
- **Krig och slag att följa.** Över 50 krig från alla världsdelar, från Kadesh och perserkrigen till Ukraina i dag. Varje krig har en berättelse: varför det började, vilka som stred, hur det slutade och hur många som dog, som spann och med vem som har räknat.
- **Riken som växer och krymper,** från Romarriket och Handynastin till Mongolriket och Brittiska imperiet.
- **Religioner över tid,** med egna symboler och faktarutor, och med en symbol där varje religion uppstod.
- **Länder och platser.** Kort om Sverige, Danmark, Grönland, Aotearoa och Skåne med dagens gräns, och en regionvy med numrerade orter när du zoomar in.
- **Platt vy.** Världen som en platt karta som fyller skärmen, med zoom och panorering, medan tiden spelas upp.
- **Fungerar i mobilen,** utan installation.

| Följ ett krig | Religioner år 1000 | I mobilen |
|---|---|---|
| ![Fokus på Napoleonkrigen med krigsområdet och kortet om varför kriget började](docs/bilder/readme-2-krig.webp) | ![Religionslagret år 1000 med kors, moské och dharmahjul i områdena och medaljer där religionerna uppstod](docs/bilder/readme-3-religioner.webp) | ![Globen år 1500 i mobilbredd](docs/bilder/readme-4-mobil.webp) |

## Varje uppgift har en källa

Inget på globen är skrivet ur minnet. Varje händelse pekar på minst en källa, och de flesta är jämförda med en andra, oberoende källa. När källorna är oense står det öppet, i stället för att en siffra väljs i tysthet. Under **Källor** på sidan går det att se varifrån allt kommer.

Just nu finns 469 händelser, 655 källor, 8 riken och 22 religioner. Allt är öppen källkod och öppna data.

## Om projektet

Historia-globen är ett hobbyprojekt med öppen källkod. På sikt kan samma innehåll visas på en fysisk glob. historiagloben.se visar den senaste releasen; bilderna ovan är tagna från utvecklingsversionen i `main` den 30 oktober 2026.

---

**För utvecklare:** resten av den här sidan beskriver hur projektet körs och är uppbyggt.

## Kör lokalt

Sidan är vanliga HTML-, CSS- och JavaScript-filer utan byggsteg. Datan läses med `fetch`, så den måste köras via en webbserver, inte genom att öppna filen direkt:

```
python3 -m http.server 8000
```

Öppna sedan http://localhost:8000.

## Struktur

```
index.html
CONTENT-LICENSE.md   sammanfattning av licenserna för kod, data och bilder
THIRD-PARTY-NOTICES.md licenser för externa komponenter och datakällor
AGENTS.md             regler för Codex och andra agenter; pekar på CLAUDE.md
_headers              Cloudflare Pages cache-regler (no-cache, så att en release inte blandas med gamla filer)
css/style.css
affisch-a.html       prototyp av affisch A, "Vad hände samtidigt?": HTML-utskriftsvy för A4 och A3 (?year=1000&lang=sv&size=a4), egen sida utan att röra nuvarande affisch (#2582)
css/affisch-a.css     den ljusa utskriftsvyns stilmall och print-CSS (#2582)
js/main.js            startar allt och kopplar ihop registret, tidslinjen och panelerna
js/controllers/       main.js uppdelad: val, fokus, faktarutor, omritning, uppspelning, berättelse, etiketter (#402), adressen (#501), tidsintervallet (range.js, #755), raden om en trasig länk (link-notice.js, #1324) återgång efter hopp (jump-back.js, #997), fokus när faktarutan stängs (detail-focus.js, #1436), tryck på platsens kontur (places.js, #1161), regionvyn i Platt vy (region.js, #1641, markörerna och listan #1642), kartbotten i platsens karta (ground.js, #2702) och presentationsläget (presentation.js, #488, #1315)
js/state.js           det gemensamma tillståndet som lagren läser (år, fokus, filter, valda lager, #338), åtgärder och JSON (#403), och lägeskontraktet med uteslutningstabellen (#893); teman och platser är fokustyper, inga egna lägen
js/surfaces.js        stängregistret för ytor: menyerna och sidopanelen anmäler sig i grupper och en öppnad yta stänger sin grupp (#894)
js/layers/registry.js lagerregistret: rader i Lager, ritordning, dämpning i fokus, teckenförklaring (#338)
js/layers/index.js    lagerlistan: alla lager som anmäler sig i registret (#338)
js/focus/             fokustyperna som poster (#1327): registry.js (registret och kontraktet), index.js (listan) och en fil per typ (krig, rike, religion, resa, tema, plats)
js/model.js           språk, kategorier, tidsformat, laddning av data
js/i18n.js            språkval och gränssnittets texter på valt språk (#63)
js/globe.js           3D-globen (three.js), ekvirektangulär rendering
js/start-view.js      startbilden: kameran och startzoomen när sidan öppnas utan delad adress, delas med testerna (#1317)
js/globe-detail.js    skarpt utsnitt av kartan vid inzoomning
js/year-clamp.js      gemensam klampning av år mot anroparens gränser (#1512)
js/period-range.js    epok som intervall: periodToRange klipper vid tidslinjens början och går till i dag för öppna perioder (#965)
js/timeline.js        tidsreglage, segmenterad tidsskala, nuvarande år
js/time-scale.js      människans två skalposter (Före 3000 f.Kr., 3000 f.Kr.–i dag): segment, upplösning, steg, fart och gränser, och valet av post ur året (#1511, #1958)
js/layers/events.js   lager: händelser som punkter
js/layers/areas.js    lager: riken som områden som ändras över tid
js/layers/area-style.js  mjuk kant för osäkra gränser och prickat inflytande (lydriken)
js/layers/area-transition.js  mjuk övergång när ett rike byter period, delas eller slås ihop (#78)
js/layers/borders.js  lager: dagens landsgränser (av som standard)
js/layers/places.js   lager: konturen av platsen man följer i Fokus (#579) och de prickade konturerna runt platser med kort när man har zoomat in (#1161)
js/layers/spread.js   lager: människans spridning, antagna områden och vågor i förhistorien (#1094)
js/layers/moments.js  lager: ögonblick, en ring som spelas på kartan vid en händelse när man trycker Spela ögonblick (#2605)
js/area-kind.js      områden som inte är en stat (stadsstäder och kulturer, `areaKind` på en grupp i data/empires/index.json): typordet som visas i stället för "rike" (#1300)
js/capital-point.js  stater utan känd gräns (`capitalPoint` på en grupp i data/empires/index.json): vilka romber som syns ett år, träffytan och årtalen som text, delas med testerna (#2930)
js/area-lookup.js    punkt mot rike med marginal: vilket rike eller religionsområde en punkt ligger i, annars det närmaste inom 0,05 grader (#1524), delas med testerna
js/place-geo.js       vilka händelser som ligger inom en plats gräns, platsen under en punkt vid tryck och gränsrutan för inramning i Platt vy, delas med testerna (#579, #1161)
js/region-frame.js    regionvyns ramning: vilka platser som får den (högst 15 grader på marken i Platt vy sedan #2700, 15–60 grader på globen), den fria ytan och när den ryms (MIN_FREE, texten på knappen i platskortet, #1692), skalan med cos(mittbredden) och globflygets ram, delas med testerna (#1641, #1644)
js/region-markers.js  regionvyns markörer: numrering i listans ordning, brickan för hela platsen, högar, solfjäder och ortnamn utan krockar, delas med testerna (#1642)
js/region-paper.js    platsens kartas papperskarta och vatten (#2699): paintRegionBase ritar korn, fläckar, vattenlinjer, sjöar och floder ovanpå paintBase
js/layers/religions.js lager: religioner som områden, med symboler i områdena (#271)
js/layers/origins.js  religionens symbol där den uppstod, som klickbar markör (#271)
js/layers/empiremarks.js rikenas symboler mitt i områdena, som klickbara markörer (#301)
js/layers/wars.js     lager: krigsområden runt krigets slag
js/layers/lines.js    lager: vägar och resor som ritas fram över tiden (#38)
js/layers/images.js   bildlager: tidsstyrda rasterbilder ur data/bildlager.json på kartans lagerbild (#54, #1325)
js/layers/discovery.js lager: upptäcktsvyn med dimma som lyfts över Europa, grannarna och dit resorna når, havsmonster och kompassrosor (#101)
js/ui/areacurve.js    rikets yta över tid som SVG-kurva i faktarutan (#77)
js/ui/citation.js     kopierbara hänvisningar till händelsens registrerade källor (#844)
js/ui/legend.js       teckenförklaring, klickruta för religioner och information om dämpade lager (#166, #235)
js/ui/level-switch.js nivåväxlaren: en rad knappar för nivåer i ordning med en dörr (pil) vid kanten; används för tidsreglagen "Före 3000 f.Kr." och "3000 f.Kr.–i dag" och delas med lägesväxlaren i #1517 (#1959)
js/ui/status.js       gemensam statusrad för skärmläsare med prioritet för faktarutans rubrik (#1419)
js/ui/panel.js        "Samtidigt i världen" per världsdel, kategorifilter och detaljvy
js/ui/funfact.js      Visste du?-kortet (fun facts, när ett krig bröt ut) och bågar på globen
js/ui/sources.js      sidan Om källorna (knappen Källor), inklusive Nytt på sidan
js/release-notes.js   kontrollerar och ordnar besökarnas releasepunkter (#553)
js/ui/moon.js         månvyn: Visa på månen öppnar en platt månkarta i en dialog (#1527)
js/ui/help.js         kort hjälp i tre steg för nya besökare (knappen Hjälp)
js/ui/teacher.js      "För lärare" under Mer: lektioner, utskrift, quiz, jakt och knapp för presentationsläget (#1315)
js/url-state.js       adressformatet för delbara länkar och Bakåt/Framåt (#501, #64)
js/search-index.js    sökningens index och matchning (#570)
js/place-search.js    "Vad hände här?": platsförslag och händelser inom 300 km, i tidsordning (#15)
js/date-events.js     återanvändbart urval av händelser för år eller exakt datum (#483, #489, #485)
js/route-steps.js     stegningen mellan en resas stopp: Föregående och Nästa stopp i pausraden (#1380)
js/theme-stops.js     stoppen när man följer en plats eller ett tema: urval och ordning, flera samma år köas (#1255, #1620)
js/ui/intro.js        frivillig introduktion till samtidighet i tre stilla steg, från Utforska (#363, #516)
js/ui/quiz.js         quizet "Vad hände samtidigt?" från För lärare, med frågor ur befintliga fun facts (#65)
js/ui/print-sheet.js  utskrift av en lektionstur: elevblad och lärarblad ur turens lärarfält (#738)
js/ui/uppdrag.js      elevuppdraget Samtidighetsjakten från För lärare, med knappen i faktarutan (#741)
js/uppdrag-rules.js   jaktens regler: år, världsdel och vad som räknas, delas med testerna (#741)
js/quiz-rules.js      quizets regler: frågor och säkert felaktiga svar, delas med testerna (#65)
js/samtidighet.js     definitionen av "samtidigt" och "nära i tid" för fun facts, quiz och jakt, delas med testerna (#1311)
js/layer-coverage.js  var ett lagers data finns i tiden (tidigaste from till senaste to) och när raden i Lager säger att ett påslaget lager saknar data i året, delas med testerna (#1960)
js/paragraphs.js      långa faktatexter i korta stycken, ren presentation: orden är desamma, delas med testerna (#1571)
js/ui/viewmode.js     vyväljaren: Glob, Platt karta och Upptäcktsresor (#651)
js/ui/tour.js         guidade turer: spelar upp en tur ur data/turer/ steg för steg (knappen Turer, #47)
js/ui/lesson.js       lektionsläget: länken m=lektion döljer menyerna, låser år och lager och visar bandet med "Visa hela globen" (#795)
js/tour-format.js     turformatets kontroll, delas med testerna (#47)
js/ui/flatmap.js      Platt vy: platt karta med zoom och panorering (knappen Platt vy)
js/ui/region-marks.js regionvyns numrerade markörer, bricka, högar och ortnamn som knappar och på kartans canvas (#1642)
js/ui/places-here.js   raden "Länder och landskap här": knappar för platserna under mitten av vyn när konturerna syns (#1954)
js/ui/globe-region.js samma markörer ovanpå globen när den har flugit in till en stor plats (regionvyn på globen, #1644)
js/ui/poster.js       A4-affisch som PNG från Platt vy (knappen Affisch)
js/affisch-a.js       utskriftsvyn för affisch A: läser år, språk och papper ur adressen och bygger bladet med karta, sex kort och numrerade källor (#2582)
js/poster-a.js       urval (godkänt blad eller spridning över världsdelar), korttexter, källnummer och kartpunkter för affisch A; ren logik som tests/affisch-a.test.mjs prövar (#2582)
js/ui/feedback.js     formuläret Lämna förslag / Rapportera faktafel (avstängt som standard, docs/feedback.md)
js/feedback-rules.js  förslagens kategorier, gränser och validering (delas med serverfunktionen)
js/ui/layers.js       lagerväljaren: slå av och på lager
js/ui/clusters.js     klustring av händelser som ligger nära varandra
js/ui/zoomlevels.js   vad som syns på vilken zoomnivå: tre nivåer och tröskelvärden (#358)
js/ui/focusmenu.js    fokusmenyn: välj ett krig, rike eller en religion att följa
js/ui/routepop.js     klickrutan för vägar och resor
js/ui/sheet.js        faktarutan som ark nedifrån i mobilen (litet, halvt, helt)
js/ui/viewmenu.js     mobilmenyn Meny (Lager, Fokus, Turer, Platt vy, Kom igång, Källor, Hjälp, #530)
img/icons/            ikoner för händelser och religionernas symboler (egna SVG-teckningar, till exempel treaty.svg för fredsavtal, cross.svg och dharma-wheel.svg, #271)
img/flags/            förenklade, källbelagda historiska flaggor för rikesmarkörer (#462)
img/favicon.svg       sidans ikon i webbläsarfliken (och PNG-versioner för äldre webbläsare och hemskärm)
images/events/        bilder till händelser (historiska bilder och märkta illustrationer)
images/karta/         upptäcktsvyns detaljer ur gamla kartor (havsmonster och kompassros, public domain) och terrängskivorna för platsens karta, terrang-<plats>.webp (Natural Earth, public domain, #2703)
images/lager/         bildlagrens bilder: nattljus 2016 (NASA), istidens kust, en bild per modellsteg 10 000–80 000 år sedan (#1096), och Ortelius världskarta 1570 inpassad på globen, 4096 och 2048 bildpunkter bred (#2694)
images/rymd/          månkartan i månvyn (LROC WAC, 2048 × 1024, #1527)
images/incoming/      nya bilder innan de konverteras
schemas/              JSON Schema för innehållsformaten, bland annat händelser, riken, turer, teman, platser, bildlager, rymden och Dagens citat (#2616)
tools/                hjälpskript som körs för hand (Python): riken, religioner, bildpromptar, bildkonvertering och licensmanifest
docs/                 dokumentation: referens/ (det som flyttats ut ur CLAUDE.md, AGENTS.md och .orchestra/project.md 2026-11-23: filstruktur, versionsplan, arbetssätt, bilder m.m.), arkitektur, datamodell, beslutslogg, källarbete, bildpromptar, omstridda gränser och Sveriges hållning (omstridda-granser.md, #644); docs/bilder/ har skärmbilderna i README; docs/granskningar/ tar emot externa granskningar
.orchestra/           arbetsflödet dirigenten och orkestern (MIT-licens)
data/LICENSE          licens för data: CC BY 4.0
data/handelser/       händelserna, en redigeringsfil per period; här redigeras händelser (#394)
data/events.json      alla händelser i en fil, byggd ur data/handelser/ (redigeras inte)
data/watch-kanaler.json godkända kanal-id:n för valfria filmtips på händelser (#2619)
data/funfacts.json    fun facts, kopplade till händelser
data/missuppfattningar.json  vanliga historiska missuppfattningar och var de kom ifrån (#838); visas i faktarutan för händelserna i events och i quizet (Sant eller myt?, #846)
data/quiz.json        quizets tidsfrågor (Vad kom först?, Vad låg närmast?, #846); pekar bara på händelser med id, svaret räknas ur deras årtal
data/platser.json          platser: kort om platsers historia med dagens gräns som kontur, följs i Fokus (#579); gränserna hämtas med tools/platser_gransar.py ur Natural Earth (landskapens ur Lantmäteriets distriktsindelning, #1847)
data/ortnamn/              ortnamn för regionvyn (#1643): en fil per plats med orter, grannländer och hav på fem språk ur Natural Earth; skrivs av tools/ortnamn.py
data/bildlager.json   bildlager: tidsstyrda rasterbilder och deras källor, bland annat nattljus och istidens kust (#54, #1325)
data/teman.json            teman: namngivna urval av händelser som följs i Fokus (#398); innehåller temat Teknik (#105)
data/perioder.json         epoker i fyra indelningar: Lgr22 (fem perioder), Nordens forntid (stenålder, bronsålder, järnålder enligt Historiska museet), antiken och industrialiseringen, med årtal, källa och förenklingstext; epokknapparna i intervallformuläret läser den (#845, #965)
data/intro.json       introduktionens startår, texter och referenser till befintliga händelser/fun facts (#363, #516)
data/uppdrag.json     elevuppdragen (Samtidighetsjakten): år, spann, antal världsdelar och texter (#741)
data/turer/           guidade turer: index.json och en fil per tur med steg (år, kamera, text, lager, händelse, källor) (#47)
data/sources.json     källregister
data/version.json     versionsnummer och länk till releaserna
data/affisch-a.json   godkända blad för affisch A: vilka händelser och källor år 1000 har (#2582, #2586)
data/nytt.json        3–6 releasepunkter på fem språk, skrivs i release-PR:en (#553)
data/licenses.json    genererat register över källornas licensuppgifter
images/turer/         bilder till steg i guidade turer, <namn>.webp, 800 × 600 (#1794)
images/licenses.json  genererat register över händelse- och turbildernas licenser (#393)
data/land.json        grundkarta (Natural Earth 1:50m)
data/land-10m.json    finare kust (Natural Earth 1:10m), laddas först när det skarpa utsnittet används; byggs med tools/land_10m.mjs
data/vatten.json      sjöar och floder (Natural Earth 1:10m, public domain) för platsens karta, laddas första gången platsens karta öppnas; byggs med tools/vatten.py (#2699)
tools/riken.py        bygger rikesfilerna ur Cliopatria (kräver shapely >= 2.1 med GEOS >= 3.12); regionerna i SHARED_REGIONS (Brittiska öarna, Ryssland och Sibirien) förenklas med delade gränser mellan grannarna (#1765)
tools/terrang.py      gör terrängskivor (skuggad relief) för platsens karta ur Natural Earth Shaded Relief 1:10m och landpolygonerna: images/karta/terrang-<plats>.webp, för raden "terrang" i data/bildlager.json (#2703)
tools/vatten.py       tar ut sjöar och floder ur Natural Earth 1:10m (natural-earth-vector v5.1.2) för ramen runt platser med platsens karta, förenklar dem och skriver data/vatten.json (#2699)
tools/cliopatria_ar.py Cliopatrias f.Kr.-år: -N läses som N f.Kr. och räknas om till astronomiska år, delas av riken.py, religioner.py och religioner_riken.py (#1989)
tools/bild_hamta.py   hämtar metadata för en riktig bild (Wikimedia Commons, Library of Congress), bedömer licensen och bygger källpost och webp, med paus vid 429 (#2118, docs/bilder-riktiga.md)
tools/bildkandidater.py föreslår fria bildkandidater till händelser utan bild, en fil per världsdel och period i data/utkast/bildkandidater/ (arbetsflödet bildkandidater.yml öppnar en pull request med förslag, #2119, #2183)
tools/kalla_hamta.py  gemensam hämtning av källfakta med cache, batch-hämtning ur Wikidata och jämförelse mellan utkast och källa (#2631, #2630)
tools/hamta_lokalt.py  hämtar filer från Commons (och andra adresser) till DasKrokodils dator, när molnets adress stoppas med 429, och kan lägga dem på en egen gren; bild_hamta.py --lokal-mapp läser dem därifrån (docs/hamta-lokalt.md)
tools/licens_commons.py en gemensam licensklassning för Commons som bild_hamta.py och bildkandidater.py delar (#2183)
tools/faktakandidater.py föreslår händelser ur Wikidata till en täckningslucka eller ett land, i data/utkast/fakta/ (faktapipelinen; arbetsflödet faktakandidater.yml, #2583)
tools/bildbatch.py    granskningslista per bildomgång i data/utkast/bildbatch/: kandidater, licens och flaggor, väljer aldrig bild (#2183)
tools/riken_bevara.py det riken.py behåller vid ombyggnad: handskrivna fält som flags och översatta namn (#1220)
tools/riken_namn.py   hämtar rikenas namn på tyska, spanska och franska ur Wikidata; riken.py bevarar dem (#676, #644)
tools/forenkling_matning.py mäter överlapp mellan grannriken när de förenklas var för sig eller tillsammans (shapely.coverage_simplify), ändrar inga filer (#1765)
tools/ne_omstridda.py tar ut omstridda områden ur Natural Earth till tools/ne-omstridda-omraden.geojson, som riken.py läser (#644)
tools/dela_data.py    bygger events.json ur data/handelser/ och delar upp händelser och riken i data/genererat/, med en fil per språk (körs efter varje ändring)
tools/oversattning.py spärren mot oöversatta texter och kontrollen av inaktuella översättningar (#675)
tools/markortak.mjs   räknar hur många markörer som syns samtidigt i vanligt läge, år för år, och varnar över taket 60 (#1192)
tools/tackning.py     skriver täckningsrapporten med luckor per period, världsdel och kategori i docs/granskningar/ (#563)
tools/tackningsrapport.py  skriver docs/tackningsrapport.md med täckningen per världsdel, århundrade och kategori
tools/religioner.py   bygger religionslagret (data/religions.json) ur Cliopatria och faktarutornas texter, med arv av religion
tools/religioner_riken.py  bygger rikenas gränser för religionslagrets klickruta ur Cliopatria
tools/matning_hopp.mjs mäter hur länge sidan inte svarar vid ett långt hopp i tiden (Playwright, #692)
tools/license_manifests.py  genererar data/licenses.json och images/licenses.json; validate-site.py kontrollerar att de är aktuella
tools/istidens_kust.py  gör bilderna till bildlagret Istidens kust ur PaleoMIST 1.0 via Wilmes m.fl. (Zenodo 8147509); inlandsisen ur PaleoMIST:s istjocklek (#1564); hämtar rutnäten och isfilen vid behov, kräver numpy, Pillow och h5py (#1096)
data/empires/         riken med utbredning per period, en fil per rike och index.json (Cliopatria)
data/borders.json     dagens landsgränser (Natural Earth)
data/routes/          vägar och resor (lagertyp linje): index.json och en fil per resa eller väg
data/genererat/       händelser och riken uppdelade i mindre filer som sidan laddar, med en fil per språk (genereras, redigeras inte)
data/oversattning.json baslinjen för oöversatta texter och registret över översättningar (genereras av tools/oversattning.py)
data/textlangd.json   baslinjen för sammanfattningar över 300 tecken (genereras av tools/textlangd.py, #1599)
data/ortnamn-komplettering.json orter som Natural Earth saknar, med namn och punkt ur Wikidata, för tools/ortnamn.py (#1676); publiceras inte
data/upptackt.json    upptäcktsvyn: perspektivraden, den åldrade kartstilen, dimmans täckning och korridorens bredd, dekorationernas platser
data/spridning.json   människans spridning: antagna områden och vågor som tolkningar av källorna (#1094)
data/rymd.json        platser på andra himlakroppar: Apollo 11:s landningsplats på månen och månkartan (#1527)
data/moments.json     ögonblick: tre händelser (Giza, Xi'an, Kennedy Space Center) som har ett kort sken på kartan, utan egna fakta eller texter (#2605)
data/upptackt-europa.json Europa som hemregion i upptäcktsvyn, lyft från början (#872); byggs med tools/europa_dimma.py ur Natural Earth
data/vyer.json        grupperna och de förinställda vyerna i Lager (#357)
data/ui/              gränssnittets texter: sprak.json och en fil per språk (#63)
data/religions.json   religioner över tid: varje rikes religion (Cliopatria + Wikipedia)
data/religions-polities.json  varje rikes gräns i religionslagret, för klickrutan (Cliopatria)
data/styles.json      bildstilar efter tidsålder och plats
data/utkast/          utkast från massimport som inte är källkontrollerade; appen läser dem inte
tools/hced.py         gör om Historical Conflict Event Dataset till utkast i data/utkast/hced.json
scripts/build-site.sh kopierar webbplatsens filer till dist/ för publicering och kör kontrollerna (docs/DEPLOYMENT.md)
scripts/validate-site.py  kontrollerar dist/: JSON, filreferenser och att inga interna filer följer med
scripts/pages-function-check.sh  startar formulärets Pages Function med wrangler, som Cloudflare gör (#663)
scripts/kontrolltackning.mjs     bevisar att varje webbläsarkontroll körs i exakt ett CI-jobb (#864)
functions/api/feedback.js  Cloudflare Pages Function för besökarnas förslag (publiceras från repots rot, inte via dist/)
tests/                tester för serverfunktionen, etikettkontrollen, kategorifärgerna vid färgblindhet och etiketternas kontrast (farger.test.mjs, #1318), Samtidigt-panelens färger (panelens-farger.test.mjs, #1317), startbildens regler (start-view.test.mjs, #1317) och CSS-lagerordningen (#1065) (node --test 'tests/*.test.mjs') och webbläsartestet tests/webblasare.mjs (Playwright, #339), som delas i tre jobb enligt tests/jobb.json (#864) och provtrycker varje knapp med tests/traffytor.mjs (#1932)
tests/regionfokus.mjs fristående Playwright-kontroll av fokus från platskort till karta, 1280/400 px och reducerad rörelse (#1950); node tests/regionfokus.mjs <port>
.github/workflows/    GitHub Actions: bygger och kontrollerar dist/ vid push till main och PR mot main och production; browser-test.yml öppnar sidan i Chromium; release.yml skapar tagg och GitHub Release; etikettkontroll.yml (logik i .github/scripts/etikettkontroll.cjs) varnar när ett issue har flera ägare (etiketter eller tilldelning) eller både redo och pågår, städar etiketter efter en sammanslagen PR och påminner om ett pågår som legat orört i 7 dagar (#588)
```

## Principer

- **Data skild från kod.** All data ligger i `data/`.
- **Ett år styr allt.** Tidsreglaget äger nuvarande år, lager och paneler lyssnar.
- **Ekvirektangulär rendering.** Lagren ritas på en platt världsbild som läggs på klotet. Knappen "Platt vy" visar samma bild som en platt karta, och bilden kan också skickas till en fysisk globskärm.
- **Lager som moduler.** Lagertyperna är punkt, linje, område, bildlager och tur.

Mer i [docs/arkitektur.md](docs/arkitektur.md). Besluten bakom finns i [docs/beslut/](docs/beslut/README.md) och den äldre loggen [docs/beslut.md](docs/beslut.md).

## Datamodell i korthet

- **År** lagras som heltal med astronomisk årsräkning (ISO 8601): `0` = 1 f.Kr., `-1` = 2 f.Kr.
- **Osäkerhet** anges som en [EDTF](https://www.loc.gov/standards/datetime/)-sträng: `~` betyder ungefär och `/` betyder spann.
- **Precision** följer Wikidatas skala: 7 = århundrade, 9 = år, 11 = dag.
- **Plats** anges som GeoJSON `[longitud, latitud]` i WGS 84.
- **Texter** lagras per språk (`sv`, `en`, `fr`, `de`, `es`). Saknas ett språk visas engelska, sedan svenska.

Alla fält och filer beskrivs i [docs/datamodell.md](docs/datamodell.md).

## Källpolicy

1. Varje uppgift har minst en källa i `data/sources.json`, med länk och datum då den kontrollerades.
2. Varje uppgift har en granskningsstatus: `draft`, `source-checked` eller `two-sources`. Utkast visas inte. Är källorna oense står det öppet.
3. Uppgifter som föreslås av AI är utkast tills källan är öppnad och stämmer.
4. Osäkerhet visas öppet, till exempel "cirka" eller ett spann.
5. En fun fact som jämför två saker har källa för båda leden.

Hur kontrollen går till står i [docs/kallor.md](docs/kallor.md).

## Bidra

Hittar du ett faktafel, öppna ett issue och ange vilken uppgift det gäller och en källa som visar det rätta. Nya händelser tas emot på samma sätt: med källa, plats och årtal.

**Sidan är öppen för all slags input.** Åsikter, idéer, förslag och hjälp är välkomna, och det är roligt när något engagerar. Titta gärna in, säg vad du tycker, och hjälp till om du har lust.

Samtidigt är det här DasKrokodils hobbyprojekt, och det ska vara tydligt: det är DasKrokodil som bestämmer vad som görs och vad som tas med, och som slår ihop alla ändringar. Därför går det inte att ta med allt, och ibland blir svaret "inte just nu" eller nej. Det är inget omdöme om förslaget. Vill du ta det åt ett annat håll är du varmt välkommen att göra en egen kopia, eftersom koden är öppen.

Bidrar du med kod eller data publiceras det under projektets licenser (GPL-3.0 för koden, CC BY 4.0 för datan). Att bidra innebär inget medägande i projektet.

## Licenser

Länkade faktakällor för Bosnien och Hercegovina är [Bosnia and Herzegovina: The natural and architectural ensemble of Stolac](https://whc.unesco.org/en/tentativelists/5282), [Stećci Medieval Tombstone Graveyards](https://whc.unesco.org/en/list/1504/), [Stećci Medieval Tombstone Graveyards – geographical data](https://whc.unesco.org/en/list/1504/maps), [Mehmed Paša Sokolović Bridge in Višegrad](https://whc.unesco.org/en/list/1260/), [Turistička organizacija Višegrad: Bridge on the Drina](https://visegradturizam.com/en/atrakcije/bridge-on-the-drina/), [Old Bridge Area of the Old City of Mostar](https://whc.unesco.org/en/list/946/), [Vjetrenica Cave, Ravno](https://whc.unesco.org/en/list/1673/). UNESCO:s världsarvsbeskrivningar anges som CC BY-SA 3.0 IGO. Händelsetexterna är projektets egna.

För Serbiens landskort kommer Donausträckan från [Cliopatria v0.2.1, Seshat Global History Databank](https://zenodo.org/records/23128623) (CC BY 4.0), avrundad och sammanfogad med Natural Earth. Underlaget om gränsfrågan kommer från [Vukosav och Matijević, Geoadria](https://hrcak.srce.hr/file/362479) (CC BY). Händelserna bygger på [Tasić m.fl. om Vinča-Belo Brdo](https://zenodo.org/records/259421) och [EU-kommissionen om Novi Sad](https://culture.ec.europa.eu/policies/culture-in-cities-and-regions/designated-capitals-of-culture/esch-kaunas-and-novi-sad) (CC BY 4.0). Texterna är projektets egna. Koordinater för platserna kommer från Wikidata (CC0).

För Mexikos landskort är de nya händelserna kontrollerade mot [Florentine Codex](https://en.wikipedia.org/wiki/Florentine_Codex), [Constitution of 1857](https://en.wikipedia.org/wiki/Constitution_of_1857), [Women's suffrage in Mexico](https://en.wikipedia.org/wiki/Women%27s_suffrage_in_Mexico), [1968 Summer Olympics](https://en.wikipedia.org/wiki/1968_Summer_Olympics), [1985 Mexico City earthquake](https://en.wikipedia.org/wiki/1985_Mexico_City_earthquake), [Zapatista uprising](https://en.wikipedia.org/wiki/Zapatista_uprising), [San Cristóbal de las Casas](https://en.wikipedia.org/wiki/San_Crist%C3%B3bal_de_las_Casas), [Mexico City](https://en.wikipedia.org/wiki/Mexico_City) och [2000 Mexican general election](https://en.wikipedia.org/wiki/2000_Mexican_general_election) (Wikipedia, CC BY-SA 4.0, länkade faktakällor). Texterna är projektets egna. Konturen kommer från Natural Earth (public domain).

För Egyptens landskort är de nya händelserna och noten om Halaib och Bir Tawil kontrollerade mot [Muhammad Ali of Egypt](https://en.wikipedia.org/wiki/Muhammad_Ali_of_Egypt), [Nag Hammadi library](https://en.wikipedia.org/wiki/Nag_Hammadi_library), [Nag Hammadi](https://en.wikipedia.org/wiki/Nag_Hammadi), [Egyptian revolution of 1952](https://en.wikipedia.org/wiki/Egyptian_revolution_of_1952), [Egyptian revolution of 2011](https://en.wikipedia.org/wiki/Egyptian_revolution_of_2011), [Tahrir Square](https://en.wikipedia.org/wiki/Tahrir_Square), [Halaib Triangle](https://en.wikipedia.org/wiki/Halaib_Triangle) och [Bir Tawil](https://en.wikipedia.org/wiki/Bir_Tawil) (Wikipedia, CC BY-SA 4.0, länkade faktakällor). Texterna är projektets egna. Konturen kommer från Natural Earth (public domain).

För USA:s landskort är de nya händelserna kontrollerade mot [Fort Monroe](https://en.wikipedia.org/wiki/Fort_Monroe), [Nineteenth Amendment](https://en.wikipedia.org/wiki/Nineteenth_Amendment_to_the_United_States_Constitution), [Indian Citizenship Act](https://en.wikipedia.org/wiki/Indian_Citizenship_Act), [Social Security Act](https://en.wikipedia.org/wiki/Social_Security_Act), [Brown v. Board of Education](https://en.wikipedia.org/wiki/Brown_v._Board_of_Education), [Voting Rights Act of 1965](https://en.wikipedia.org/wiki/Voting_Rights_Act_of_1965), [Occupation of Alcatraz](https://en.wikipedia.org/wiki/Occupation_of_Alcatraz), [Alcatraz Island](https://en.wikipedia.org/wiki/Alcatraz_Island), [ARPANET](https://en.wikipedia.org/wiki/ARPANET) och [Los Angeles](https://en.wikipedia.org/wiki/Los_Angeles) (Wikipedia, CC BY-SA 4.0, länkade faktakällor). Texterna är projektets egna. Konturen kommer från Natural Earth (public domain).

För de nya händelserna på USA:s landskort (omgång 2) är källorna [Alaska Purchase](https://en.wikipedia.org/wiki/Alaska_Purchase), [Sitka](https://en.wikipedia.org/wiki/Sitka,_Alaska), [Alaska Native Claims Settlement Act](https://en.wikipedia.org/wiki/Alaska_Native_Claims_Settlement_Act), [Anchorage](https://en.wikipedia.org/wiki/Anchorage,_Alaska), [Newlands Resolution](https://en.wikipedia.org/wiki/Newlands_Resolution), [Honolulu](https://en.wikipedia.org/wiki/Honolulu), [First transcontinental railroad](https://en.wikipedia.org/wiki/First_transcontinental_railroad), [Promontory, Utah](https://en.wikipedia.org/wiki/Promontory,_Utah), [Ellis Island](https://en.wikipedia.org/wiki/Ellis_Island), [Dawes Act](https://en.wikipedia.org/wiki/Dawes_Act), [Carlisle Indian Industrial School](https://en.wikipedia.org/wiki/Carlisle_Indian_Industrial_School), [Pueblo Revolt](https://en.wikipedia.org/wiki/Pueblo_Revolt) och [Santa Fe](https://en.wikipedia.org/wiki/Santa_Fe,_New_Mexico) (Wikipedia, CC BY-SA 4.0, länkade faktakällor). Texterna är projektets egna.

För vetenskap i Oceanien före 1800 (#2346) är de nya händelserna kontrollerade mot Wikipedias artiklar [Mercury Bay](https://en.wikipedia.org/wiki/Mercury_Bay), [Charles Green](https://en.wikipedia.org/wiki/Charles_Green_(astronomer)), [Endeavour River](https://en.wikipedia.org/wiki/Endeavour_River), [Kangaroo](https://en.wikipedia.org/wiki/Kangaroo), [Dusky Sound](https://en.wikipedia.org/wiki/Dusky_Sound), [Recherche Bay](https://en.wikipedia.org/wiki/Recherche_Bay) och [Élisabeth-Paul-Édouard de Rossel](https://en.wikipedia.org/wiki/%C3%89lisabeth-Paul-%C3%89douard_de_Rossel) (CC BY-SA) och mot Nya Zeelands Department of Conservation, [Astronomer's Point](https://www.doc.govt.nz/parks-and-recreation/places-to-go/fiordland/places/fiordland-national-park/heritage-sites/astronomers-point/) (CC BY 4.0). Paul Turnbulls transkriptioner av Cooks och Banks dagböcker (South Seas), Captain Cook Society, Peter MacFie och Living Wonders (Environmental Justice Australia) är upphovsrättsskyddade och används bara som länkade källor; ingen text är kopierad.

[UNESCO:s världsarvssida om Meteora](https://whc.unesco.org/en/list/455/) används som länkad faktakälla. Beskrivningen har licensen CC BY-SA 3.0 IGO. Händelsetexten är projektets egen.

För 2000-talets luckor i vetenskap, upptäckter, natur, hälsa och religion (#2922) är de nya händelserna kontrollerade mot engelska Wikipedia (CC BY-SA 4.0, länkade faktakällor, en källpost `wp-*` per artikel) och, för årtal och plats, mot Wikidata (CC0). Nobelstiftelsens pressmeddelanden om priserna 2012 och 2017 (© Nobel Prize Outreach), artikeln [Zealandia: Earth's Hidden Continent](https://www.geosociety.org/gsatoday/archive/27/3/article/GSATG321A.1.htm) i GSA Today (© Geological Society of America) och [WHO:s nyhet om Kuba 2015](https://www.who.int/news/item/30-06-2015-who-validates-elimination-of-mother-to-child-transmission-of-hiv-and-syphilis-in-cuba) (CC BY-NC-SA 3.0 IGO) används bara som länkade källor för årtal, plats och påståenden; ingen text är kopierad. Texterna är projektets egna.

Se också [licenssammanställningen](CONTENT-LICENSE.md), [tredjepartsnotiserna](THIRD-PARTY-NOTICES.md) och de maskinläsbara manifesten `data/licenses.json` och `images/licenses.json`.

- **Koden** är licensierad under [GNU GPL v3.0](LICENSE). Du får använda, ändra och sprida den, men det du sprider vidare måste också vara öppet under GPL.
- **Datan** i `data/` (händelser, fun facts och källregister) är licensierad under [CC BY 4.0](data/LICENSE). Ange "Historia-globen" som källa vid användning.
- **Grundkartan** i `data/land.json` (1:50m), den finare kusten i `data/land-10m.json` (1:10m, bara för det skarpa utsnittet vid inzoomning) och **dagens landsgränser** i `data/borders.json` bygger på [Natural Earth](https://www.naturalearthdata.com/) (public domain) via world-atlas. **Platsernas gränser** i `data/platser.json` (#579) är Natural Earth admin 0 för länder och Natural Earth 1:10m admin 1 (`ne_10m_admin_1_states_provinces` 5.1.2, public domain) för län, uttagna med `tools/platser_gransar.py`; kortet för Skåne anger att konturen är Skåne län och inte landskapet. **Sveriges landskap** (#1847, beslut 2026-11-27) får sina konturer ur [Lantmäteriets Distriktsindelning](https://geotorget.lantmateriet.se/geodataprodukter/distriktsindelning-nedladdning-vektor) (CC0), sammanslagen till landskap i [`perliedman/svenska-landskap`](https://github.com/perliedman/svenska-landskap) (CC0 enligt repots README; bara den oklippta filen, klippt mot `data/land-10m.json`). **Sjöarna och floderna i platsens karta** i `data/vatten.json` (#2699) är Natural Earth 1:10m (`ne_10m_lakes`, `ne_10m_lakes_europe`, `ne_10m_rivers_lake_centerlines` och `ne_10m_rivers_europe` ur [natural-earth-vector](https://github.com/nvkelso/natural-earth-vector) v5.1.2, public domain; repots LICENSE.md säger "Everything here is public domain" och att inget tillstånd behövs), uttagna för ramen runt platserna och förenklade med `tools/vatten.py`; de är dagens vatten och ritas i papperskartans stil, inte som tidens vatten. **Ortnamnen för regionvyn** i `data/ortnamn/` (#1643) är orter, hav och länders namn ur Natural Earth 1:10m (`ne_10m_populated_places`, `ne_10m_geography_marine_polys` och `ne_10m_admin_0_countries` ur natural-earth-vector 5.1.2, public domain), uttagna med `tools/ortnamn.py`; namnen är Natural Earths egna, och engelska används där ett språk saknas. Orter som händelserna pekar på men som Natural Earth saknar (Lund, Ribe, Jelling med flera, #1676) har namn och koordinat ur [Wikidata](https://www.wikidata.org/) (CC0), med källa per ort. Två rättningar ligger som undantag i verktyget (#1689): Indiska oceanens namn hålls väster om IHO:s gräns 146°49′ Ö söder om Australien (Limits of Oceans and Seas, 1953, enligt [Wikipedia](https://en.wikipedia.org/wiki/Indian_Ocean), bara länkad), och Naujaat får sitt officiella namn på svenska ur Wikidata (CC0).
- **Rikenas utbredning** i `data/empires/` är ett förenklat utdrag ur [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria) version 0.2.1 (datafilen `cliopatria_polities_only_v021.geojson`, [Zenodo](https://zenodo.org/records/23128623), doi:10.5281/zenodo.23128623) från Seshat Global History Databank, licensierat under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Ändringar: bara de riken som listas i `data/empires/index.json` är med, geometrin är förenklad och perioder med nästan samma gräns är sammanslagna (`tools/riken.py`). Rikenas namn på tyska, spanska och franska och årtalen som rutan Om kartan jämför Cliopatria med kommer ur [Wikidata](https://www.wikidata.org/) (CC0); varje jämförd post står i `data/sources.json` (källorna `wd-*`), och där en etikett saknas är namnet en egen översättning som redovisas i `docs/ordlista-oversattning.md`.
- **Nattljus 2016** i `images/lager/nattljus-2016.jpg` kommer från [NASA Earth Observatory: Black Marble](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/) och är **public domain i USA enligt NASA:s riktlinjer för bilder**. NASA:s logotyp och märken är skyddade; bilden innehåller ingen NASA-logotyp. Bilden är NASA:s globala JPEG i 3600 × 1800, utan innehållsliga ändringar.
- **Månkartan** i `images/rymd/manen-lroc-wac-2048.webp` (#1527) är [LROC WAC Global Morphology Mosaic 100 m](https://astrogeology.usgs.gov/search/map/moon_lro_lroc_wac_global_morphology_mosaic_100m) (utgåva 3, juni 2013) från USGS Astropedia, som anger **public domain** ("Access Scope: PDS") och "Please cite authors" (LROC Team). Krediten följer LROC-teamets egna [villkor](https://lroc.im-ldi.com/about/terms), som säger att data via NASA:s Planetary Data System är public domain och ska anges som NASA/GSFC/Arizona State University: här "NASA/GSFC/Arizona State University (LROC), via USGS Astrogeology Science Center". Att just den här globala mosaiken ligger i LROC:s PDS-arkiv har inte kunnat kontrolleras, eftersom arkivets katalog inte gick att öppna; licensen bygger på Astropedias uppgift. Ändringar: förminskad från 109 164 × 54 582 till 2048 × 1024 pixlar och sparad som WebP i gråskala (kvalitet 45); bildtexten säger "Gråskala, bearbetad, inte skalenlig". Landningsplatsens koordinater och namn kommer från NASA NSSDCA och USGS/IAU Gazetteer of Planetary Nomenclature (public domain). Underlaget står i `docs/granskningar/2026-11-26-manskarta-14.md`.
- **Terrängen i platsens karta** i `images/karta/terrang-*.webp` (#2703, kartbotten `kind: grund`, raden "terrang" i `data/bildlager.json`) bygger på [Natural Earth](https://www.naturalearthdata.com/downloads/10m-raster-data/10m-shaded-relief/) 1:10m *Shaded Relief* (SR_HR, version 2.0.0, gråskalad reliefskuggning av land ur SRTM Plus-höjddata) och landpolygonerna `ne_10m_land` (natural-earth-vector v5.1.2). Natural Earth är enligt sina [användarvillkor](https://www.naturalearthdata.com/about/terms-of-use/) **public domain** (öppnade och lästa 2026-12-07 och på nytt 2026-12-09). Ändringar: beskuren till platsens ram, omräknad till en ekvirektangulär bild, skuggorna tonade i sepia och ljuspartierna i pergament med alfakanal, klippt mot kusten och sparad som WebP; en mindre bild för smal skärm (`tools/terrang.py`). Bilden visar dagens relief, inte landskapet vid årets tid, och är alltid märkt så i platsens ruta. Källans upplösning är en bågminut (cirka 1,85 km), vilket är grovt för ett landskap som Öland. Höjdmodellerna ETOPO 2022 (NOAA, CC0) och GEBCO (public domain) har kontrollerats men används inte i piloten; se `docs/beslut/2026-12-07-terrangbotten-pilot-2703.md`.
- **Istidens kust** i `images/lager/istidens-kust-*.webp` (#1096) bygger på rutnäten med land och hav för serien Gowan i Wilmes, Pedersen, Schindelegger och Green (2023), [Late Pleistocene evolution of tides and tidal dissipation: tidal simulations](https://zenodo.org/records/8147509) (Zenodo, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)), som i sin tur bygger på inlandsis- och topografirekonstruktionen PaleoMIST 1.0: Gowan (2019), [Global ice sheet reconstruction for the past 80000 years](https://doi.org/10.1594/PANGAEA.905800) (PANGAEA, CC BY 4.0), och Gowan m.fl. (2021), [A new global ice sheet reconstruction for the past 80 000 years](https://doi.org/10.1038/s41467-021-21469-w) (*Nature Communications* 12, 1199, CC BY 4.0). De två varianterna för Hudson Bay beskrivs i Gowan (2021), [Plots of global paleotopography for the past 80000 years from the PaleoMIST 1.0 reconstruction](https://zenodo.org/records/4559963) (Zenodo, CC BY 4.0). Ändringar: nio tidssteg, bara ytor som är hav i dag men inte i modellen (med snedstreck), den modellerade kustlinjen och inlandsisen ur PaleoMIST:s istjocklek (`global_grid/reconstruction_0.25_degree.nc`, varianten utan a1, #1564), omräknade till en ekvirektangulär bild 4096 × 2048; Kaspiska havet och Svarta havet, som saknar förbindelse med världshavet i modellens rutnät, är inte med (`tools/istidens_kust.py`).
- **Ortelius världskarta 1570** i `images/lager/ortelius-1570.webp` (4096 × 2048) och `images/lager/ortelius-1570-2048.webp` (2048 × 1024, för smal skärm) (#249, #2694) bygger på Abraham Ortelius *Typus Orbis Terrarum* (Antwerpen 1570, graverad av Frans Hogenberg) ur atlasen *Theatrum orbis terrarum*, i Library of Congress skanning via [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:OrteliusWorldMap1570.jpg). Originalet och reproduktionen är **public domain** (Commons: PD-Art, PD-old-auto-expired; [Library of Congress](https://www.loc.gov/item/98687183/): public domain, fri att använda och återanvända, kreditrad "Library of Congress, Parallel Histories: Spain, the United States, and the American Frontier"). Den inpassade bilden är en **härledd bild** under **CC BY 4.0** som övriga `data/` ([beslut 2026-12-02](docs/beslut/2026-12-02-ortelius-1570-bygg-smalt.md)). Ändringar: originalets pixlar är inpassade i ekvirektangulär projektion med `tools/ortelius_georeferera.py` (thin-plate spline på 473 korsningar i kartans gradnät och längs ovalens kant, förskjutning 24,5° till Greenwich), omsamplade, beskurna och maskade (polerna och ovalens kant); färgerna kommer från Commons tumnagel på 3 840 bildpunkter, inte från originalfilen ([förstudien](docs/granskningar/2026-12-02-forstudie-ortelius-1570.md)). Kreditraden står i teckenförklaringen när lagret är på.
- **Faktarutorna om riken** (`facts` i `data/empires/index.json`) är egna korta sammanfattningar av Wikipedias artiklar om rikena (CC BY-SA). Medeltidens riken (#69) är dessutom kontrollerade mot World History Encyclopedia (CC BY-NC-SA, bara länkad, ingen text kopierad), och de tidigmoderna rikena (#70) mot World History Encyclopedia eller Wikidata (CC0). Kolonialvälden och moderna imperier (#71) bygger på Wikipedia, för det nederländska och tyska väldet, Japan och Etiopien kompletterat med World History Encyclopedia (bara länkad). Rutorna Om kartan (`mapNote`) för antikens och medeltidens luckor (#645, #646) jämför Cliopatrias årtal med [Wikidata](https://www.wikidata.org/) (CC0), med en källpost per rike (`wd-*` i `data/sources.json`), och det rutorna säger utöver årtalen bygger på engelska Wikipedia (CC BY-SA, källposterna `wp-*`, egna korta sammanfattningar, ingen text kopierad). Artiklarna länkas från rutorna och från källregistret.
- **Herodotos text** (Macaulays översättning, bok 9, [Project Gutenberg](https://www.gutenberg.org/ebooks/2456)) är public domain och används bara som länkad källa för siffrorna i anteckningen om slaget vid Plataiai (#941); ingen text är kopierad.
- **Nordiska uppslagsverk** (Platser-piloten, #579): [Lex.dk](https://lex.dk/) (Den Store Danske, med artiklar från danmarkshistorien.dk) och [Store norske leksikon](https://snl.no/) är märkta "begränsad återanvändning" och används bara som länkade källor för årtal och plats; ingen text är kopierad. Nordisk familjebok (andra upplagan, Uggleupplagan, på [Projekt Runeberg](https://runeberg.org/)) är public domain och används också bara som länkad källa med egna sammanfattningar.
- **Förintelsen som förlopp** (#2392): [Holocaust Encyclopedia](https://encyclopedia.ushmm.org/) vid United States Holocaust Memorial Museum (USHMM) är märkt "begränsad användning" och används bara som länkad källa för årtal, plats och siffror; ingen text är kopierad. Texterna är egna korta sammanfattningar. Wikipedia (CC BY-SA) används som andra källa för Nürnbergrättegången.
- **Ibn Battutas resor** (`data/routes/ibn-battuta.json`, #1376) är egna korta sammanfattningar av Wikipedias artiklar (CC BY-SA). Att han lämnade Tanger för att vallfärda är också kontrollerat i Samuel Lees översättning av Rihla (London 1829, public domain) på Wikisource. Platsernas koordinater kommer ur Wikidata (CC0).
- **Magellans resa** (`data/routes/magellan.json`) bygger på Wikipedia (CC BY-SA) och Encyclopædia Britannica 1911 (public domain). Stoppens datum (#1377) är dessutom jämförda med Pigafettas berättelse i Blair och Robertsons utgåva, The Philippine Islands, vol. 33 och 34 (1906, public domain, Project Gutenberg).
- **Cooks resor** (`data/routes/cook.json`) bygger på Wikipedia (CC BY-SA), Dictionary of National Biography (1887) och Encyclopædia Britannica 1911 (båda public domain). Stoppens datum (#1377) är dessutom jämförda med Cooks egna berättelser: Whartons utgåva av journalen från första resan (1893), A Voyage Towards the South Pole (1777) och The Three Voyages (1821), alla public domain på Project Gutenberg.
- **Columbus resor** (`data/routes/columbus.json`) bygger på Wikipedia (CC BY-SA) och Encyclopædia Britannica 1911 (public domain). Stoppens datum på resa 2–4 (#1377) är dessutom jämförda med Majors Select Letters of Christopher Columbus (1870) och Olson och Bournes The Northmen, Columbus and Cabot (1906), båda public domain på Project Gutenberg.
- **Zheng Hes resor** (`data/routes/zheng-he.json`) bygger på Wikipedia (CC BY-SA). Stoppens månader och år på resa 3–6 (#1377) är dessutom jämförda med Groeneveldts översättning ur Mingshi (1876) och Rockhills artikel i T'oung Pao (1915), båda public domain på Internet Archive.
- **Missuppfattningarna** (`data/missuppfattningar.json`, #838) är egna korta sammanfattningar av Wikipedias artiklar (CC BY-SA). Posterna på nivån `two-sources` är dessutom kontrollerade mot en andra källa: NASA (public domain), HISTORY, Smithsonian Magazine, Snopes, Mount Vernon och National Post. De är bara länkade, ingen text är kopierad, och de står i källregistret med licensen "bara länkad".
- **Grönlands historia** (platser-piloten, #579) är kontrollerad mot Lex (Den Store Danske och Trap Grønland, [lex.dk](https://lex.dk/)), [Store norske leksikon](https://snl.no/) och Internationella domstolens arkiv över Fasta mellanfolkliga domstolens domar ([icj-cij.org](https://icj-cij.org/pcij-series-ab)). De är bara länkade källor, även de Lex-artiklar som är märkta CC BY-SA, och ingen text är kopierad; sammanfattningarna är egna.
- **Finlands landskort** (#1809) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia, och på [Store norske leksikon](https://snl.no/) som andra källa; Store norske leksikon är bara länkad källa (begränsad återanvändning), och ingen text är kopierad. Flaggan är Wikimedia Commons fil (public domain).
- **Estlands landskort** (#1811) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia, och på [Store norske leksikon](https://snl.no/) som andra källa; Store norske leksikon är bara länkad källa (begränsad återanvändning), och ingen text är kopierad. Flaggan är Wikimedia Commons fil (public domain).
- **Storbritanniens landskort** (#1814) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia och Wikidata (CC0), och på Wikidata som andra källa; ingen text är kopierad, och sammanfattningarna är egna.
- **Irlands landskort** (#1815) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia, och på Wikidata (CC0) som andra källa; ingen text är kopierad, och sammanfattningarna är egna.
- **Frankrikes landskort** (#1816) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia och Wikidata (CC0), på Wikidata som andra källa och på franska Wikipedia (CC BY-SA) för var Joseph Meister behandlades; ingen text är kopierad, och sammanfattningarna är egna.
- **Belgiens landskort** (#1817) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia och Wikidata (CC0), på Wikidata som andra källa och på franska Wikipedia (CC BY-SA) för stationen Allée Verte i Bryssel; ingen text är kopierad, och sammanfattningarna är egna.
- **Nederländernas landskort** (#1818) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia och Wikidata (CC0), och på Wikidata som andra källa; ingen text är kopierad, och sammanfattningarna är egna.
- **Luxemburgs landskort** (#1819) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikidata (CC0), och på Wikidata som andra källa; ingen text är kopierad, och sammanfattningarna är egna.
- **Tysklands landskort** (#1820) bygger på engelska och tyska Wikipedia (CC BY-SA), med koordinater ur Wikidata och engelska Wikipedia, och på Wikidata (CC0) som andra källa; ingen text är kopierad, och sammanfattningarna är egna.
- **Österrikes landskort** (#1821) bygger på engelska och tyska Wikipedia (CC BY-SA), med koordinater ur Wikipedia och Wikidata, och på Wikidata (CC0) som andra källa; ingen text är kopierad, och sammanfattningarna är egna.
- **Schweiz landskort** (#1822) bygger på engelska och tyska Wikipedia (CC BY-SA), med koordinater ur Wikipedia och Wikidata, och på Wikidata (CC0) som andra källa; ingen text är kopierad, och sammanfattningarna är egna.
- **Polens landskort** (#1823) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia och Wikidata, och på Wikidata (CC0) som andra källa; ingen text är kopierad, och sammanfattningarna är egna. Ortnamnen i `data/ortnamn/polen.json` kommer ur Natural Earth (public domain).
- **Tjeckiens landskort** (#1824) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikidata, och på Wikidata (CC0) som andra källa; ingen text är kopierad, och sammanfattningarna är egna. Ortnamnen i `data/ortnamn/tjeckien.json` kommer ur Natural Earth (public domain).
- **Slovakiens landskort** (#1825) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia och Wikidata, och på Wikidata (CC0) som andra källa; ingen text är kopierad, och sammanfattningarna är egna. Ortnamnen i `data/ortnamn/slovakien.json` kommer ur Natural Earth (public domain).
- **Ungerns landskort** (#1826) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia och Wikidata, och på Wikidata (CC0) som andra källa; ingen text är kopierad, och sammanfattningarna är egna. Ortnamnen i `data/ortnamn/ungern.json` kommer ur Natural Earth (public domain).
- **Japans landskort** (#1273) bygger på engelska Wikipedia (CC BY-SA) och länkade källor (japanska myndigheter och museer, Okinawa prefektur, U.S. Office of the Historian m.fl.; bara länkade, ingen text kopierad, licensen är inte granskad), med koordinater ur Wikipedia. Sammanfattningarna är egna. Gränsen och ortnamnen i `data/ortnamn/japan.json` kommer ur Natural Earth (public domain). Omstridda områden: `docs/omstridda-granser.md`, fall 15 och 16.
- **Perus landskort** (#1271) bygger på engelska Wikipedia (CC BY-SA), Library of Congress (public domain), Perus sanningskommissions slutrapport (cverdad.org.pe, bara länkad) och andra länkade källor (forskningsartiklar, Kungliga biblioteket i Köpenhamn m.fl.; ingen text kopierad), med koordinater ur Wikipedia. Sammanfattningarna är egna. Ortnamnen i `data/ortnamn/peru.json` kommer ur Natural Earth (public domain).
- **Australiens landskort** (#1272) bygger på engelska Wikipedia (CC BY-SA) och på länkade källor från australiska myndigheter och institutioner (bland andra Indigenous.gov.au, Parliamentary Education Office, Parks Australia och Western Australian Museum; bara länkade, ingen text kopierad, licensen är inte granskad), med koordinater ur Wikipedia och Wikidata (CC0). Sammanfattningarna är egna. Ortnamnen i `data/ortnamn/australien.json` kommer ur Natural Earth (public domain).
- **Herero och Nama** (#2194): händelsen `herero-och-nama-folkmordet` hänvisar nu också till den tyska regeringens sida om minnet av herero och nama ([bundesregierung.de](https://www.bundesregierung.de/breg-de/bundesregierung/bundeskanzleramt/gedenken-herero-und-nama-2350348), bara länkad, ingen text kopierad, licensen är inte granskad).
- **Lacailles observationsplats** i Kapstaden (händelsen `lacaille-kartlagger-sodra-himlen-vid-kap`): platsen kommer från [ASSA:s sida om Lacailles teleskop](https://assa.saao.ac.za/?p=10158) (bara länkad källa för platsen, ingen text kopierad), och den enskilda koordinaten för hörnet Strand Street och St George's Mall är avläst ur [OpenStreetMap](https://www.openstreetmap.org/copyright) (© OpenStreetMaps bidragsgivare, ODbL). Ingen OpenStreetMap-data är kopierad.
- **Etiopiens landskort** (#1270) bygger på engelska Wikipedia (CC BY-SA), Library of Congress Country Study (public domain) och länkade källor (Unesco, Smithsonian, Store norske leksikon m.fl.; bara länkade, ingen text kopierad), med koordinater ur Wikipedia. Sammanfattningarna är egna. Ortnamnen i `data/ortnamn/etiopien.json` kommer ur Natural Earth (public domain).
- **Litauens landskort** (#1813) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia, och på [Store norske leksikon](https://snl.no/) som andra källa; Store norske leksikon är bara länkad källa (begränsad återanvändning), och ingen text är kopierad. Flaggan är Wikimedia Commons fil (public domain).
- **Nordens forntid** (#1339): händelserna i Nordens sten-, brons- och järnålder bygger i första hand på Historiska museets webbplats ([historiska.se](https://historiska.se/en/explore-history/history-hub/)), kompletterad med Nationalmuseet ([natmus.dk](https://natmus.dk/)), Riksantikvarieämbetets fornlämningsregister (via [K-samsök](https://kulturarvsdata.se/)), Museiverkets fornlämningsregister ([Kyppi](https://www.kyppi.fi/)), Lex, Store norske leksikon, Wikipedia (CC BY-SA) och Wikidata (CC0). Museernas och registrens texter är bara länkade källor för årtal, plats och fynd; ingen text är kopierad, och sammanfattningarna är egna.
- **Norges landskort** (#1808) bygger på [Store norske leksikon](https://snl.no/) och engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia; Store norske leksikon är bara länkad källa (både artiklar med fri och med begränsad återanvändning), och ingen text är kopierad. Flaggan är Wikimedia Commons fil (public domain).
- **Lettlands landskort** (#1812) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia, och på [Store norske leksikon](https://snl.no/) som andra källa; Store norske leksikon är bara länkad källa (begränsad återanvändning), och ingen text är kopierad. Flaggan är Wikimedia Commons fil (public domain).
- **Islands landskort** (#1810) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia, och på [Store norske leksikon](https://snl.no/) som andra källa; Store norske leksikon är bara länkad källa (begränsad återanvändning), och ingen text är kopierad. Flaggan är Wikimedia Commons fil (public domain).
- **Lektionsturerna** (skolpiloten, #737, #739) kopplas till Skolverkets kursplan i historia (Lgr22) med egna korta formuleringar; kursplanen är bara länkad, ingen text kopierad.
- **Förhistorien i Amerika, Oceanien och Afrika** (#767) bygger på Wikipedia (CC BY-SA), koordinater ur Wikidata (CC0) och, där det går, en andra källa i en vetenskaplig artikel under CC BY, läst i fulltext på PubMed Central. Två artiklar under CC BY-NC (Science Advances) är bara länkade. Sammanfattningarna är egna och ingen text är kopierad.
- **Förhistorien i Asien och Europa** (#1699) bygger på samma sätt på Wikipedia (CC BY-SA) och vetenskapliga artiklar under CC BY, lästa i fulltext på PubMed Central. Artiklar under CC BY-NC är bara länkade för årtal och plats. Sammanfattningarna är egna och ingen text är kopierad.
- **Antiken i Amerika** (#1550) bygger på engelska och spanska Wikipedia (CC BY-SA) och koordinater ur Wikipedia och Wikidata (CC0). Omgång 2 (år 1–500) använder dessutom två vetenskapliga artiklar under CC BY 4.0, lästa i fulltext på PubMed Central (torka och majs på Yucatánhalvön, Casarabekulturens befolkning). Sammanfattningarna är egna och ingen text är kopierad.
- **Medeltiden i Afrika** (#1552) bygger på Wikipedia (CC BY-SA), koordinater ur Wikidata (CC0) och två vetenskapliga artiklar under CC BY 4.0, lästa i fulltext på PubMed Central (forntida DNA från swahilikusten och klimatet i Sydafrikas järnålder). Sammanfattningarna är egna och ingen text är kopierad.
- **Portugals landskort** (#1829) använder Natural Earth (public domain) och Cliopatria (CC BY 4.0). Wikipedia (CC BY-SA 4.0) och länkade sidor från Unesco, portugisiska kommuner, Madeiras turistorganisation och Portugals parlament är faktakällor. Händelsetexterna är projektets egna.
- **Spaniens landskort** (#1828) använder Natural Earth (public domain) och Cliopatria (CC BY 4.0). Vid Olivenza/Olivença används Cliopatrias gräns. Spaniens kongress och Portugals parlament är länkade faktakällor för grundlagen i Cádiz respektive områdets status. Texterna är projektets egna.
- **Förhistorien i Afrika, Amerika och Oceanien, 10 000–3000 f.Kr.** (#1962, batch 3) bygger på engelska Wikipedia (CC BY-SA 4.0), med koordinater ur Wikipedia, och [en genstudie av Shriner och Rotimi om sicklecellsanlagets ursprung](https://pmc.ncbi.nlm.nih.gov/articles/PMC5985360/) (American Journal of Human Genetics 2018, CC BY-NC-ND), som bara är länkad för ålder och plats. Sammanfattningarna är egna och ingen text är kopierad.
- **Förhistorien i Afrika, Amerika och Oceanien, batch 4** (#1962) bygger på engelska Wikipedia (CC BY-SA 4.0), Wikidata (CC0) och två länkade studier som bara används för ålder och plats: [Graham med kollegor om mammutarna på Saint Paul Island](https://pmc.ncbi.nlm.nih.gov/articles/PMC4995940/) (PNAS 2016, fritt tillgänglig utan angiven CC-licens) och [Shaw med kollegor om Waim](https://pmc.ncbi.nlm.nih.gov/articles/PMC7096170/) (Science Advances 2020, CC BY-NC). Sammanfattningarna är egna och ingen text är kopierad.
- **Förhistorien i Afrika, Amerika och Oceanien, batch 5** (#1962) bygger på engelska Wikipedia (CC BY-SA 4.0), Wikidata (CC0, koordinater) och [Benjamin med kollegor om stenverktygen under havet vid Murujuga](https://pmc.ncbi.nlm.nih.gov/articles/PMC7329065/) (PLoS ONE 2020, CC BY 4.0). Två studier utan CC-licens är bara länkade för ålder och plats: [Aufderheide med kollegor om Chagas sjukdom hos Chinchorromumier](https://pmc.ncbi.nlm.nih.gov/articles/PMC357047/) (PNAS 2004) och [Dillehay med kollegor om bevattningskanalerna i Nanchoc](https://europepmc.org/article/MED/16284247) (PNAS 2005). Sammanfattningarna är egna och ingen text är kopierad.
- **Simmarnas grotta** (#2217) bygger på engelska Wikipedia (CC BY-SA 4.0) och [ett konferensbidrag av Lucarini med kollegor om klippkonsten i Wadi Sura](https://uispp2020.sciencesconf.org/355835/355835.pdf). Konferensbidraget används som länkad källa för dateringen. Texten på globen är projektets egen sammanfattning.
- **Antiken i Afrika** (#1551) bygger på engelska Wikipedia (CC BY-SA), koordinater ur Wikipedia och Wikidata (CC0) och vetenskapliga artiklar under CC BY 4.0, lästa i fulltext på PubMed Central (två i första omgången; i andra omgången, år 1–500, fem till om en loppburen bakterie vid Ballito Bay, skogen på Laikipiaplatån, Kanarieöarnas bosättning och handelshamnen Adulis); en artikel utan CC-licens (PNAS) är bara länkad. Sammanfattningarna är egna och ingen text är kopierad.
- **Antiken i Asien** (#1598) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia och Wikidata (CC0), och vetenskapliga artiklar under CC BY, lästa i fulltext via Europe PMC och PubMed Central: i första omgången (före år 1) en om spetälska i Balathal, i andra omgången (år 1–500) tre om Yingpanmannen i Xinjiang, släktskapen i gravfälten Imdang och Joyeong i Korea och torkan i Sasanidiska riket. Sammanfattningarna är egna och ingen text är kopierad.
- **Antiken i Europa** (#1634) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia och Wikidata (CC0), och vetenskapliga artiklar under CC BY, i första omgången (år 1–500) fem lästa i fulltext via Europe PMC (damhjorten i Europa, spetälska i Great Chesterford och Fallward, arvsmassan från gravfältet i York och klimatet i Tarantobukten) och en där bara sammanfattningen kunde läsas (gotiska gravplatser i Bulgarien), och i andra omgången (före år 1) fem till, lästa i fulltext på PubMed Central (pest i bronsålderns Britannien, klimat och befolkning i Centraleuropa omkring 2200 f.Kr., hirs i bronsålderns Polen, Elfenbensdamen i Valencina och megalitgravarna vid Kap Trafalgar). Sammanfattningarna är egna och ingen text är kopierad.
- **Medeltiden** (#1757, #2420). Omgång 1 (Asien och Amerika) bygger på engelska Wikipedia (CC BY-SA), med koordinater ur Wikipedia, och vetenskapliga artiklar lästa på PubMed Central: två under CC BY 4.0 (White River-askan i PeerJ och askskiktet från Quilotoa i Journal of Paleolimnology) och fem som bara är länkade för årtal, plats och dateringsmetod (tre i PNAS och en i Nature med upphovsrätt, och två under CC BY-NC-ND). Omgång 2 (Europa och Afrika) bygger på samma sätt på engelska Wikipedia och fyra artiklar under CC BY 4.0, lästa i fulltext via Europe PMC (Eldgjá i Climatic Change, Rungholts kyrka och vulkanutbrotten 1108–1110 i Scientific Reports, och arvsmassan från Kulubnarti i Nature Communications), och en artikel under CC BY-NC (avarerna i Cell) som bara är länkad för årtal och plats. Omgång 3 (Oceanien och det som fortfarande var tomt) bygger på engelska Wikipedia och en artikel under CC BY 4.0, läst i fulltext via Europe PMC (stenmurarna i Falefadalen på Samoa i PLoS One). Fortsättningen i #2420 (Oceanien och Asien) bygger på engelska Wikipedia och två artiklar under CC BY 4.0, lästa i fulltext via Europe PMC (skeletten i Roopkund i Nature Communications och droppstenen från Yarrangobilly i Scientific Reports). Sammanfattningarna är egna och ingen text är kopierad.
- **Förhistorien och människans spridning** (#1093, #1094) bygger på vetenskapliga artiklar under CC BY, lästa i fulltext via Europe PMC, och några stängda artiklar som bara är länkade (beslut 2026-11-12). Sammanfattningarna är egna och ingen text är kopierad. Platserna som spridningens områden och vågor ritas runt är fyndplatser ur händelserna eller koordinater ur Wikidata (CC0). Artiklarna står i källregistret. Tabongrottan på Palawan (#1593) bygger på en artikel i PLOS ONE under CC BY, med Wikidata (CC0) för platsen och engelska Wikipedia (CC BY-SA) som jämförelse. Förhistorien i Ryssland (#1737, omgång 6) bygger på tre artiklar under CC BY, lästa i fulltext via Europe PMC (Campi Flegrei-askan i PLOS ONE, grottbjörnarna i Prokosjevgrottan i Doklady Biological Sciences och berglärkan i permafrosten i Communications Biology), och engelska Wikipedia (CC BY-SA) för Kostjonki–Borsjtjovo.
- **Omstridda gränser i nutid** (#644) följer Sveriges officiella hållning enligt Utrikesdepartementets sidor på regeringen.se (bara länkade, ingen text kopierad). Fallen och källorna står i [docs/omstridda-granser.md](docs/omstridda-granser.md). Där Cliopatria saknar gränsen (Västbanken, Östra Jerusalem, Gaza och Golanhöjderna, och Staten Palestina från 2014) kommer den ur Natural Earths omstridda områden (`ne_10m_admin_0_disputed_areas` 5.1.1, public domain), uttagna med `tools/ne_omstridda.py`. Tolv små stater som Cliopatria saknar (#722), och Andorra och Monaco (#719, med Cliopatrias årtal), har dagens gräns ur Natural Earths länder (`ne_10m_admin_0_countries` 5.1.1, public domain), med samma skript; med samma skript tas också Tysklands gräns för Selfkant och Elten och Västtysklands delstater längs gränsen mot DDR (`ne_10m_admin_1_states_provinces` 5.1.2), där Cliopatrias gränser är fel (#1730), och hela Berlin, där Östberlin är Berlin minus Västberlin. **Västberlins gräns 1949–1990** (#1731) kommer ur [Verlauf der Berliner Mauer, 1989](https://datenregister.berlin.de/dataset/verlauf-der-berliner-mauer-1989-wfs-3dcda64c) (Geoportal Berlin, Datenlizenz Deutschland – Zero – Version 2.0, utan villkor), uttagen med `tools/vastberlin.py`; och årtalen för självständigheten ur Wikidata (CC0) och Wikipedia (CC BY-SA, bara länkad).
- **Religionerna** i `data/religions.json` använder gränser från samma Cliopatria-data, sammanslagna per religion och förenklade. Varje rikes religion kommer från faktarutan på rikets Wikipedia-sida (CC BY-SA), och sidorna listas i filen. Årtalen för när en del riken blev kristna kommer från Wikipedia och länkas från källregistret. Ändringar: varje rikes religion räknas fram ur faktarutans text, och ett område behåller sin religion när riket som följer saknar religion i faktarutan (`tools/religioner.py`). Klickrutan använder varje rikes egen, förenklade gräns ur samma Cliopatria-data (`data/religions-polities.json`, `tools/religioner_riken.py`).
- **Utkasten om slag** i `data/utkast/hced.json` kommer från [Historical Conflict Event Dataset](https://whgazetteer.org/datasets/1415/places) (Charles Miller, 2022, Harvard Dataverse, https://doi.org/10.7910/DVN/6ZFC0V) via World Historical Gazetteer. Datasetet har licensen [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), och WHG:s egna tillägg har [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Ändringar: ett urval, omräknade årtal och egna texter (`tools/hced.py`). Utkasten visas inte på globen förrän de är källkontrollerade.
- **Dödssiffror i krigens berättelser** kommer delvis från [UCDP Battle-related Deaths Dataset](https://ucdp.uu.se/downloads/) (Uppsala Conflict Data Program, version 26.1; Davies, Pettersson och Öberg 2026, *Journal of Peace Research* 63(4)), licensierat under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Ändringar: summerade per krig och återgivna i egna texter.
- **Krigens år och intensitet före 1989** (till exempel Algeriet och Biafra) kommer delvis från [UCDP/PRIO Armed Conflict Dataset](https://ucdp.uu.se/downloads/) (Uppsala Conflict Data Program och PRIO, version 26.1; Gleditsch m.fl. 2002, *Journal of Peace Research* 39(5); Davies, Pettersson och Öberg 2026), licensierat under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Ändringar: start, slut och intensitet återgivna i egna texter.
- **Ikonerna** i `img/icons/` och sidans ikon (`img/favicon.svg` med PNG-versioner) är egna teckningar för projektet och licensieras som koden (GPL v3.0). **Flaggorna** i `img/flags/` är förenklade teckningar, men flera bygger på filer som är public domain på Wikimedia Commons: i till exempel Slovakiens, Sloveniens och Nordmakedoniens flaggor har de detaljerade banorna (emblem och solstrålar) samma form som i Commons-filen, medan de enkla färgfälten är egna. Filsidan för varje flagga står som källa i `data/sources.json`, och licensgrunden ska läsas där.
- **Mingmuren som linje i turen** (`data/turer/linjer/muren-ming.json`, #1785): handritade linjer av Adl3rAi ([GitHub](https://github.com/Adl3rAi/The-Great-Wall-of-China-geodata), MIT-licens, Copyright (c) 2022 Adl3rAi), förenklade. Det är en ny datalicens som DasKrokodil godkände 2026-11-16 för just den här filen; upphovsmannen anges i `data/sources.json` och i `THIRD-PARTY-NOTICES.md`. Linjen är ungefärlig och visar bara Mingmuren.
- **Västafrikanska bildstilar** (#2053) bygger på Ogundirans forskning om yorubas glaspärlor och Siriman och Wangs studie av jordarkitektur (båda CC BY 4.0) samt föremålsdata om akans guldvikter från The Met Open Access (CC0). Länkar och upphov finns i [källregistret](data/sources.json).
- **Bilder i turkortet** (`images/turer/`, #1794): samma regler som för händelsebilder. Kinesiska muren vid Mutianyu (Wikimedia Commons, CC0 1.0, filsidan som källa i `data/sources.json`) är den första; licensen står i bildtexten och i `images/licenses.json` (`tourImages`).
- **Bilder i faktarutan** (`images/events/`):
  - **Historiska bilder** kommer från [Wikimedia Commons](https://commons.wikimedia.org/) (public domain, CC0, CC BY eller CC BY-SA) och från [Library of Congress](https://www.loc.gov/pictures/) (poster märkta "No known restrictions on publication"). Varje bild behåller sin egen licens, som står i bildtexten tillsammans med upphov och länk till filsidan eller arkivposten. Filsidan eller arkivposten finns i källregistret.
  - **Illustrationer** i en tidsålders bildtradition är tydligt märkta "inte en historisk bild" i bildtexten. Verktyg, datum och prompt sparas i händelsens fält `image` (`data/handelser/`). De licensieras under CC BY 4.0 som övrig data, i den mån de alls omfattas av upphovsrätt.
  - **Platshållare** märks "Platshållare" tills den riktiga bilden finns.
- **Upptäcktsvyns kartbilder** (`images/karta/`) är beskurna detaljer ur Olaus Magnus *Carta marina* (1539) och Guillaume Brouscons världskarta (1543, Huntington Library), via [Wikimedia Commons](https://commons.wikimedia.org/), public domain. Ändringar: beskurna med mjuk oval kant och förminskade. Filsidorna finns i källregistret, och krediten står i teckenförklaringen när upptäcktsvyn är på.
- **Dirigenten och orkestern** i `.orchestra/shared/` kommer från [solwation/dirigenten-och-orkestern](https://github.com/solwation/dirigenten-och-orkestern) och har MIT-licens. Det är instruktioner för AI-agenter, inte en del av sidan.
- **three.js** laddas från jsDelivr och har MIT-licens. Typsnitten kommer från Google Fonts (SIL Open Font License).
- Händelsetexterna är egna sammanfattningar. Källorna, ofta Wikipedia (CC BY-SA), länkas från varje uppgift.
- **Store norske leksikon** (snl.no) och **Lex** (lex.dk, Den Store Danske) används som länkade kontrollkällor för årtal och plats, till exempel för händelserna om Aotearoa/Nya Zeeland (#579). De flesta artiklarna har en begränsad licens; ingen text är kopierad, och artiklarna står i källregistret.
- **Nobelstiftelsens webbplats** (nobelprize.org, © Nobel Prize Outreach) används som länkad kontrollkälla för årtal och plats, till exempel för Hideki Yukawas mesonteori (#86). Ingen text är kopierad.
- **FN:s nyhetstjänst** (news.un.org) används som länkad kontrollkälla för datum, till exempel för domen om folkmord i Kambodja (#1018). Ingen text är kopierad.
- **Tidigmodern tid i Afrika, Asien och Oceanien, omgång 4** (#2347) bygger på engelska Wikipedia (CC BY-SA 4.0) och Wikidata (CC0, koordinater). Två sidor är bara länkade kontrollkällor för datum och plats: South African History Online om smittkopporna i Kapstaden 1713 (CC BY-NC-SA 4.0) och Te Papas pressmeddelande om Kalaniʻōpuʻus fjädermantel (licensen är inte granskad). Sammanfattningarna är egna och ingen text är kopierad.
- **Tidigmodern tid: natur i Europa och Amerika, upptäckter och katastrofer i Amerika, omgång 5** (#2919) bygger på engelska Wikipedia (CC BY-SA 4.0) och Wikidata (CC0, koordinater och datum). Sammanfattningarna är egna och ingen text är kopierad.

Namnet "Historia-globen" omfattas inte av licenserna ovan.

Copyright © 2026 Rikard (DasKrokodil). Projektet är hans; att bidra innebär inget medägande.

För Sloveniens landskort kommer landgränsen mot Kroatien från [Cliopatria v0.2.1](https://zenodo.org/records/23128623), CC BY 4.0, avrundad och ansluten till Natural Earth. Markörernas ortskoordinater kommer från [GeoNames](https://www.geonames.org/), CC BY 4.0. Studien om bivaxet är av [Bernardini med flera](https://doi.org/10.1371/journal.pone.0044904). Underlaget om euron och de europeiska utmärkelserna kommer från Europeiska kommissionen. De enskilda posterna i källregistret länkar till underlagen.

Bildkällor till språk och skrift (#2462): [Narmerpaletten](https://commons.wikimedia.org/wiki/File:The_Narmer_Palette_(53250074700).jpg), foto Mustang Joe (CC0), och [meroitisk krukskärva](https://commons.wikimedia.org/wiki/File:Ostracon_meroitic.jpg), foto Udimu (CC BY-SA 3.0, alternativ licens enligt filsidan). Hela bilderna är inpassade till 800 × 600; den meroitiska bildens original är 600 × 617.

På Kroatiens landskort används Natural Earth och de gemensamma [Cliopatria-gränserna](https://zenodo.org/records/23128623) mot Slovenien och längs Donau mot Serbien. [McClure med flera](https://doi.org/10.1371/journal.pone.0202807) har undersökt fettrester i dalmatiska lerkärl. De nya moderna händelserna bygger på Europeiska kommissionens uppgifter. De nya ortskoordinaterna kommer från GeoNames (CC BY 4.0). Adresser och licenser finns i källregistret.

På Montenegros landskort kommer dateringen av stenredskapen vid Crvena Stijena från [Sonja Kačars studie](https://doi.org/10.2218/jls.9510). Både den och PLOS-studien med fyndplatsens koordinater är publicerade med CC BY. För övriga markörer används koordinater från GeoNames (CC BY 4.0) och Wikidata (CC0). Europeiska kommissionen är källa för självständigheten, EU-förhandlingarna och skolorna i Podgorica (CC BY 4.0).

För Kinas landskort bygger de nya händelserna och kortets not om omstridda frågor på engelska Wikipedia (CC BY-SA 4.0), med egna korta sammanfattningar och inga kopierade texter. Händelserna om Tibet och Xinjiang återger vad källorna säger och vem som påstår det. Konturen kommer ur Natural Earth (public domain) och rikesperioderna ur Cliopatria (CC BY 4.0).
För Indiens landskort bygger de nya händelserna och kortets not om omstridda gränser på engelska Wikipedia (CC BY-SA 4.0), med egna korta sammanfattningar och inga kopierade texter. Polioförklaringen 2014 kontrollerades också mot [WHO:s pressmeddelande](https://www.who.int/southeastasia/news/detail/27-03-2014-who-south-east-asia-region-certified-polio-free) (CC BY-NC-SA 3.0 IGO, bara länkat). Konturen kommer ur Natural Earth (public domain) och rikesperioderna ur Cliopatria (CC BY 4.0).

För Bulgariens landskort kommer uppgifterna om skolan i Gabrovo och grundlagen i Tarnovo från [Library of Congress](https://www.loc.gov/item/93010955/) (public domain). Övriga nya händelser och ortpunkter bygger på Wikidata (CC0), GeoNames och Europeiska kommissionen (CC BY 4.0).

För Kosovos landskort kommer den senantika bosättningen Ulpiana från [J. J. Wilkes m.fl., Pleiades](https://pleiades.stoa.org/places/482027/json) (CC BY 3.0). De övriga nya stoppen bygger på Wikidata (CC0), GeoNames och Europeiska kommissionen (CC BY 4.0), samt offentliga verk från Library of Congress, US General Accounting Office och USA:s utrikesdepartement (public domain). För nationalparken används också Kosovos [lag 04/L-086](https://gzk.rks-gov.net/ActDocumentDetail.aspx?ActID=2865). Officiella lagtexter undantas från upphovsrätt i [artikel 6.1 i lag 08/L-205](https://www.mkrs-ks.org/repository/docs/LAW_NO._08_L-205_ON_COPYRIGHT_AND_RELATED_RIGHTS.pdf). Datum, adresser och licenser finns i källregistret.

För Moldaviens landskort kommer dateringen av Cărbuna-Negrub från [Kiosak m.fl., *The chronology of the Early Trypillian expansion*](https://doi.org/10.1017/RDC.2024.88) (CC BY 4.0). Kartpunkter kommer från GeoNames (CC BY 4.0) och Wikidata (CC0). De moldaviska besluten i monument- och museiregistren samt självständighetsförklaringen är officiella texter enligt [artikel 8 b i lag 230/2022](https://agepi.md/sites/default/files/law/national/l_230-2022_en.pdf). Telegrammet om hjälpen till Kisjinjov kommer från [USA:s utrikesdepartement](https://history.state.gov/historicaldocuments/frus1903/d676) (public domain). Uppgifterna om medlemskapsförhandlingarna kommer från [Europeiska kommissionen](https://enlargement.ec.europa.eu/countries/moldova_en) ([CC BY 4.0](https://commission.europa.eu/legal-notice_en)).

För Maltas landskort kommer uppgifterna om EU-medlemskapet, euron och kulturåret i Valletta från [Europeiska unionen](https://european-union.europa.eu/principles-countries-history/eu-countries/malta_en) och Europeiska kommissionen ([CC BY 4.0](https://commission.europa.eu/legal-notice_en)). Uppgiften om kronkolonin 1814–1964 jämförs med [USA:s utrikesdepartement](https://history.state.gov/countries/malta) (public domain). Årtal och kartpunkter jämförs med Wikidata (CC0). Övriga uppgifter bygger på engelskspråkiga Wikipedia (CC BY-SA 4.0, länkad källa, ingen text kopierad).

För Taiwans landskort bygger händelserna på Wikidata (CC0) och på [Wikipedia](https://en.wikipedia.org/) (CC BY-SA 4.0), som är sekundärkälla; sidorna står i källregistret med datum. Konturen kommer från Natural Earth (public domain) och rikesperioderna från Cliopatria (CC BY 4.0). Svenska UD:s sida om Taiwan är bara länkad, ingen text är kopierad.

För Cyperns landskort kommer uppgifterna om EU-medlemskapet, euron och kulturåret i Pafos från [Europeiska unionen](https://european-union.europa.eu/principles-countries-history/eu-countries/cyprus_en) och Europeiska kommissionen ([CC BY 4.0](https://commission.europa.eu/legal-notice_en)). Självständigheten 1960 och att bara Turkiet erkänner Norra Cypern kommer från [USA:s utrikesdepartement](https://history.state.gov/countries/cyprus) (public domain). Årtal och kartpunkter jämförs med Wikidata (CC0). Övriga uppgifter bygger på engelskspråkiga Wikipedia (CC BY-SA 4.0, länkad källa, ingen text kopierad). Hela ön räknas som Cypern enligt fall 5 i `docs/omstridda-granser.md`; Natural Earths del ”N. Cyprus” slås ihop med Cypern i `tools/platser_gransar.py`.

På Belarus landskort bygger uppgifterna om lerkärlet vid Lučyn Barok på [Courel m.fl.](https://doi.org/10.1098/rsos.192016), [deras dateringsbilaga](https://doi.org/10.6084/m9.figshare.12128772.v2) och [fyndplatsdata från Dolbunova m.fl.](https://doi.org/10.5281/zenodo.6619101) (CC BY 4.0). De övriga nya händelsernas årtal och kartpunkter kommer från Wikidata (CC0).

För Rumäniens landskort kommer den arkeologiska dateringen av boplatsen vid Cârcea från [Hervella m.fl.](https://doi.org/10.1371/journal.pone.0128810) (CC BY 4.0). Övriga händelser och ortpunkter bygger på Wikidata (CC0), GeoNames, Europeiska unionen och Europeiska kommissionen (CC BY 4.0).

För Albaniens landskort kommer dateringen av träpålen vid Lin 3 från [Yermokhin m.fl.](https://doi.org/10.1016/j.dendro.2025.126295) (CC BY 4.0). Uppgifterna om den grekiskspråkiga tidningen Llaiko Vima kommer från [Olieta Polo](https://eujournal.org/index.php/esj/article/view/2496) (CC BY 4.0). Övriga händelser och ortpunkter bygger på Library of Congress (public domain), Wikidata (CC0), GeoNames och Europeiska kommissionen (CC BY 4.0).

För Nordmakedoniens landskort kommer dateringen av träpålarna vid Ohridsjön från [Bolliger m.fl.](https://zenodo.org/records/7882159) (CC BY 4.0) och fyndplatsens läge från [Holguin m.fl.](https://eprints.whiterose.ac.uk/id/eprint/225136/) (CC BY). Kortets övriga nya händelser bygger på Wikidata (CC0) och Europeiska kommissionen (CC BY 4.0). GeoNames punkt för Skopje (CC BY 4.0) används för landsomfattande händelser och urvalet av rikesperioder.

För kultur, vetenskap, religion, upptäckter och hälsa i Asien och Afrika 1946–1979 (#2923) är de nya händelserna kontrollerade mot engelska Wikipedias artiklar [Shrine of the Báb](https://en.wikipedia.org/wiki/Shrine_of_the_B%C3%A1b), [Godzilla (1954 film)](https://en.wikipedia.org/wiki/Godzilla_(1954_film)), [Nagoya](https://en.wikipedia.org/wiki/Nagoya), [Pather Panchali](https://en.wikipedia.org/wiki/Pather_Panchali), [Kolkata](https://en.wikipedia.org/wiki/Kolkata), [Paranthropus boisei](https://en.wikipedia.org/wiki/Paranthropus_boisei), [Olduvai Gorge](https://en.wikipedia.org/wiki/Olduvai_Gorge), [Great Mosque of Touba](https://en.wikipedia.org/wiki/Great_Mosque_of_Touba), [World Festival of Black Arts](https://en.wikipedia.org/wiki/World_Festival_of_Black_Arts), [Dakar](https://en.wikipedia.org/wiki/Dakar), [FESPACO](https://en.wikipedia.org/wiki/FESPACO), [franska Wikipedias artikel om FESPACO](https://fr.wikipedia.org/wiki/Festival_panafricain_du_cin%C3%A9ma_et_de_la_t%C3%A9l%C3%A9vision_de_Ouagadougou), [Enduleni](https://en.wikipedia.org/wiki/Enduleni), [Ouagadougou](https://en.wikipedia.org/wiki/Ouagadougou), [Laetoli](https://en.wikipedia.org/wiki/Laetoli), [Rahima Banu](https://en.wikipedia.org/wiki/Rahima_Banu) och [Bhola Island](https://en.wikipedia.org/wiki/Bhola_Island) (CC BY-SA 4.0, länkade faktakällor). Texterna är projektets egna.

För kultur, vetenskap, religion och upptäckter i Asien och Afrika 1900–1945 (#2923) är de nya händelserna kontrollerade mot engelska Wikipedias artiklar [Egyptian Museum](https://en.wikipedia.org/wiki/Egyptian_Museum), [Isaiah Shembe](https://en.wikipedia.org/wiki/Isaiah_Shembe), [Inanda](https://en.wikipedia.org/wiki/Inanda,_KwaZulu-Natal), [Lu Xun](https://en.wikipedia.org/wiki/Lu_Xun), [New Youth](https://en.wikipedia.org/wiki/New_Youth), [Diary of a Madman](https://en.wikipedia.org/wiki/Diary_of_a_Madman_(Lu_Xun_short_story)), [Beijing](https://en.wikipedia.org/wiki/Beijing), [Caodaism](https://en.wikipedia.org/wiki/Caodaism), [Great Divine Temple](https://en.wikipedia.org/wiki/Great_Divine_Temple), [Peking Man](https://en.wikipedia.org/wiki/Peking_Man), [Alam Ara](https://en.wikipedia.org/wiki/Alam_Ara), [Mumbai](https://en.wikipedia.org/wiki/Mumbai), [Kingdom of Mapungubwe](https://en.wikipedia.org/wiki/Mapungubwe), [Golden Rhinoceros of Mapungubwe](https://en.wikipedia.org/wiki/Golden_Rhinoceros_of_Mapungubwe), [Studio Misr](https://en.wikipedia.org/wiki/Studio_Misr), [Giza](https://en.wikipedia.org/wiki/Giza), [Coelacanth](https://en.wikipedia.org/wiki/Coelacanth) och [Tyolomnqa River](https://en.wikipedia.org/wiki/Tyolomnqa_River) (CC BY-SA 4.0, länkade faktakällor). Texterna är projektets egna.
