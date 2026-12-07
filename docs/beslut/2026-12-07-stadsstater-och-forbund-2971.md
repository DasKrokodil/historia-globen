# Stadsstater och förbund byggs som `areaKind: city-states` (#2971)

Datum: 2026-12-07. Beslutsfattare: DasKrokodil ("Gör som rekommenderat" i #2971, samma dag). Del av #1300 (milstolpen 6.7.1).

## Beslut

1. **Ja**: stadsstater och förbund byggs som `areaKind: city-states` (beslutet 2026-11-16) med faktaruta enligt beslutet 2026-11-13, punkt 6: gränsen är forskarnas modellerade utbredning, inte en känd statsgräns; hur länge det varade; var källorna är oense.
2. **Ett förbund är en grupp.** Ingen yta ritas om den redan täcks av en befintlig grupp samma år: ytorna klipps mot den med `minus`; överlapp som blir kvar på kartan (den befintliga gruppens förenklade gräns) redovisas öppet i faktarutan (Om kartan).
3. **Steg 1 och 2 i samma pull request**, eftersom ja redan var givet: inventeringen står i [docs/granskningar/riken-stadsstater-och-forbund-2026-12-07.md](../granskningar/riken-stadsstater-och-forbund-2026-12-07.md).

## Byggt

Sex grupper (högst åtta): Aitoliska förbundet, Achaiska förbundet, Peloponnesiska förbundet, Andra atenska förbundet, Malla och Vajji. Alla `source-checked`, fem språk, Cliopatria v0.2.1 via `tools/riken.py`, inga handritade gränser. Små ytor förenklas med 0,05 grader (som övriga små ytor).

## Inte byggt

- **Italian City-States** (91–88 f.Kr.): etiketten och dess Wikipedia- och Wikidata-länk gäller "Italian city-states" i bred mening (medeltidens stadsstater), inte bundsförvantskriget. Att polygonen är upprorsstaten är en slutsats av läge och år, inte något källan säger. Frågan om upprorsstaten ("Italia", med huvudstad i Corfinium) som egen post med egen källa är öppen.
- **Sikh Confederacy** (1762–1806) och **Federal League** (1814–1819) är stater, inte stadsstater; de föreslås som vanliga grupper i en egen omgång (issue).

## Följder

- 4 nya grupper under "Stater och områden" (se #2973), plus Malla och Vajji; de har ingen flagga, medalj eller huvudstad (areaKind).
- Nya källor i `data/sources.json`: sex Wikidata- och sex Wikipedia-poster (CC0 respektive CC BY-SA 4.0), ingen kopierad text.
- Tyska namn efter Wikidatas etiketter (Aitolischer Bund, Achaiischer Bund, Peloponnesischer Bund); Andra atenska förbundet saknar tysk Wikidata-etikett och har en egen beskrivning (Zweiter Athenischer Bund).
