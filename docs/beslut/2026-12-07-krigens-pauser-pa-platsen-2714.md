# Krigens `top` och `major` tar inte över platsens pauser (#2714)

**Datum:** 2026-12-07. **Beslutat av:** DasKrokodil 2026-12-05 (kommentar i #2714: "platsens pauser ska inte tas över av krigens `top`/`major`"). **Genomfört av:** Claude Code (Sonnet high).

## Problemet
`top` och `major` är satta för krigets egen vy. Fokus på en plats pausar vid platsens händelser med `top` eller `major` (`themeStops`), så krigens markeringar kom med som platsens pauser: Kina hade 5 och Indien 7 krigspauser av 9.

## Beslut
`placeStops` i `js/theme-stops.js` släpper igenom högst tre krig bland platsens markerade pauser (`WAR_STOPS_MAX`). Har platsen fler väljs de tre starkast markerade: `top` och `major` före bara `top` före bara `major`, därefter tidigast. Platsens övriga pauser rörs inte.

Orört: markeringarna i datan, krigets egen vy, kartan, tidslinjen och året som styr (arkitekturregel 3), små landskap (pausar vid alla, #2453), glesa platser (alla händelser, under tolv) och platser med högst tre krig (Sverige, Skåne). Reserven när ingen händelse är markerad påverkas inte.

## Mätt före och efter (pauser i Fokus på platsen, krig inom parentes)
| Plats | Före | Efter |
|---|---|---|
| Kina | 9 (5) | 7 (3) |
| Indien | 9 (7) | 5 (3) |
| Mexiko | 9 (8) | 4 (3) |
| USA | 9 (7) | 5 (3) |
| Frankrike | 9 (5) | 7 (3) |
| Land utan krigstopp (till exempel Grönland, Jämtland, Uppland, 23 platser) | oförändrat | oförändrat |

Totalt ändras 13 av 79 platser.

## Avvägning
- Att helt stryka krigen gav för få pauser (Sydafrika och Nigeria 0, Mexiko 1). Ett tak på tre behåller de viktigaste krigen men lämnar plats åt platsens egen historia.
- Att bara släppa `top` räckte inte för Indien, där de flesta krig också har `major`.
- Följd: platser vars egna `major` är få (Mexiko, Peru) får färre pauser. Fler egna markeringar är en dataändring (historikern), inte en del av det här.

## Prov
`tests/viktiga-platser.test.mjs`: ingen plats har fler än tre krigspauser; Kina och Indien har minst fyra pauser, platsens egna kvar och exakt tre krig; ordningen vid tak; omarkerade händelser och små landskap rörs inte. Skånes och Sveriges godkända listor är oförändrade.
