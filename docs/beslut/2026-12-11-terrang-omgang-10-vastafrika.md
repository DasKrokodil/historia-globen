# Terrängbotten: omgång 10, Senegal, Ghana, Kamerun och Mauretanien (2026-12-11, del av #3018)

Uppföljning av [omgång 9](2026-12-11-terrang-storre-lander-omgang-9-3356.md). DasKrokodil svarade 2026-12-11 "ta Senegal, Ghana, Kamerun och Mauretanien": fyra nya länder från Västafrika och Sahel (landskort i #3355, #3330) som får platsens karta men saknade skiva. Samma regler som tidigare: marginal 0,5, bildstorlek högst 1600 px, källan Natural Earth Shaded Relief SR_HR 2.0.0 och `ne_10m_land` (public domain), raden `terrang`, avslagen från början och märkt "Terräng i dag" och "Relief i dag", högst en kartbotten åt gången.

## Beslut

**Omgång 10: Senegal, Ghana, Kamerun och Mauretanien.** Noten på raden är uppdaterad på fem språk, och provet över alla skivor visar att varje skiva väljs för sitt eget land. Niger och Tchad (som också kom med #3355) och Mali får globflyget i stället för platsens karta (landets ruta är över 15 grader) och behöver ingen skiva.

## Storlek och minne (omgång 10)

| Land | Stor | Avkodad | Liten | Avkodad | Bildpunkter per grad |
|---|---|---|---|---|---|
| Senegal | 566 kB, 1600 × 1340 | 8,2 MiB | 212 kB | 2,0 MiB | 130 |
| Ghana | 614 kB, 1362 × 1600 | 8,3 MiB | 227 kB | 2,1 MiB | 125 |
| Kamerun | 980 kB, 1344 × 1600 | 8,2 MiB | 306 kB | 2,1 MiB | 70 |
| Mauretanien | 818 kB, 1600 × 1564 | 9,5 MiB | 246 kB | 2,4 MiB | 62 |

**Mauretaniens skiva är den största hittills (9,5 MiB, pilotens största var 8,7 MiB).** Landet är nästan kvadratiskt, så 1600 × 1564 bildpunkter ger mer minne än de bredare skivorna. Bara en skiva laddas åt gången, och i smal skärm (telefon) laddas den lilla bilden (2,4 MiB). Senegals och Ghanas bilder är cirka två gånger uppskalade från källan (130 och 125 bildpunkter per grad mot källans 60), vilket ger onödigt stora filer; en minskning till 1200 px skulle halvera minnet utan synlig skillnad, men samma tak (1600 px) gäller alla skivor och jag har inte ändrat det utan ok.

## Berör

#3018, `data/bildlager.json`, `images/karta/terrang-{senegal,ghana,kamerun,mauretanien}*.webp`, `tests/grund-skivor.test.mjs`, `docs/datamodell.md`, `data/oversattning.json`.
