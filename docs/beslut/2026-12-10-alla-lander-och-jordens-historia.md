# Länderkort för hela världen och underlag för jordens historia (#3205, #3206)

**Datum:** 2026-12-10

## Beslut
DasKrokodil skrev 2026-12-10: "ja till rekommendationerna i bägge issues. Kör dessa två nu." Det gäller #3205 och #3206.

### Länderna (#3205)
1. **Källmaterialet hämtas för alla länder på en gång**, med `python3 tools/hamta_lokalt.py --lander kvar` (beslutet om [skript för stora hämtningar](2026-12-10-skript-for-stora-hamtningar.md)).
2. **Bygget sker världsdel för världsdel, med Afrika och Asien först**, där globen är tunnast. Det ändrar punkt 4 i [beslutet 2026-11-16](2026-11-16-europa-och-landskap.md), där det stod att Europa görs klart först.
3. **Regionerna hämtas för alla länder** (`--regioner`), men en region kommer med först när den har minst fem synliga händelser, enligt [beslutet 2026-11-14](2026-11-14-regionniva-per-land.md).
4. **Kravet på fem händelser per land står kvar.** Länder som har för få händelser fylls på med händelsebatchar.
5. Agenterna skriver `intro` och `history` med egna ord ur materialet, högst `source-checked`, i omgångar om cirka 20 länder per pull request.

### Jordens historia (#3206)
1. **Steg 1 är bara licenskontroll och skript** (`--jordens-historia`). Inget visas på globen förrän tidsmodellen i #397 är bestämd.
2. **Urvalet blir 20–40 välkända arter**, spridda över trias, jura och krita och över alla kontinenter. Skriptet hämtar allt; agenten väljer.
3. **Paleobiology Database tas bara med under CC BY eller CC0.** Licensen öppnades 2026-12-10: API:et anger `"data_license": "Creative Commons CC0"` med länk till CC0 1.0 i varje svar som begärs med `datainfo` (`paleobiodb.org/data1.2/intervals/list.json?scale_id=1&datainfo` och `occs/list.json?…&datainfo`). Villkoret är alltså uppfyllt. Tidsskalan tas från samma tjänst (ICS-skalan som PBDB återger), så den har samma licens.

## Varför
Det finns cirka 195 självständiga stater och tusentals regioner, och jordens historia har tiotusentals fynd. Ett skript gör hämtningen på en gång och går att köra om; skriptet hämtar och agenten bedömer.

## Berör
`tools/hamta_lokalt.py`, `tests/hamta-lokalt-test.py`, [docs/hamta-lokalt.md](../hamta-lokalt.md), #3205, #3206, #52, #397.
