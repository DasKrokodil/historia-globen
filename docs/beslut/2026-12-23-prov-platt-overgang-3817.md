# Mjuk övergång mellan glob och Platt karta, bakom ?prova=platt (#3817)

DasKrokodil sa ja 2026-12-16 till steg 1: en animerad övergång som utlöses av Glob/Platt-knappen, därefter den befintliga ytan.

- Övergången ritas i `js/platt-prov.js` på en tillfällig canvas med egen WebGL-kontext; globens och Platt vyns ritning är oförändrade (beslut 4 och 6).
- Markörer, klungor, etiketter och bågar följer inte med, de döljs under de 0,8 sekunderna. Det prövas först om rörelsen är värd att bygga vidare på.
- Med provet centreras Platt vy på det man såg på klotet, och globen vrids till kartans mitt när man går tillbaka.
- Lugn rörelse, prefers-reduced-motion, regionvyn och jämförelsen ger ett direkt byte.
- Zoomkoppling och att ersätta Platt vy är inte beslutat.
