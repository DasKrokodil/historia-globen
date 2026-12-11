# Terräng ur GEBCO: omgång 3, Dalsland, Närke, Östergötland, Västergötland och Södermanland (2026-12-11, del av #3019)

Uppföljning av [omgång 2](2026-12-11-terrang-gebco-landskap-omgang-2-3019.md). DasKrokodil svarade "ta nästa" efter att omgång 2 slagits ihop. Ingen ny källa, regel eller beroende: `python3 tools/terrang.py --hojd --plats …`, källan `gebco-2026`, höjdlägesfaktor 8, marginal 0,5.

## Beslut

1. **Fem landskap:** Dalsland, Närke, Östergötland, Västergötland och Södermanland. Alla landskapens gränser ligger söder om 60° N, där GEBCO:s land är SRTM15+ V2.8. Södermanlands och Västergötlands ramar (med marginal) når 60,3° respektive 60,0° N; den smala remsan land norr om 60° som ramen tar med bakom landskapets gräns kommer ur GEBCO:s andra landkällor och syns bara som grannskap.
2. Skivornas rutor överlappar grannarna delvis (tillåtet sedan beslutet 2026-12-11, #3018) och `groundSliceFor` väljer landskapets egen skiva (mitten närmast, beslutet #3342). Noten på raden "terrang" nämner landskapen på fem språk.
3. Kvar i #3019: landskapen från Gästrikland och norrut (Uppland, Västmanland, Hälsingland, Härjedalen, Medelpad, Värmland, Västerbotten, Ångermanland, Dalarna, Jämtland, Norrbotten, Lappland). Några ligger helt eller delvis norr om 60° N, där GEBCO:s land kommer ur flera källor (BedMachine, GMTED2010 m.fl.) och behöver en egen kontroll; Uppland, Västmanland och Värmland ligger söder om gränsen med sina gränser men har ramar över den, och kan tas efter samma bedömning.

## Storlek

| Landskap | Bild | Avkodad | Bildpunkter per grad |
|---|---|---|---|
| Dalsland | 196 kB, 681 × 424 | 1,1 MiB | 240 |
| Närke | 237 kB, 763 × 397 | 1,2 MiB | 240 |
| Östergötland | 489 kB, 1200 × 631 (liten 214 kB, 800 × 421) | 2,9 MiB (liten 1,3 MiB) | 239 |
| Västergötland | 547 kB, 1200 × 695 (liten 236 kB, 800 × 463) | 3,2 MiB (liten 1,4 MiB) | 184 |
| Södermanland | 302 kB, 1200 × 482 (liten 132 kB, 800 × 321) | 2,2 MiB (liten 1,0 MiB) | 192 |

Alla är långt under det största på listan (5,4 MiB).

## Berör

#3019, `images/karta/terrang-{dalsland,narke,ostergotland,vastergotland,sodermanland}*.webp`, `data/bildlager.json`, `tests/grund-skivor.test.mjs`, `docs/datamodell.md`, `README.md`, `data/oversattning.json`.
