# k5-nykomlingar-a: Nykomlingstest med två personor (400x800, touch)

Metod: två agenter som spelar personor, egen webbläsarkontext och rensad lagring för varje, bara skärmen (skärmbild, synlig text, DOM-etiketter), ingen kod eller dokument i repot. Skript: `skript-k5-nykomlingar-a/`. Stegloggar: `bevis/k5a-steg-p1.log`, `bevis/k5a-steg-p2.log`. Skärmbilder: `bevis/k5a-p1-*.png`, `bevis/k5a-p2-*.png`. Tider är skriptklocka (ca 301 s för persona A inklusive mina väntetider), inte mänsklig tid. Rörelse och bildfrekvens kan inte bedömas i programvaru-GL i molnet.

## Persona A: 11-åring, åk 5 (55 tryck)

| Uppgift | Utfall | Tryck |
|---|---|---|
| 1 Hastings + källa | Hittade via Meny > Visa > Sök, sökträff hoppar direkt till 1066. Källan fanns i en hopfälld rad: "Battle of Hastings – Wikipedia, Wikidata Q83224" | 9 till kortet, 10 till källan |
| 2 Gå till 1066 | Gratis via sökträffen | 0 |
| 3 Spela upp | 1066 till 1210 på ca 6 s, ok | 1 (+1 paus) |
| 4 Se krigen | Svårt. Lager "Makt och gränser" gav religionslegend, inte krig. Löste via Sök > Krig > Mongolernas erövringar (Följ-läge) | ca 17 (+4 att lämna Följ) |
| 5 Tur | Vikingatiden och världen samtidigt (åk 4-6), 9 steg, kort text. Bra | 6 |
| 6 Språk | Provade menyn, stannade på svenska | 2 |
| 7 Om/Källor | Kunde inte förklara vad sajten är | 4 |
| 8 Fritt | Visste du?-kort med bild, "cirka 570 år isär" | 5 |

Tänkta citat: "Nintendo! Kul." "Var är sökrutan?" (efter 4 tryck). "Var är krigen? Jag ser bara Indien." "Det där Q-numret, vad är det?" "Om projektet är för vuxna."

Betyg (1-5): förstå 2, lust 4, förtroende 4 ("det står källkontrollerad och två källor"), komma tillbaka 3.

## Persona B: 15-åring (ca 30 handlingar)

| Uppgift | Utfall |
|---|---|
| 1 Hastings | Via årtalsruta (1066), "Händelser av" på, två svep, tre klustertryck: ca 12 beröringar till kortet. Källraden hopfälld; länken "Källor" gav hela registret |
| 2 1066 | 3 tryck (penna, fält, Gå). Globen tom tills "Händelser" slogs på |
| 3 Spela | Stannade av sig själv två gånger (Visste du?-autopaus), banderoll stämde inte med kortet |
| 4 Krig | Via lektionstur Andra världskriget (4 tryck) |
| 5 Tur | 14 steg, tog 2 steg, lämnade |
| 6 Engelska | 2 tryck, byter direkt |
| 7 Om | Samma text på engelska, förklarar inte vad sajten är |
| 8 Fritt | Meanwhile-lista, mosade +100 till 2026 utan fel |

Tänkta citat: "1066 och... inget? Är det trasigt?" "Den stannar hela tiden, jag ville bara se det rulla." "Det är en skolsak."

Betyg (1-5): förstå 3, lust 2, förtroende 3, komma tillbaka 2.

## Fynd i rangordning (17 st, se JSON för bevis)

1. Sajten säger aldrig vad den är (Om, Källor).
2. Ingen väg till "krigen på kartan" (ca 17 tryck, lagret ljuger om krigsområden).
3. Sök gömd tre nivåer ned utan ikon.
4. Globen börjar tom: "Händelser av" läses som status.
5. Lagerval tar tyst bort Visste du?-kortet och hexagonerna.
6. Religionslegenden tar halva skärmen.
7. Följ-läge: kort täcker kartan, kamera fel, "Lämna Följ" missade.
8. Misstänkt genomtryck: stäng-knappen i Turer aktiverade "Följ Libyen" (orsak gissad).
9. Uppspelningen autopausar, banderoll stämmer inte med kortet.
10. Textremsa över kartan klippt i båda ändar, etiketter kapas.
11. Engelska: blandade svenska aria-etiketter (uppmätt).
12. Små tryckytor (16-24 px).
13. Källraden hopfälld, länken "Källor" leder fel.
14. Detaljkort ligger kvar med fel tid under uppspelning.
15. Turlistan mest för åk 7-9 och uppåt.
16. Sökrutan minns gammal sökning.
17. Genomskinliga läspaneler.

## Vad som fungerade (uppmätt/sett)

- Ingen sidoscroll på 400 px (scrollWidth 400 = innerWidth), inga konsolfel, minsta text 12 px.
- Sökträff hoppar till rätt år och öppnar kortet; klusterzoom leder till Hastings på 3 tryck.
- Touch-svep på globen fungerar; språkbyte tar ca 2 s; turerna (Vikingatiden, WW2) har kort text, tydlig steglist och bra slutskärm; Visste du?-korten med bild och "år isär" är det mest lustfyllda.
