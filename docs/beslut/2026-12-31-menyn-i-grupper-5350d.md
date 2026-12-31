# 2026-12-31: Menyn i tre grupper (#5350 d)

- **Datum:** 2026-12-31
- **Beslutat av:** DasKrokodil, i #5350.

**Hans svar (ordagrant):** "Gör som rekommenderat på dem och kör granskningen. Datasessionerna kan vänta. Annars kör i den upptäcktsresor och alltså 1:an och menyn 2:an."

**Min tolkning (inte hans ord):** ja till punkt d enligt rekommendationen (Visa, Om, Dela, "Börja om" som textlänk längst ned, utfälld Kartor med kontur och pil upp), som nummer två i kön. Punkterna a, b och c får inget nytt beslut här och e inte heller.

## Vad som gäller

- Punkt d byggdes redan 2026-12-29 (#5389, efter hans "ja för enligt rekommendationerna" samma dag) och kom med i release 1 i dag. Den byggs inte om.
- Kontrollerad i dag på 400 × 800 och 1280 × 800 px, på alla fem språk: grupperna har etikett och är grupper för skärmläsare, träffytorna är 44 px, ingen sidledsrullning, Escape stänger och fokus går till Meny.
- En rättning tillkom: på telefon fälldes frågan under Börja om ut nedanför menyns kant. Menyn rullar nu ned så att **Ja, börja om** och **Avbryt** syns helt.

## Berör

`js/ui/viewmenu.js`, `tests/webblasare.mjs`, #5350, #5389. Skärmbilder: `docs/meny-grupper-5350/`.
