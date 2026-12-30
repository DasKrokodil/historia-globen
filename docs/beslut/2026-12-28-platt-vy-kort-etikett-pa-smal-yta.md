# 2026-12-28: Platt vy på smal yta provar en kort etikett i stället för att dölja den (#5234, delvis)

**DasKrokodil (#5234 och tillsynens sammanställning i #4572, 2026-12-28), ordagrant:** "Gör enligt rekommendationerna. Jag kommer inte testa på telefonen innan så kör på". Rekommendationen i #5234: "Låt etiketten kortas (till exempel utan årsparentesen) i stället för att döljas."

## Vad som ändrats (Platt vy; globen och produktionens etiketter oförändrade)

- `placeLabels` (`js/ui/clusters.js`) tar en valfri `shortText`. Ryms den långa etiketten inte (en klunga, markör eller annan etikett i vägen) prövas den korta innan etiketten ges upp.
- `labelText(e, kort)` (`js/controllers/labels.js`) tar bort årsparentesen ur riktningen: "· 5 år före (2021)" blir "· 5 år före", "om 2 år (1918)" blir "om 2 år". Ingen ny text och ingen ny översättning (parentesen klipps ur den befintliga strängen, på alla språk).
- Bara Platt vy (`js/ui/flatmap.js`) skickar den korta varianten. Globen är oförändrad.

## Det som inte blev löst: Afghanistan på 400 px

Mätt i webbläsaren (kontrollen "tidsfönstret skiljer avslutade och pågående krig", mobil): Afghanistan saknar etikett i smal Platt vy **oavsett bredd**. Etiketten är "Kriget i Afghanistan (2001–2021) · 5 år före (2021)": titeln har en egen parentes ("(2001–2021)") som inte är årsparentesen i riktningen. Runt markören i Västasien ligger tre klungor och fyra markörer; även en etikett på 160 px (kortare än allt som går att skriva) överlappar minst en av dem ovanför och två under. Det är trängsel, inte längd. Därför ändrar den här pull requesten inte utfallet för just Afghanistan, bara fallet där den korta ryms men den långa inte (enhetsprov `tests/etikett-kort.test.mjs`).

Vad som skulle lösa Afghanistan (för DasKrokodil att välja, inget gjort): (a) låt kontrollen zooma in ett steg till eller flytta fokus så att klungorna delas, (b) låt en vald händelse (den man just öppnat) få lägga sin etikett över klungor som ett pågående krig får göra över rikesnamn (#1022), eller (c) ta bort titelns egen parentes på smal yta.

## Min tolkning (byggsessionens, inte hans ord)

"Utan årsparentesen" tolkade jag som parentesen i riktningen ("(2021)"), inte spannet i titeln.
