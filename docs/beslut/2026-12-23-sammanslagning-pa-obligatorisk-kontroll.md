# Sammanslagning när den obligatoriska kontrollen är grön, och paus när kön är full

**Datum:** 2026-12-23. **Beslut av:** DasKrokodil ("Mergad när de obligatoriska CI är gröna"; "Uppdatera reglerna"). Ändrar punkt 2 under "Sammanslagning till `main`" i [natt-korning.md](../referens/natt-korning.md); bygger på [2026-12-16-sjalvgaende-sammanslagning-codex-och-andreas.md](2026-12-16-sjalvgaende-sammanslagning-codex-och-andreas.md).

## Beslut
- En pull request får slås ihop så fort kontrollen **"Bygg och validera dist/"** är grön. Det är den enda kontroll som rulesetet för `main` kräver. Chromium-delarna och Firefox/WebKit behöver inte vara klara. Övriga villkor gäller oförändrade (mergeable true, inga förbjudna filer, egen granskning av arkitektur och säkerhet, röd "Bygg och validera dist/" på grund av egen diff stoppar).
- Röda Chromium-delar efteråt blir egna `CI-fel:`-issues enligt natt-korning.md; de spärrar inte i förväg.
- **Paus:** inga nya pull requests medan fler än 20 är öppna, och inga onödiga pushar till öppna pull requests.

## Varför
Dagkörningen 2026-12-23 hade tio spår och över 50 öppna pull requests. Alla väntade på samma GitHub-kö med hundratals Chromium-jobb och inget blev ihopslaget. Den obligatoriska kontrollen är den som skyddar att sidan byggs och startar; de långsamma webbläsartesterna fångar fel som ändå hanteras som egna issues sedan 2026-12-15.

## Följder
- Fler fel kan nå `main` innan de upptäcks. Därför kvarstår kravet att kontrollera `main` efter sammanslagning och att göra en revert-pull request vid röd "Bygg och validera dist/".
- Releaser och `production` är oförändrat DasKrokodils (se beslutet 2026-12-16).

## Berör
`docs/referens/natt-korning.md`, denna fil. Ingen kod.
