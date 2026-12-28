# 2026-12-28: jordens läge för alla besökare i version 8 (#4659)

**DasKrokodil (#4659, 2026-12-24), "Ja till 397":** jordens läge med Pangea och kontinenternas rörelse ska visas för alla besökare i version 8 (epiken #397).

**DasKrokodil (2026-12-28), ordagrant:** "Gör enligt rekommendationerna. Jag kommer inte testa på telefonen innan så kör på". Det gällde tillsynens rekommendationer, bland dem påslaget #4659 och rekommendation 3 i #5209: "Låt rekonstruktionen följa samma flagga som jordens läge när provläget tas bort, så att besökaren aldrig ser dagens kust med årtal från andra tider." (Mätningen i telefon, #1521, föll bort av hans ord samma dag: "Jag gör ingen mätning i telefonen så den issuen kan stängas.")

**Tolkning (byggsessionens, inte DasKrokodils ord):** hans "kör på" är ja till påslaget utan eget telefonprov, när rättningarna ur granskningen (#5206–#5208, #5260) är ihopslagna. Det är inte ja till något utöver det: ingen ny PBDB-data, ingen release.

## Vad som ändrades
- `GEOLOGIC_ENABLED` i `js/state.js` är `true`. Adressen läser och skriver `d` och `ma` (en länk med `#d=geologic&ma=100` öppnas i jordens läge), lägesväxlaren "Människans historia / Jordens historia" ligger i huvudet, tidsreglaget i tidsraden, kartskivorna (#51), tiden i miljoner år och turen om Pangea (#1520) finns för alla, i dev- och produktionsbygget.
- **Ingången:** på nya sidan är det en rad i Meny, "Jordens historia" (samma rad som mobilprovet 2026-12-28 punkt 3 bad om; den trycker på växlarens knapp så att adressen och Bakåt går som med växlaren). Växlaren Människans/Jordens historia i huvudet göms i människans läge på nya sidan, så att startbilden håller sig till högst 9 kontroller (k1), och syns i jordens läge för att ta tillbaka. På gamla sidan (`?vy=dagens`) står växlaren synlig som förut.
- **Sidan börjar fortfarande i människans läge.** Första gången besökaren väljer Jordens historia öppnas det vid 250 miljoner år (Pangea), i nivån Fanerozoikum och med lugn fart; kameran vrids över landmassan och hela klotet ryms över reglaget. Går man tillbaka återställs zoomen. En länk med vy i adressen gäller före starten.
- **Provläget `?prova=jorden` är borttaget.** En gammal länk ger varken fel eller provmärkning och stänger inte av de andra proven (`AVVECKLADE` i `js/prova.js`; `tests/provlage.test.mjs`). Raden i Meny laddar inte längre om sidan med `?prova=jorden`; den öppnar läget direkt.
- **Rekonstruktionen följer samma flagga** (`earthMap: GEOLOGIC_ENABLED` i `js/main.js`, #5209 punkt 3): i jordens läge ritas alltid den forntida kartan eller, för tid före kartorna, dagens kust med en märkning som säger det. Dagens kust visas aldrig med årtal från andra tider utan märkning. Genvägen `?geologi=1&ma=66` visar nu samma rekonstruktion som resten.
- Gränssnittet i jordens läge är det som provades som `?prova=jorden` (låg panel, Om kartan med översiktsraden och märkningen; i Mer-raden på telefon). `?geologi=1` är kvar som genväg och ger samma gränssnitt.
- **Gammal sida:** `?vy=dagens` fungerar som förut (provat i dev- och produktionsbygget); den har samma ingång till jordens läge.

## Det som inte ändrats (med flit)
- **PBDB (#52):** licensen för Paleobiology Database är inte kontrollerad, så ingen PBDB-data visas för besökare. De tre dinosaurieturerna (Dinosaurernas tid, Fjäderdinosaurierna, Rekordjättarna, med figurer och nedslaget) bygger på PBDB-spann och visas därför bara i dev med det nya provläget `?prova=dinosaurier` (`PBDB_TOURS` och `visibleTours` i `js/geologic-preview.js`). För alla finns turerna Pangea och Bergskedjorna (inga PBDB-källor). `data/jordens/` läses inte av appen. När licensen är kontrollerad och DasKrokodil sagt ja tas `PBDB_TOURS` bort ur filtret.
- **#5209 punkt 1–2** (åk 4–6 och koppling till NO/Lgr22) görs senare och rörs inte här.
- Andra provlägen, datamodell, kategorier och beroenden är orörda. Ingen ny gränssnittstext behövdes (alla texter fanns redan på fem språk).
- Fyndpunkter och fakta ur granskningen som inte rättats (Dickinsonia/Hallucigenia, åldersfloden, missförstånd) ligger kvar i #5206–#5208 och #5209.

## Publicering
**Ingen release görs av den här ändringen.** Den slås ihop till `main` (dev). Produktionen på historiagloben.se får jordens läge först när DasKrokodil själv godkänner och slår ihop release-pull requesten main → production. Stänga av igen: sätt `GEOLOGIC_ENABLED = false` i `js/state.js` (adressen och växlaren försvinner då, som före den här ändringen; testerna i `tests/geologic-preview.test.mjs` och `tests/url-state.test.mjs` visar vad som hänger på flaggan).

## Test
`node --test 'tests/*.test.mjs'`, webbläsarkontrollerna "jordens läge: …" i `tests/webblasare.mjs` (dator och mobil), `tests/jobb.json` och `node scripts/kontrolltackning.mjs`. Dev- och produktionsbygget kontrollerade i Chromium på 400 och 1280 px: jordens läge syns och fungerar, inga konsolfel, ingen sidled scroll. Skärmbilder: `docs/storstadning/fas5/granskning/jordens-lage-for-alla-*.png`.
