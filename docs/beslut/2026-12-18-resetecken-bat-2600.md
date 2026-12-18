# Resetecken: båten längs resor med belagd sjöväg (#2600)

**Beslutat på delegerat ok: DasKrokodil 2026-12-18 (nattkörningen, #3805); rekommendationen följdes.**

## Beslut
- Ikonvalet i #2597 (rekommendationen: **Båt B**, silhuett med två segel och skrov) görs som första version. Tecknet är den enda färdsättsikonen i första versionen; lastdjur och vandrare väntar på källkontroll per etapp (beslut 2026-12-01, #2598).
- Tecknet ritas i `js/layers/lines.js` på samma lagerbild som vägen (beslut 1, ekvirektangulärt), där skeppet förut var en prick, och bara på en etapp med `mode: "ship"`. Pergamentfärgad siluett med mörk kant (kontrast mot både hav och land, se #2597), cirka 24 bildpunkter i 2048-bilden. Ingen ny fil, inget nytt beroende.
- **Den neutrala pricken** är den prick resan redan hade (kategorins färg med mässingsring). Den ritas på etapper utan `mode`, alltså där färdsättet inte är källbelagt (de tre "Delvis"-etapperna i #2599).
- Upptäcktsvyns segelskepp (#101) är oförändrat.
- **Rörelse:** tecknet följer tidsreglaget, precis som pricken: det rör sig bara när året rör sig och står stilla vid pausad tid och vid etappens slut. Ingen egen animation, så Lugn rörelse och `prefers-reduced-motion` berörs inte.
- **Färdsättets namn:** klickrutan för vägen visar "Färdsätt: fartyg (källbelagt)" på etappens rad (`route.mode.ship` på fem språk). Där finns ingen teckenförklaring för resor, så namnet står i klickrutan.

## Ändrat
`js/layers/lines.js`, `js/ui/routepop.js`, `data/ui/*.json` (en ny nyckel), `tests/resetecken-2600.test.mjs`.
