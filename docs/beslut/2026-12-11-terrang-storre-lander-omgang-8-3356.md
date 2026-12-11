# Terrängbotten: större länder, omgång 8 (2026-12-11, del av #3356, #3018)

Uppföljning av [omgång 7](2026-12-11-terrang-storre-lander-omgang-7-3356.md). Samma beslut gäller utan ändring: marginal 0,5, bildstorlek högst 1600 px, källan Natural Earth Shaded Relief SR_HR 2.0.0 och `ne_10m_land` (public domain), raden `terrang`, avslagen från början och märkt "Terräng i dag" och "Relief i dag", högst en kartbotten åt gången.

## Beslut

**Omgång 8: Frankrike, Storbritannien, Etiopien, Finland och Ukraina.** Noten på raden är uppdaterad på fem språk. Provet över alla skivor visar att varje skiva väljs för sitt eget land.

## Storlek och minne (omgång 8)

| Land | Stor | Avkodad | Liten | Avkodad | Bildpunkter per grad |
|---|---|---|---|---|---|
| Frankrike | 659 kB, 1600 × 1096 | 6,7 MiB | 183 kB | 1,7 MiB | 56 |
| Storbritannien | 410 kB, 1600 × 1195 | 7,3 MiB | 114 kB | 1,8 MiB | 55 |
| Etiopien | 902 kB, 1600 × 1398 | 8,5 MiB | 265 kB | 2,1 MiB | 53 |
| Finland | 557 kB, 1600 × 934 | 5,7 MiB | 154 kB | 1,4 MiB | 46 |
| Ukraina | 784 kB, 1600 × 885 | 5,4 MiB | 215 kB | 1,3 MiB | 44 |

Alla under pilotens 8,7 MiB. Från och med den här omgången ligger skivorna under källans egna 60 bildpunkter per grad (44–56), så de är något mjukare än i tidigare omgångar, som beslutet i #3356 förutsåg för Finland, Ukraina och Sverige. Finland är provat i webbläsare på dator och mobil och reliefen är tydlig; de skarpaste detaljerna (enskilda dalar) syns inte, men bergsmassiven gör det.

## Återstår

Omgång 9: Sverige och Montenegro (Sverige 38 bildpunkter per grad, lägst). Senegal, Ghana, Kamerun och Mauretanien väntar på DasKrokodils ok.

## Berör

#3356, #3018, `data/bildlager.json`, `images/karta/terrang-{frankrike,storbritannien,etiopien,finland,ukraina}*.webp`, `tests/grund-skivor.test.mjs`, `docs/datamodell.md`, `data/oversattning.json`.
