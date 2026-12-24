# Provläget Rymden: rymdobjekt som rör sig ovanför klotet (#60)

**Datum:** 2026-12-23
**Ändrat 2026-12-24:** banorna är standard och går långsammare, se [2026-12-24](2026-12-24-rymdobjekt-standard-4670.md).
**Status:** på prov på dev (`?prova=rymden`), beställt i spår N7 (#4497). Av som standard och aldrig i produktion. Bygger på [2026-12-17](2026-12-17-schematiska-banor-60.md) och [2026-12-19](2026-12-19-banlagret-3742.md), som gäller oförändrat för lagret Banor runt jorden.

## Beslut
1. **3D-objekt ovanpå klotet**, som markörer, bågar och skeppen i `?prova=figurer` (arkitekturbeslut 4). Kartbilden, lagerbilden och Platt karta ändras inte. Inget nytt klot och ingen ny renderingsväg.
2. **Samma data och samma kurva** som banlagret. Ett objekt syns från uppsändningsåret till slutåret. Lutningen formar banan, och omloppstiden styr farten objekten emellan (en minut i verkligheten är 0,35 sekunder på skärmen). Alla ligger lika högt, för att höjden inte ska se skalenlig ut. Raden under årtalet säger "Schematiska banor, inte verkliga positioner eller höjder".
3. **Nytt valfritt fält `event`** i `data/rymd-banor.json`: händelsen om uppsändningen, som öppnas från objektets skylt. Det är den koppling som beslutet 2026-12-19 (punkt 3) lämnade till ett eget steg. `scripts/validate-site.py` kontrollerar att händelsen finns.
4. **Webb ritas fortfarande aldrig** (`card-only`). Den står i banlagrets teckenförklaring.
5. **Rörelsen går att stanna:** knappen Stanna banorna, Lugn rörelse och `prefers-reduced-motion`. En skylt som man pekar på eller har fokus på håller banorna stilla, så att den går att trycka på.

## Varför
DasKrokodil bad 2026-11-03 om objekt som snurrar runt jorden från uppsändningen till slutet, med klick till faktarutan. Banlagret visar banorna stilla på kartan; det här provar rörelsen och klicket innan något blir standard.

## Berör
`js/rymden.js` (ny), `js/orbit-track.js` (`orbitPoint`), `js/main.js`, `data/rymd-banor.json`, `schemas/rymd-banor.schema.json`, `scripts/validate-site.py`, `data/ui/*.json`.
