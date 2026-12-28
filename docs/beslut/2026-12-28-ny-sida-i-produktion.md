# 2026-12-28: den nya sidan gäller även i produktionsbygget av main (#4572)

**DasKrokodil (#4572, 2026-12-27), ordagrant:** "Nej, jag menar att jag vill att det ska se ut så som vi har bestämt att sidan ska se ut framöver. Att den nya sidan helt enkelt." Och tidigare: "Ja, jag menar att vi ska gå tillbaka, att vi inte ska ha ett sånt provläge utan att allt ska ligga så som vi bestämde att det ska se ut."

**DasKrokodil (#4572, 2026-12-28), "Ja till de två frågorna".** Fråga 1 var: ska den nya sidan gälla även i produktionsbygget av main, som egen pull request med beslutsfil, utan att något publiceras förrän han själv slår ihop releasen. Svaret var ja.

**Tolkning (byggsessionens, inte DasKrokodils ord):** "den nya sidan" är samma sida som i dev (k1, ämnesvyn), med samma standardval: väsen, musik och relief av vid start; figurer och animationer som scener i faktarutan.

## Problemet
Produktionsbygget (`PROVLAGE = false`) gav den gamla sidan med de fem uppflyttade områdena på ("Spela animationen: 1325", "Visa listan över väsen", Händelser-växeln, "Börja här"-lappen), eftersom `nyaSidan()` krävde `PROVLAGE`. En release hade publicerat det.

## Vad som ändrades
- `js/prova-uppflyttat.js`: **en** ny växel, `AMNEN_I_PRODUKTION` (nu `true`). `js/prova.js` (`nyaSidan`) ger nya sidan i produktion när den är `true` (och `AMNEN_STANDARD` är `true`).
- **Stäng av:** sätt `AMNEN_I_PRODUKTION = false;` i `js/prova-uppflyttat.js` och släpp igen. Ingen annan ändring behövs; produktionen beter sig då som före den här ändringen.
- **Gamla läget finns kvar** med `?vy=dagens`, även i produktion. Inget raderat.
- **Övriga provlägen är fortfarande av i produktion.** `PROVLAGE` är `false` där, så `?prova=` läses inte alls och ändrar ingenting (`?prova=amnen`, `?prova=gissa` osv. gör ingenting; `?prova=av` är en del av provläget och gör inget i produktion, vägen tillbaka är `?vy=dagens`).
- `scripts/provlage.py kontrollera` (via `validate-site.py`) kräver exakt en rad `export const AMNEN_I_PRODUKTION = true|false;` och att `js/prova-uppflyttat.js` bara exporterar de kända namnen. En ny växel, eller ett provläge som smygs in, stoppas med tydligt felmeddelande. Kontrollen mot `PROVLAGE = true` i produktion är oförändrad.
- Tester: `tests/provlage.test.mjs`.

## Publicering
**Inget publiceras av den här ändringen.** Den slås ihop till `main` (förhandsversionen på dev). historiagloben.se ändras först när DasKrokodil själv slår ihop release-pull requesten från `main` till `production`. Vill han inte släppa den nya sidan än: sätt växeln till `false` före releasen.
