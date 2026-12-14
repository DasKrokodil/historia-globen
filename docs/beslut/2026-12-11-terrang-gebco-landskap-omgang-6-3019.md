# Terräng ur GEBCO: omgång 6, Jämtland, Norrbotten och Lappland (2026-12-11, avslutar #3019)

Uppföljning av [omgång 5](2026-12-11-terrang-gebco-landskap-omgang-5-3019.md). DasKrokodil svarade "ta nästa". Samma källa (`gebco-2026`, GMTED2010 norr om 60° N, se omgång 4), skuggning (höjdlägesfaktor 8) och marginal som förut. Med den här omgången har alla Sveriges 25 landskap med egen karta relief ur GEBCO (och Öland, Skåne och Blekinge sedan tidigare omgångar).

## Beslut

1. **Verktyget hämtar stora ramar som flera remsor.** Norrbotten (cirka 4,4 miljoner celler) och Lappland (cirka 13 miljoner) var större än taket på 4 miljoner celler per hämtning. `gebco_hamta` delar nu raderna i remsor om högst 1,5 miljoner celler (`GEBCO_BAND_CELLS`, `gebco_remsor`), hämtar var och en som OPeNDAP-delmängd och sätter ihop dem; taket per ram är 20 miljoner celler (`GEBCO_MAX_CELLS`). Ändringen är provad (`tests/terrang-test.py`: remsorna täcker raderna utan hål, en rad större än taket blir en remsa). Små ramar (en remsa) beter sig som förut.
2. **Tre landskap:** Jämtland, Norrbotten och Lappland. Ramarna är stora (6 till 22 grader), så bilderna är 1200 px på längsta sidan och får 55 till 105 bildpunkter per grad (GEBCO har 240); Lappland är därmed ungefär lika skarp som Natural Earth. Reliefen är ändå tydlig: fjällkedjan och Norrlandskusten syns, och skuggningen mättas inte med höjdlägesfaktor 8 (förhandsbilderna kontrollerade).
3. Alla tre har en liten bild för smal skärm. Rutorna överlappar grannarna delvis (tillåtet, #3018); `groundSliceFor` väljer landskapets egen skiva (#3342). Noten på raden "terrang" nämner dem på fem språk.

## Storlek

| Landskap | Bild | Avkodad | Bildpunkter per grad |
|---|---|---|---|
| Jämtland | 1200 × 596 | 2,7 MiB | 105 |
| Norrbotten | 1200 × 602 | 2,8 MiB | 98 |
| Lappland | 1200 × 567 | 2,6 MiB | 55 |

Liten bild: 800 px på längsta sidan (cirka 1,2 MiB). Alla är långt under det största på listan (5,4 MiB).

## Berör

#3019, `tools/terrang.py`, `tests/terrang-test.py`, `images/karta/terrang-{jamtland,norrbotten,lappland}*.webp`, `data/bildlager.json`, `tests/grund-skivor.test.mjs`, `docs/datamodell.md`, `README.md`, `data/oversattning.json`.
