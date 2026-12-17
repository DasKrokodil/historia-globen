# Jordens historia: dataformat för händelser och fynd (#3773, steg 1 i #397)

**Datum:** 2026-12-17
**Status:** beslutat enligt rekommendationerna i #3773. DasKrokodil sa 2026-12-17 i chatten att jag ska göra enligt mina egna rekommendationer. Bygger på [beslutet 2026-12-11 om forntida kartor och rotation (#1515)](2026-12-11-forntida-kartor-och-rotation-1515.md), den geologiska tidsskalan `data/geologi.json` (#1514) och förstudien [docs/forstudier/2026-12-15-jordens-historia-version-8.md](../forstudier/2026-12-15-jordens-historia-version-8.md). Ingen kod och ingen riktig data ändras; schemat är ett utkast.

## Beslut
1. **Egen datafamilj `data/jordens/`** (finns inte än): `handelser.json` och `slakten.json`, skild från `data/handelser/` (människans läge). Människans läge får inga nya fält och inga nya tidsaxlar.
2. **Tiden är ett spann i miljoner år före nutid (Ma)**: `span.oldest` och `span.youngest` (decimaltal, `oldest >= youngest`) och `span.table`, som anger vilken version av `data/geologi.json` (`table.version`, `ÅÅÅÅ-MM`) spannet gäller. Aldrig år f.Kr., aldrig ett påhittat exakt år. Fältnamnen är engelska som i `data/geologi.json` och dess schema (`oldest`, `youngest`); #3773 skrev `aldst` och `yngst`, men samma ord som tidsskalan ger ett enda ordförråd.
3. **Fynd lagras på släktesnivå:** ett släkte, ett spann, högst tolv fyndplatser av i dag (`findSites`, GeoJSON `[longitud, latitud]`) som underlag, och **en roterad plats per kartsteg som verktyget bygger**. Enskilda PBDB-fynd lagras inte (PBDB-hämtningen är 59 MB och skulle ge tusentals punkter på klotet).
4. **Märkning är ett fält:** `marking` = `find`, `reconstruction` eller `disputed` (fynd, rekonstruktion, omstritt, #1518). `review` är oförändrad (`draft` → `source-checked` → `two-sources`).
5. **Forntida plats skrivs aldrig för hand.** `tools/forntida_rotation.py` (beslut 7 i 2026-12-11-beslutet; samma rotationsfil v19o_r1c som kartan) bygger den ur `findSites` per kartsteg och skriver den till en genererad fil (förslag: `data/genererat/jordens-forntida-plats.json`, skapas i #3780). PBDB:s egna `pln`/`pla` används inte.
6. **Fält för hand och fält byggda av verktyg:**

| Fält | Skrivs för hand | Byggs av verktyg |
|---|---|---|
| `id`, `name`, `scientificName`, `group`, `summary`, `note` | ja | – |
| `span` | ja, ur öppnad källa (till exempel PBDB eller Wikipedia, som källan skriver det) | `table` kan sättas av verktyget |
| `marking`, `review`, `sources`, `image` | ja | – |
| `findSites` | nej, hämtas ur PBDB av `tools/hamta_lokalt.py` (`--jordens-arter`) | ja |
| forntida plats per kartsteg | aldrig | ja (`tools/forntida_rotation.py`) |

7. **Källpolicyn gäller oförändrad:** ingen uppgift utan öppnad källa, högst `source-checked` av agent, spann och oenighet skrivs öppet. Utkasten i `data/utkast/jordens-historia/` (som i dag använder PBDB:s koordinater) flyttas inte hit i det här steget; de görs om i #3780, #52 och #53 mot schemat.

## Exempel (form, inte data)
```json
{
  "schema": "historia-globen/jordens-historia@1",
  "kind": "genera",
  "items": [
    { "id": "exempel-slakte", "scientificName": "Exemplum", "group": "Exempelgruppen",
      "name": { "sv": "Exempel", "en": "Example", "de": "Beispiel", "es": "Ejemplo", "fr": "Exemple" },
      "span": { "oldest": 0.0, "youngest": 0.0, "table": "2026-12" },
      "marking": "find",
      "summary": { "sv": "…", "en": "…", "de": "…", "es": "…", "fr": "…" },
      "findSites": [[0.0, 0.0]],
      "sources": ["kalla-id"], "review": "draft" }
  ]
}
```
Värdena är platshållare och ska aldrig användas som uppgifter.

## Varför
#52 (släkten), #53 (utdöenden) och #1520 (Pangea-turen) behöver ett format före bygget. Utkasten använder i dag PBDB:s koordinater, vilket strider mot beslut 7 i rotationsbeslutet; en egen familj med spann i Ma och bygge av forntida plats undviker det och rör inte människans läge.

## Berör
`schemas/jordens-historia.schema.json` (utkast), `docs/datamodell.md` (kort avsnitt). Före #3777 (tillstånd och adress), #3780 (roterade fynd per kartsteg), #52 och #53. Arkitekturens punkter 1–6 ändras inte; datamodellsändringen är den här beslutsfilen.
