# Datum i årsfältet: punkt och snedstreck (#4612)

**Datum:** 2026-12-24

## Beslut
Årsfältet tar emot `14.07.1789` (dag, månad, år) på alla språk och `14/07/1789` på franska och spanska. Engelska, svenska och tyska får inget snedstreck, utan får en förklaring som visar formatet att skriva. Engelska visar `1776-07-04`. Exempeltexten är kort nog att rymmas i fältet på alla fem språk. DasKrokodil sa ja till rekommendationen 2026-12-24.

## Varför
En tysk testperson skrev `14.07.1789` och fick ett fel. `07/04/1776` betyder olika dagar i Storbritannien och USA, så det gissar vi inte på.

## Berör
`parseYearInput` i `js/model.js` (även provläget "Ditt år"), `data/ui/*.json`, #4103.
