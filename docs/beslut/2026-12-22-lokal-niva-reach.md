# Lokal nivå för landskapshändelser: fältet `reach` (#4315)

**Datum:** 2026-12-22
**Beslutat av:** DasKrokodil, "Ja till rekommendationerna" i dirigenttråden 2026-12-22, på arkitektens plan i #4315 (som bygger på fråga 5 i [beslutet 2026-12-21](2026-12-21-faktabalans-och-granskare-fran-folk.md)).

## Beslut

Landskapshändelser kan märkas som lokala. De visas i landskapskortet som förut men väger lägre i världsvyerna. De fem frågorna i planen besvarades enligt rekommendationen:

1. **Namnet:** det valfria fältet heter `reach` med värdet `"local"`, som enum i `schemas/event.schema.json` (byggt som `significance`). Saknas fältet gäller händelsen som vanligt.
2. **Urvalet:** `tools/lokal_niva.py forslag` föreslår en lista (`docs/granskningar/2026-12-22-lokal-niva.csv`) efter regeln synlig händelse med punkt i ett landskap (samma regel som `placeEvents`), utom händelser med `top`, `significance: 1` eller `partOf`. DasKrokodil stryker i listan (ändrar `ja` till `nej`), till exempel händelser som gäller hela riket men har punkten i ett landskap. `skriv` lägger fältet på exakt de rader som har `ja`.
3. **`major` behålls** på de lokala händelser som har det (det styr pauserna i landskapsfokus).
4. **Samtidigt:** lokala händelser sorteras bara lägre. Ingen ny text och ingen ny CSS.
5. **Senare nivåer:** fältet får senare kunna gälla delstater och provinser (ett nytt värde i enum), men regeln gäller i dag bara landskap.

## Varför

Sverige har fler händelser än Kina och Indien, och Norden fler än Sydasien och Sydostasien tillsammans (faktabalansrapporten 2026-12-21, G1 och H10). Landskapskorten ska behålla sina händelser, men världsöversikten ska inte domineras av dem. Inget befintligt fält passar: `scope` säger hur stort område en händelse gäller och `major` styr pauser.

## Genomförande

Tre pull requests: A regler och lista (schema, `docs/datamodell.md`, `scripts/validate-site.py`, `tools/lokal_niva.py`, listan och `tests/lokal-niva-test.py`), B märker datan efter den strukna listan, C ändrar konsumenterna i `js/`. Fältet ändrar inga årtal, platser, texter eller källor. Utan fältet beter sig koden som i dag.

**Granskning 2026-12-22:** historikern har granskat listan och DasKrokodil följer rekommendationen: 81 av 206 händelser är inte lokala. Motiveringarna står i [historikerns granskning](../granskningar/2026-12-22-lokal-niva-historiker.md).
