# Följ plats: Spela rullar i tempo och säger det i förväg (2026-12-20, #4181)

Beslut av DasKrokodil 2026-12-20 ("ja", svar i tråden på användargranskningen, S-24, del av #4103). Bygger på #3557 och #1474.

## Beslut

- Spela i Följ plats rullar fram i tempo (1,8 sekunder) till nästa händelse och stannar där, i stället för att hoppa. Första Spela rullar fram till platsens första händelse, också när den ligger före året som följningen började på (rullningen går då bakåt i tiden). Stoppet visas när rullningen är klar.
- Före start står en rad i 14 px över knapparna: "Spela rullar fram till varje händelse och stannar där." (`focus.playHint`). Den försvinner när första stoppet har visats.
- Pausen väntar fortfarande på Fortsätt (beslut 2026-12-13, #3563 gäller).
- Himlen-temat och andra teman behåller sitt beteende (kort övergång, hopp mellan händelser). Lugn rörelse och reducerad rörelse hoppar direkt som förut.

## Lämnat till senare

Ring runt pausens plats på kartan och ett enda ord "Sluta följa" för att lämna läget (i dag heter utgången "Tillbaka till hela tiden", i platskortet "Sluta följa platsen" och i platsens karta "Sluta följa {plats}"). Båda rör många tester och flera ytor och ryms inte utan större omskrivning.
