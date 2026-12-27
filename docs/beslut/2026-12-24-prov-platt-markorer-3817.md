# Markörer, etiketter och bågar följer med i övergången glob ↔ Platt karta (#3817)

**Datum:** 2026-12-24

## Beslut
Steg 2 av provet `?prova=platt` byggs, efter DasKrokodils omdöme 2026-12-24 ("det flyter på snyggt på dator och mobil"). Det är kvar bakom provläget och av som standard; att göra det till standard kräver hans nästa omdöme.

- En formel (`js/platt-projektion.js`) räknar ytan, medaljerna, klungorna, etiketterna och Samtidigt-kortets bågar.
- Övergången ligger i en egen tillfällig ruta (`js/platt-prov.js`). Globens och Platt vyns ritning är oförändrade (beslut 4 och 6).
- Ett tryck under rörelsen avslutar den: en händelse väljs, en klunga öppnas, och annars går trycket vidare till den yta som tar över. Ett nytt tryck på Glob eller Platt karta vänder rörelsen.
- Under uppspelning byts vyn direkt, och ett nytt år eller en ny fönsterstorlek avslutar rörelsen, så att markörerna alltid hör till året som visas.

## Varför
Allt ska ligga kvar på sin plats medan klotet rullas ut, så att man ser att det är samma värld.

## Berör
Ersätter punkten om dolda markörer i [beslutet 2026-12-23](2026-12-23-prov-platt-overgang-3817.md). Zoomkoppling och att ersätta Platt vy är fortfarande inte beslutat.
