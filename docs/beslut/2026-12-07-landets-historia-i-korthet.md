# Landets historia i korthet: nytt fält `history` per land (#2557, steg 3)

Datum: 2026-12-07. Beslutad av DasKrokodil 2026-11-30 (ja till rekommendationen i tre steg, inklusive ett nytt litet fält per land i `data/platser.json`). Det här är beslutsfilen för fältet.

## Beslut

- Nytt valfritt fält `history` på platser med `type: country` i `data/platser.json`: `{ sv, en, de, es, fr, sources, review }`.
- **Namn:** `history` (inte `intro`, som är "Följ landet…", och inte `introNotes`, som är kartanteckningarna).
- **Längd:** några korta meningar (tre till fyra). Svenska högst 300 tecken (mål cirka 250). Övriga språk högst 380, eftersom tyska, spanska och franska blir längre med samma innehåll. Gränserna står i schemat, i `scripts/validate-site.py` och i `tests/landshistorik.test.mjs`.
- **Källor:** `sources` pekar på poster i `data/sources.json` som någon har öppnat; `review` är `draft` eller `source-checked`, aldrig `two-sources` (en andra källa har inte jämförts) och aldrig granskad av människa. Texten visas när `review` inte är `draft`.
- **Visning:** under inledningen på landskortet, med rubriken "Landets historia i korthet" (`place.history` på alla fem språk). Texten följer inte årtalet i globen. Källorna ligger under Om kartan och källor. Platser som saknar fältet visar ingenting (inget tomt hål).
- **Innehåll:** egna ord, ingen text kopierad. Osäkerhet står öppet ("omkring", spann, "källorna skiljer sig"). Omstridda frågor och gränser avgörs inte här (`docs/omstridda-granser.md`).
- **Omgångar:** 53 länder, tre omgångar (20, 20, 13) som egna issues med milstolpen 6.6.4. Steg 3a fyller bara i Sverige, Polen och Aotearoa som exempel.

## Varför

Faktarutan har mycket kartförklaring och lite om landet självt. En kort sammanfattning ger sammanhang direkt, utan att binda sig till året som visas.

## Rör inte

Arkitektur, kategorier, beroenden och licenser är oförändrade. Datamodellen får ett valfritt fält; äldre data är giltig utan det.
