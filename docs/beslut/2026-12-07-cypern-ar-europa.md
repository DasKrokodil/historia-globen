# Cypern räknas som Europa (2026-12-07)

**Datum:** 2026-12-07. **Beslut (DasKrokodil, i chatten):** "Cypern är Europa."

## Beslut
Hela ön Cypern, även Norra Cypern (fall 5 i [docs/omstridda-granser.md](../omstridda-granser.md)), räknas som **Europa** i `region()`. Landkortet hamnar därmed under Europa i landlistan.

## Ändrar
Geografiregeln i [2026-11-06-varldsdelar-geografi-630.md](2026-11-06-varldsdelar-geografi-630.md): där räknades Cypern som Asien (söder om 35° N). Regeln har nu ett uttryckligt undantag för rutan 34,5–35,75° N och 32,2–34,7° Ö (Natural Earth 1:10m: ön ligger vid 34,55–35,71° N och 32,26–34,60° Ö). Kustorter på Levanten och i Anatolien (Latakia, Beirut, Mersin, Alanya) är kvar i Asien.

## Genomfört i
`region()` i `js/model.js` och dess två kopior i `tools/tackningsrapport.py` och `scripts/validate-site.py` (ett test kontrollerar att de delar in lika), samt `tests/region.test.mjs` och Europalistan i `tests/webblasare.mjs`.

## Följd
Alla händelser på Cypern räknas nu som Europa i täckningsrapporter, filter och elevuppdrag.
