# Platsens karta i stående mobil: en sak att titta på (#3345)

**Datum:** 2026-12-11 (DasKrokodils beslut i #3345: "Gör alla fem")

## Beslut
I stående mobil (högst 760 px bred, minst 481 px hög) görs fem ändringar medan platsens karta är öppen. Dator och liggande telefon (#1952) är oförändrade.

1. **Rutan är en rad:** knappen och en ?-knapp. Hjälpraderna (hur man trycker, förklaringen av den streckade ringen, dagens gräns) syns första gången kartan öppnas i en webbläsare (sparas i `localStorage` som `hg-region-hint`) och sedan bakom ?.
2. **Platskortet i litet läge göms** medan kartan är öppen. Om platsen i fokusraden, ett tryck på platsen och Enter lyfter det (arket halvt, fokus på rubriken, rubriken läses upp). En markör öppnar händelsens kort som förut. Escape lämnar kartan i första trycket.
3. **Namnet en gång mindre:** när platsen följs står namnet inte i rutan (rubrikraden och fokusraden säger det), men finns kvar för skärmläsare. Följs platsen inte står det kvar.
4. **De två utgångarna heter olika:** **Stäng platsens karta** (stor knapp i rutan) och, medan kartan är öppen, **Sluta följa {plats}** (tyst knapp i fokusraden; heter annars Tillbaka till hela tiden). Genvägen till kartan i fokusraden är dold medan kartan är öppen.
5. **Fokusraden har två rader:** rubrik, Om platsen och Spela; Föregående, Nästa och Sluta följa. Tillståndet ("1772 · Står still") är dolt för ögat men kvar för skärmläsare.

## Varför
Uppmätt 390 × 844 (Småland, 1772): rubrikrad, ruta (135 px), platskort (81 px), fokusrad (152 px) och tidsreglage lämnade kartan 31 % av skärmen, och två knappar med olika betydelse (Lämna platsens karta, Tillbaka till hela tiden) såg likadana ut. Efter ändringen är rutan 54 px och fokusraden 106 px, och kartan får cirka 57 % av höjden mellan rutan och fokusraden.

## Avvikelse från förslaget i issuet
Knappen heter **Stäng platsens karta**, inte "Stäng kartan": beslutet [2026-11-18-namn-pa-platsens-karta-1948.md](2026-11-18-namn-pa-platsens-karta-1948.md) säger att vynamnet Platsens karta står i rutan, knappen, statusraden och hjälpen (och `tests/i18n.test.mjs` kontrollerar det). Verbet byts från Lämna till Stäng. Statusmeddelandena citerar den nya texten.

## Berör
#3345, `index.html` (?-knapparna), `css/style.css` (avsnittet "Platsens karta i stående mobil"), `js/controllers/region.js` (hjälpens läge, utgångens text, Escape), `js/main.js` (`showFocusFacts`), `data/ui/` (`regionView.leave`, `regionView.help`, `focus.exitPlace`, alla fem språk), `tests/webblasare.mjs` (nytt prov och anpassade prov). Ersätter inget tidigare beslut. Jämför [2026-11-18-regionvy-liggande-telefon-1952.md](2026-11-18-regionvy-liggande-telefon-1952.md), som gör samma sak för liggande telefon.
