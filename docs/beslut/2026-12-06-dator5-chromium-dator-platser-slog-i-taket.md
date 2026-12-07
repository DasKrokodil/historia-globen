# Chromium, dator: `plats` delas och får ett jobb till, `dator5`

**Datum:** 2026-12-06

## Beslut

Flytta åtta kontroller (cirka 5 minuters testtid) från jobbet `plats` till ett nytt jobb, `dator5`, så att Chromium körs i sexton jobb i stället för femton. Ändringen görs bara i `tests/jobb.json` (`utan` i `plats` och en ny post). Kontroller, kontrollnamn och tidsgränser (25 minuter i Chromium, 45 i Firefox och WebKit) är oförändrade. Ingen kontroll tas bort eller hoppas över: `node scripts/kontrolltackning.mjs` ger OK, varje kontroll i exakt ett jobb per bredd.

## Varför

"Öppna sidan i Chromium, dator, platser och förhistoriens reglage" avbröts av tidsgränsen på 25 minuter i körning 47670516322 och, efter en omkörning, två gånger i körning 47689113046 (båda försöken, teststeg cirka 19 minuter och kontrollerna inte klara). Tidigare körningar tog 18–22 minuter. Jobbet hade växt av kontrollerna för regionvy och platsens karta, och en långsammare körare räckte för att passera gränsen. Se [beslutet om `mobil4`](2026-12-06-mobil4-chromium-mobil-slog-i-taket.md) för samma mönster.

## Flyttade kontroller (tid i sekunder, körning 47666635528)

| Kontroll | s |
|---|---|
| platskortets flagga och vapen laddas med bildtext (#1160, #1619) | 82 |
| regionvyn på globen: listan och markörerna hör ihop … (#1644) | 44 |
| Länder och landskap: urvalsraden står överst … (#1261, #1947) | 38 |
| uppspelning och hopp i förhistoriens segment (#1090) | 36 |
| regionvyn: Lämna platsens karta och Escape … (#1641, #1864) | 35 |
| platsens adress: med tidsintervall i adressen och i historiken (#1162, #755) | 24 |
| regionvyn på globen: Visa i regionvy flyger in … (#1644) | 23 |
| regionvyns markörer: Skåne och Danmark får numrerade markörer … (#1642) | 22 |

Summa 304 s. Beräknat teststeg efter flytten: cirka 10 minuter i `plats` och cirka 5 i `dator5` i medianen, högst cirka 14 respektive 7 på en långsam körare. Det är beräknat, och första CI-körningen efter ihopslagningen avgör.

## Berör

`tests/jobb.json`, [publiceringsdokumentet](../DEPLOYMENT.md). Firefox och WebKit får också sexton jobb per motor på release-PR:en.
