# Terrängbotten: skivan med mitten närmast platsen väljs vid lika täckning, och Lettland (2026-12-11, #3342, del av #3018)

DasKrokodil svarade "ja till rekommendationen i 3342" 2026-12-11. Ändrar punkt 5 i [pilotbeslutet 2026-12-07](2026-12-07-terrangbotten-pilot-2703.md), som sa att `groundSliceFor` vid lika täckning väljer den minsta rutan.

## Beslut

1. **Vid lika täckning väljer `groundSliceFor` (`js/layers/images.js`) skivan vars mitt ligger närmast platsens mitt**, i stället för den minsta rutan. Täckning kommer fortfarande först: skivan som täcker mest av platsens ruta väljs, och en skiva som inte når platsen väljs aldrig. Avståndet räknas i grader (öst–väst och nord–syd lika), och platsens mitt räknas runt samma varv som skivans, så regeln fungerar även över datumlinjen.
2. **Skälet:** skivan som gjordes för en plats ligger mitt på den. Litauens skiva täcker hela Lettlands ruta och är mindre än Lettlands egen, så den gamla regeln gav Lettland en skiva som saknar relief norr om 58,09 °N, strax norr om gränsen. Nästlade fall (Öland inom Polen, Cypern inom Egypten) ger samma val som förut, eftersom den inre skivan är centrerad på sin plats; provet `Ölands skiva ligger inom Polens…` och provet över alla skivor (`varje terrängskiva väljs för sin egen plats…`) visar det.
3. **Lettland får sin skiva** (omgång 6): 1600 × 704, 111 bildpunkter per grad, marginal 0,5, samma källa och regler som tidigare omgångar. Noten på raden är uppdaterad på fem språk. Ett nytt prov (`vid lika täckning väljs skivan vars mitt ligger närmast platsen…`) fångar Litauen/Lettland-fallet och datumlinjen.

## Storlek och minne

| Land | Stor | Avkodad | Liten | Avkodad |
|---|---|---|---|---|
| Lettland | 416 kB, 1600 × 704 | 4,3 MiB | 146 kB | 1,1 MiB |

Med den har alla länder i `data/platser.json` som får platsens karta och har dagens relief en skiva (`--visa-kvar --typ country` är tom): 28 skivor, 27 länder och Öland. Landskap väntar på finare data (beslutet 2026-12-09). Mätning på riktig telefon (#3021) är fortfarande inte gjord; den kan inte göras i molnet.

## Berör

#3342, #3018, #3021, `js/layers/images.js`, `data/bildlager.json`, `images/karta/terrang-lettland*.webp`, `tests/grund-skivor.test.mjs`, `docs/datamodell.md`, `docs/arkitektur.md`, `scripts/validate-site.py` (kommentar), `tools/terrang.py` (kommentar), `data/oversattning.json`.
