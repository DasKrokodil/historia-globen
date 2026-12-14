# Händelse och linje länkar till varandra, linjenamn och inga handelslinjer före sin start (#3463)

**Datum:** 2026-12-12

## Beslut
DasKrokodil beslutade i #3460 (tabellen i "Rekommendation till DasKrokodil", rad 8) att göra det som UX-genomgången föreslog, med svaret **nej** på handelslinjer före sin start. Etapp 1 i #3463 gör fem saker:

- **Länkarna:** händelsens kort får knappen "Visa linjen på kartan" för varje linje som pekar på händelsen via `route.event`. Knappen slår på linjelagret och linjens kategori om de är av, flyttar året till närmaste år då linjen ritas, flyger till linjens mitt och öppnar linjens ruta. Linjens ruta hade redan "Läs mer om …" till händelsen; den är kvar.
- **Namnet:** den valda linjen visar sitt namn vid linjens mitt på globen och i Platt vy. Vald är linjen med öppen ruta, annars linjen under musen, annars resan i Fokus. Namnet är bara en visning (`aria-hidden`); rutan har namnet för skärmläsare.
- **Kortet och fokusraden:** linjens ruta slutar ovanför tidslinjen, fokusraden och pausraden (samma lösning som för panelerna i #3418; lagerordningen är oförändrad), hamnar inte under faktarutan och täcker aldrig linjens namn.
- **Handelslinjer före sin start:** en handelslinje (`kind: trade`) ritas aldrig före sin första etapps start, hur långt tidsfönstret framåt är. Händelser får fortfarande visas före sin start ("om 7 år"). Efter slutet ligger linjen kvar lika länge som händelserna, som förut.
- **Mobil:** när en linje väljs riktas kameran mot linjens mitt. Rutan ligger då längst ner, klotet lyfts (i Platt vy kortas rutan) så att mitten ligger fritt ovanför.

Bonus: klick och hovring på en linje räknas i skärmpixlar (10 px med mus, 14 px med finger) i stället för 1,5 grader, så att träffytan är lika stor vid alla zoomnivåer och på mobil; den närmaste linjen väljs när flera ligger inom träffytan.

## Inget nytt
Ingen ny datamodell, inga nya beroenden och ingen ändrad arkitektur: `route.event` finns sedan tidigare, och den nya koden ligger i `js/controllers/linjer.js`. Nya texter (`detail.showRoute`, `detail.showRouteLabel`) finns på alla fem språken.

## Berör
#3460, #3463, #3418, `js/layers/lines.js`, `js/ui/routepop.js`, `js/controllers/linjer.js`.
