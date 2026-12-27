# Tillbaka stänger Samtidigt-panelen i smal skärm (storstädning, #5099, del av #4572)

**Datum:** 2026-12-28

**Beslutat på delegerat ok:** DasKrokodil valde k1 och mellanreleasen 2026-12-26 (ordagrant i #4572, kommentar 8103901669: "Ja, förbered PRen och kör spåren samt med de föreslagna valen med förval."). Beslutet följer [2026-12-27-tillbaka-stanger-ytan.md](2026-12-27-tillbaka-stanger-ytan.md), som lämnade Samtidigt-panelen utanför ("De följer i en egen pull request").

**Beslut:** Samtidigt-panelen räknas som en yta som Tillbaka stänger, men bara i smal skärm (max 760 px), där den öppnas med en knapp och täcker vyn. I bred skärm står panelen öppen från start bredvid kartan och får ingen post i historiken, som förut. Platskortet (gruppen `kort`) är oförändrat.

**Kod:** ytor kan anmälas med `backable` (en funktion) i `js/surfaces.js`; `escapable()` och `closeTop()` räknar dem, Escape rör dem inte (panelen har egen Escape-hantering). `js/main.js` anmäler panelen med `backable: () => narrow.matches`.

**Test:** `tests/back.test.mjs` och webbläsarkontrollen "Standardvyn (#5099): Tillbaka stänger sidopanelen och ångrar inte året". Adressformatet och versionsräknaren är oförändrade.
