# Perspektiv: fältet `perspectives` på krig (#558, #2609)

**Datum:** 2026-11-03 (DasKrokodil, [beslutskommentaren i #558](https://github.com/DasKrokodil/historia-globen/issues/558)). Fältet byggdes 2026-12-03.

## Beslut
1. **Ett valfritt fält `perspectives` på krigshändelsen** (`kind: "war"`): en lista med `{ side, title, start, end, note, sources }`. `side`, `title` och `note` är text per språk. `start` och `end` är astronomiska år. `sources` är minst ett id i `sources.json`. Händelser utan fältet är oförändrade.
2. **Bara namn och periodisering.** Fältet visar vad ett krig heter och när det börjar och slutar hos en sida, var och en med egen öppnad källa. Hur en sida motiverar ett anspråk eller en tolkning hör inte hit (det kräver ett eget beslut). Verifierbara fakta, som när ett slag stod, förskjuts aldrig, och förnekande är aldrig ett perspektiv.
3. **Valideringen** kontrollerar formen (`schemas/event.schema.json`), att fältet bara finns på krig, att varje källa finns och att `start` inte ligger efter `end` (`perspective_problems` i `scripts/validate-site.py`).
4. **Piloten är andra världskriget** (#2608), och inget omstritt anspråk (Taiwan, Krim) tas med. Gränssnittet, raden "Samma krig, andra namn" märkt experiment, kommer i #2610. Perspektivval i Lager väntar på DasKrokodils utvärdering av piloten.

## Varför
Samma krig heter olika och börjar och slutar olika beroende på vem som berättar. Ett litet, valfritt fält på kriget räcker för piloten och rör ingen befintlig data.

## Berör
#558, #2608, #2609, #2610, `schemas/event.schema.json`, `scripts/validate-site.py`, `tests/validate-schema-test.py`, [docs/datamodell.md](../datamodell.md).
