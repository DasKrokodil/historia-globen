# Terrängbotten: omgång 11, 75 länder i en pull request (2026-12-14, del av #3018, #3021)

Uppföljning av [omgång 10](2026-12-11-terrang-omgang-10-vastafrika.md). DasKrokodil körde `python3 tools/terrang.py --kvar 99 --typ country --push terrang-2` hemifrån 2026-12-14 (grenen `inkommande/terrang-2`, 78 skivor ur Natural Earth Shaded Relief SR_HR 2.0.0 och `ne_10m_land`, public domain). Här läggs de in. Samma regler som tidigare: marginal 0,5, bildstorlek högst 1200 px, raden `terrang`, avslagen från början och märkt "Terräng i dag" och "Relief i dag", högst en kartbotten åt gången.

## Beslut

1. **75 av 78 skivor läggs in, i en pull request.** Beslutet 2026-12-08 säger omgångar om högst fem med mätning. Att göra 15 pull requests i följd (alla ändrar samma rad och samma not) går inte att hinna medan DasKrokodil har tillgång, så mätningen är gjord för alla på en gång (tabellen nedan) och skivorna är oförändrade skivor av samma slag som tidigare. **Avvikelsen från "högst fem" är DasKrokodils att godkänna vid ihopslagningen**; vill han ha den delad kan skivorna tas i omgångar ur samma commit.
2. **Palau, Marshallöarna och Tonga läggs inte in.** Deras skivor är helt (0,0 %, 0,0 % och 0,1 %) genomskinliga: öarna är för små i källans upplösning (en bågminut), så skivan visar inget och skulle bara ta plats. De saknar därför terräng som förut.
3. **Tuvalu byggs inte:** ramen ligger över datumlinjen och delas i två skivor, vilket inte är byggt (`tools/terrang.py` hoppar över den sedan #3623).
4. **Noten på raden är kortare.** Den listade varje land på fem språk; med 75 länder till blir den oläslig och måste underhållas för hand. Den säger nu "just nu för de flesta länder som har platsens karta, för Öland och för de svenska landskapen" på fem språk. Etiketten "Terräng i dag" och märket är oförändrade.
5. **Nästan tomma skivor behålls:** Kap Verde (1,2 %), Vanuatu (1,9 %) och Salomonöarna (1,9 %) har få synliga bildpunkter men visar öarnas relief.

## Storlek och minne

Mätt ur `terrang.json` från uppladdningen: 75 stora bilder och 69 små (länder med längsta sida över 800 bildpunkter har en liten bild för smal skärm).

| | Antal | På disk | Största avkodade (bredd × höjd × 4 byte) |
|---|---|---|---|
| Stora | 75 | cirka 32 MB (före borttagningen av tre tomma skivor) | 5,5 MiB (Liberia, 1192 × 1200) |
| Små | 69 | cirka 16 MB | 2,4 MiB |

Största skivan är under pilotens största (8,7 MiB) och bara en laddas åt gången, så minnestaket är oförändrat. Mappen `images/karta/` växer med cirka 48 MB (36 MB före). **Mätning på riktig telefon** (#3021) är fortfarande inte gjord; den kan inte göras i molnet. Webbläsarprovet `kartbotten i platsens karta` och `tests/grund-skivor.test.mjs` (varje skiva väljs för sitt eget land och täcker hela rutan; inga identiska rutor) passerar.

## Berör

#3018, #3021, `data/bildlager.json`, `images/karta/terrang-*.webp` (75 länder), `tests/grund-skivor.test.mjs`, `data/oversattning.json`, `tools/terrang.py`.
