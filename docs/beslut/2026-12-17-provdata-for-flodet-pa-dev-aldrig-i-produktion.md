# Provdata för flödet publiceras på dev, aldrig i produktion (#3868)

**Datum:** 2026-12-17
**Status:** beslutat av DasKrokodil i chatten 2026-12-16 ("bygg och tryck in i en PR och så får jag testa när det ligger på dev"). Pull requesten väntar på hans ihopslagning.

## Beslut
Provdatan för flödesmotorn (`tests/fixtures/flodesprov.json`, syntetiska värden märkta PROVDATA) kopieras till `dist/data/prov/flodesprov.json` **bara** i bygget för dev (`main`), så att `?flodesprov=1` fungerar på dev.historiagloben.se och telefonmätningen i #399 kan göras där. Produktion får aldrig filen.

- **Dev eller produktion:** `scripts/flodesprov.py kopiera` (anropas av `scripts/build-site.sh`) kopierar filen när Cloudflares `CF_PAGES_BRANCH` är `main`, eller när `INKLUDERA_FLODESPROV=1` är satt (lokalt och i CI). När `CF_PAGES_BRANCH` är `production` kopieras den aldrig, och bygget avbryts om växeln ändå är satt.
- **Kontroll:** `scripts/validate-site.py` kör `scripts/flodesprov.py kontrollera`. Ett bygge underkänns om filen finns utan att bygget är för dev, om den inte är märkt `"provdata": true` (schema `historia-globen/flodesprov@1`, noten börjar med PROVDATA) eller om `data/prov/` innehåller något annat.
- **Källpolicyn ändras inte.** Inga påhittade siffror ligger i `data/` i repot; filen ligger i `tests/fixtures/` och visas bara med parametern. Teckenförklaringen säger öppet att siffrorna är påhittade. Ingen länk, ingen text och inget i Om källorna pekar dit.
- Inga ändringar i Cloudflares inställningar behövs: `CF_PAGES_BRANCH` sätts av Cloudflare.

## Varför
DasKrokodil kan inte nå en lokal server från sin telefon. Det ger ett säkert sätt att mäta flödesmotorn (bildfrekvens, värme, batteri) på en riktig telefon utan att provdata kan hamna på historiagloben.se.

## Att kontrollera efter ihopslagning
Att dev.historiagloben.se ligger bakom Cloudflare Access är inte dokumenterat i repot ([DEPLOYMENT.md](../DEPLOYMENT.md), öppna frågor). Provdatan är påhittad och märkt som sådan, så en öppen dev är ingen källpolicyfråga, men DasKrokodil bör kontrollera Access.

## Berör
`scripts/flodesprov.py`, `scripts/build-site.sh`, `scripts/validate-site.py`, `js/controllers/flow.js`, `tests/flodesprov-bygge.test.mjs`, `docs/flodesmotor.md`, `docs/DEPLOYMENT.md`; #3868, #399.
