# Jordens läge i adressen och i förhandsvisningen (#3778)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); följer [adressbeslutet 2026-12-18](2026-12-18-adressfaltet-domain-och-ma-3777.md) och [skalposten](2026-12-18-jordens-skalpost-3778.md). Ändrar inget för besökare: `GEOLOGIC_ENABLED` är fortfarande `false`.

**Datum:** 2026-12-19 · **Del av:** #3778, #1516, #397

## Vad som ändras
1. **Flaggan `?geologi=1` bor i `js/state.js`** (`geologicPreview`, `geologicAllowed`). `geologicAllowed()` är sann när `GEOLOGIC_ENABLED` är på eller förhandsvisningen är begärd. `controllers/address.js` läser `d` och `ma` bara då; utan flaggan öppnas en länk med `d` som förut.
2. **`apply()` i `controllers/address.js` hanterar domänen.** En länk med `#d=geologic&ma=252` anropar `store.setDomain('geologic', { ma })` och rör inget annat i människans läge (år, fokus, intervall). En länk i människans läge när sidan står i jordens läge byter först tillbaka (`setDomain('human')`, som avslutar tur, lektion, fokus och intervall enligt lägeskontraktet).
3. **Förhandsvisningen behåller adressens tid.** `mountGeologicPreview` sätter `?ma=` bara när adressen inte redan har satt domänen. Reglaget (`#geo-slider`) och klassen `geo-preview` på `body` följer domänen: Bakåt till en länk i människans läge döljer reglaget och visar människans tidsreglage, Framåt visar jordens igen.
4. **Adressen skrivs i jordens läge** som `#d=geologic&ma=…&c=…&l=…` (utan `y`), vilket `encodeHash` redan gjorde sedan #3777.

## Prov
`tests/geologic-preview.test.mjs` (flaggan, `geologicAllowed`) och webbläsarkontrollen "jordens läge: förhandsvisningen …" i `tests/webblasare.mjs` (länk med `d=geologic&ma=100`, stegknapp skriver `ma=110` utan `y`, en `#y=1500`-länk döljer reglaget, Bakåt visar det igen).

## Inte med här
Kartbilderna per kartsteg (#51, kustskivorna ligger inte i repot) och avstängningarna per funktion (#3779).
