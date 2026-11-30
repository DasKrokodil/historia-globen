# Förstudie om startvyn (#2559)

DasKrokodil godkände den 30 november 2026 att frågorna om första besöket först utreds på en sida, med UX- och lärarperspektiv. [Beslutet finns i issuet](https://github.com/DasKrokodil/historia-globen/issues/2559#issuecomment-7277926312).

[Förstudien](../ux-review/2026-11-30-startvy-forstudie-2559.md) rekommenderar kortet med dess egna markörer, befintligt startår 1325, en kort rad i stället för en välkomstmodal och ingen automatisk bläddring. **DasKrokodil bekräftade alla tre rekommendationerna den 30 november 2026** i pull requesten för förstudien ([startåret 1325](https://github.com/DasKrokodil/historia-globen/pull/2579#issuecomment-7280767949) och [alla tre](https://github.com/DasKrokodil/historia-globen/pull/2579#issuecomment-7280777408)):

1. Bara kortet plus dess egna markerade händelser; inga riken, religioner eller fristående översiktsmarkörer från start.
2. Startår 1325 för ett helt nytt besök. Kontrollen mot datan (`data/funfacts.json`) visade att 1324–1328 är de enda åren med fyra fun facts samtidigt. Att läsa startåret ur datan i stället för att hårdkoda det prövas i bygget.
3. En kort rad vid kortet i stället för en välkomstmodal, och ingen automatisk bläddring eller rotation.

Förstudiens villkor för prototypen gäller som de står (företräde, lagring av uttryckliga val, reservlägen, fem språk). Bekräftelsen gäller valen, inte ett färdigt bygge: ingen produktkod har ändrats, och bygget görs som eget issue-arbete efter att förstudien är ihopslagen.
