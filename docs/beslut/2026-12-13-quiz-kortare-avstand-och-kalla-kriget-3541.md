# Quiz: kortare avstånd per fråga och fem frågor om kalla kriget (#3541)

**Datum:** 2026-12-13 (DasKrokodil: "ja enligt rekommendation i 3541")

## Beslut
1. En post i `data/quiz.json` av sorten `first` eller `order` får ha fältet `minGap`, ett heltal 2–49, som ersätter standardavståndet 50 år (`MIN_ORDER_GAP`) för just den frågan. Utan `minGap`, eller med ett ogiltigt värde, gäller 50 år som förut (`gapOf` i `js/quiz-rules.js`). Standarden ändras inte.
2. En fråga med `minGap` under 50 ger ingen fråga om någon av dess händelser har ett ungefärligt årtal (`~`, `?` eller grövre precision än år): ett osäkert årtal bär inte en ordning på några få år. Dagsprecision och årsprecision duger.
3. `minGap` får aldrig vara större än det faktiska minsta avståndet mellan två grannar i frågan; det kontrolleras i `tests/quiz.test.mjs` (kalla kriget) och av `scripts/validate-site.py` (värdets form och sort).
4. Fem nya frågor om kalla kriget 1948–1991, alla ur redan källkontrollerade händelser och med årtal som räknas fram ur dem (inga årtal står i quizdatan): `first-nato-warszawapakten` (1949 och 1955), `first-korea-sputnik` (1950 och 1957), `ordna-kk-berlin-kuba` (Berlinblockaden, Warszawapakten, Kubakrisen, Berlinmurens fall), `ordna-kk-kriser` (Koreakriget, Ungernrevolten, Pragvåren, Saigons fall) och `ordna-kk-slutet` (INF-avtalet 1987, Berlinmurens fall 1989, Sovjetunionens upplösning 1991, med `minGap` 2).
5. Frågorna hör inte till lektionen; quizet är gemensamt och drar frågor ur hela `quiz.json`.

## Varför
Ordna i tid och Vad kom först kräver minst 50 år mellan händelserna, och kalla kriget rymmer bara 41 år (beslutet 2026-12-13 om #3541 lämnade quizfrågorna därför osäkra). Regeln om 50 år finns för att ordningen inte ska hänga på osäkra årtal; den hålls kvar där den behövs.

## Berör
`js/quiz-rules.js`, `scripts/validate-site.py`, `data/quiz.json`, `tests/quiz.test.mjs`, `docs/datamodell.md`, `docs/arkitektur.md`, #3541, #3539, #1314.
