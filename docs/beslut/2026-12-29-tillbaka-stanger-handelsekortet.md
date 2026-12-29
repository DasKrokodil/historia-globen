# Tillbaka stänger händelsekortet först (#5346)

**Datum:** 2026-12-29

**Beslut:** DasKrokodil svarade ja i byggsessionen 2026-12-29 på rekommendationen i #5346.

- Ett öppet händelsekort räknas som en yta som Tillbaka stänger. Första Tillbaka stänger kortet utan att byta vy.
- Nästa Tillbaka går till föregående vy i sin helhet: år, karta och ämne. En vy utan valda kategorier i adressen betyder alla kategorier.
- Byter vyn adress medan en yta är öppen (till exempel när ett sökval hoppar till ett annat år) tar den nya vyn markeringens plats och markeringen läggs ovanpå igen.

**Ändrar:** [2026-12-27-tillbaka-stanger-ytan.md](2026-12-27-tillbaka-stanger-ytan.md): händelsekortet har nu en markering (platskortet har det fortfarande inte), och ett vybyte gör inte längre markeringen borta. Under en tur eller lektion är det som förut: varje steg är en egen post.

**Kod:** `js/controllers/back.js` (`replace`), `js/controllers/address.js`, `js/main.js` (`event-card`).
