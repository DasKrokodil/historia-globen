# Terräng ur GEBCO: omgång 2, Öland, Gotland, Halland, Småland och Bohuslän (2026-12-11, del av #3019)

Uppföljning av [beslutet om GEBCO för landskap](2026-12-11-terrang-gebco-landskap-3019.md). DasKrokodil svarade "ta nästa" efter att Skåne och Blekinge slagits ihop. Ingen ny källa, regel eller beroende: samma verktyg (`python3 tools/terrang.py --hojd --plats …`), samma källa (`gebco-2026`), samma skuggning (höjdlägesfaktor 8) och samma marginal som förut.

## Beslut

1. **Fem landskap:** Öland, Gotland, Halland, Småland och Bohuslän. Alla ligger söder om 60° N, där GEBCO:s land är SRTM15+ V2.8. De norrländska landskapen (Gästrikland och norrut) och Lappland väntar på en egen kontroll av källan norr om 60° N, och Dalsland, Närke, Östergötland, Västergötland och Södermanland tas i nästa omgång (högst fem per omgång, som för länderna).
2. **Ölands skiva ersätts.** Pilotens skiva ur Natural Earth (469 × 391, tre gånger uppskalad) är omgjord ur GEBCO (625 × 521, 240 bildpunkter per grad). Id, fil och ruta är oförändrade (marginalen 0,45 står kvar i `PLATSER`); bara bilden, måtten och `sources` (nu `gebco-2026`) ändras. Detta var det exempel som #3019 utgick från.
3. Skivornas ramar är landskapens vanliga (`bounds` oförändrade för Öland); övriga skivor överlappar delvis grannarna (tillåtet sedan beslutet 2026-12-11, #3018), och `groundSliceFor` väljer landskapets egen skiva (mitten närmast, beslutet #3342).
4. Noten på raden "terrang" nämner nu landskapen på fem språk.

## Storlek

| Landskap | Bild | Avkodad | Bildpunkter per grad |
|---|---|---|---|
| Öland | 89 kB, 625 × 521 | 1,2 MiB | 240 |
| Gotland | 61 kB, 964 × 713 | 2,6 MiB | 240 |
| Halland | 312 kB, 953 × 629 | 2,3 MiB | 240 |
| Småland | 377 kB, 1200 × 644 (liten: 165 kB, 800 × 429) | 2,9 MiB (liten 1,3 MiB) | 162 |
| Bohuslän | 340 kB, 913 × 675 | 2,4 MiB | 240 |

Småland är över 1100 px och har därför också en liten bild för smal skärm; de andra är under det. Alla är långt under det största på listan (5,4 MiB).

## Känd brist

I Bohuslän (längst upp till vänster, södra Norge vid Oslofjorden) syns en rektangulär fläck där GEBCO:s källa byter och reliefen blir skarpare och mörkare. Den ligger utanför landskapets egen gräns och syns bara i hörnet av platsens karta, men är en kant i källan, inte i vårt verktyg.

## Berör

#3019, `images/karta/terrang-{oland,gotland,halland,smaland,bohuslan}.webp`, `data/bildlager.json`, `tests/grund-skivor.test.mjs`, `docs/datamodell.md`, `README.md`, `docs/kallor.md`, `data/oversattning.json`.
