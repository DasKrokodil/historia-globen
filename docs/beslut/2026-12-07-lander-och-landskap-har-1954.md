# Kartan först: raden "Länder och landskap här" (#1954, alternativ C)

**Datum:** 2026-12-07. **Beslutat av:** DasKrokodil 2026-11-18 (ja till UX-genomgången #1853; C görs efter A och #1274, båda klara). Genomfört av Claude Code (Sonnet high).

## Lägesbild före bygget
Inzoomat och i vanligt läge fanns bara en prickad kontur runt platser med kort, utan etikett och utan rad som säger att den går att trycka på. Menyn (A, fliken Länder och landskap) och Enter på globen finns och är reservvägen.

## Beslut
1. **Rad:** `js/ui/places-here.js` visar "Länder och landskap här" med en knapp per plats med kort vars gräns innehåller mitten av vyn (landskap före land, högst fyra), när konturerna syns (`state.labels.placeHints`, inget Fokus, ingen tur, lektion eller intervall). Raden är en grupp (`role="group"`, namnges av rubriken), knappen har `aria-label` "Följ {plats}". Den ligger uppe till vänster under årtalsrutan (liggande telefon: högst upp till vänster). Den räknas om när mitten flyttat sig mer än 0,05° (en lätt avläsning var 250 ms), utan ändring i `controllers/render.js`.
2. **Etikett på konturen:** platserna i raden får sitt namn ritat vid mitten av sin största del (`drawHintLabels`, `js/layers/places.js`), med mörk kant som andra etiketter. Konturen skiljs därmed från rikenas gränser med namn och streck, inte bara med färg.
3. **Tryckregel:** knapparna är avsiktliga val och följer platsen direkt, med mus, finger och tangentbord. Dagens regel för tryck på själva konturen (ett tryck följer efter 380 ms, dubbeltryck zoomar) är oförändrad.
4. **Kontrast:** konturens linje är en ljus kärna med mörk kant åt båda håll och streckad. `tests/places-here.test.mjs` mäter kärnan mot kanten över land och hav och kanten mot land, alla minst 3:1 (WCAG 1.4.11).
5. **Ingen ny arkitektur:** ingen ändring av datamodell, lagertyper, kategorier eller beroenden; ny UI i `js/ui/`, ritningen i det befintliga platslagret.

## Avgränsning
Raden listar platser under mitten, inte alla i bild, för att hålla den kort. Fler platser i bild kan läggas till om utvärderingen visar att det behövs.
