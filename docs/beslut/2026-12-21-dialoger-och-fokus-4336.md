# 2026-12-21: Dialoger och fokus: Esc stänger senast öppnade, formuläret blir modalt, Följ-fältet under dialoger (#4336)

- **Datum:** 2026-12-21
- **Beslutat av:** DasKrokodil 2026-12-21 ("Jag har läst rapport i 4334 och jag håller med om rekommendationerna", se [rutor, menyer och ikoner](2026-12-21-rutor-menyer-ikoner.md)). Fynden S-01, S-02, S-08 och S-10 är buggar utan eget beslut; den här filen skriver ner den nya ordningen för Escape och det modala formuläret, eftersom de ändrar [stängregistret (#1323)](2026-11-13-stangregistret-dialoger-och-escape.md) och [Escape i lägena](2026-12-12-stangregel-del-1.md).

## Vad som gäller nu

### 1. Escape stänger den senast öppnade rutan (S-01)

`surfaces.escape()` i `js/surfaces.js` gick förut grupp för grupp (bekräftelse, dialog, popover, uppdrag, besked, meny) och stängde därför en dialog före en popover eller meny som öppnats efter den. Nu stänger den den central yta som har högst `openedAt` över **alla** grupper:

1. **En öppen bekräftelse** (grupp `bekraftelse`, till exempel Glöm mina inställningar, #4244) stängs alltid först, också om något annat öppnades efter den. Den är en fråga inne i en dialog som måste besvaras eller avbrytas; Escape avbryter den och lämnar dialogen öppen.
2. Annars den yta som öppnades sist (`openedAt`).
3. Vid lika `openedAt` (ytor som aldrig anropat `opened()`) gäller gruppernas gamla ordning: dialog, popover, uppdrag, besked, meny, och i en grupp den som anmäldes sist. Det gör att allt som provades förut med lika tid ger samma svar.

Oförändrat: vilka ytor som är "centrala" (sidopanelen och korten har kvar sin lyssnare i `panel.js`), att en öppnad dialog fortfarande stänger andra dialoger, menyer, popovers, sidopanelen och korten (`CLOSES`, #3495, #3518), att Escape i Turer och lägena (Platt vy, Fokus, regionvyn) frågar registret, och att Escape i en tur eller lektion kommer efter registret och frågar först (#4209). Lektionsfrågan "Lämna lektionen?" har sin egen Escape och är inte en yta i registret; den rörs inte.

Exempel: Lämna förslag, sedan Hoppa till år (eller Lager, Teman): Escape stänger det man just öppnade, nästa Escape formuläret.

### 2. Förslagsformuläret är modalt (S-02)

- Registret får `register(…, { modal: true })`, `modalOpen()`, `sync()` och `onStateChange({ dialog, modal })`. Registret rör ingen DOM; `js/main.js` sätter klasserna `dialog-open` (någon dialog är öppen) och `dialog-modal` (en modal yta är öppen) på `#app`.
- Medan formuläret är öppet är **toppraden** (`.top-actions`: Samtidigt, Händelser, Turer, Meny och språk; och `.year-readout`: årtalet som öppnar Hoppa till år) `inert`: den går inte att trycka på eller nå med tangentbordet, och den läses inte upp av skärmläsare. Toppradens utseende och struktur är oförändrade; bara attributet sätts och tas bort.
- Samtidigt-panelen öppnas inte bakom formuläret: `Panel.setOpen(true)` gör ingenting medan en modal yta är öppen (`panel.blocked`).
- Formuläret har `aria-modal="true"`, och Tab stannar i formuläret (från sista kontrollen till första, och från fokus utanför in i formuläret), som i Hjälp-korten för lärare och Inställningar (#1713).
- Det modala läget släpps **innan** fokus går tillbaka till knappen: `Feedback.close()` anropar `surfaces.sync()` direkt (`onToggle`), och Escape gör det i registret, eftersom en `inert` knapp inte tar emot fokus.
- Övriga dialoger är oförändrade (icke-modala): att göra fler modala är ett beslut för sig.

### 3. Dialogerna ligger över Följ-fältet och banden (S-08)

- `--z-hjalp` går från 14 till 17: Hjälp-korten ligger över Följ-fältet (14), turkortet (14), lektionsbandet (16), beskedet om en trasig länk (16) och Just nu. De andra Hjälp-korten (För lärare, Inställningar, Om projektet, Dagens citat) låg redan på `--z-meny`.
- `--z-meny` går från 17 till 18, så att knapparna överst och deras öppna menyer fortsatt ligger över Hjälp (en meny som öppnas medan Hjälp är öppen ska inte hamna bakom kortet). Lagerordningen i övrigt är oförändrad (`--z-formular` 18, `--z-poppa` 20, `--z-dialog` 50).
- I smal skärm (≤ 760 px) döljs Följ-fältet medan en dialog är öppen (`.app.dialog-open .focus-bar { visibility: hidden }`). `visibility`, inte `display`: fältet behåller sin höjd, så att korten som räknar med `--focus-top` inte hoppar.

### 4. Fokus går in i dialogen och tillbaka (S-10)

- `surfaces.watch()` flyttar fokus till första synliga kontrollen i en nyöppnad dialog (som regel Stäng) om dialogens egen kod inte redan har flyttat det dit.
- En dialog som stängs av att en annan öppnas (`close(false)`) lägger **inte** tillbaka fokus. Förslagsformuläret (`Feedback.close(refocus)`) och Källor (`SourcesDialog.hide(refocus)`) ignorerade förut det och stal fokus tillbaka till knappen i Meny, så att fokus stod kvar på Meny i stället för i Hjälp.
- Vid Escape och Stäng går fokus tillbaka till knappen som öppnade dialogen, eller till Meny när knappen ligger i en stängd meny (oförändrat, #4261).

## Varför

Granskningen (#4334) hittade fyra buggar som alla rör samma register: Escape stängde fel ruta, formuläret kunde ligga ovanpå en öppen Samtidigt-panel och Meny, Följ-fältet ritades ovanpå Hjälp och fokus hamnade på Mer. Ingen ny arkitektur, inga nya beroenden och ingen ny gränssnittstext.

## Prov

- `tests/surfaces.test.mjs`: Escape stänger den senast öppnade över grupperna (årshopp före formulär, meny före dialog, dialog efter popover), en bekräftelse har företräde, lika `openedAt` ger gruppernas gamla ordning, `modalOpen`, `sync` och `onStateChange`, och att det modala läget släpps före fokus. Provet "Escape stänger det senast öppnade i den första gruppen som har något öppet" angav den gamla ordningen för ytor som öppnats i ordningen dialog, popover, jakt; det är omskrivet till den nya regeln (lika `openedAt` ger fortfarande den gamla ordningen, och ordningen vid olika tid har egna prov). Ingen kontroll är borttagen.
- Webbläsarkontrollen "stängregistret: dialoger och fokus …" (`tests/webblasare.mjs`, dator 1280 px och mobil 400 px): Escape (årshopp och Lager öppnade med skript medan formuläret är öppet), toppraden `inert` och riktiga tryck på Samtidigt, årtalet och Meny öppnar inget, Tab stannar, släpps vid Escape, Stäng och Avbryt med fokus tillbaka i toppraden, lagernamnen (varje dialog över Följ-fältet, turkortet, banden, beskedet och panelen, under knapparna), Följ-fältet dolt i smal skärm och ritas inte över Hjälp, fokus in i Hjälp, Inställningar och formuläret, och Hjälp efter formuläret får fokus.

## Berör
`js/surfaces.js`, `js/main.js`, `js/ui/feedback.js`, `js/ui/sources.js`, `js/ui/panel.js`, `css/style.css`, `index.html` (`aria-modal` på formuläret), `docs/arkitektur.md`, `tests/surfaces.test.mjs`, `tests/webblasare.mjs`; #4336, #4334, #1323, #3495, #3518, #4209, #4210.
