# Schematiska banor runt jorden: format och regler (#60, U7 i #3741)

**Datum:** 2026-12-17
**Status:** beslutat enligt rekommendationen i #3741 ("Ja, ett dokument"). DasKrokodil sa 2026-12-17 i chatten att jag ska göra enligt mina egna rekommendationer. Bygger på [beslutet 2026-11-14 punkt 7](2026-11-14-rymden-forsta-steget.md) och förstudien [docs/forstudier/2026-12-15-rymden.md](../forstudier/2026-12-15-rymden.md). Ingen kod och ingen data ändras; lagret byggs i U8 (#3742).

## Beslut
1. **Egen datafil `data/rymd-banor.json`** (finns inte än) med schemat [`schemas/rymd-banor.schema.json`](../../schemas/rymd-banor.schema.json) (utkast). Ett objekt har `kind`, uppsändning (`launch`), valfritt slut (`end`), bana (`orbit`) och en källa per värde.
2. **Två slag:** `earth-orbit` ritas som ett schematiskt markspår (en sinuskurva över marken på lagerbilden); `card-only` får bara ett märkt kort i faktarutan och **aldrig** en kurva. JWST är `card-only`: NASA skriver att den kretsar kring **solen** vid L2, så den får inte ritas som jordbana.
3. **Fält:** periapsis och apoapsis i km (`periapsisKm`, `apoapsisKm`), lutning i grader (`inclinationDeg`), omloppstid i minuter (`periodMin`). Lutning och omloppstid är obligatoriska för en jordbana, höjderna är valfria. **Varje värde har egen källa** (`{ "value", "source" }`, källan är en post i `data/sources.json`) och skrivs som källan anger det.
4. **Bildtext:** en fast text under varje bana på alla fem språk: "schematisk bana, inte verklig position" (fältet `caption`). Höjden syns inte på en ekvirektangulär bild, och banor över polerna blir slingrande; det ska stå i texten.
5. **Objekt med kort liv:** objektet visas från uppsändningsåret till slutåret (`update(state)` ur `launch` och `end`, som andra lager). För objekt som bara var i bana en del av ett år används delårsmekanismen (#204, i dag bara för krig) när lagret byggs. **Slutdatum måste ur en öppnad källa.** Saknas det visas objektet inte som avslutat och uppgiften står som okänd.
6. **Källor och licens:** NASA:s texter (public domain i USA enligt NASA:s riktlinjer) och Wikidata (CC0) som andra källa. **Inga levande banelement** (TLE, OMM); CelesTraks licens är oklar och ett externt beroende kräver DasKrokodils ok. Wikidata-egenskaperna är kontrollerade mot Wikidata 2026-12-17:

| Egenskap | Wikidata | Fält |
|---|---|---|
| orbital inclination | P2045 | `inclinationDeg` |
| apoapsis | P2243 | `apoapsisKm` |
| periapsis | P2244 | `periapsisKm` |
| orbital period | P2146 | `periodMin` |

Värden från Wikidata är inte källkontrollerade i sig. Ett objekt är `draft` tills värdena jämförts med en öppnad källa (NASA eller liknande).

## Exempel (form, inte data)
```json
{
  "schema": "historia-globen/rymd-banor@1",
  "objects": [
    { "id": "exempel-satellit", "kind": "earth-orbit",
      "name": { "sv": "Exempel", "en": "Example", "de": "Beispiel", "es": "Ejemplo", "fr": "Exemple" },
      "launch": { "edtf": "1957-10-04", "precision": 11 },
      "orbit": { "inclinationDeg": { "value": 0, "source": "kalla-id" }, "periodMin": { "value": 0, "source": "kalla-id" } },
      "sources": ["kalla-id"], "review": "draft" }
  ]
}
```
Värdena i exemplet är platshållare och ska aldrig användas som uppgifter. Riktiga objekt skrivs först i U8 (#3742) med öppnade källor.

## Varför
Datamodellen ska finnas före lagret så att banorna aldrig behöver gissas: ingen bana, höjd eller slutdatum utan källa, och inget som ser ut som verklig position.

## Berör
`schemas/rymd-banor.schema.json` (utkast), `docs/datamodell.md` (kort avsnitt). Beror inte på något; före U8 (#3742) och U3 (#3737). Arkitekturens punkter 1–6 och källpolicyn ändras inte.
