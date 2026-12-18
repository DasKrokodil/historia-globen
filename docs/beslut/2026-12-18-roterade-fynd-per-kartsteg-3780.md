# Roterade fynd per kartsteg: batchläge och rättat urval (#3780)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationerna i #3780 följdes.

**Datum:** 2026-12-18 · **Del av:** #397, #52 · **Bygger på:** [dataformatet (#3773)](2026-12-17-jordens-historia-dataformat.md) och [beslut 7 i forntida kartor och rotation (#1515)](2026-12-11-forntida-kartor-och-rotation-1515.md)

## Beslut
1. **Batchläge i `tools/forntida_rotation.py`** (`--slakten`, ren Python utan beroenden): en roterad plats per fyndplats och per kartsteg som släktet levde i. Kartstegen är källans egna (ur skivmappens filnamn). En plats som inte kan roteras är en lucka som stoppar batchen (exitkod 1, ingen fil) eller, med `--tillat-luckor`, listas med skäl; inget värde hittas på. Ingen kod från GPlates (GPL-2.0-only); rotationsmodellen är PaleoMAP v19o_r1c (CC BY 4.0, källpost `paleocoastlines-v7-3`).
2. **PBDB:s egna forntida koordinater används inte.** `tools/jordens_urval.py` skriver inte längre `plats_forntida` (`pln`, `pla`) och `data/utkast/jordens-historia/urval-arter.json` är omskriven utan dem (kontrollerat: filen är i övrigt oförändrad mot en ny körning på hämtningen i `inkommande/jordens-historia-1`). Det rättar det som förstudien pekade ut (beslut 7 i 2026-12-11-beslutet).
3. **Utdata** läggs tills vidare som utkast i `data/utkast/jordens-historia/forntida-plats.json` (genererad, läses inte av appen). Dataformatets förslag `data/genererat/jordens-forntida-plats.json` väntar tills filfamiljen `data/jordens/` skapas (#52, #53); flytten är då en enda sökväg.
4. **Märkning:** fynd på globen ska visas som "beräknat läge" med märkningen Rekonstruktion (#1518); fyndplatsen i dag står i detaljvyn. Det byggs i #52 (version 8.2), inte här.

## Läge efter körningen på `urval-arter.json` (36 släkten)
485 roterade platser. Två luckor (Cryolophosaurus, plats i Antarktis, 185 och 195 Ma: punkten ligger inte i någon plattpolygon). Tre släkten (Giganotosaurus, Argentinosaurus, Leaellynasaura) har inget kartsteg i sitt spann, eftersom källan saknar steg kring 100 Ma. Luckorna ska redovisas öppet i det som visas, inte döljas.

## Inte med
- Själva urvalet av fyndplatser (`findSites`, högst tolv per släkte) och släktenas `span` i dataformatet: det görs i #52. Utkastet har högst fem exempelfynd per släkte.
- Märkningen och visningen på globen.
