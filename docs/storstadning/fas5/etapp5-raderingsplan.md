# Etapp 5: raderingsplan per modul (bara underlag, ingenting raderas)

**Uppdatering 2026-12-28:** DasKrokodil svarade "Gör raderingen på det sättet som föreslaget" ([beslut](../../beslut/2026-12-28-etapp-5-gom-inte-radera.md)): göm ingångarna, behåll all data, alla länkar och all lagerkod. Kontrollen av avsnitt G visade att `js/spel.js` och `js/affisch-a.js` **inte** är döda utan ingångsskript för `spel.html` och `affisch-a.html` (mätningen i avsnitt 7 räknade bara `import`-satser, inte `<script src>` i HTML). Omgång 1 i avsnitt 4 och rad "Död kod" i avsnitt 5 gäller därför inte längre: inget raderas utan ett nytt ja.

Del av #5124 (ombyggnaden, #4572, k1; arkitektens etapp 5). Skriven 2026-12-27 mot `main` 672f18fe (v7.0.0). Ändrar ingen kod, data eller bild.

**Så läser du den.** Avsnitt 1 är en kort slutsats. Avsnitt 2 är en rad per kandidat i arkitektens lista (`ark-p0-forsiktig.md`, `kandidater_for_radering_etapp_5`). Avsnitt 3 beskriver länkarna som inte får gå sönder. Avsnitt 4 är omgångsplanen, avsnitt 5 tabellen "radera / behåll / göm" och avsnitt 6 vad som kräver DasKrokodils val.

**Art på uppgifterna.** MÄTT = räknat med `wc`, `grep` eller ett litet skript på `main` 672f18fe (skripten finns inte i repot; metoden står i avsnitt 7). ANTAGANDE = läst ur kod eller beslut men inte provat. GISSAT = min uppskattning. Rader är rader i filen (`wc -l`).

## 1. Slutsats i fem punkter

1. **Raderingen är mycket mindre än arkitektens ~8 500 rader, och mer av den är redan bunden till den nya vyn.** Tre av hans kandidater är i dag *beroenden* för k1:s Ämnen-vy: alla 33 turer ligger som underrader i `data/amnen.json` (fältet `turer`, MÄTT 33 av 33) och öppnas med `app.tour.open(...)` (`js/ui/amnen-kort.js:156`), de 22 temana likaså, och `LayerMenu` (`js/ui/layers.js`) är det objekt som tillämpar lager (`layers.set`) och som `loadViews()` ur samma fil matar `data/vyer.json` (startvy, `linkView`) ur. **Turer, lagerlogik och tema-menyns hjälpfunktioner kan alltså inte raderas** utan att Ämnen-vyn byggs om. Det som går att ta bort är *ingångarna* (knapparna i `index.html`), inte modulerna.
2. **`legend.js` (539 rader) är ingen lagermeny.** Den ritar teckenförklaringarna på kartan (`ReligionLegend`, `EmpireLegend`, `EmpireAreaPop`) och används av `main.js`, `sprakbord.js`, `sprakhistoria.js` och sex enhetsprov. Den ska **behållas**; arkitektens 1 085 rader för "Lager-UI" är i själva verket 552 (`layers.js` 463 + `thememenu.js` 89), och även de är delvis delade (se rad B).
3. **Lektion, lärare, utskrift, QR och duk hänger ihop med turerna.** En lektion är en tur med fältet `lesson` (21 av 33 turer, MÄTT). `m=lektion&t=…`, `r=lararen` och `v=duk` är adresser som redan är utskrivna och delade; `tests/lankarkiv.json` (22 länkar) fryser tre `m=lektion`-länkar (en med `r=lararen`) och en `v=duk`-länk som facit. De ska fortsätta fungera, och det gör de bara om tur- och lektionskoden finns kvar (eller om DasKrokodil uttryckligen väljer att de ska ge ett besked i stället, se avsnitt 6).
4. **Det som verkligen kan raderas säkert är litet:** två filer utan importerare (`js/affisch-a.js` 269 rader, `js/spel.js` 42 rader, MÄTT, se rad G), stegknapparna i tidsreglaget (sex knappar plus hastighetsknappen, cirka 10 rader markup och en liten kodbit, rad F) och en första bunt ingångar. Bilder: 0 av 2 442 filer under `images/` saknar träff i kod eller data utom 28 i `images/resa/` som byggs ur ett dynamiskt namn (falskt larm), så **inga bilder blir föräldralösa av de här modulerna** (rad H).
5. **Ordning:** (a) etapp 1–4 klara och Ämnen-vyn standard, (b) en bakdörr `?avancerat=1` som visar de gamla ingångarna (finns inte i dag, MÄTT: 0 träffar på `avancerat` i `js/`, `index.html`, `css/` och `data/ui/sv.json`), (c) först därefter göms ingångarna, och (d) bara det som sedan visar sig oanvänt raderas, en modul per pull request. Allt före (c) är reversibelt; (d) är det enda oåterkalleliga.

## 2. En rad per kandidat

Förkortningar: **imp.** = importeras av (MÄTT, riktiga `import`-satser, plus namnträffar i tester som anges som "namn"). **Webbl.** = antal av 614 namngivna webbläsarkontroller (`await check(`, 579 i `tests/webblasare.mjs` och 35 i sju egna `*.webblasare.mjs`) vars text eller namn träffar modulens knappar och id:n. Det är en texträkning (heuristik): den överskattar något (en kontroll kan nämna flera moduler, så raderna går inte att summera) och underskattar något. **Enhetsprov** = `tests/*.test.mjs` (252 st) som importerar modulen eller nämner dess filnamn.

### A. Turer

| | |
|---|---|
| Filer och rader | `js/ui/tour.js` 1 198, `js/tour-format.js` 380, `js/ui/uppdrag.js` 187, `js/controllers/story.js` 61 = **1 826 rader**. Data: `data/turer/` 40 filer, 1,81 MB (33 turer + `index.json` + 9 i `jordens/` + `linjer/`); `data/uppdrag.json` 33 kB, `data/quiz.json` 6 kB. |
| Imp. | `tour.js`: `main.js`; `tour-format.js`: `lesson.js`, `print-sheet.js`, `tour.js`; `uppdrag.js`: `main.js`; `story.js`: `controllers/focus.js`. Utan egen import men beroende: `address.js` (`applyTour`, `app.tour`, `app.lesson`), `link-notice.js`, `url-state.js` (`t=`, `s=`, `m=`), `surfaces.js` (gruppen `uppdrag`), `content-warning.js`, `sources.js`, `geologic-preview.js` (läser `data/turer/jordens/`). **`js/ui/amnen-kort.js:96,156` öppnar turerna som underrader.** |
| Delade länkar att bevara | `t=<tur>&s=<steg>` (två poster med `s=`, fyra med `t=` i `lankarkiv.json`), `m=lektion&t=…`, `#f=…` som en tur startar, krigs- och rikesknapparna "Läs om kriget" (turernas fält `war` och `empire`; 2 av 33 turer har `war`, 10 har `empire`). Länkar till en tur som tagits bort ger redan ett besked (`tourProblem`, `address.js:98`). |
| Webbl. / enhetsprov | Webbl. **112** (Turer-menyn, turkort, turlektion). Enhetsprov: `tour.test.mjs`, `tour-hunt.test.mjs`, `lagt-turkort-2169.test.mjs`, `stopp-datum.test.mjs`, `duk-texter.test.mjs`, `ikoner.test.mjs`; `scripts/validate-site.py` (rad 1215–1227) validerar varje turfil. |
| Föräldralöst om raderad | Inget går att radera: alla 33 turer används av `data/amnen.json`. Bilder: `images/turer/` har 1 fil (108 kB, `det-har-har-du-hort`). `data/uppdrag.json` (11 träffar på tur-id) hör till Samtidighetsjakten (`uppdrag.js`), som är en egen sak (rad I). |
| Risk | **Hög.** Ämnen-vyn bygger på modulen. 21 av 33 turer är lektioner. Skulle tour.js raderas går också krigs- och rikesknapparna, lektioner, QR och duk sönder. |
| Återställning | Göm: ta bort en CSS-regel eller ett `hidden`. Radera (om det alls blir aktuellt): `git revert -m 1 <merge>`; datafilerna ligger kvar i historiken. |
| Rekommendation | **BEHÅLL kod och data.** Gör bara den gamla ingången (`#btn-tour`, Turer-menyn, 4 poster i `index.html` + `tour-menu`) till `?avancerat=1`. Radera ingenting i den här etappen. |

### B. Lager-UI (lagermeny, teman-meny)

| | |
|---|---|
| Filer och rader | `js/ui/layers.js` 463, `js/ui/thememenu.js` 89 = **552 rader** (arkitektens 1 085 räknade även `legend.js` 539, som är kartteckenförklaringar, se rad C). |
| Imp. | `layers.js`: `main.js` (`LayerMenu`, `loadViews`, 3 träffar); `thememenu.js`: `controllers/focus.js`, `ui/panel.js` (`themeIcon` används också av Sök och följ). `index.html`: `#btn-layers`, `#layer-menu`, `#btn-themes`, `#theme-menu`. |
| Delade länkar att bevara | `l=` (lager; 18 poster i `lankarkiv.json`), `k=` (kategorier), `g=` (förval), `#f=theme:<id>`. Ämnen härleds ur `k=`/`l=` (`js/amnen.js`) och tillämpas med `layers.set`: **`LayerMenu` är alltså tillståndsobjektet för lager, inte bara en meny.** |
| Webbl. / enhetsprov | Webbl. **109**. Enhetsprov: `kategoriforklaring`, `just-nu-rules`, `vy-framsteg-rad`, `panelmall`, `avslutsord-4355` (nämner `layers.js`), `teman-knapp`. |
| Föräldralöst | `data/vyer.json` (35 kB, startvyn och `linkView`) används av `loadViews()`; kan inte raderas. `data/teman.json` (95 kB) används av Ämnen-vyns underrader. |
| Risk | **Medel till hög.** Att ta bort menymarkup är lätt; att ta bort `LayerMenu` kräver att lagertillståndet flyttas till en liten modul (GISSAT 1–1,5 dag) och rör `main.js`, `surfaces.js`, `panel.js`, `address.js`. |
| Återställning | Markup: återställ `index.html`. Kod: revert. |
| Rekommendation | **GÖM** knapparna `#btn-layers` och `#btn-themes` bakom `?avancerat=1`. **Radera inte** `layers.js` eller `thememenu.js` före en separat refaktorering som bryter ut lagertillståndet (egen omgång, steg 6 i avsnitt 4). |

### C. Kartteckenförklaringar och riksruta (arkitekten räknade dem som Lager-UI)

| | |
|---|---|
| Filer och rader | `js/ui/legend.js` 539 (`ReligionLegend`, `EmpireLegend`, `EmpireAreaPop`), `js/ui/routepop.js` 163. |
| Imp. | `legend.js`: `main.js`, `sprakbord.js`, `sprakhistoria.js`; `routepop.js`: `main.js`. |
| Enhetsprov | `legend.test.mjs`, `capital-point.test.mjs`, `riken-kartnot.test.mjs`, `css-variabler.test.mjs`, `avslutsord-4355.test.mjs`. |
| Rekommendation | **BEHÅLL.** De förklarar det som syns på globen; k1 döljer inte kartan. Ingen radering. |

### D. Lektion, lärare, quiz, utskrift, QR, duk

| Modul | Rader (MÄTT) | Imp. | Webbl. |
|---|---|---|---|
| `js/ui/lesson.js` (+ `js/ui/borjahar.js` 166 delar `duk`) | 259 | `main.js`, `borjahar.js`, `tour-format.js` | Lektion 61 |
| `js/ui/teacher.js` ("För lärare") | 99 | `main.js`, `panel.js`, `jordens-tur.js` | Lärare 52 |
| `js/ui/quiz.js` + `js/quiz-rules.js` | 446 + 277 | `main.js`; `quiz-rules` även av `daily-question.js` | Quiz 9 |
| `js/ui/print-sheet.js` (elev-/lärarblad, `tourLink`, `teacherLink`) | 308 | `lesson.js`, `tour.js`, `main.js` | Utskrift 20 |
| `js/ui/qr-sheet.js` + `js/ui/qr.js` | 59 + 301 | `main.js` / `qr-sheet.js` | QR 5 |
| `js/ui/duk.js` + `js/duk-rules.js` | 172 + 68 | `main.js` / `duk.js` | Duk 5 |
| **Summa** | **2 035** | | |

| | |
|---|---|
| Delade länkar att bevara | `m=lektion&t=<tur>&s=<steg>` (adress.js `applyTour`), `r=lararen` (läses vid start och skrivs aldrig tillbaka), `v=duk` (kräver `m=lektion`). Tre `m=lektion`-länkar (en med `r=lararen`) och en `v=duk`-länk är fryst facit i `tests/lankarkiv.json`; ändra aldrig facit utan beslut (filens egen regel). `js/ui/print-sheet.js` skriver länkarna (`tourLink`, `teacherLink`) och `qr-sheet.js` skriver QR-koden ur `address.describe()`: **utskrivna ark och QR-koder i klassrum är den enda delade länkmängd som inte går att nå och rätta i efterhand.** `js/ui/quiz.js` hänger inte på länkar (nås bara via knappen). |
| Enhetsprov | `qr.test.mjs`, `duk-rules.test.mjs`, `duk-texter.test.mjs`, `quiz.test.mjs`, `daily-question.test.mjs`, `url-state.test.mjs` (lektionsläge, duk), `lagt-turkort-2169.test.mjs`, `borja-har.test.mjs`, `uppdrag.test.mjs`. Webbläsarjobb `tung` (lektion och utskrift) är ett eget jobb i `tests/jobb.json`. |
| Föräldralöst | Inget: lektionerna är turfiler (`lesson`-fältet). `data/quiz.json` används av `quiz.js` och `daily-question.js`. |
| Risk | **Hög för lektion/lärare/utskrift/QR/duk** (delade länkar, lärare som skrivit ut ark). **Låg för quiz** (inga delade länkar; men `quiz-rules.js` delas med dagens fråga, `daily-question.js`). |
| Återställning | Revert av respektive pull request; länkarna fungerar igen direkt eftersom adresserna aldrig ändrats. |
| Rekommendation | **GÖM lektion, lärare, utskrift, QR och duk** (de nås via Turer-menyn och för lärare; knapparna `#lesson-band`, `#teacher` och `#duk-*` är bara synliga i lektionsläge, så de stör inte besökaren). **Radera inte.** **Quiz: radera ingången, behåll `quiz-rules.js`** (dagens fråga delar den); `quiz.js` 446 + `data/quiz.json` 6 kB kan raderas i en egen omgång om DasKrokodil vill, utan länkpåverkan. |

### E. Platt karta, jämför två tider, regionvy

| Modul | Rader (MÄTT) | Imp. | Webbl. |
|---|---|---|---|
| `js/ui/flatmap.js` (Platt vy) | 949 | `main.js` (28 träffar), `controllers/region.js` | Platt 82 |
| `js/ui/viewmenu.js`, `js/ui/viewmode.js` | 108 + 45 | `main.js` | (ingår i Platt) |
| `js/ui/comparebar.js`, `js/controllers/compare.js`, `js/compare-rules.js` | 166 + 169 + 72 | `main.js` | Jämför 54 |
| Regionvyn: `controllers/region.js` 705, `ui/region-marks.js` 558, `ui/globe-region.js` 94, `region-paper.js` 136, `region-markers.js` 318, `region-frame.js` 204 | 2 015 | `main.js`; `region-frame.js` även av `globe.js`, `animationer.js`, `focus/place.js` | Region 46 |
| `js/ui/zoomlevels.js` | 90 | `labels.js`, `render.js`, `layers/areas.js`, `flatmap.js` | – |
| `js/platt-prov.js` + `js/platt-projektion.js` (provkod) | 356 + 82 | `main.js` / `platt-prov.js` | – |

Summa Platt + jämför 1 509 rader; regionvyn 2 015 rader (arkitektens 3 734 och 2 097 gällde ett äldre huvud; summan här är 3 524 utan `zoomlevels` och provkoden).

| | |
|---|---|
| Delade länkar att bevara | `f=place:<id>` och regionvyns adresser, jämförelsen `j=<år>` (en post i `lankarkiv.json`, #3550), `Platt vy` som läge i adressen. Fältet `y2`/jämförelsen (#3550) skrivs av `encodeHash` (`url-state.js:100`). |
| Enhetsprov | 25 prov nämner dem: bland annat `regionvy*.test.mjs` (5), `jamfor*.test.mjs` (3), `platt-projektion`, `kluster-lista`, `platser-delning`, `address`, `url-state`, `panel`. |
| Föräldralöst | Inget att radera i data: `data/land*.json`, `data/platser*` används även av globen. |
| Risk | **Hög för Platt vy och regionvyn:** `flatmap` är en av tre ritvägar (`CLAUDE.md`, "regionvyn #1641 är en skärmbunden tredje ritväg") och `main.js` anropar den på 28 ställen (kluster, markörer, tryck, `stateAt`, `empireAt`). CLAUDE.md:s testlista nämner "Platt vy" uttryckligen. **Låg för Jämför** (en fristående modul med tre filer och egna enhetsprov). |
| Återställning | Revert; ingen datamigrering. |
| Rekommendation | **Platt vy och regionvy: BEHÅLL** (de är en del av appens ritväg, inte ett gränssnittstillägg; k1 döljer ingångarna men raderar inget). **Jämför: GÖM**, och radera i en egen omgång om DasKrokodil vill (kan tas bort utan att något annat berörs, GISSAT 0,5–1 dag med testomskrivning). `platt-prov.js` + `platt-projektion.js` är provkod bakom `?prova=` och räknas under rad G. |

### F. Tidsreglagets stegknappar

| | |
|---|---|
| Filer och rader | Markup `index.html:1092–1101` (7 knappar: −100, −10, −1, +1, +10, +100 och `#btn-speed`). Koden är en liten del av `js/main.js:253` (`stepBtns`, `speedBtn`) och `js/controllers/playback.js` (622 rader, delat med Spela). `js/timeline.js` är 1 310 rader och behövs. |
| Imp. | Inte en egen modul: `data-step` läses av `controllers/render.js`, `address.js`, `places.js`, `model.js`, `jordens-tur.js`, `duk.js`, `jordens-reglage.js`, `tour.js`, `comparebar.js`, `intro.js` (de flesta för *andra* `data-step`-attribut än tidsknapparna; exakt avgränsning ej gjord, ANTAGANDE). |
| Webbl. / enhetsprov | Webbl. **46** (heuristik, träffar även `btn-speed`). Enhetsprov: `tva-reglage.test.mjs`, `vaxlare.test.mjs` (nämner stegen). |
| Risk | **Låg** att dölja, **medel** att radera: tidsreglaget är k1:s enda tidskontroll, och stegen −1/+1 är för många det enda sättet att flytta ett år på tangentbord och med skärmläsare. `ux-tillgänglighet` bör avgöra. |
| Rekommendation | **GÖM** (CSS, i ämnesvyn), radera inte. Hastighetsknappen kan flyttas, inte tas bort, innan UX har sett det. |

### G. Död kod (MÄTT)

| Fil | Rader | Läge |
|---|---|---|
| `js/affisch-a.js` | 269 | **Används (rättat 2026-12-28):** ingångsskript för `affisch-a.html`, rotmodul i `validate-site.py`. Ingen `import`; nämns bara av `poster-a.js` (kommentar) och två prov (`affisch-a.webblasare.mjs`, `maerke.test.mjs`). Kontrollera mot `data/affisch-a.json` innan borttagning. |
| `js/spel.js` | 42 | **Används (rättat 2026-12-28):** ingångsskript för `spel.html` (dev-bygget), rotmodul i `validate-site.py`. Raderas inte. |
| Provkod bakom `?prova=` (`PROVLAGE=false` i produktion): figurer, animationer, jordens-*, `platt-prov.js`, `overraska*`, `svarar*`, `musik`, `medaljer`, m.fl. | ca 19 500 (arkitektens mätning, EJ omräknad) | **Inte död:** den är dev-provkod som k1 kan slå på; hör inte till etapp 5. Raderas i så fall efter ett separat beslut. |

Mätningen av oimporterade filer gav bara dessa två av 302 filer under `js/` (ANTAGANDE: dynamiska importer med mallsträng, till exempel `import(`./${namn}.js`)`, kan dölja fler, och omvänt kan en importerad fil vara död i praktiken; en djupare analys kräver ett körbart täckningsprov).

### H. Bilder

| Katalog | Filer | Storlek | Utan träff i kod eller data (MÄTT, namnsökning i hela repot utom `images/`, `vendor/`, `fonts/`, `docs/storstadning/`) |
|---|---|---|---|
| `images/events/` | 1 609 | 138 MB | 0 |
| `images/karta/` | 647 | 185 MB | 0 |
| `images/lager/` | 63 | 8,0 MB | 0 |
| `images/jordens/`, `myter/`, `vasen/`, `arter/`, `rymd/`, `turer/` | 46 / 34 / 7 / 2 / 2 / 1 | 7,5 MB | 0 |
| `images/resa/` | 29 | 1,7 MB | 28 (falskt larm: `resa-scen.js:8` bygger `images/resa/${name}.webp` ur data) |
| `images/incoming/` | 2 | 1,0 MB | 1 (`bildlogg.json`, loggfil) |

Slutsats: **ingen modul i listan gör bilder föräldralösa.** Slaktarens "1 037 händelsebilder (91,5 MB)" är inte döda; de är bilder som inget *tema, kort eller tur* pekar ut (`fas2-kritik.md:626`), och de visas i händelsens detaljvy. 572/1 037-uppdelningen är inte omräknad av revisorn (`revision.md:31`) och jag har inte kunnat återskapa den utan hans skript. Att ta bort dem är ett innehållsbeslut (och licensrader i `data/licenses.json`), inte en kodstädning, och ligger utanför den här planen.

### I. Samtidighetsjakten (Uppdrag)

`js/ui/uppdrag.js` 187 rader (importeras av `main.js`; grupp `uppdrag` i `surfaces.js`; `data/uppdrag.json` 33 kB; enhetsprov `uppdrag.test.mjs`, `back.test.mjs`, `surfaces.test.mjs`; webbl. 21). Delad länk: `u=<uppdrag>` skrivs av `encodeHash` (`url-state.js:104`) och en post i `lankarkiv.json` är en uppdragslänk (`#y=1500&l=areas,events&u=samtidighetsjakten-1500`), så en radering kräver att `u=` ger ett besked i stället för att tyst ignoreras. **Rekommendation: GÖM, och radera i en egen omgång** (lägre risk än turerna; `surfaces.js` och `back.test.mjs` måste ändras).

## 3. Länkar, QR-koder och lärarlänkar som måste fortsätta fungera

MÄTT ur `js/url-state.js`, `js/controllers/address.js` och `tests/lankarkiv.json` (3 nycklar: `schema`, `om`, `links`; fryst facit för adresser skrivna av v5.0.0–v6.2.0):

| Adress | Skrivs av | Läses av | Fryst i `lankarkiv.json` | Konsekvens |
|---|---|---|---|---|
| `y=`, `c=`, `l=`, `k=`, `g=` | `encodeHash` | `url-state.js`, `amnen.js` (ämne ur `k=`/`l=`) | ja (de flesta av 22 länkar) | **Rörs inte.** Ämnen byggs på dem. |
| `f=<typ>:<id>` (inkl. `theme`) | `encodeHash` | `focus/`-modulerna | ja | Rörs inte. |
| `t=<tur>&s=<steg>` | `encodeHash`, `print-sheet.js` | `address.applyTour` | ja (4 länkar med `t=`) | Kräver `tour.js` + `tour-format.js` + `data/turer/`. |
| `m=lektion` (+ `t=`) | `encodeHash`, `tourLink` | `address.applyTour` → `lesson.enter` | ja (3) | Kräver `lesson.js` + turerna. Utan tur gör `m` ingenting (finns redan). |
| `r=lararen` | `teacherLink` i `print-sheet.js` | läses vid start, skrivs aldrig tillbaka | ja (i lärarlänkarna) | Kräver `teacher`-knappen i bandet och `print-sheet.js`. |
| `v=duk` | `encodeHash` | `url-state.js`, `duk.js` | ja (1) | Kräver `duk.js`. |
| `u=<uppdrag>` | `encodeHash` | `address.js` | ja (1: `samtidighetsjakten-1500`) | Rörs bara om rad I raderas; då behövs ett besked. |
| QR-koder | `qr-sheet.js` ur `address.describe()` | – | – | Koden *är* en `t=`/`m=lektion`-länk; den följer samma regler som raderna ovan. |

Platt vy har ingen egen adress i facit-listan; Jämför har en post (`j=`), regionvyn `f=place:`.

## 4. Rekommenderad omgångsplan (en pull request per modul)

Förutsättningar före omgång 1: Ämnen-vyn är standard (etapp 3–4 i `ark-p0-forsiktig.md`), `?avancerat=1` finns (se omgång 0), historikern och `ux-tillganglighet` har sett Ämnen-vyn, och DasKrokodil har gett sitt uttryckliga ja (issuets egen regel: etapp 5 görs inte före det). Alla omgångar följer `CLAUDE.md` (inget byggsteg, översättningar i samma pull request, `tests/jobb.json` hålls i takt med `kontrolltackning.mjs`).

| Omg. | Pull request | Gör | Rör | Risk | Dagar (GISSAT) |
|---|---|---|---|---|---|
| 0 | `?avancerat=1` (förutsättning, inte radering) | En flagga som visar de gamla ingångarna; adressen skrivs inte tillbaka; ingen yta försvinner. Beslutsfil. | `index.html`, `css/style.css`, `main.js`, `data/ui/*` | låg | 1 |
| 1 | ~~Död kod~~ (inaktuell 2026-12-28) | Båda filerna används som ingångsskript; inget raderas | – | – | 0 |
| 2 | Göm ingångar | CSS/markup: Turer, Lager, Teman, Platt, Jämför, Stegknappar, Uppdrag, Quiz-knapp, Händelser-växeln göms utan `?avancerat=1`. Skriv om bara de webbläsarkontroller som klickar på dem (heuristik 109–112 per modul; använd `?avancerat=1` i kontrollerna i stället för att ta bort dem). | `index.html`, `css/`, `tests/webblasare.mjs`, `tests/jobb.json` | medel | 3–4 |
| 3 | Radera Jämför | `comparebar.js`, `controllers/compare.js`, `compare-rules.js`, `index.html`-raden `#compare-bar`, `jamfor*.test.mjs`, kontrollerna "jämför…" | 3 + 1 filer, 3 prov, ~15 kontroller | låg–medel | 1 |
| 4 | Radera Quiz (valfritt) | `quiz.js`, `data/quiz.json`; behåll `quiz-rules.js` | 2 filer, 1 prov, 9 kontroller | låg | 0,5 |
| 5 | Radera Samtidighetsjakten (valfritt) | `uppdrag.js`, `data/uppdrag.json`, gruppen `uppdrag` i `surfaces.js` | 2 filer + `surfaces.js`, `back.test.mjs`, 21 kontroller | medel | 1,5 |
| 6 | Bryt ut lagertillståndet (förberedelse) | Flytta det `LayerMenu` äger i tillstånd till `js/layers/`-sidan och låt `LayerMenu` bli ren markup; ingen radering än | `layers.js`, `main.js`, `amnen.js`, `panel.js` | medel–hög | 2–3 |
| 7 | Radera lagermenyn | `layers.js` (UI-delen), `#btn-layers`, `#layer-menu`, `#btn-themes`, `#theme-menu`; `thememenu.js` bara om `themeIcon` flyttas | 2 filer + `index.html`, 109 kontroller skrivs om | hög | 2–3 |
| 8 | Besök på Turer (beslut krävs, se avsnitt 6) | Bara om DasKrokodil väljer att gamla tur-, lektions- och QR-länkar får ge besked: ersätt `tour.js` med en liten "turen har flyttat"-modul. | `tour.js`, `lesson.js`, `print-sheet.js`, `qr-*`, `duk.js`, 150+ kontroller | **mycket hög** | 8–10 |

Omgång 2 är den som ger det besökaren märker; omgångarna 3–5 är små och oberoende och kan tas av vem som helst (även Andreas agenter) efter 31 december. Omgång 8 rekommenderas **inte** (se avsnitt 6).

## 5. Tabell: radera / behåll / göm bakom `?avancerat=1`

| Modul | Rader | Rekommendation | Skäl (en rad) |
|---|---|---|---|
| Turer (`tour.js`, `tour-format.js`, `story.js`, `data/turer/`) | 1 639 + 1,8 MB | **Behåll** (ingång göms) | Ämnen-vyns underrader och krigs-/rikesknapparna bygger på den. |
| Samtidighetsjakten (`uppdrag.js`, `data/uppdrag.json`) | 187 + 33 kB | **Göm**, radera senare (valfritt) | Fristående, ingen delad länk. |
| Lagermeny (`layers.js`) | 463 | **Göm**; radera först efter omgång 6 | Äger lagertillståndet som Ämnen använder. |
| Teman-meny (`thememenu.js`) | 89 | **Göm** | `themeIcon` delas med Sök och följ. |
| Kartteckenförklaringar (`legend.js`, `routepop.js`) | 702 | **Behåll** | Förklarar det som syns på kartan. |
| Lektion (`lesson.js`) | 259 | **Behåll** | Delade `m=lektion`-länkar (fryst facit). |
| Lärare (`teacher.js`) | 99 | **Behåll** | `r=lararen` och utskrivna ark. |
| Utskrift (`print-sheet.js`) | 308 | **Behåll** | Skriver länkarna, ritar elevbladen. |
| QR (`qr-sheet.js`, `qr.js`) | 360 | **Behåll** | Utskrivna QR-koder i klassrum. |
| Duk (`duk.js`, `duk-rules.js`) | 240 | **Behåll** | `v=duk` är fryst facit. |
| Quiz (`quiz.js`, `data/quiz.json`) | 446 + 6 kB | **Radera** (valfritt, ingången göms först); `quiz-rules.js` **behålls** | Inga delade länkar; reglerna delas med dagens fråga. |
| Platt vy (`flatmap.js`, `viewmenu.js`, `viewmode.js`) | 1 102 | **Behåll** (ingång göms) | Ritväg som regionvyn och `main.js` (28 anrop) bygger på. |
| Regionvyn (6 filer) | 2 015 | **Behåll** | Ritväg #1641; delar `region-frame.js` med globen. |
| Jämför två tider (3 filer) | 407 | **Göm**, radera i omgång 3 | Fristående med egna prov. |
| Stegknappar och hastighet (markup) | ~10 rader | **Göm** | Enda tidsstyrning med tangentbord; UX avgör. |
| Ingångsskript (`affisch-a.js`, `spel.js`) | 311 | **Behåll** (rättat 2026-12-28) | Ingen `import`, men `<script src>` i `affisch-a.html` och `spel.html`. |
| Bilder under `images/` | 2 442 filer, 342 MB | **Behåll** | Inga föräldralösa (MÄTT utom falskt larm). |
| Provkod bakom `?prova=` | ca 19 500 | utanför planen | Eget beslut. |

Sammanlagt kan etapp 5 realistiskt radera **cirka 1 160 rader kod** (död kod 311, Jämför 407, `quiz.js` 446; `quiz-rules.js` stannar) plus eventuellt Samtidighetsjakten (187 + 33 kB) och, efter omgång 6–7, lagermenyn (cirka 550). Arkitektens ~8 500 rader förutsatte att lektion, QR, tur och region skulle bort, och det är det som delade länkar och Ämnen-vyn förhindrar.

## 6. Vad som kräver DasKrokodils val

Bara ett val ändrar vad som sker med redan delade länkar, och det är det enda som bör sättas på `beslut-krävs` i en uppföljning:

1. **Ska gamla `t=`-, `m=lektion`-, `r=lararen`- och `v=duk`-länkar (och utskrivna QR-koder) fortsätta fungera?** Rekommendation: **ja, för alltid** (behåll modulerna, göm ingångarna). Det är det som arkitekten, historiken i `lankarkiv.json` och ämnesbeslutet (2026-12-26, punkt 4: "gamla länkar och QR-koder fungerar som förut") redan förutsätter. Kostnaden är cirka 2 900 rader (tur 1 639, lektion 259, lärare 99, utskrift 308, QR 360, duk 240) som bara besökare med gamla länkar och lärare använder. Alternativet (omgång 8) sparar rader men bryter länkar som redan sitter i klassrum.
2. **Ska Quiz, Samtidighetsjakten och Jämför raderas eller bara döljas?** Rekommendation: dölj först (omgång 2), radera när ämnesvyn har varit standard en release utan klagomål.

Inget i övrigt kräver hans val; resten är en teknisk ordning.

## 7. Så här mättes det (för den som vill upprepa)

- Rader: `wc -l` på respektive fil på `main` 672f18fe.
- Importer: ett skript som läser alla `import … from '…'` och `import('…')` i `js/`, `tests/`, `scripts/` och `tools/` och löser relativa sökvägar; tillägg "namn" = filnamnet nämns som text i en testfil eller i `index.html`. Skriptet ligger inte i repot.
- Oimporterade filer: samma graf, filer under `js/` utan importerare och utan namnträff i `index.html`.
- Webbläsarkontroller: alla `await check('…'` i `tests/webblasare.mjs` och `tests/*.webblasare.mjs` (614), uppdelade per block, och en regex per modul på blockets text och namn.
- Enhetsprov: `grep -lE` på modulens filnamn i `tests/*.test.mjs` (252 st).
- Data och bilder: filantal och `du`; bilder mot all text i repot utom `images/`, `vendor/`, `fonts/`, `docs/storstadning/`.
- `data/amnen.json`: 33 av 33 turer finns i `turer`-fälten.

**Inte gjort:** ingen webbläsare kördes, ingen kod ändrades, ingen laddvikt mättes, ingen kontroll kördes mot `?avancerat=1` (flaggan finns inte), och sidan har inte provats på telefon. Siffran "109–112 kontroller per modul" är en texträkning och ska inte läsas som en exakt omskrivningsmängd.
