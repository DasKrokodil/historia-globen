# Raden "Länder och landskap här" hopfälld, Följ öppnar platsrutan, `platsruta` och `lander` släpps (#5409)

**Datum:** 2026-12-29. **Beslutat av:** DasKrokodil ("Ja, gör enligt rekommendationen i #5409"). **Ändrar:** #1954 alternativ C och beslutet [2026-12-24](2026-12-24-trycket-visar-en-ruta-4767.md) (provlägena släpps).

## Beslut
1. **Raden är hopfälld som standard.** En liten knapp "Länder och landskap här (3)" fäller ut knapparna vid tryck. Inget läge lagras, och ett drag på kartan viker ihop raden igen.
2. **"Följ X" startar inte Följ.** Knappen öppnar platsrutan från #4767 (med "Öppna …" och kryss) för mitten av vyn. Året, kameran och vyn ändras inte av ett feltryck. Escape eller kryss ger fokus tillbaka till knappen.
3. **`lander` släpps för alla:** knappen Länder i menyn Visa är den fasta ingången till listan med länder och landskap.
4. **`platsruta` släpps för alla:** ett tryck på konturen ger en fråga (rutan) i stället för att följa platsen. Enter på globen eller kartan ger samma ruta.

Båda lägena står nu i `UPPFLYTTADE` (`js/prova-uppflyttat.js`) och i `UPP_GODKANDA` (`scripts/provlage.py`), som de fem tidigare uppflyttade områdena. `?prova=platsruta,lander` fungerar fortfarande men behövs inte.

Hjälptexterna `help.s4t`, `help.s4k` och skärmläsartexterna `globe.label` och `flat.label` säger nu att trycket och Enter visar en ruta, inte att platsen öppnas.

## Kvar
Reservvägarna är oförändrade: Sök och följ → Länder och landskap, Enter på globen, tryck på konturen. Att ta bort raden helt avgörs först när besökarna har provat. Utseendet (överlapp med rubrikfältet, diskretare knapp) rättas i #5408.

## Berör
`js/ui/places-here.js`, `js/controllers/places.js`, `js/platsruta.js`, `js/prova-uppflyttat.js`, `scripts/provlage.py`, `css/style.css`, `data/ui/*.json`, `index.html`.
