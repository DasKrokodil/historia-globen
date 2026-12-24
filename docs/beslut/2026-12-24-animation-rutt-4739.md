# Animationer på globen: rutt med figur och Atlantkabeln 1858 (#4739)

**Datum:** 2026-12-24 · **Del av:** #4739 · Bygger vidare på [ramverket](2026-12-24-animationer-ramverk-4739.md), inom DasKrokodils ja till animationerna ("Bygg dessa", "Alla sex"). Fälten nedan är nya och valfria; DasKrokodil bedömer dem tillsammans med animationen i provläget.

## Beslut
1. **Scenen `rutt`** visar en eller flera figurer som följer var sin väg, med linjen efter sig. Kameran visar det som är ritat hittills. Allt som skiljer en rutt från en annan ligger i data.
2. **Nya valfria fält:** `hour` i `steps[]` (`data/moments.json`) samt `start`, `figures` och `places` i `data/animationer/<händelse>.json`. Kolumnerna är `figure`, `hour`, `lat`, `lon` och vid behov `signal`. Fälten beskrivs i [datamodell.md](../datamodell.md).
3. **Mellan två belagda lägen** går figuren i jämn fart längs storcirkeln, och `caption` säger det.
4. **Klockan** visar datum i stället för klockslag när rutten tar flera dygn.
5. **Atlantkabeln 1858 ritas från mitten och utåt.** Kabeln lades inte från Irland till Newfoundland: Agamemnon och Niagara skarvade ihop var sin halva mitt på Atlanten den 29 juli och gick åt var sitt håll.

## Varför
Källan ger få exakta lägen men säkra datum. Jämn fart mellan dem stämmer med dagboken: The Times lägesuppgifter för Agamemnon, dag för dag klockan 12, ligger inom 30 sjömil från den ritade figuren. Störst är skillnaden de två första dygnen, 26 och 28 sjömil: först stannade fartyget för att laga kabeln, sedan fick det hård motvind (prov i `tests/animationer.test.mjs`).

## Osäkert
Källorna anger olika datum för när kabeln tystnade. Animationen använder den 1 september, det sista meddelandet som är antecknat enligt Henry M. Field. Wikipedia skriver "tre veckor" och september, och artikeln om Sunnyside den 20 oktober.
