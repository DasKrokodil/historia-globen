# Madeira räknas som Afrika, och noterna säger "den svenska regeringens hållning"

**Datum:** 2026-12-04

## Beslut
1. **Madeira räknas som Afrika** i `region()` (`js/model.js` och samma indelning i `tools/tackningsrapport.py`). Det följer beslutet 2026-11-06 (geografin går före politiken) och är konsekvent med Kanarieöarna, som redan räknas som Afrika. Azorerna är ett undantag med egen gren till Europa (#1334). Ingen kod ändras; frågan var väckt av geografgranskningen före release 6.6.5 (#2782).
2. **Noter och Om källorna skriver "den svenska regeringens hållning"** i stället för "Sveriges hållning" eller "svensk hållning". Sakinnehållet är oförändrat: nutida omstridda gränser ritas enligt den hållning Sveriges regering har uttalat, med en källa på regeringen.se per fall (beslutet 2026-11-03, `docs/omstridda-granser.md`). Förklaringen i `sources.urval.p2` nämner nu regeringen.se och Utrikesdepartementet. Ändrat i noterna för Spanien, Portugal, Egypten, Indien, Japan och Ukraina, på alla fem språk i samma pull request.

## Varför
DasKrokodil 2026-12-04, på förslag i release-rapporten 6.6.5: "Sveriges hållning" är oklar för läsare i Tyskland, Österrike, Schweiz och Spanien utan svensk förförståelse, och "Sverige" kan läsas som staten i allmänhet. "Den svenska regeringens hållning" säger vems hållning kartan följer.

## Berör
`data/platser.json`, `data/ui/*.json` (`sources.urval.p2`), `docs/omstridda-granser.md` (oförändrad), #2782, release-rapporten `docs/granskningar/release-6-6-5-2026-12-04.md`.
