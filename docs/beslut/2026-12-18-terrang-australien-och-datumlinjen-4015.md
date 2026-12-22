# Terräng och skog för Australien, och ramar nära datumlinjen (#4015)

Beslutat: DasKrokodil 2026-12-18 (i chatten, "Australien ja med villkor", se [beslutet för #3669](2026-12-18-terrang-skog-stora-lander-3669.md)). Det här är villkoret.

- **Ram ur en egen ruta.** `tools/terrang.py` räknar Australiens ram ur fastlandet och Tasmanien (`RUTA`, 112,9–153,7° Ö, 43,7–10,0° S) med marginalen 0,08 i stället för ur hela gränsen, som också har Macquarieön (54,7° S) och Torres sund. Ramen blev 47° × 39° i stället för 94° × 89°: skivan `terrang-australien` har 25 px/grad (förut 13) och 24 % synlig yta (förut 12 %). Skivan ligger i raderna "terrang" och "skog" i `data/bildlager.json` som `terrang-australien` (282 kB, liten variant 140 kB) och `skog-australien` (234 kB).
- **Datumlinjen.** `ram()` klipper nu ramen vid ±180° när platsens egen ruta ligger inom ±180° (en ö nära linjen). Skivan får då en kant vid datumlinjen i stället för att hoppas över; det som ligger bortom linjen finns inte med. Platser som själva korsar linjen (Aotearoa, USA) räknas som stora och får globflyget, som förut. `--kvar` och `tools/skog_skiva.py` följer med, eftersom de läser ramen ur terrängskivans rad.
- **Provet** `tests/grund-skivor.test.mjs` kräver att skivan täcker hela platsens ruta; för Australien godtas i stället att den täcker fastlandet och Tasmanien helt och minst 75 % av hela gränsen (Macquarieön ligger utanför, avsiktligt).
- **Kanada väntar** som förut.

Källor och licenser är oförändrade: Natural Earth Shaded Relief (public domain) och ESA WorldCover 2021 (CC BY 4.0).
