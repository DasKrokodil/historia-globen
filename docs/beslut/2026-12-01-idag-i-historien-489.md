# Prototyp för Idag i historien (#489)

**Datum:** 2026-12-01

## Beslut
Issuets order om en liten prototyp genomförs som en hopfällbar del i Hjälp. Dagens lokala kalenderdatum matchas mot säkra startdatum med dagsprecision i befintliga synliga händelser. Träffarna sorteras efter år; utan träffar döljs delen, enligt issuets alternativ.

## Varför
Placeringen återanvänder Hjälp och datumlistans befintliga utseende. Ett långt intervall blir inte en årsdag varje dag. Inga nya historiska uppgifter behövs. Ett valt resultat pausar uppspelningen, går till startåret och öppnar faktarutan. Delen används inte när tiden är låst av ett annat flöde.

## Berör
#489, `js/date-events.js`, `js/ui/help.js`, `js/main.js`, `index.html` och språkfilerna. Datumurvalet testas tillsammans med befintliga datumvyer.
