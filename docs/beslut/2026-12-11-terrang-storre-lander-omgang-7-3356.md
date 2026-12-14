# Terrängbotten: större länder, omgång 7 (2026-12-11, del av #3356, #3018)

DasKrokodil svarade "ja till rekommendationen i 3356" 2026-12-11: de elva större länder som får platsens karta men föll utanför verktygets gräns tas i omgångar om högst fem, och Montenegro tas med men inte Malta, Luxemburg och Kosovo. Samma regler som tidigare omgångar (marginal 0,5, bildstorlek högst 1600 px, källan Natural Earth Shaded Relief SR_HR 2.0.0 och `ne_10m_land`, public domain, raden `terrang`, avslagen från början, märkt "Terräng i dag" och "Relief i dag", högst en kartbotten åt gången).

## Rättelse av tidigare beslut

[Beslutet om skivval 2026-12-11 (#3342)](2026-12-11-skivval-narmast-mitt-3342.md) sa att alla länder som får platsens karta hade en skiva, eftersom `--visa-kvar --typ country` var tom. Det stämde inte: verktygets gräns för `--kvar` var en **ram** på högst 15 grader, och ramen är med marginalen 0,5 dubbelt så stor som landet. Elva länder med ram på 19–42 grader föll utanför. Det är rättat så här:

- `KVAR_MAX` är nu 45 grader, och `--kvar` räknar bara platser vars land är högst 15 grader på marken (`markstorlek` i `tools/terrang.py`, samma regel som `REGION_MAX_DEG` i `js/region-frame.js`). Platser som får globflyget (Peru, Spanien, Aotearoa, Mali, Niger och Tchad) kommer därför inte med.
- Provet `tests/terrang-test.py` täcker båda reglerna.

## Beslut

1. **Omgång 7: Rumänien, Belarus, Tyskland, Nigeria och Italien** (de fem minsta av de elva). Noten på raden är uppdaterad på fem språk. Provet över alla skivor visar att varje skiva väljs för sitt eget land trots att de stora skivorna täcker många grannländers rutor (valet vid lika täckning, #3342).
2. **Luxemburg, Malta och Kosovo får ingen egen skiva** (några tiotal kilometer, källans bildpunkt är 1,85 km, beslutet 2026-12-09). Platsens karta för Luxemburg visar Belgiens skiva, vilket ger relief med lägre upplösning.

## Storlek och minne (omgång 7)

| Land | Stor | Avkodad | Liten | Avkodad | Bildpunkter per grad |
|---|---|---|---|---|---|
| Rumänien | 731 kB, 1600 × 944 | 5,8 MiB | 226 kB | 1,4 MiB | 84 |
| Belarus | 679 kB, 1600 × 884 | 5,4 MiB | 217 kB | 1,3 MiB | 84 |
| Tyskland | 797 kB, 1600 × 1154 | 7,0 MiB | 237 kB | 1,8 MiB | 74 |
| Nigeria | 998 kB, 1600 × 1432 | 8,7 MiB | 305 kB | 2,2 MiB | 67 |
| Italien | 887 kB, 1600 × 1288 | 7,9 MiB | 250 kB | 2,0 MiB | 62 |

Nigerias skiva är lika stor som pilotens största (8,7 MiB) och bara en laddas åt gången. Alla fem ligger över källans egna 60 bildpunkter per grad, så ingen detalj går förlorad.

## Återstår

Omgång 8: Frankrike, Storbritannien, Etiopien, Finland och Ukraina. Omgång 9: Sverige och Montenegro. Fyra länder som inte ingick i #3356 saknar också skiva och får platsens karta: Senegal, Ghana, Kamerun och Mauretanien (nya landskort, #3355). De föreslås som en egen omgång efter DasKrokodils ok.

## Berör

#3356, #3018, #3342, `tools/terrang.py`, `tests/terrang-test.py`, `data/bildlager.json`, `images/karta/terrang-{rumanien,belarus,tyskland,nigeria,italien}*.webp`, `tests/grund-skivor.test.mjs`, `docs/datamodell.md`, `docs/hamta-lokalt.md`, `data/oversattning.json`.
