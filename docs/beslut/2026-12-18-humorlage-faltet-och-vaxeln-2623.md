# Humorläget: datafilen, växeln och fem testhändelser (#2623)

**Beslutat på delegerat ok: DasKrokodil 2026-12-18 (nattkörningen, #3805); rekommendationen följdes.**

Bygger på [2026-12-01-humorlage-2622.md](2026-12-01-humorlage-2622.md) (arkitektens rekommendationer, ja från DasKrokodil) och granskningen [docs/granskningar/2026-12-01-humorlage-2622.md](../granskningar/2026-12-01-humorlage-2622.md). Frågorna som beslutet lämnade öppna avgörs så, enligt rekommendationen i #2623 (2026-12-11):

1. **Översättningsräknaren:** `tools/oversattning.py` läser inte `data/humor/`, och ska inte göra det. Humorn är bara svenska och engelska (undantaget 2026-11-12), och antalet oöversatta texter ökar därför inte. Kontrollerat: `python3 tools/oversattning.py --check` är oförändrad, och `tools/dela_data.py` rör inte mappen.
2. **Godkännandet:** varje humortext har `approved: false` tills DasKrokodil har läst den och satt `approved: true`. Tills dess visas ingenting för besökare. Texterna står som utkast i `data/humor/humor.json` och i en kommentar i #2623.
3. **Fem testhändelser:** Columbus når Amerika (`columbus`), Cheopspyramiden byggs (`cheopspyramiden`), De sista ullhårsmammutarna (`mammutar-wrangel`) och tre till som valdes enligt delegeringen: Eiffeltornet står klart (`eiffeltornet`) och Gutenbergs tryckpress (`gutenberg`). Inga krig, folkmord, slaveri, sjukdom eller död; humorn riktar sig mot maktens och eftervärldens självbild, aldrig mot drabbade.
4. **Datafilen:** en enda fil, `data/humor/humor.json` (schema `schemas/humor.schema.json`), nyckel = händelsens id. Beslutet 2026-12-01 nämner en fil per period; det väntar tills det finns fler än ett femtiotal texter, då filen delas per period med ett index. `scripts/validate-site.py` kontrollerar schemat, att händelsen finns och att den inte har kategori `krig`, `halsa` eller `katastrofer`. Filen kopieras till `dist/` av `scripts/build-site.sh`.
5. **Visningen:** `js/humor-policy.js` (ren funktion: språk sv/en, spärr för lektion och jakt också med `m=lektion` i adressen, godkänd variant) och `js/ui/humor.js` (satirrutan i faktarutan med rubriken **SATIR – inte källtext** i samma streckade ram, och kryssrutan). Kryssrutan **Humorläge** ligger under Mer, Inställningar, Visning; valet sparas i `localStorage` (`hg-humor`, av från början) och finns inte i adressen. Är humor spärrad eller språket saknar varianter är kryssrutan inaktiv med en förklaring under. Satiren ritas bara i faktarutan, aldrig på kartan, i etiketter, sökresultat, utskrift eller affisch.
6. **Gränssnittstext:** åtta nya nycklar (`humor.*`) på alla fem språken. Satirtexterna själva är bara sv och en.

## Inte gjort här
- `humor` på fun facts (issuet nämner dem): varianterna gäller bara händelser i det här steget, så att en fun fact med siffror ur flera händelser inte får en satirvariant utan egen granskning.
- Fler än fem texter, och nivåer ("lätt", "bitande"). Tonen ska bedömas först.
- Historikerns genomgång av satiren: görs i batchgranskningen före release (beslut 2026-12-01).

## Test
`tests/humor-policy.test.mjs` (policyn och datan) och `ENDAST="humorläge" node tests/webblasare.mjs <port>`: på, av, ej godkänd, saknad variant, `m=lektion`, tyska, spanska och franska; 400 px utan horisontell scroll.
