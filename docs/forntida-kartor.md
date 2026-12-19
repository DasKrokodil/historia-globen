# Forntida kartskivor och roterade punkter (#1515)

Verktygen för version 8, "Jordens historia" (#397): kartskivor med forntida kuster ur PaleoMAP PaleoCoastlines och en funktion som flyttar en plats i dag (längd och bredd) till var den låg för ett visst antal miljoner år sedan. **Allt körs i förväg på en dator, aldrig i webbläsaren**, och sidan får inget nytt beroende ([beslut 2026-11-14](beslut/2026-11-14-jordens-historia-design.md), punkt 7). Skivorna själva läggs in i #51; här finns bara verktygen, proven och mätningarna.

## Källan

[PaleoMAP PaleoCoastlines v7.3](https://zenodo.org/records/7994000) (Kocsis & Scotese, CC BY 4.0, doi:10.5281/zenodo.7994000), källpost `paleocoastlines-v7-3` i `data/sources.json`. Två av filerna behövs; kontrollsummorna är Zenodos egna och stämde vid hämtningen 2026-12-11:

| Fil | Innehåll | md5 |
|---|---|---|
| `paleocoastlines_v7_shapefiles.zip` (17 MB) | `CS/` kustlinjer och `CM/` kontinentalsocklar (−1400 m), en shapefile per tidssteg, 81 steg från 0 till 535 miljoner år | `acf1a1416a8026511d003220b646f904` |
| `paleomap_global_plate_model_v19o_r1c.zip` (0,4 MB) | rotationsfilen `m06c9h_3id_forPgeog_19o_r1c.rot` och plattpolygonerna `PALEOMAP_PlatePolygons__forPgeog_v19o.gpml` | `990e3cbb9d6941fee1c6dffc2d22b820` |

Tidsstegen är källans egna (0, 5, 10 … 50, 60, 65 … 535; till exempel finns inget steg för 100 Ma) och används som de är, utan mellanliggande steg och utan utjämning. Källans readme säger "version 7.2" medan Zenodo-posten heter 7.3; polygonerna är oförändrade enligt readme (ändringsloggen nämner inga ändrade polygoner efter 7), så skivorna anges som v7.3 enligt posten.

```bash
mkdir -p /tmp/paleo && cd /tmp/paleo
curl -L -o shp.zip "https://zenodo.org/api/records/7994000/files/paleocoastlines_v7_shapefiles.zip/content"
curl -L -o rot.zip "https://zenodo.org/api/records/7994000/files/paleomap_global_plate_model_v19o_r1c.zip/content"
md5sum shp.zip rot.zip
unzip -q shp.zip -d shp && unzip -q rot.zip -d rot
```

## Skivorna: `tools/forntida_kust.mjs`

```bash
npm install --prefix /tmp/d3 d3-geo@3.1.1
NODE_PATH=/tmp/d3/node_modules node tools/forntida_kust.mjs /tmp/paleo/shp/CS /tmp/paleo/skivor 1 CS
```

Skriver `NNNMa.json` i samma form som `data/land.json` (`source`, `note`, `width` 4096, `height` 2048, `path`; dessutom `ma`) och ett `index.json` med ålder, storlek och punktantal. Verktyget läser shapefilerna själv (polygoner, typ 5) och använder d3-geo, som `tools/land_10m.mjs`, bara för projektionen; d3-geo är inget beroende i repot (`NODE_PATH`). Sista argumentet `CM` gör samma sak för kontinentalsocklarna.

- **Ytor som innesluter en pol.** Skivornas polygoner når sydpolen (ringar med punkter på latitud −90 över hela −180…180). ESRI och d3 lindar yttre ringar åt samma håll (medurs), så d3 fyller ner till kartans kant utan särskild hantering. Verktyget vänder en ring som ändå är fel lindad (den skulle fylla hela klotet), räknar den och stannar om en yta fortfarande täcker mer än ett halvklot. Vid körningen på alla 81 skivor vändes ingen ring.
- **Segment över datumgränsen** klipps av d3 vid ±180°.
- **Ingen förfining.** Projektionen ritar varje kant rakt i planet (`precision(0)`) och lägger inga punkter mellan källans. Mätt på alla 81 kustskivor: 461 964 punkter i källan och 462 330 i path; de 366 extra är klippningen vid datumgränsen och polen (omkring sex per skiva). Verktyget varnar om en skiva blir tätare än källan.
- **Mätt storlek** (kustlinjer, en decimal): alla 81 skivor tillsammans 6,0 MB (5,7 MiB), 10–217 kB per skiva, störst 50 Ma. Kontinentalsocklarna: 1,6 MB, störst 117 kB. Det ersätter antagandet i issuet (fyra skivor mättes, summan inte). Att d3-geo klarar polytorna är nu prövat: alla skivor ritades, och fyra av dem (0, 105, 250 och 535 Ma) kontrollerades som bild (poltäckning, Pangaea, Gondwana över sydpolen).
- Skivorna är inlagda i repot i #51 (steg 1): alla 81 kustskivor ligger oförenklade i `data/forntida-kust/` och körs in med `python3 tools/forntida_kust_in.py <skivmapp>` (se nedan).

### Inlagda som osynlig grundkarta (#51, steg 1)

`tools/forntida_kust_in.py` kopierar skivorna till `data/forntida-kust/` och skriver raden `forntida-kust` i `data/bildlager.json`: `kind: grund`, `domains: ["geologic"]`, märkningen (`label`), en vektorskiva per kartsteg med källan `paleocoastlines-v7-3`, `source-checked` och licensen CC BY 4.0. Raden gäller aldrig i människans historia (`appliesIn`), och jordens läge är avstängt (`GEOLOGIC_ENABLED`), så inget syns. Skivans `from` och `to` är kartstegets ålder i miljoner år före nutid, lika för båda: skivan gäller vid exakt sitt steg. Hur reglaget hittar ett steg och vad som visas mellan två steg hör till #3778 och #1517; kreditrad och osäkerhetstext (`credit`, `caveat`) läggs till med märkningen (#1518). Prov: `tests/base-map.test.mjs`.

## Roterade punkter: `tools/forntida_rotation.py`

```bash
python3 tools/forntida_rotation.py /tmp/paleo/rot --punkt 18.07 59.33 --ma 300
```

Som modul: `modell = las_modell(mapp)`, sedan `rotera(modell, lng, lat, ma)` eller `rotera(modell, lng, lat, ma, platta=101)`. Bara Pythons standardbibliotek; GPlates och pygplates körs inte (GPLv2-programvaran behövs alltså inte alls, inte ens lokalt).

Samma regler som GPlates använder för en total rekonstruktionsrotation: raderna i `.rot`-filen är en plattas rotation mot en fast platta; mellan två rader i samma följd interpoleras sfäriskt (kvaternioner, kortaste vägen); en plattas rotation mot jorden (platta 000) är rotationen mot den fasta plattan sammansatt med den fasta plattans egen. Punktens platta är den plattpolygon som gäller i dag (0 Ma) och innehåller punkten.

- **Samma rotationsfil som kartan:** v19o_r1c ur samma post, så att fynd roteras med samma modell som kustlinjerna de ska hamna innanför.
- **Ingen gissning.** En punkt som inte ligger i någon plattpolygon (öppet hav), en platta som saknas i rotationsfilen eller en ålder utanför plattans rotationer ger `Fel`. Ligger en punkt i flera polygoner väljs den med det lägsta plattnumret.
- **Prov mot kartan** (engångsmätning 2026-12-11, inte ett automatiskt prov): 2 088 dinosauriefynd ur PBDB-hämtningen (#3206), roterade med plattan ur polygonerna till närmaste kartsteg (högst 3 miljoner år ifrån), ligger på land i det steget i **78 %** av fallen. Utan rotation är det 33 %. Havet i de återstående 22 % är väntat: kustlinjerna är justerade till största översvämning, fyndens åldersspann är bredare än kartstegen och många fynd ligger vid kusten.
- **PBDB:s egna forntida koordinater (`pln`, `pla`) ligger på land i 49 %** av samma fynd och går inte att använda som facit. PBDB använder en annan platt- och rotationsmodell: dess plattnummer 302 och 485 finns inte i v19o_r1c, och även med samma plattnummer skiljer det i median 9° för dinosaurier och 47° för trilobiter (v3-modellen i samma Zenodo-post ger samma avstånd). Fynd i #52 ska därför roteras med den här funktionen och inte tas ur PBDB:s `pln`/`pla`, annars hamnar de på en annan karta än kustlinjerna.
- Alla punkter i en omgång som inte kan roteras ska rapporteras och utelämnas, inte flyttas till närmaste plats.

### Batchläge: en roterad plats per kartsteg (#3780)

```bash
python3 tools/forntida_rotation.py /tmp/paleo/rot --slakten data/utkast/jordens-historia/urval-arter.json \
    --steg-fran /tmp/paleo/shp/CS --ut data/utkast/jordens-historia/forntida-plats.json --tillat-luckor
```

Läser släkten (dataformatet i `schemas/jordens-historia.schema.json`, `kind: genera`, eller utkastet `urval-arter.json`) och skriver en roterad plats för varje fyndplats och varje **kartsteg som släktet levde i** (yngsta ≤ steg ≤ äldsta; ett spann mellan två steg ger `inget_kartsteg`, inget närmaste steg väljs). Kartstegen är källans egna och läses ur filnamnen i skivmappen (`--steg-fran`, 81 steg: `NMa_CS_v7.shp` eller `NMa.json`) eller anges med `--steg 0,5,10`. En plats som inte kan roteras (utanför plattpolygonerna, eller plattan saknar rotation vid åldern) är en **lucka**: utan `--tillat-luckor` stannar batchen med exitkod 1 och skriver ingen fil, med flaggan listas varje lucka med skäl i `luckor` och platsen är `null` på det steget. PBDB:s `pln` och `pla` läses aldrig. Utdata (`historia-globen/jordens-forntida-plats@1`) är genererad och skrivs aldrig för hand. Prov i `tests/forntida-rotation-test.py` (samma plats som `rotera()`, steg inom spann, lucka, båda indataformaten, kommandoraden).

Första körningen (2026-12-18, `urval-arter.json`, 36 släkten): 485 roterade platser. Två luckor: Cryolophosaurus plats i Antarktis (lat −84,3) ligger inte i någon plattpolygon vid 185 och 195 Ma. Tre släkten har inget kartsteg i sitt spann (Giganotosaurus, Argentinosaurus och Leaellynasaura; spannen ligger kring 100 Ma, där källan saknar steg).

Prov: `python3 -I tests/forntida-rotation-test.py` (syntetiska rotationer och polygoner) och `NODE_PATH=… node --test tests/forntida-kust.test.mjs` (shapefile-läsaren utan d3-geo; projektion, pol och datumgräns när d3-geo finns).

## Licens

Källan är CC BY 4.0 (Zenodo-postens metadata och readme), förenlig med datalicensen (beslut 10). Namnge Kocsis & Scotese och posten när skivorna visas (#1518). Det som återstår i licenskontrollen står i #1510.
