# Gles platsuppspelning (#2554)

**Datum:** 2026-12-01

## Beslut

DasKrokodil godkände upplägget i issue #2554 den 2026-11-30. I platsfokus med färre än tolv händelser visas alla i tidsordning, med två sekunders automatisk paus och en kort övergång (direkt hopp vid reducerad rörelse); Föregående/Nästa stegar manuellt och uppspelningen slutar vid den sista händelsen.

## Varför

Glesa händelser över lång tid behöver visas en i taget utan att besökaren själv måste leta upp varje år. Den vanliga tidslinjen och urvalet för tätare platser behålls.

## Berör

Byggt i `js/controllers/playback.js`, `js/theme-stops.js` och `js/timeline.js`, med knappar i `index.html`, översättningar i `data/ui/`, mobiltryckyta i `css/style.css` och riktade tester. Ingen ny historisk data eller datamodell. Risken är att automatisk fortsättning avbryter läsningen; användarens interaktion stoppar nedräkningen. Platser med tolv händelser eller fler och den vanliga tidslinjen påverkas inte.
