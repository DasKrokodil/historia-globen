# Kartnot för områden utan känd gräns (#4493)

**Datum:** 2026-12-23
**Beslutat av:** DasKrokodil, som sa ja till en kartnot (2026-12-23, #4456). Ordalydelse och villkor är valda av Claude Code (dagkörningen, spår S9).
**Gäller:** `js/map-gap-note.js`, `js/controllers/render.js`, `js/controllers/labels.js`, `index.html`, `css/style.css`, `data/ui/`.

## Beslut

1. **En rad text under årtalet, ingen ruta:** "Tom yta är ofta källbrist, inte tomt land" (alla fem språken). Den räknas inte mot regeln om rutor ([2026-12-21](2026-12-21-rutor-menyer-ikoner.md)), är vanlig text som skärmläsare läser och går inte att trycka på.
2. **När den visas:** rikeslagret är på, året är mellan 3000 f.Kr. och 1879 och besökaren följer ingenting (ingen Fokus, inget tidsintervall). Före 3000 f.Kr. fanns det inga stater, så där vore förklaringen missvisande. Från omkring 1880 täcker kolonialgränserna och dagens stater det mesta ([faktabalansen, G6](../granskningar/2026-12-21-faktabalans/geograf.md)).
3. **Dold** i tur, lektion, duk, regionvy, jämförelse, jordens läge och låg liggande skärm, där sidhuvudet behöver platsen.
4. **Inga gränser ritas.** Noten är bara en upplysning. Villkoret är en tumregel på år, inte en mätning av ytan per år; vill man ha en mer exakt regel får det bli ett eget issue.
