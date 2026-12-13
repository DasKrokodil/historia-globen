# Quizet: frågetypen "Ordna i tid" (steg 2 i #1314, issue #3539)

**Datum:** 2026-12-13 (DasKrokodil i #1314, 2026-11-14: "Följ rekommendationerna"; "Gör de nya issues som skapats" 2026-12-13)

## Beslut
1. En fjärde frågesort i quizet: tre eller fyra händelser som ska läggas i tidsordning, äldst först. Posterna ligger i `data/quiz.json` med `kind: "order"` och innehåller bara händelsernas id; ordningen räknas fram ur händelsernas starter i `js/quiz-rules.js` (`orderQuestion`), så att inga årtal skrivs två gånger (beslutet 2026-11-12, Källpolicy punkt 5).
2. Minst 50 år mellan två grannar i ordningen (som `MIN_ORDER_GAP` i "Vad kom först?"), bara synliga händelser, och knapparna står aldrig redan i rätt ordning från början.
3. Besökaren trycker på händelserna i tidsordning; varje tryck sätter ett nummer på knappen, ett tryck på en vald händelse tar bort den och de som valdes efter den (ingen ny knapp), och facit kommer när alla är valda: rätt ordning med årtal och händelsernas källor. Frågan räknas i poängen och går att använda med tangentbord (knapparna har `aria-pressed`).
4. Turordningen i `turnKind` är en period om sex: samtidighet, Sant eller myt, tid, samtidighet, Ordna i tid, Sant eller myt. Sant eller myt är därmed fortfarande var tredje fråga (beslutet 2026-11-12), och saknas frågor av en sort blir det en samtidighetsfråga.
5. Idén kommer ur benchmarken Wikitrivia; vi lånar frågetypen, inte innehållet. Inga nya fakta: postens händelser är befintliga, källkontrollerade händelser (åtta poster i första omgången).
6. Gränssnittstexter (`quiz.order*`) på fem språk, artigt tilltal i de, es och fr som resten av quizet.

## Berör
`data/quiz.json`, `js/quiz-rules.js`, `js/ui/quiz.js`, `css/style.css`, `data/ui/*.json`, `scripts/validate-site.py`, `tests/quiz.test.mjs`, `tests/webblasare.mjs`, `docs/arkitektur.md`, #3539, #1314.
