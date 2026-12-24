# Uppskjutning som ögonblick, på prov (#454)

**Datum:** 2026-12-23
**Ändrat 2026-12-24 (#4670):** DasKrokodil gillade raketen. Den är standard, valet Rymdobjekt i rörelse i Lager döljer den (ringen finns kvar), och `gagarin-vostok-1` är en sjunde uppskjutning med `from: sputnik`, eftersom händelsens egen plats är landningen. Se [2026-12-24](2026-12-24-rymdobjekt-standard-4670.md).
**Status:** på prov på dev (`?prova=rymden`), beställt i spår N7 (#4497). Bygger på [2026-12-03](2026-12-03-ogonblick-pulse.md), som gäller oförändrat för besökare.

## Beslut
1. **Ny typ `launch` i `data/moments.json`**, som bara läses i provläget. Den är väg 2 i #454 (ett ljusspår från uppskjutningsplatsen). En händelse får ha högst ett ögonblick per typ, så `apollo-11` behåller sin `pulse`.
2. **Sex händelser som redan finns** och vars plats är uppskjutningsplatsen: Sputnik 1, Apollo 11, STS-1, Shenzhou 5, Chandrayaan-1 och James Webb. Inga nya fakta.
3. **Ringen på kartan spelas som förut; raketen är ett 3D-objekt ovanpå klotet** (arkitekturbeslut 4). Platt karta visar bara ringen.
4. **Raketen är en enkel form byggd i koden och märks som illustration.** Färdvägen är densamma för alla och säger inget om den verkliga.
5. **Inget startar av sig självt.** Lugn rörelse och `prefers-reduced-motion` visar bara den stilla markeringen.

6. **I smal skärm fälls faktarutan ned** när raketen startar, på samma sätt som med Visa på globen. Annars täcker den uppskjutningsplatsen.

## Inte med
Typerna `reveal` och `portrait`, arkivfilm, ljud och AI-klipp. Arkivfilm behöver licens per fil och nedladdning hemifrån.

## Berör
`js/uppskjutning.js` (ny), `js/main.js`, `data/moments.json`, `schemas/moments.schema.json`, `scripts/validate-site.py`, `data/ui/*.json`.
