# Ny kategori: barn och familjeliv (#4492)

**Datum:** 2026-12-23
**Beslutat av:** DasKrokodil, som sa ja till en egen kategori för barn (2026-12-23, #4456). Namn, färg och symbol är valda av Claude Code (dagkörningen, spår S9).
**Gäller:** `js/model.js`, `img/icons/family.svg`, `data/ui/` (en, de, es, fr), `schemas/event.schema.json`, `tools/tackning.py`, `docs/datamodell.md`.

## Beslut

1. **Id `barn`, namn "Barn och familjeliv"** (en: Children and family life, de: Kinder und Familienleben, es: Infancia y vida familiar, fr: Enfance et vie de famille). Kategorin ligger sist i `CATEGORIES`.
2. **Vad som hör hit:** barns och familjers liv när det är det händelsen handlar om: skola och undervisning för barn, lek och leksaker, barnarbete, barns hälsa och uppväxt som vardagsfråga, barns rättigheter, familjepolitik och föräldraskap. **Vad som inte hör hit:** krig och folkmord där barn drabbas (`krig`, `civilisationer`), epidemier (`halsa`) och människoarternas barnfynd (`manniskan`). En händelse har en kategori: den källan lägger tyngden på.
3. **Färg `#bc6c94`** (mörk hallonrosa). Den klarar samma krav som övriga färger (`tests/farger.test.mjs` och `tests/panelens-farger.test.mjs`): kontrast mot natthimmel och hav, och skild från de andra även med simulerad färgblindhet. Därför behövs ingen egen form i `CAT_SHAPE`.
4. **Symbol `family`** (en vuxen som håller ett barn i handen), egenritad i samma stil som övriga ikoner, licens som koden (GPL-3.0). Inget material är kopierat.
5. **Standard, inte provläge:** kategorin syns för alla. Teckenförklaringen, filtret och Samtidigt byggs ur `CATEGORIES` och får den av sig själva.
6. **Händelser** läggs till i en egen pull request, högst 15 per pull request, med öppnad källa per uppgift. Gamla händelser byter bara kategori när källan tydligt gäller barn och familj.
