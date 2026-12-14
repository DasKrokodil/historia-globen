# Knappen Teman, temakortet och temats linjer (#3465)

**Datum:** 2026-12-12

## Beslut
Teman får en egen knapp, **Teman**, i huvudraden (och först under Utforska i mobilens Meny). Den öppnar en kortlista med namn, antal händelser och tidsspann per tema, och ett val startar det befintliga temafokuset (`js/focus/theme.js`). Temakortet visar "Det här ingår: N händelser · M linjer", knappen "Börja vid första händelsen (år)" och en växel "Visa temats linjer / Visa alla linjer". I mobilen börjar kortet halvhögt (arket startar nytt innehåll på halv höjd).

Ett temas linjer härleds ur `route.event` mot temats händelser (`js/theme-lines.js`). Ingen ny datamodell och inget nytt fält i `data/teman.json`. Medan temat följs visas dess linjer i full styrka och övriga dämpade; "Visa alla linjer" återställer. Linjelagret (`js/layers/lines.js`) fick en bakåtkompatibel utökning, `emphasis` (en mängd linje-id, `null` som standard), så allt ritas som förut när den inte är satt.

Slår man på "Visa temats linjer" medan lagret Resor och handelsvägar är avslaget, slås lagret på (och växeln följer lagret därefter). `MODE_RULES` i `js/state.js` är oförändrad, temat flyttar inte året, och lagerval som återställs vid avslut (#3467) och raden "Just nu" (#3466) hör till andra issues.

## Varför
Teman var gömda under Sök och följ, och temats samtidighet syntes inte på globen eftersom alla linjer såg lika viktiga ut. Att härleda linjerna ur befintliga fält håller datamodellen oförändrad och undviker en andra lista som kan glida isär.

## Berör
#3460, #3465; js/focus/theme.js, js/theme-lines.js, js/ui/thememenu.js, js/layers/lines.js.
