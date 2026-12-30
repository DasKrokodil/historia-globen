# Tillbaka stänger först det öppna kortet, sedan går den till förra vyn i sin helhet (#5346)

**Datum:** 2026-12-29

**Hans svar (ordagrant, i tråden, noterat i #5346):** "Gör som rekommenderat i bägge". **Min tolkning:** ja till rekommendationen i #5346.

**Beslut:** Är platskortet eller faktarutan öppen stänger första Tillbaka kortet och vyn står kvar. Nästa Tillbaka går till föregående vy i sin helhet: år, karta och ämne ("Alla ämnen" om inget ämne var valt då). Det gäller också ett kort som vyn öppnade själv, till exempel när en plats börjar följas.

**Ändrar:** [2026-12-27-tillbaka-stanger-ytan.md](2026-12-27-tillbaka-stanger-ytan.md), som lämnade platskortet utanför. Ytorna (dialog, meny, popover) går som förut och före kortet.

**Kod:** kort anmäls med `card: true` i `js/surfaces.js`. `js/controllers/back.js` stänger kortet när Tillbaka har landat på posten före och lägger vyn överst igen (`keepView` i `js/controllers/address.js`). Kortet får en egen markeringspost bara på sidans första post, så att Tillbaka inte lämnar sidan. Posterna numreras, så att Framåt inte tas för Tillbaka. En vy utan `k=` återställer alla kategorier, så att ämnesknappen stämmer.

**Test:** `tests/back.test.mjs`, webbläsarkontrollerna "Tillbaka stänger först det öppna kortet …" (#5346), #5273 och #1162.
