# Duken: parord, samma knapptext och två tangenttips (#4364, T-30)

Datum: 2026-12-21. Bygger på [beslutet om duken och Stor text](2026-12-21-duken-och-stor-text-en-losning.md) och fynd T-30 i [granskningen av rutor, menyer och ikoner](../ux-review/2026-12-21-rutor-menyer-ikoner.md). DasKrokodil höll med om rekommendationerna 2026-12-21.

## Vad som gäller

- **Paret heter Visa på duken och Tillbaka till lektionen** (`duk.start` och `duk.plain`) på alla fem språk: *Back to the lesson*, *Zurück zur Unterrichtsstunde*, *Volver a la lección*, *Retour à la leçon*. Före ändringen hette den andra knappen Vanlig lektionsvy.
- **Kortknappen har samma text i tur och lektion**: *Läs om händelsen* och *Läs om platsen*, ur turregistrets `labels` (`data/turer/index.json`). Nycklarna `lesson.showEvent` och `lesson.showPlace` är borttagna. Beteendet (#4180) är oförändrat: i lektionen ligger kortet bakom knappen.
- **Fotraden på duken är två tangenttips** (`duk.tipStepKeys` och `duk.tipStep`, `duk.tipEscKeys` och `duk.tipEsc`): tangenterna som kbd-märken och vad de gör som text. Texten är minst 16 px och full pergamentfärg (kontrast över 4,5:1; prövas i webbläsarkontrollen "lektionen på duken"). På mobil (under 760 px) är raden dold som förut, eftersom en telefon saknar tangentbord.
- **S (visa ett möjligt svar) står inte längre i fotraden.** Tangenten fungerar som förut och knappen Visa ett möjligt svar syns i Samtal-ytan. **Esc är oförändrat** (#4209): det frågar alltid först, och tipset säger det.

## Rör inte

Lektionsbandet och presentationsläget tas bort i #4225; den här ändringen rör bara duken.
