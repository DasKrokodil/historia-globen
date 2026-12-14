# Startvyn börjar med Visste du?-korten (#2559)

Datum: 2026-12-10. Bygget av det DasKrokodil bekräftade den 30 november 2026 ([förstudien](../ux-review/2026-11-30-startvy-forstudie-2559.md), [beslutsfilen](2026-11-30-startvy-forstudie-2559.md), [bekräftelsen i #2579](https://github.com/DasKrokodil/historia-globen/pull/2579#issuecomment-7280777408)).

## Vad som gäller nu

1. **Nytt besök** (ingen adress, inget sparat vyval) börjar i vyn **Visste du?** (`samtidigt` i `data/vyer.json`, `defaultView`): bara lagret Visste du? och kortets egna markerade händelser. Inga riken, religioner, resor, krigsområden eller fristående händelsemarkörer.
2. **Startåret 1325** står i datan (`startYear` i `data/vyer.json`), inte i `js/main.js`. Ett nodtest (`tests/start-view.test.mjs`) kräver att året har minst ett synligt kort som jämför flera händelser. Året räknas inte fram ur `data/funfacts.json` vid varje start: det första året med flest samtidiga kort är 1324, inte det bekräftade 1325, och ett nytt kort i datan skulle annars flytta startåret utan att någon har beslutat det.
3. **En kort rad vid kortet:** "Jämför händelser som pågick samtidigt." med **Visa riken** (slår på riken) och **Fler lager** (öppnar Lager). Raden syns bara medan startvyn är vald. Ingen välkomstmodal, ingen automatisk bläddring eller rotation.
4. **Kortet är öppet i startvyn.** Utan öppet kort vore kartan tom, eftersom kortets händelser bara markeras när kortet är öppet. Öppningen sparas inte (`hg-ff-min` rörs inte), på samma villkor som när Spela öppnar kortet (#1867): har besökaren själv fällt ihop kortet står det ihopfällt.
5. **Företräde:** delad adress, tur och lektion först (som förut); därefter besökarens sparade vyval; sist startvyn. En länk med hash men utan lager (`l`) får som förut Översikts lager (`linkView: "oversikt"`). Språkbyte är inget nytt besök: lagren följer med i adressen.
6. **Sparat vyval:** bara ett tryck på en vy i Lager sparas, som vyns id i `localStorage` (`hg-vy`, inga personuppgifter). Visa riken och enskilda lager sparas inte. Återställ startvyn går till startvyn och tar bort det sparade valet. Okänt id och blockerad lagring ger startvyn utan fel.

## Avvikelser och öppna frågor

- **Mobil, halvt ark:** raden med Visa riken och Fler lager ligger under kortets händelser och nås genom att rulla i kortet eller dra upp det. Den är inte flyttad till den fasta knappraden, för att inte ta plats från berättelsen.
- **Vyns namn** i Lager är "Visste du?" (samma som kortet) och inte "Samtidigt", eftersom knappen och listan Samtidigt redan är något annat.
- Ingen lärare eller elev har prövat startvyn (förstudiens antaganden gäller fortfarande).
