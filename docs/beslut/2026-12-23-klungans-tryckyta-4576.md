# Klungans tryckyta på tidsreglaget i mobil (#4576)

Beslutat på delegerat ok: DasKrokodil 2026-12-23 (dagkörningen, #4497: ”Kör på med allt i backloggen”); rekommendationen följdes, med avvikelsen nedan.

**Beslut (B):** klungans osynliga tryckyta i smal skärm görs liten och ligger ovanför linjen, så att ett tryck på linjen hoppar till året (#2854). Det går under 44 px (#2272, #4348) för just klungorna. Enskilda romber behåller 44 × 44 px.

**Avvikelse:** rekommendationen var cirka 24 × 24 px. Ytan blev **24 × 18 px**. Mellan växlaren ovanför (slutar 4 px över reglaget, #1959) och linjen (14 px ner) finns 18 px. 24 px skulle kräva att ytan tar av knapparna eller linjen, eller att tidsraden blir 6 px högre och korten ovanför flyttas. Ytan uppfyller alltså inte höjdkravet i WCAG 2.5.8 (24 px).

**Vill man ha 24 px:** gör tidsraden 6 px högre i stående mobil (växlarens marginal 4 → 10 px) och flytta korten lika mycket (`--ff-b`). Det är inte gjort.
