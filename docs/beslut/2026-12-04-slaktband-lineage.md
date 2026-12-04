# Släktband för riken som finns kvar: fältet `lineage` (2026-12-04, #1116)

**Beslut (DasKrokodil, 2026-12-04, "Ta #1116 med ditt förslag"):** föregångare och efterföljare för ett rike som inte är ett försvunnet land skrivs i ett nytt valfritt fält `lineage` på gruppen i `data/empires/index.json`.

## Varför
Fältet `vanished` gör också att gruppen flyttas från fliken Riken till Försvunna länder och får andra tidsspann. Tysk-romerska riket och Osmanska riket ska fortsätta vara riken på kartan. Därför ett eget fält med samma form som `predecessors`/`successors` (se beslutet 2026-11-13: eget rik-id i `group`, grå nod när riket saknas hos oss).

## Vad som ändrats
- `lineage` (`predecessors`, `successors`, `note`, `sources`, `review`) behålls av `tools/riken.py` (`KEEP`), visas i faktarutan (`js/ui/panel.js`, `js/controllers/facts.js`), räknas i källistan (`js/ui/sources.js`) och kontrolleras av `scripts/validate-site.py`.
- Första användningen: Tysk-romerska riket och Osmanska riket, med bara de släktband som Wikidata (P1365/P1366) anger och som Wikipedias infobox har en motsvarighet till; tolkningar och källornas skillnader står öppet i `note`. Skillnaderna står öppet i `note` på fem språk.
- Nya texter: `sources.lineage` och `review.subject.Föregångare och efterföljare` i `data/ui/` på fem språk.

## Inte ändrat
Riken, flikar och tidsspann ändras inte. `vanished` är oförändrat. Fler riken får `lineage` i senare pull requests.
