# Färre körningar i GitHub Actions: kön hade 400 väntande körningar

**Datum:** 2026-12-12

## Beslut
1. Etikettkontrollen (`.github/workflows/etikettkontroll.yml`) körs inte längre vid varje etikettändring på ett issue. Den körs när en pull request stängs (städning av etiketter) och dagligen kl 05:23 UTC (varningar och påminnelser). Etikettfel kan alltså ta upp till ett dygn att upptäcka.
2. Orkesterns versionskontroll (`.github/workflows/orkesterversion.yml`) körs varje måndag i stället för varje dag (DasKrokodil: "det räcker att man kollar varje vecka"). Dessutom **uppdaterar flödet orkestern automatiskt** (DasKrokodil 2026-12-12): finns en nyare stabil version importerar flödet den med `git subtree pull --squash` på grenen `orkester/uppdatera-<tagg>`, skriver om raden "Installerad version" i `.orchestra/project.md` och öppnar en pull request. Flödet slår aldrig ihop själv; DasKrokodil godkänner genom att slå ihop pull requesten med "Create a merge commit" (ändrar beslutet 2026-11-05, punkt 3, där flödet bara skapade ett issue). Går importen eller pull requesten fel skapas eller uppdateras ett issue som förut. En öppen uppdateringspull request hindrar att en ny öppnas.
3. Väntande körningar för pull requests som redan är ihopslagna eller stängda avbröts (296 körningar, 2026-12-12). Etikettkontroll-körningar som städar etiketter vid ihopslagning lämnades kvar.
4. Webbläsartestet (`browser-test.yml`) är oförändrat. Det startar elva Chromium-jobb per push till en pull request och är troligen det som fyller gränsen för samtidiga jobb. Utvärdera om kön är tom igen om några dagar; åtgärder om den inte är det (nattkörning plus etikett, eller `paths-ignore` för rena datafiler) kräver ett eget beslut.

## Varför
Repot är publikt, så minuterna kostar inget, men gränsen för samtidiga jobb gör att körningar köar. 2026-12-12 låg cirka 400 körningar i kö (den äldsta från 2026-12-11 kl 08:23), varav 125 från etikettändringar och 126 webbläsartest för redan stängda pull requests. En stor backlogstädning med tiotals etikettändringar gav 71 etikettkontroller på några minuter.

## Berör
`.github/workflows/etikettkontroll.yml`, `.github/workflows/orkesterversion.yml`, `.github/scripts/orkesterversion.cjs`, `tests/orkesterversion.test.mjs`, `.orchestra/project.md`, `docs/referens/orkestern.md`, `docs/produkt/14-testoversikt.md`.
