# Avlägsna öar räknas men styr inte platskartans ram (#4574)

**Datum:** 2026-12-24

## Beslut
Platser får ett valfritt fält `boundary.frameExclude`, rutor [väst, syd, öst, nord] som `boundary.exclude`. Öarna i rutorna ligger kvar i gränsen, så deras händelser räknas i landskortet, men platskartans ram bortser från dem. Fältet används för Aldabra (Seychellerna) och Bikini (Marshallöarna), och gränserna för de två hämtas ur Natural Earth 1:10m (samma källa och licens som förut). DasKrokodil sa ja till rekommendationen 2026-12-24.

## Varför
Med öarna i ramen hade Seychellernas karta gått från 0,6° till 20° bredd, så att huvudön blivit en prick och terrängbilden fyra gånger grövre.

## Berör
`js/place-geo.js`, `tools/dela_platser.py`, `tools/ortnamn.py`, `tools/terrang.py`, `tools/platser_gransar.py`, `data/platser.json`, #4574.
