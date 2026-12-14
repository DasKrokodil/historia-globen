# Wikidatas århundraden (precision 7): förslaget godkänt (#2983)

**Datum:** 2026-12-11 (DasKrokodil: "Ja till förslaget om precision 7, lägg in Mogadishu"). Ersätter statusen "förslag" i [2026-12-11-precision-7-capitalpoint-2983.md](2026-12-11-precision-7-capitalpoint-2983.md); innehållet där gäller oförändrat.

## Beslut
1. Wikidatas precision 7 läses strikt, som Wikidata själv gör ([Help:Dates](https://www.wikidata.org/wiki/Help:Dates)): värdet Y är århundrade N = ⌊(Y − 1) / 100⌋ + 1.
2. I `capitalPoint` blir `founded` = 100 · (N − 1) + 1 och `dissolved` = 100 · N − 1, med `precision: 7` och `edtf` med X efter sajtens århundraden.
3. Ett värde som slutar på 00 jämförs med Wikidatas beskrivning eller Wikipedia; skiljer källorna sig står det öppet i `note`, och nivån stannar på `source-checked`.

Första staten enligt regeln är Sultanatet Mogadishu (Q861784): Wikidata `+0901` och `+1600` blir 901–1599, `edtf` `"09XX/15XX"`, "900-talet–1500-talet". Engelska Wikipedia anger 900-talet till 1500-talet (stämmer), svenska Wikipedia 900-talet till 1600-talet; det står i statens `note`.

## Varför
Sajten och Wikidata räknar århundraden olika; regeln ger samma århundrade i båda ändarna utan ändrad kod.

## Berör
`data/empires/index.json`, `tools/riken.py`, `js/capital-point.js`, #2983, #2931, #2930.
