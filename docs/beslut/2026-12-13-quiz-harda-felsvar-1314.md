# Quizet: svårare felsvar i samtidighetsfrågorna (steg 1 i #1314)

**Datum:** 2026-12-13 (DasKrokodil i #1314, 2026-11-14: "Följ rekommendationerna"; #1311 är klart, så quizet följer redan samma definition av samtidigt)

## Beslut
1. Felsvaren i "Vad hände samtidigt?" väljs bland de säkert felaktiga svaren (samma regler som förut: synligt, precision ≥ 7, spann ≤ 50 år, minst 200 år från både A och B, inte i samma fun fact eller krig) med **likhet först**: samma världsdel och samma kategori som A eller B. Den högsta likhet som minst två svar har avgör vilka som kommer ifråga.
2. Bland dem ligger de som är närmast i tid först (steg om 300 år), och de sex närmaste blandas så att samma fråga inte alltid får samma svar. `MIN_GAP` på 200 år ändras inte: ett felsvar kan aldrig vara samtidigt, hur likt det än är.
3. Världsdelen räknas av anroparen med `region()` ur `js/model.js` och skickas in till `js/quiz-rules.js`, som därmed fortfarande saknar importer från webbläsaren och prövas i node.
4. Inga nya fakta och ingen ny data: bara urvalet av felsvar ändras.
5. **Utanför det här steget** (egna issues): "Sant eller myt?" med sanna påståenden (hälften, bara ur `data/missuppfattningar.json` och källkontrollerade händelser) och frågetypen "ordna i tid" (tre eller fyra händelser i rätt ordning).

## Varför
Felsvar som ligger minst 200 år bort och oftast i en annan världsdel och kategori gick att utesluta på namnet. Likare felsvar gör att besökaren måste veta något om tiden.

## Berör
`js/quiz-rules.js` (`hardness`, `pickWrong`), `js/ui/quiz.js`, `tests/quiz.test.mjs`, `docs/arkitektur.md`, #1314.
