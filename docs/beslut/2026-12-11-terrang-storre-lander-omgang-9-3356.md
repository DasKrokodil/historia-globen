# Terrängbotten: större länder, omgång 9 (2026-12-11, del av #3356, #3018)

Uppföljning av [omgång 8](2026-12-11-terrang-storre-lander-omgang-8-3356.md). Samma beslut gäller utan ändring: marginal 0,5, bildstorlek högst 1600 px, källan Natural Earth Shaded Relief SR_HR 2.0.0 och `ne_10m_land` (public domain), raden `terrang`, avslagen från början och märkt "Terräng i dag" och "Relief i dag", högst en kartbotten åt gången.

## Beslut

**Omgång 9: Sverige och Montenegro.** Montenegro ingick i rekommendationen i #3356 (berg, relief syns) men låg under verktygets nedre gräns på 5 grader, så den gjordes med `--plats montenegro`. Malta, Luxemburg och Kosovo får ingen egen skiva (beslutet 2026-12-09). Noten på raden är uppdaterad på fem språk, och provet över alla skivor visar att varje skiva väljs för sitt eget land. Med den här omgången är #3356 klart.

## Storlek och minne (omgång 9)

| Land | Stor | Avkodad | Liten | Avkodad | Bildpunkter per grad |
|---|---|---|---|---|---|
| Sverige | 581 kB, 1600 × 1034 | 6,3 MiB | 156 kB | 1,6 MiB | 38 |
| Montenegro | 177 kB, 753 × 601 | 1,7 MiB | – | – | 180 |

Sverige har den lägsta upplösningen (38 bildpunkter per grad, ramen är 42 grader bred), så reliefen är mjuk: bergskedjan vid norska gränsen syns, enskilda dalar inte.

## Följd för landskapen

Alla landskap i `data/platser.json` är svenska. Ett landskap som ingen närmare skiva täcker får nu Sveriges skiva (provat med Härjedalen; andra norrländska landskap kan i stället få Norges eller Finlands skiva om deras mitt ligger närmare) och ritas med samma mjuka relief förstorad till landskapets skala. Provet i webbläsaren visar en tydlig men grov relief. Skåne, Småland och de andra sydliga landskapen använder redan Danmarks skiva (mitten närmast, beslutet i #3342), och Öland har sin egen. Landskapens egen, finare terräng väntar fortfarande på bättre höjddata (beslutet 2026-12-09); märket "Relief i dag" och märkningen i platsens ruta gäller även där.

## Berör

#3356, #3018, `data/bildlager.json`, `images/karta/terrang-{sverige,montenegro}*.webp`, `tests/grund-skivor.test.mjs`, `docs/datamodell.md`, `data/oversattning.json`.
