# Turernas slutkort: egna "viktigaste att ta med sig", pilot med en tur (#1920)

**Datum:** 2026-12-19. Beslutat på delegerat ok: DasKrokodil satte `redo` på #1920 2026-12-18 och tog upp issuet i uppdraget 2026-12-19 (nattkörningens uppgiftslista); rekommendationens punkt 2 följdes: börja med en tur, en pilot.

## Bakgrund

Slutkortet (#1866, [beslut 2026-11-16](2026-11-16-turkortet-1866.md)) visar för krigsturer krigets "viktigaste att ta med sig" (`story.takeaways`, #500) och för övriga turer stegens rubriker. Issuet frågade om turer utan krig också ska få egna punkter. Rekommendationen var först "vänta" (DasKrokodil 2026-11-17: "Gör som rekommendationen"), med villkoret att ta upp det igen när lärarstödet per tur ändå skrivs (#1279, nu klart) eller när någon saknar en sammanfattning. DasKrokodil har sedan satt issuet `redo`.

## Beslut

1. **Nytt valfritt fält `takeaways` på turen** (schemat `tour.schema.json`, kontroll i `js/tour-format.js` och `scripts/validate-site.py`). Samma form som `story.takeaways`: `{ status, text, sources }`, status `belagt`, `omtvistat` eller `okant`, minst en källa per punkt, text på svenska och översatt till en, de, es och fr i samma pull request.
2. **Slutkortet** visar turens punkter med samma `takeawaysHtml` som krigen, i stället för stegens rubriker. En resa behåller passmärket ovanför. Krigsturer får inte fältet (de visar krigets punkter). Saknas fältet är slutkortet oförändrat.
3. **Pilot: en tur.** `mammuten-och-pyramiden` får fyra punkter (två belagda, två som säger vad vi inte vet säkert), alla ur källor som är öppnade 2026-12-19 (Great Pyramid of Giza och Wrangel Island på Wikipedia; Pečnerová m.fl. 2017 är kontrollerad sedan tidigare). Punkterna återger bara det de säger: cirka 2600 f.Kr. och cirka 26 år, murbruksdateringar 2620–2484 f.Kr., mammutar kvar till omkring 2000 f.Kr. (omkring 4 000 år sedan, radiokol).
4. **Fler turer** görs inte nu. `historiker` och `larare` granskar pilotens punkter i batchen före release, och först därefter görs fler turer.

## Berör

`schemas/tour.schema.json`, `js/tour-format.js`, `js/ui/tour.js`, `scripts/validate-site.py`, `data/turer/mammuten-och-pyramiden.json`, `data/oversattning.json`, `docs/datamodell.md`, `tests/tour.test.mjs`, `tests/webblasare.mjs`.
