# Kontrollen "Validera webbplatsen" avbryts inte på main (#4652)

Beslutat: DasKrokodil 2026-12-24 ("Ja till #4652"). **Datum:** 2026-12-24 · **Stänger:** #4652 · Ändrar #2211.

## Beslut
1. **En körning på `main` får alltid bli klar.** I `.github/workflows/validate-site.yml` är `cancel-in-progress` nu `${{ github.event_name == 'pull_request' }}`: gamla körningar i en pull request avbryts som förut, men en körning på `main` avbryts inte av nästa sammanslagning.
2. **Kön växer inte.** GitHub behåller en pågående och en väntande körning per grupp och avbryter äldre väntande, så vid täta sammanslagningar kontrolleras var och en av de körningar som hinner starta, inte varje commit.
3. **`browser-test.yml` ändras inte.** Den körs inte vid push till `main` sedan beslutet 2026-11-23, bara varje natt och på begäran, så avbrottet på `main` gäller inte den.

## Varför
Mellan 2026-12-23 13:46 och 2026-12-24 03:11 UTC avbröts alla 110 körningar på `main` av nästa sammanslagning. Ett fel som uppstår först när flera pull requests har slagits ihop syntes därför inte i CI, och `main` kontrollerades bara lokalt.

## Hur DasKrokodil ser att det fungerar
Efter ihopslagningen: vid flera sammanslagningar i rad ska "Validera webbplatsen" på `main` bli klar (grön eller röd) i stället för "avbruten".
