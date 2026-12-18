# Kroppskonturer och nutida referens i artjämförelsen (#3725)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationen följdes.

## Bakgrund

DasKrokodil svarade ja på frågorna 2–6 i förstudien för #1877 (se [2026-12-15-forstudie-svar-1877.md](2026-12-15-forstudie-svar-1877.md), punkt 13–18): en kontur per art med mått, schematisk, samma kroppsform för alla, skalad efter spannets mitt, bredvid en nutida referens (vuxna 159/171 cm); mått bara för arter med öppnad källa.

## Vad som byggdes (andra steget, efter PR #4011)

1. **Homo floresiensis:** längd 106 cm och vikt 30 kg ur Smithsonian Human Origins (sidan öppnad 2026-12-18; "estimate from a female skeleton"). Ett skelett, alltså `lo` = `hi` och `n` = 1, visat som "ett skelett · uppskattat" i stället för ett spann. Källan har © Smithsonian och är bara länkad, ingen text kopierad (som övriga Smithsonian-poster).
2. **Referens:** global medellängd för vuxna födda 1996, kvinnor 159 cm och män 171 cm (Our World in Data, CC BY, som återger NCD-RisC 2016; sidan öppnad 2026-12-18). Nytt toppfält `reference` i `data/arter.json` (ändring av datamodellen i enlighet med beslutet; dokumenterad i `docs/datamodell.md`). Konturen ritas vid 165 cm, mitt emellan de två värdena; texten under säger det.
3. **Konturerna:** raden Kroppskontur i tabellen Arter, en schematisk människoform som skalas rakt upp och ned (inga artspecifika proportioner), `aria-hidden`; tabellens text är alternativet. Ingen kontur för arter utan längd.

## Inte gjort

- *Homo naledi* har ingen post i `data/arter.json`; att lägga till en art är ett eget beslut. Måttet (Jungers m.fl. 2016) ligger under "All rights reserved" och används inte.
- Jungers m.fl. 2016 ger 27,5 kg och 1,05 m för LB1 men är inte öppen licens, så Smithsonians siffror används; de skiljer sig (30 kg, 106 cm). Skillnaden är en vanlig osäkerhet i uppskattningar och ska ses i batchgranskningen före release (`forhistoriker`).
- Vikt påverkar inte konturens bredd.
