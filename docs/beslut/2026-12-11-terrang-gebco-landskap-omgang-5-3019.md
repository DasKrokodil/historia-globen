# Terräng ur GEBCO: omgång 5, Medelpad, Värmland, Västerbotten, Ångermanland och Dalarna (2026-12-11, del av #3019)

Uppföljning av [omgång 4](2026-12-11-terrang-gebco-landskap-omgang-4-3019.md), som också gäller kontrollen av källan norr om 60° N (GEBCO:s land kommer där i huvudsak ur GMTED2010, USGS, märkt "Public Domain"; källistan i GMTED:s metadata är inte läst). DasKrokodil svarade "ta nästa". Samma verktyg, källa (`gebco-2026`), skuggning (höjdlägesfaktor 8) och marginal som förut.

## Beslut

1. **Fem landskap:** Medelpad, Värmland, Västerbotten, Ångermanland och Dalarna. Skivorna är 1200 bildpunkter på längsta sidan (taket `LONG_SIDE`) och därmed 126–202 bildpunkter per grad (GEBCO har 240): ramarna är stora (4,6 till 6 grader i höjd). Reliefen är därför något mjukare än i de små landskapen. Alla har en liten bild för smal skärm.
2. Rutorna överlappar grannarna delvis (tillåtet, #3018); `groundSliceFor` väljer landskapets egen skiva (#3342). Noten på raden "terrang" nämner dem på fem språk.
3. **Kvar:** Jämtland, Norrbotten och Lappland. Jämtland (cirka 3,8 miljoner celler) ryms i taket för GEBCO-läget (4 miljoner) och tas i nästa omgång; Norrbotten (cirka 4,4 miljoner) och Lappland (cirka 13 miljoner) är större och kräver att verktyget delar hämtningen, vilket är en egen ändring.

## Storlek

| Landskap | Bild | Avkodad | Bildpunkter per grad |
|---|---|---|---|
| Medelpad | 1200 × 441 | 2,0 MiB | 202 |
| Värmland | 1200 × 717 | 3,3 MiB | 156 |
| Västerbotten | 1200 × 622 | 2,8 MiB | 168 |
| Ångermanland | 1200 × 542 | 2,5 MiB | 132 |
| Dalarna | 1200 × 606 | 2,8 MiB | 126 |

Liten bild: 800 px på längsta sidan (cirka 1,2 MiB). Alla är långt under det största på listan (5,4 MiB).

## Berör

#3019, `images/karta/terrang-{medelpad,varmland,vasterbotten,angermanland,dalarna}*.webp`, `data/bildlager.json`, `tests/grund-skivor.test.mjs`, `docs/datamodell.md`, `README.md`, `data/oversattning.json`.
