# Lager som inte gäller i jordens läge: grått reglage med förklaring (#3779, första delen)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationen i #3779 följdes ("grått reglage med kort förklaring vid tryck eller hovring"), bekräftad i [beslutet 2026-12-18](2026-12-18-ja-till-rekommendationerna-1103-1102-3776-3778-3779.md).

**Datum:** 2026-12-18 · **Del av:** #3779, #1516, #397

## Vad som ändras
- `LayerRegistry.notInDomain(state)` (`js/layers/registry.js`) ger id:na på de lager med en rad i Lager som inte gäller i tillståndets tidsdomän (fältet `domains` i lagrets post, #1513). Lager utan rad i Lager räknas inte.
- Lager-panelen (`js/ui/layers.js`, `setCoverage`) gör de raderna grå (`.layer-away`), stänger av rutan och lägger förklaringen "Gäller inte jordens historia" som rad under (samma rad och `aria-describedby` som "Ingen data för året"). Texten `layers.domainOff` finns på alla fem språk.
- Prov: `tests/domains.test.mjs`.

## Avstängd väg
Tillståndets domän är alltid människans läge för besökare (`GEOLOGIC_ENABLED` är `false`, #3777), så mängden är tom och ingenting ändras i dag: 21 lagerrutor, ingen avstängd, inga konsolfel (provat i Chromium vid 400 px).

## Kvar i #3779 (inte här)
Resten av listan i [genomgången #3774](../forstudier/2026-12-17-jordens-lage-avstangningar.md): funktioner utanför Lager (quiz, turer, lektioner, sök, jämför, regionvyn, riken, affischer, fun facts, citat), de 123 träffarna på `formatYear` i 33 filer, och provet i webbläsartestet att en avstängd funktion inte kan nås via länk i jordens läge. Det kräver att jordens läge går att slå på i ett test, vilket hör ihop med monteringen av reglaget (#3778).
