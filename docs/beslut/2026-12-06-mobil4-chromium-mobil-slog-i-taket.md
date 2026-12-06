# Chromium, mobil får ett jobb till: `mobil4`

**Datum:** 2026-12-06

## Beslut

Flytta 24 kontroller (cirka 10 minuters testtid) i två steg från jobbet `mobil` till ett nytt jobb, `mobil4`, så att Chromium körs i femton jobb i stället för fjorton. Ändringen görs bara i `tests/jobb.json` (`utan` i `mobil` och en ny post). Kontroller, kontrollnamn och tidsgränser (25 minuter i Chromium, 45 i Firefox och WebKit) är oförändrade. Ingen kontroll tas bort eller hoppas över: `node scripts/kontrolltackning.mjs` ger OK, varje kontroll i exakt ett jobb per bredd.

## Varför

"Öppna sidan i Chromium, mobil" avbröts av tidsgränsen på 25 minuter i nio av de senaste tolv körningarna den 2026-12-06 (en lyckades på 23 minuter, en föll på 24). Teststeget i den lyckade körningen (47646365342) var 20,9 minuter fördelat på 191 kontroller. Målet är cirka 15 minuter, se [beslutet 2026-11-25](2026-11-25-ci-jobben-fordelas-2168.md). Jobbet hade växt av de nya kontrollerna för platsens karta, landskap och regionvy.

## Flyttade kontroller (tid i sekunder, körning 47646365342)

| Kontroll | s |
|---|---|
| faktarutan: röstuppläsning följer valt språk … (#2661) | 50 |
| Rikets yta öppnar kort på globen och i Platt karta (#2574) | 46 |
| länder mellan 5 och 15 grader … får platsens karta | 42 |
| platskortets händelselista: stängt förval … (#2552) | 41 |
| Nytt på sidan: fem språk, tom logg och återförsök (#553) | 37 |
| landskap öppnar platsens karta av sig själva … | 35 |
| gles platsuppspelning stegar mellan händelser (#2554) | 29 |
| platsens karta: tidsraden följer kartans år … (#2695) | 28 |
| Sök och följ: varje flik har ett eget namn … (#2281) | 26 |
| Öland öppnar platsens karta … | 26 |

Summa 360 s. Beräknat teststeg efter flytten: cirka 15 minuter i `mobil` och cirka 6 i `mobil4`. Det är beräknat, och första CI-körningen efter ihopslagningen avgör.

## Andra steget (samma dag)

Den första flytten (tio kontroller) räckte inte: i körning 47666635528 tog `mobil` ändå 23 minuter (teststeg 19,6 minuter, 181 kontroller) på en långsammare körare, två minuter från gränsen, medan `mobil4` tog 7 minuter. Ytterligare 14 kontroller flyttades till `mobil4` (de som tog 16–29 s var i den körningen, cirka 4,6 minuter): lektionens sista steg (#1861), Samtidigt-fliken och kortet (#1713, uppföljning), Samtidigt-kortet (#1311), växlaren (#1959), raden under årtalet (#1134), liggande telefon (#2272), plats- och temakort (#1713, punkt 4), årshopp, ögonblick (#2605), bildlösa händelser, Ortelius 1570 (#2694), pekskärm (#2272), läraren når elev- och lärarbladen (#885) och växlarens Tillbaka-rad (#1959, #997). Beräknat teststeg efter det: cirka 15 minuter i `mobil` och cirka 10 i `mobil4` på en långsam körare. Kontrolltäckningen är OK efter båda stegen.

## Berör

`tests/jobb.json`, [publiceringsdokumentet](../DEPLOYMENT.md). Firefox och WebKit får också femton jobb per motor på release-PR:en.
