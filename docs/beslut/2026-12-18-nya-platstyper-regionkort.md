# Nya platstyper för regionkorten

**Status: beslutat. DasKrokodil svarade "Ja" 2026-12-18 på frågan om att lägga till typerna (alternativ 1, rekommendationen).** Regionkorten (#579) behövde typer som listan i `schemas/platser.schema.json` inte har. En ny typ är en ändring av datamodellen (CLAUDE.md: kräver DasKrokodils ok), så pull requesterna som lägger till typerna väntade på ja. Frågan togs upp av nattkörningen 2026-12-18 (#3805) när batch R8 (#3758), R5 (#3755) och R6 (#3756) byggdes.

## Vad som föreslås
Typen visas som rad på kortet ("Grevskap i Irland") och i listan under landet ("Grevskap i Irland"); `place.type.<typ>` och `place.types.<typ>` finns på alla fem språk. Typordet följer Wikidatas och Natural Earths typ för regionen.

| Typ | Används för | sv | en | de | es | fr |
|---|---|---|---|---|---|---|
| `county` | County Dublin (#3758) | Grevskap | County | Grafschaft | Condado | Comté |
| `maakond` | Harjumaa (#3758) | Län | County | Kreis | Condado | Comté |
| `region` | Nyland (#3758), Tigray och Agadez (#3756) | Region | Region | Region | Región | Région |
| `city` | Chișinău, Sofia (provinsen består av en kommun) och Kiev (#3758), Addis Abeba (#3756) | Stad | City | Stadt | Ciudad | Ville |
| `governorate` | Egyptens fem guvernement (#3756) | Guvernement | Governorate | Gouvernement | Gobernación | Gouvernorat |
| `territory` | Northern Territory (#3755) | Territorium | Territory | Territorium | Territorio | Territoire |

Termerna står i `docs/ordlista-oversattning.md` och ska språkgranskas (`sprak-*`) före release, särskilt svenska "grevskap" för Irland och "län" för Estland samt tyska "Grafschaft".

## Alternativ
1. **Nya typer som ovan (rekommenderas).** Kortet säger det som regionen är; ingen region får ett missvisande typord.
2. **Passa in i befintliga typer** (`state`, `province`, `department` …). Då får Dublin "Delstat" eller "Provins" i Irland och Egyptens guvernement "Provins", vilket är fel för läsaren och går emot "visa osäkerhet öppet".
3. **En allmän typ** ("Region" eller "Område") för alla nya. Enklast, men typraden säger då ingenting.

## Beslut
Alternativ 1 (rekommendationen). Typerna ändrar bara en uppräkning och textnycklar; ingen kod som läser typen gör skillnad mellan dem (kortet slår upp `place.type.<typ>`).

## Tidigare typer
`autonomous`, `country`, `landskap`, `state`, `prefecture`, `province`, `department`.
