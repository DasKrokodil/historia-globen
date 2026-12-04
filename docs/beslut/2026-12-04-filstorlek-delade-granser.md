# Filstorlek för delade gränser: tak för totalen per region (2026-12-04)

**Beslut (DasKrokodil, 2026-12-04, på Claude Codes rekommendation).** Det tidigare målet på cirka 20 % större filer per berörd rikesfil (#1765) gäller inte längre. I stället gäller:

1. **Tak för totalen:** en region med delade gränser får öka `data/empires/` med högst **5 %** sammanlagt. Mäts före och efter i pull requesten.
2. **Enskilda filer får växa mer**, eftersom grannar som förenklas tillsammans delar kantpunkter. Steg 3 (Polen–Litauen–Ryssland, #2835): berörda filer +49 %, hela `data/empires/` +2,3 %.
3. **Ingen tolerans per region införs nu.** Frågan tas upp först när en region överskrider taket. Toleransen för regionen `ryssland-sibirien` förblir 0,15, eftersom högre värden bryter Köpenhamnsproven (#1524).
4. **Ryska imperiet och datumgränsen** (perioden 1778–1782) lämnas som eget steg i #1765: perioden ska delas vid 180° i verktyget innan imperiet kan ingå i en region. Tills dess står det kvarvarande överlappet öppet i faktarutan.
5. **Nästa region** är Tyskland och grannarna, med samma mätning före och efter.

Gäller steg 2 och framåt av [delade gränser](2026-11-26-delade-granser-steg-2.md) (pilot: [2026-11-20](2026-11-20-delade-granser-pilot-1765.md)).
