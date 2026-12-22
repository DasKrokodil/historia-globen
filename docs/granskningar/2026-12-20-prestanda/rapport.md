# Prestandagranskning av Historia-globen (2026-12-20)

Granskad produktion: https://historiagloben.se (version 6.8.0, utgiven 2026-12-14). Lokal jämförelse: kopia av `main` (6.8.1-dev). Allt mätt med Playwright 1.63 och Chromium.

## Sammanfattning (för projektledaren)

1. **Komprimeringen fungerar.** Cloudflare skickar JavaScript, CSS och JSON med Brotli (`content-encoding: br`). Det första provet (HEAD) såg ingen komprimering för att HEAD-svar aldrig har den. Startsidan är 9,1 MB okomprimerat men bara 3,1 MB över nätet. Ingenting behöver göras där.
2. **På en skolmobil (4G ≈ 1,6 Mbit/s, CPU 4x) är globen redo efter 15,7 s första gången och 8,4 s andra gången.** Mätt på produktionen, median av 3. På dator tar det 4,1 s och på en gammal Chromebook (CPU 6x) 7,4 s. Första bilden med text kommer snabbt (FCP 0,5 s dator, 1,4 s skolmobil), men det är bara texten "Laddar globen…".
3. **På långsamt nät är det byte som avgör, inte koden.** Starten hämtar 2,4 MB över nätet innan globen visas, och 1,0 MB av det behövs inte för första bilden (alla 26 turer, handelser, vägar m.m.). Ett test med "inga turer vid start" och mindre three.js-fil gav 15,9 s → 13,3 s (−17 %).
4. **Tre flöden har allvarliga CPU-stopp:** (a) "Sök och följ" fryser sidan i 2,8 s på dator och cirka 20 s på Chromebook-profil medan platsdata räknas ut (`inRing` i `js/place-geo.js`); (b) en lektion som Andra världskriget hämtar 274 rikesfiler (296 förfrågningar, 8 MB okomprimerat) och ger 8,7 s TBT på dator, 12,1 s på skolmobil; (c) Platt vy på skolmobil har en enda 2,5 s lång uppgift.
5. **Andra besöket är onödigt långsamt:** js, css och data har `no-cache`, så ~190 filer kontrolleras om vid varje besök. Det sparar bara 0,25 MB men kostar 8,4 s mot 4,2 s utan omkontroll (skolmobil, mätt med HTTP/1.1 genom provproxyn; på riktig HTTP/2 blir skillnaden mindre).
6. **På äldre Chromebooks är processorn flaskhalsen:** även med allt i cache tar det 6–7 s till en redo glob (CPU 6x). En 2048-textur istället för 4096 gav 25 % kortare tid till redo glob och drygt dubbelt så hög bildfrekvens vid uppspelning i testet (programvaru-GL, se begränsningar).
7. **Första åtgärder (störst vinst per kostnad):** (1) flytta platsberäkningen i Sök och följ så att den inte fryser sidan, (2) hämta färre rikesfiler vid lektioner (pad 100 → 0–25 år: 274 → 82–156 filer), (3) hämta turerna först när menyn öppnas och använd `three.module.min.js`.
8. Flera åtgärder berör arkitekturbeslut (cache-strategi med versionsmappar, självhostade typsnitt/three.js, minifiering). De listas som beslutsfrågor.

## Metod och mätvillkor

- **Verktyg:** `node` + `playwright` (Chromium, headless). Skripten ligger i samma mapp: `mat.js` (sidladdning), `flows.js` (flöden), `analys.py` och `tabeller.py` (sammanställning), `profil.js`, `profil-sok.js`, `sok.js` (CPU-profiler), `experiment/` (testvarianter). Rådata (JSON per körning) finns i `rådata/`.
- **Profiler** (CDP `Network.emulateNetworkConditions` och `Emulation.setCPUThrottlingRate`):

| Profil | Fönster | Nät | CPU |
|---|---|---|---|
| Dator | 1440×900, dpr 1 | ingen strypning | 1x |
| Gammal Chromebook | 1366×768, dpr 1 | ingen strypning | 6x |
| Skolmobil | 400×800, dpr 2, pekskärm | 1,6 Mbit/s ner, 0,75 upp, 150 ms | 4x |
| Svagt skolnät | 400×800, dpr 2 | 0,4 Mbit/s, 400 ms ("3G") | 4x |

- **Mått:**
  - FCP och LCP: webbläsarens egna (`PerformanceObserver`).
  - **Glob redo** = elementet `#loading` ("Laddar globen…") har dolts av `start()` i `js/main.js`, det vill säga data är inläst och globen skapad. **Första ritade bild** = två `requestAnimationFrame` efter det.
  - TBT = summan av (längd − 50 ms) för alla långa uppgifter från FCP till första ritade bild.
  - Förfrågningar och byte kommer från CDP (`Network.dataReceived` för okomprimerat, `encodedDataLength` för överfört, inklusive rubriker).
  - JS-heap från `Performance.getMetrics`.
- **Upprepning:** varje profil minst 3 gånger, medianen redovisas. Varje körning använder en ny webbläsare och tom cache. "Andra besöket" laddar om i samma webbläsarkontext, så HTTP-cachen finns kvar.
- **Belastning på produktionen:** 18 sidladdningar i huvudmätningen, 5 i flödesmätningarna, plus omkring 30 enstaka `curl`-hämtningar av filer. Totalt under 40 sidladdningar.
- **Viktiga begränsningar i mätmiljön (läs detta):**
  1. All trafik mot produktionen går genom molncontainerns proxy. Den ger **HTTP/1.1** (verifierat i CDP: `http/1.1` för alla 195 förfrågningar) trots att Cloudflare erbjuder HTTP/2 och 3. Med HTTP/1.1 är det få parallella anslutningar, så många små filer (146 moduler) och omkontrollen av cachen ser dyrare ut än de är för en riktig skolklient. Absoluta tider på produktionen är därför ungefärliga och sannolikt pessimistiska för latensdelen. Bandbreddsstrypningen (byte per sekund) påverkas inte.
  2. Det finns inget grafikkort. WebGL körs i **SwiftShader** (programvarurendering: `ANGLE … SwiftShader`). Alla bildfrekvenser och all texturuppladdning är därför mycket långsammare än på riktig hårdvara och gäller bara som relativ jämförelse. CPU-strypningen gör det värre.
  3. Mätningarna är gjorda från en molncontainer, inte från ett svenskt skolnät.
  4. Produktionen är 6.8.0 och `main` är 6.8.1-dev, så de lokala kopiorna kan skilja sig lite i kod.

## Resultat: produktionen (historiagloben.se), median av 3

| Profil / besök | FCP (ms) | LCP (ms) | Glob redo (ms) | Första ritade bild (ms) | `load` (ms) | TBT (ms) | Långa uppgifter | Längsta (ms) | Förfr. | Överfört (MB) | Okomprimerat (MB) | JS-heap (MB) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Dator, första | 500 | 500 | 4 095 | 5 182 | 2 527 | 1 726 | 11 | 1 058 | 197 | 3,1 | 9,1 | 24 |
| Dator, andra | 348 | 348 | 3 386 | 4 464 | 2 169 | 1 462 | 12 | 889 | 197 | 0,3 | 9,1 | 22 |
| Chromebook (CPU 6x), första | 800 | 800 | 7 403 | 9 233 | 2 983 | 4 697 | 22 | 2 457 | 197 | 3,1 | 9,1 | 28 |
| Skolmobil, första | 1 440 | 1 440 | 15 662 | 17 108 | 7 912 | 2 892 | 15 | 1 385 | 195 | 3,1 | 9,1 | 23 |
| Skolmobil, andra | 632 | 632 | 8 442 | 9 532 | 4 983 | 2 851 | 15 | 1 404 | 195 | 0,3 | 9,1 | 23 |
| Svagt nät (3G), första | 5 384 | 5 384 | 54 068 | 55 447 | 28 523 | 3 138 | 16 | 1 592 | 195 | 2,7 | 8,7 | 24 |

Spridning (glob redo, ms, de tre körningarna): dator 3 812–4 586; Chromebook 6 758–7 651; skolmobil första 15 634–15 971, andra 7 908–8 454; svagt nät 54 039–54 258.

Anmärkningar:
- **FCP och LCP är missvisande.** Det som målas först är årtalet och texten "Laddar globen…" (LCP-elementet är `year-big`). Besökaren ser en användbar glob först vid "Glob redo".
- **GPU-minne gick inte att mäta** (programvaru-GL). Beräknat ur koden (`js/globe.js`): två canvaser på 4096×2048 (grund + överlägg) är 2 × 33,5 MB, med mipmaps ≈ 2 × 44,7 MB ≈ **89 MB i GPU-minne på dator/liggande Chromebook**, plus lika stora bildminnen i canvasernas egen buffert (cirka 67 MB RAM). Flödestexturen är 1024×512 till 2048×1024. På mobil i stående läge (≤ 760 px bred) är texturen 2048 (≈ 22 MB). Platt vy går alltid till 4096 (beslut #390).
- Överfört vid "Glob redo": 2,4 MB (176 förfrågningar); de sista ~0,7 MB (vägar, bilder, ytterligare data) kommer efteråt.

## Lokal körning (python http.server, ingen komprimering) för att skilja nät från kod

| Profil / besök | FCP | Glob redo (ms) | Första ritade bild (ms) | TBT (ms) | Överfört (MB) |
|---|---|---|---|---|---|
| Dator, första | 392 | 1 579 | 2 536 | 1 287 | 9,6 |
| Dator, andra (allt i cache) | 160 | 1 332 | 2 018 | 1 340 | 0 |
| Chromebook, första | 680 | 5 951 | 7 894 | 5 343 | 9,6 |
| Chromebook, andra | 700 | 7 164 | 9 107 | 5 099 | 0 |
| Skolmobil, första | 8 052 | 43 637 | 45 844 | 4 704 | 9,6 |
| Skolmobil, andra | 344 | 4 245 | 5 552 | 3 265 | 0 |

Slutsatser:
- **Nätet och komprimeringen:** utan komprimering skulle skolmobilen vänta 43,6 s i stället för 15,7 s. Komprimeringen i produktion sparar alltså cirka 28 s på 4G.
- **Kodens eget pris (CPU-golv):** med allt lokalt i cache tar det ändå 1,3 s på dator, 4,2 s på skolmobil och 6–7 s på Chromebook (CPU 6x) till en redo glob. TBT är 1,3–5 s. På de svaga enheterna är alltså CPU:n lika viktig som nätet.
- **Var CPU:n går åt** (CPU-profil, Chromebook 6x, lokalt, 9,9 s sampling): `texSubImage2D` i three.js (uppladdning av jordtexturerna) 1,25 s, three.js totalt 2,2 s, `paintBase` 0,18 s, `overlayContext` 0,14 s, `start()` 0,14 s, sophämtning 0,2 s, och 3,8 s "(program)" (webbläsarens egen parsning, kompilering, layout och programvaruraster). Siffran för `texSubImage2D` är uppblåst av programvaru-GL.
- **Modulgrafen:** `index.html` → `main.js` → 146 ES-moduler (1,9 MB okomprimerat, 0,79 MB Brotli) i 5 nivåer djupt (max djup 4 under main.js). Dataladdningen börjar först när modulerna är körda (`start()` anropar `loadAll()`).

### Vattenfall (skolmobil, produktion, andra körningen)

| Tid (s) | Vad |
|---|---|
| 0 | HTML, CSS, typsnitt, three.js, `main.js` |
| 1–8 | 146 JS-moduler i vågor (nivå för nivå) |
| 9 | `handelser.json`, `land.json`, `riken.json`, `bildlager.json`, UI-texter |
| 10–15 | 26 turfiler (305 KB Brotli, 758 KB okomprimerat), `handelser-1-1499.json`, citat, perioder |
| 15–18 | 11 vägfiler (`data/routes/*`, 154 KB Brotli), `rymd.json`, bilder |

"Glob redo" ligger vid 15,6 s: turerna ingår alltså i vad besökaren väntar på (`loadTours()` finns i `Promise.all` i `start()`), medan vägarna laddas strax efter.

## De största filerna

### 20 största publicerade filerna (storlek i repot / Brotli i produktion)

| Fil | Okomprimerat | Brotli | När den hämtas |
|---|---|---|---|
| `data/platser.json` | 22,2 MB | 1,41 MB | första gången Sök och följ / platskort öppnas (`loadPlaces`) |
| `data/events.json` | 14,3 MB | 4,16 MB | **hämtas aldrig av sidan** (läses av `functions/api/feedback.js`) |
| `data/empires/index.json` | 5,4 MB | 1,06 MB | källfil, sidan läser `genererat/riken.json` |
| `data/land-10m.json` | 5,1 MB | 1,26 MB | vid kraftig inzoomning |
| `data/religions.json` | 2,9 MB | 0,41 MB | religionslagret / Sök och följ |
| `data/sources.json` | 2,7 MB | 0,49 MB | första faktarutan eller turen |
| `data/religions-polities.json` | 2,0 MB | 0,35 MB | religionslagret |
| `data/genererat/handelser.json` | 1,3 MB | 0,24 MB | **start** |
| `images/lager/ortelius-1570.webp` | 1,46 MB | 1,46 MB | när bildlagret slås på |
| `img/flags/jamaica-arms.svg` (och monaco) | 1,0 MB | 0,10 MB | när flaggan visas |
| `data/land.json` | 0,73 MB | 0,27 MB | **start** |
| `data/genererat/riken.json` | 0,72 MB | 0,13 MB | **start** |
| `data/bildlager.json` | 0,57 MB | 0,02 MB | **start** |
| `data/genererat/handelser-1-1499.json` | 0,57 MB | 0,16 MB | start (aktuell period) |
| `css/style.css` | 0,40 MB | 0,09 MB | **start** (renderingsblockerande) |
| `three.module.js` (jsDelivr) | 1,24 MB | 0,20 MB | **start** |
| `data/empires/brittiska-imperiet.json` m.fl. | upp till 0,97 MB | 0,06 MB | lager Riken, lektioner |

(Filer under `data/handelser/` och `images/lager/terrang-2026.webp` finns i `main` men inte i produktion 6.8.0 – de ger HTML-reservsidan.) Hela det publicerbara trädet i repot är cirka 480 MB; sidan hämtar normalt bara en liten del.

### Vad startar vid första bilden (skolmobil, överfört / okomprimerat)

| Grupp | Filer | Överfört (KB) | Okomprimerat (KB) |
|---|---|---|---|
| Egna JS-moduler | 127 | 786 | 1 657 |
| Data (händelser, land, riken, bildlager m.fl.) | 15 | 934 | 3 537 |
| Turer | 19 | 305 | 758 |
| three.js (jsDelivr) | 1 | 197 | 1 243 |
| Bilder (2 händelsebilder) | 3 | 316 | 312 |
| Vägar | 12 | 154 | 614 |
| Typsnitt (Google) | 5 | 121 | 125 |
| CSS | 1 | 87 | 349 |
| UI-texter | 3 | 56 | 172 |
| HTML | 1 | 23 | 86 |

Behövs för första bilden: three.js, JS-modulerna, CSS, `handelser.json`, aktuell periodfil, `land.json`, `riken.json`, UI-texter, `funfacts.json`, typsnitt, HTML ≈ 1,9 MB. Behövs inte: **turerna (305 KB)**, **vägarna (154 KB)**, delar av bilderna (266 KB) m.m.

## Cache och komprimering

| Filtyp | `cache-control` | `etag` | `content-encoding` | Cloudflare |
|---|---|---|---|---|
| HTML (`/`) | `no-cache` | nej | br | DYNAMIC |
| `js/*`, `css/*` | `no-cache` | ja (svagt) | br | MISS |
| `data/*.json` | `no-cache` | ja | br | DYNAMIC |
| `images/*.webp`, `img/*` | `public, max-age=0, must-revalidate` | ja | – (webp), gzip/br (svg) | REVALIDATED |
| three.js (jsDelivr) | `public, max-age=31536000, s-maxage=31536000, immutable` | ja | br | – |
| Typsnittsfiler (gstatic) | `public, max-age=31536000` | nej | – | – |
| Google Fonts-CSS | `private, max-age=86400, stale-while-revalidate=604800` | nej | gzip | – |

- **Komprimering:** Brotli för html, js, css, json, svg. Verifierat med `GET` och `Accept-Encoding: gzip, br` på `data/events.json`, `data/genererat/handelser.json`, `data/land.json`, `js/main.js`, `css/style.css`. Bilder (webp) komprimeras inte om, vilket är rätt. Överfört är i snitt 34 % av okomprimerat på startsidan.
- **Service worker:** finns inte (ingen `sw.js`, ingen `serviceWorker` i koden). Offline och förhandscache finns alltså inte.
- **HTTP-protokoll:** Cloudflare annonserar `h3`; mina mätningar gick via en HTTP/1.1-proxy (se begränsningar).
- **Andra besöket:** webbläsaren behåller filerna men måste fråga servern om var och en (`no-cache` betyder "kontrollera först"). Vid andra besöket: 195 förfrågningar, 0,25 MB överfört (huvuden och 304-svar), bara 6 filer direkt från cache (three.js och typsnitt). HTML hämtas om i sin helhet (23 KB, saknar etag). Tiden sjunker ändå bara från 15,7 s till 8,4 s på skolmobil (4,2 s är CPU-golvet) och från 4,1 s till 3,4 s på dator.
- **Skälet till `no-cache`** (`_headers`, `docs/DEPLOYMENT.md`): utan det kan en ny `index.html` blandas med gamla moduler efter en release. Det är ett riktigt skäl. Alternativen står under åtgärder.

## Bildfrekvens

Mätt lokalt med programvaru-GL (SwiftShader), medianen av 3 körningar, 5 s dragning med musen och 6 s uppspelning. **Bara relativa jämförelser är meningsfulla.** Riktiga grafikkort ger mycket högre siffror, men en äldre Chromebook har ofta svag integrerad grafik.

| Profil | Stilla (3 s) | Dra globen | Spela upp tiden | Uppspelning, p95 bildtid |
|---|---|---|---|---|
| Dator | 60 bps | 7,3 bps (150 ms) | 5,3 bps | 383 ms |
| Chromebook (CPU 6x) | 60 bps | 6,3 bps (167 ms) | 1,2 bps (933 ms) | 1 050 ms |
| Skolmobil (CPU 4x, 2048-textur) | 60 bps | 4,9 bps (200 ms) | 2,8 bps (300 ms) | 683 ms |

- Stilla bild: 60 bps. Sidan ritar bara när något ändras (`_needsRender`), vilket är bra för batteri och värme.
- Uppspelning är tyngre än dragning eftersom överlägget (4096×2048 canvas) ritas om och laddas upp som textur för varje tidssteg (flödestexturen 1024–2048 används under rörelse enligt koden).
- **Test av 2048-textur på Chromebook-profilen** (variant i `experiment/tex`, bara konstanten `GLOBE_TEXTURE`, 2 körningar vardera):

| | Glob redo (ms) | TBT (ms) | Uppspelning (bps) | Dragning (bps) |
|---|---|---|---|---|
| 4096 (nu) | 7 526 / 5 462 | 6 561 / 5 067 | 1,0 / 1,1 | 5,3 / 5,5 |
| 2048 | 5 008 / 4 840 | 3 842 / 3 436 | 2,7 / 2,1 | 4,6 / 4,9 |

  Alltså ungefär −25 % till redo, −35 % TBT och ×2,3 uppspelningsfrekvens. Dragningen blev ungefär densamma. Jorden blir mindre skarp på stora skärmar, vilket måste bedömas visuellt.

## Vanliga flöden

Mätt med `flows.js`: tid från klick tills kortet syns, tid tills nätet är lugnt, nya förfrågningar och byte, TBT under flödet. Produktion, en körning per profil, kumulativt i samma session (cache varm för sådant som redan hämtats), lektionen i en egen sidladdning.

| Flöde | Dator: syns efter | Dator: nya förfr. / överfört / TBT | Skolmobil: syns efter | Skolmobil: nya förfr. / överfört / TBT |
|---|---|---|---|---|
| Visste du? (nytt kort) | 0,5 s | 6 / 0,51 MB / 0,3 s | 0,5 s | 0 / 0 / 0,3 s |
| Platt vy | 0,5 s | 0 / 0 / 0,3 s | **3,3 s** | 2 / 0 / **2,8 s** (en uppgift på 2,45 s) |
| Tur (Vikingatiden) | 1,9 s | 15 / 0,70 MB / 2,9 s | 4,8 s | 10 / 0,25 MB / 4,8 s |
| Lektion (Andra världskriget) | **5,1 s** (lugnt efter 10,1 s) | **296 / 1,67 MB (8,0 MB okomp.) / 8,7 s** | **8,4 s** (lugnt efter 15,4 s) | **287 / 1,1 MB (5,4 MB okomp.) / 12,1 s** |

Lokal körning på dator (ingen komprimering, som jämförelse): Visste du? 0,7 s, Platt vy 0,5 s, Tur 1,7 s (3,7 MB varav `sources.json` 2,6 MB), Lektion 2,8 s (293 förfrågningar, 5,5 MB).

Förklaringar:
- **Visste du?** hämtar ett periodfilspaket (`handelser-fkr.json`, 185 KB Brotli) och två bilder (2 × 128 KB webp) första gången.
- **Tur:** `sources.json` (2,4 MB okomprimerat, 480 KB Brotli) hämtas första gången en faktaruta eller tur öppnas, och parsas på huvudtråden (TBT 2,9 s på dator).
- **Lektion:** lektionen låser lagret "areas" (Riken) för 1939–1945. `ensure()` i `js/layers/areas.js` hämtar varje rikesgrupp vars tid ligger inom ±100 år. För 1939 blir det **274 filer (4,7 MB okomprimerat)**; med ±0 år hade det räckt med 82 filer (2,7 MB), med ±25 år 156 filer. Koden kommenterar själv att över hundra filer "låste sidan i över 20 sekunder utan grafikkort (#692)". Det är det flöde som är mest riskfyllt i klassrum eftersom 30 elever laddar samtidigt.
- **Platt vy på mobil** ritar om en 4096×2048-canvas (beslut #390) i en enda lång uppgift.
- **Sök och följ** (mätt separat lokalt med CPU-profil): första öppningen hämtar `teman.json`, `arter.json`, `platser.json` (22 MB okomprimerat, 1,4 MB Brotli) och `religions.json` (2,9 MB). Hämtningen är klar efter 0,3 s lokalt, men därefter blockerar `linkIncludeEvents` → `placeEvents` → `inRing` (punkt-i-polygon för varje händelse mot varje plats gräns, `js/place-geo.js`) huvudtråden: **en lång uppgift på 2,8 s på dator (2,5 s i `inRing`) och 19,9 s med CPU 6x**; heap +36–43 MB. Under den tiden går det inte att klicka eller dra.

## Åtgärder, rangordnade efter vinst mot kostnad

Siffrorna är mätta där det står "mätt" och annars uppskattade ur mätningarna ("beräknat"). Skolmobil = 4G 1,6 Mbit/s, CPU 4x.

| # | Åtgärd | Uppskattad vinst | Kostnad | Beslut/arkitektur? |
|---|---|---|---|---|
| 1 | **Sök och följ: räkna inte ut platsernas händelselänkar på huvudtråden.** Förberäkna kopplingen händelse→plats i `tools/` och spara som data, eller gör en snabb avgränsningsruta-förfiltrering innan `inRing`, eller dela upp arbetet i bitar. | Mätt: 2,8 s långt stopp på dator, 19,9 s på Chromebook-profil → bör bli < 0,3 s. | Medel (liten kodändring med bounding-box-filter är låg; förberäknad data är medel). | Förberäknat fält i `platser.json` rör datamodellen (DasKrokodils ok). Ett rent kodfilter gör inte det. |
| 2 | **Lektioner och Riken: begränsa förhämtningen** (`pad` 100 år → 0–25 år, eller hämta stegvis med tiden). | Beräknat: 274 → 82–156 filer, 4,7 → 2,7 MB okomp.; TBT i lektionen bör minska ungefär proportionellt (8,7 s dator, 12,1 s skolmobil nu). | Låg (en konstant plus test av hoppen i tid). | Nej. |
| 3 | **Hämta turerna först när Turer-menyn öppnas** (bara `index.json` vid start) och **använd `three.module.min.js`** (samma version 0.160.0: 135 KB Brotli, 0,67 MB mot 200 KB, 1,27 MB). | Mätt som kombination: skolmobil 15,9 s → 13,3 s (−17 %), 2,4 → 1,9 MB före första bilden; Chromebook ~oförändrad (5,6–5,7 s, spridningen är stor). | Låg–medel (turmenyn behöver titlar; de kan ligga i `index.json`). | Min-filen byter bara filnamn för samma version; ändrar inte beroendet men ska bekräftas (CLAUDE.md: "exakt version"). |
| 4 | **Mindre jordtextur (2048) på svaga enheter** (till exempel `hardwareConcurrency ≤ 4` eller `deviceMemory ≤ 4`, som mobilen redan har ≤ 760 px stående). | Mätt (programvaru-GL): Chromebook-profil −25 % till redo, −35 % TBT, uppspelning ×2,3. Minne −45 MB GPU. | Låg (urvalsregel i `_setTextureSize`). Bör provas på en riktig Chromebook och bedömas visuellt. | Berör beslut #390/mobiltexturen men inte arkitekturen. Rekommenderas att DasKrokodil får se före/efter. |
| 5 | **Cache för bilder, ikoner och ljud:** `max-age=604800` för `/images/*`, `/img/*`, `/audio/*` i `_headers` (idag `max-age=0, must-revalidate`). | Mätt: 11 av 195 förfrågningar vid start, men flöden (lektion, turer) hämtar många bilder; sparar omkontroller. Liten på första skärmen. | Mycket låg (3 rader). Ersätts en bild med samma filnamn kan den vara gammal i upp till en vecka (välj 1 dag om det oroar). | Nej (ändrar bara `_headers`). |
| 6 | **Rätt cache för js/css/data utan versionsförväxling:** lägg versionsprefix i den publicerade mappen (`scripts/build-site.sh` kopierar redan till `dist/`; `v6.8.1/js/…`) och sätt `max-age=31536000, immutable` på dem, `index.html` förblir `no-cache`. | Mätt som övre gräns: andra besöket på skolmobil 8,4 s → ~4,2 s (CPU-golvet), dator 3,4 s → ~1,3 s. Kvarvarande 190 omkontroller försvinner. På riktig HTTP/2 är skillnaden mindre; måste mätas. | Medel (build-site.sh + testkontrollen i `docs/DEPLOYMENT.md` som kräver `no-cache`). | **Ja, kräver beslut:** ändrar publiceringsmodellen (inget byggsteg betyder idag att filerna körs som de är). Alternativ utan beslut: `stale-while-revalidate=60` kan ge förväxling, avråds. |
| 7 | **Självhosta typsnitt och three.js** (inga trejde parts-origins: `fonts.googleapis.com`, `fonts.gstatic.com`, `cdn.jsdelivr.net`). Googles CSS är renderingsblockerande. | Beräknat: spar 3 anslutningsuppsättningar (DNS+TLS ≈ 3 RTT vardera ≈ 1,3 s på skolmobil och mer på 3G, där FCP redan är 5,4 s). Också integritetsvinst (andra granskningen). | Låg–medel (filer + CSP i `_headers`). Typsnitten har fria licenser (OFL), men licenskrav i `THIRD-PARTY-NOTICES.md`. | **Ja:** CLAUDE.md fastslår three.js från jsDelivr; typsnitt är ett utseendebeslut. |
| 8 | **Minifiera JS och CSS i `dist/`-kopian** (utan att ändra källan). | Beräknat: 1,9 MB JS + 0,4 MB CSS → ungefär −50 % okomprimerat, −15–25 % Brotli ≈ 150–200 KB, ≈ 0,8–1 s på skolmobil, mindre parsning (TBT). | Medel (verktyg måste in i build-site.sh). | **Ja:** ändrar "inget byggsteg"; kräver nytt beroende/steg. |
| 9 | **Förminska `land.json`** (734 KB, 267 KB Brotli, största överföringen efter handelsfilen): färre decimaler/enklare linjer vid 4096 px. | Beräknat −100–130 KB (≈ 0,6 s på skolmobil). | Låg–medel (verktygsändring i `tools/`, kontroll av utseendet). | Rör kartans utseende (DasKrokodil). |
| 10 | **Modulpreload för de 146 modulerna** i `index.html`. | Mätt: skolmobil 15,9 → 15,0 s men **FCP 1,4 → 2,7 s (sämre)** eftersom förhämtningen tar bandbredd från CSS och typsnitt. På Chromebook ingen säker vinst (6,0 → 5,6 s). På riktig HTTP/2 mindre intressant. | Låg, men underhåll av en lång lista. | **Rekommenderas inte nu.** Prova först mot HTTP/2 hemifrån. |
| 11 | **Platt vy på mobil:** rita om i bitar eller använd mindre canvas. | Mätt: 3,3 s och en 2,45 s lång uppgift på skolmobil. | Medel. | Rör beslut #390. |

Prioriterad ordning att börja: **1, 2, 5, 3, 4**, därefter besluten 6, 7, 8.

## Beslutsfrågor till DasKrokodil (med rekommendation)

1. **Får cache-strategin ändras till versionsmappar (åtgärd 6)?** Rekommendation: ja, men först efter att vi har mätt effekten på riktig HTTP/2 från en skoldator. Gör annars bara åtgärd 5 (säker).
2. **Får three.js hämtas som `three.module.min.js` (samma version) och på sikt självhostas, och typsnitten självhostas (åtgärd 3 och 7)?** Rekommendation: ja till min-filen nu, ja till självhosting när integritetsgranskningens förslag är avgjorda.
3. **Får jordtexturen vara 2048 på svagare enheter, bortsett från Platt vy (åtgärd 4)?** Rekommendation: ja efter provning av skärpan på en riktig Chromebook och en iPad. Ange vilken gräns för "svag" som ska användas.
4. **Får `platser.json` få ett förberäknat fält för händelser per plats (åtgärd 1)?** Rekommendation: börja med kodfiltret (ingen datamodelländring); gör förberäknade data bara om det inte räcker.
5. **Är minifiering i `dist/` acceptabel (åtgärd 8)?** Rekommendation: nej tills vidare; vinsten är liten jämfört med åtgärd 2, 3 och 6.
6. **Vilken enhet och vilket nät ska vara målet?** Rekommendation: skolmobil/Chromebook på 10–20 Mbit/s delat nät. Räkneexempel (beräknat): 30 elever som öppnar sidan samtidigt hämtar 30 × 3,1 MB = 93 MB. På 100 Mbit/s tar det cirka 7 s, på 50 Mbit/s 15 s och på 20 Mbit/s 37 s för alla. Då är byte före första bilden det viktigaste måttet.

## Det som inte mättes

- **Riktig hårdvara:** ingen GPU. Bildfrekvens, texturuppladdning och GPU-minne är inte mätta på riktig Chromebook, iPad eller mobil. Beräknat GPU-minne (89 MB dator, 22 MB mobil) bygger på texturstorlekar.
- **HTTP/2 och HTTP/3 mot Cloudflare:** mätningarna gick via en HTTP/1.1-proxy. Verklig påverkan av 146 små filer och av omkontrollerna är därför osäker. Rekommenderat nästa steg: samma mätning från ett vanligt hemmanät eller med WebPageTest/Lighthouse mot produktionen.
- **Svenskt nät och edge-latens:** mätt från en molncontainer. Cloudflares svarstid (TTFB) från Sverige är inte mätt.
- **Riktig strypning av hela flödet:** flödena (tur, lektion, Platt vy, Visste du?) mättes bara på dator och skolmobil, inte med 3G eller Chromebook-profil. Lektionen fick en körning per profil, inte tre.
- **Lokal körning för svagt nät** (3G) gjordes inte (okomprimerat ≈ 190 s per laddning).
- **Fler lager och bildlager** (nattljus, Ortelius 1,5 MB, terräng, istidskartor, religionslagret), **jämför två tider**, **geologiskt läge** och **språkfiler** (en, de, es, fr) mättes inte. De hämtar mer data men är inte vägen in på startsidan.
- **Minne över tid** (läckor vid lång uppspelning) och batteri mättes inte.
- **Tillgänglighets- och stabilitetsmått:** CLS, INP och Lighthouse-poäng togs inte fram.
- **Bildernas storlek och format** granskades bara för de som hämtas vid start (två händelsebilder på 128–137 KB, webp). De cirka 3 000 händelsebilderna i `images/events/` genomgicks inte.
- **Versionsskillnad:** produktionen är 6.8.0 och `main` är 6.8.1-dev; en sida kan ha ändrats mellan dem.

## Filer i den här mappen

> Bara `rapport.md` är incheckad. Skripten, experimenten och rådatan (cirka 16 MB) låg i granskarens arbetsmapp och är inte med i repot.

- `rapport.md` (den här)
- `mat.js`, `flows.js`, `analys.py`, `tabeller.py`, `profil.js`, `profil-sok.js`, `sok.js`, `probe-mobil*.js`, `prov.js`, `kor-prod.sh`, `kor-lokal.sh`
- `experiment/` (server med Brotli, varianterna `base`, `mp`, `lean`, `tex`)
- `rådata/` (en JSON per profil och körning, flödesresultat, CPU-profiler, svarsrubriker, skärmbilder)
