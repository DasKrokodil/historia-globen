# Duken och Stor text är en lösning (#4205 och #4223)

Datum: 2026-12-21. Bygger på DasKrokodils ja 2026-12-20 till beslut 2 och 3 i stora grepp (duken som grund för ett enda klassläge, tillsammans med projektorskalan) och beslut 4 i designgranskningen (skala upp på stora skärmar, Stor text i Inställningar), samt valet 2026-12-21 av IBM Plex Mono för årtalets siffror (#4211).

## Vad som gäller

- **Duken är lektionsläget (#795) i ett lugnare skick, inte ett eget läge.** Den startas med `v=duk` i en lektionslänk (`#t=<tur>&m=lektion&v=duk`) eller med knappen Visa på duken i lektionsbandet. Adressen bär valet, så en omladdning behåller duken. Lektionsbandet finns kvar som reserv (Vanlig lektionsvy). Inget annat klassläge byggs.
- **Innehållet är oförändrat.** Faserna är Berätta (stegets kort) och Samtal (stegets `question` och möjliga `answer`), sist lektionens `exitTicket` och `exitAnswer`. Inget nytt datafält och ingen elevkod.
- **Utgångarna är lektionens.** Lämna lektionen (läraren direkt, eleven efter en fråga, #4208) och Esc, som alltid frågar först (#4209).
- **Det stora årtalet är det vanliga årtalet i sidhuvudet**, större. Det har samma siffror som överallt (IBM Plex Mono, `--f-mono`) och ingen egen typsnittsregel.
- **Förstoringen är en variabel**: `--ui-scale` (1, 1,25 eller 1,5), satt av klasserna `ui-big` och `ui-huge` på `#app` (js/ui-scale.js). Från 1 600 px bredd är det 125 %; Stor text (projektor) ger 150 % där och 125 % på skärmar från 900 px. Under 900 px förstoras inget. Valet sparas bara i webbläsaren (`hg-stor-text`).
- **Typskalan (#4206):** när `--fs-1` till `--fs-5` finns ska de multipliceras med `--ui-scale`, till exempel `--fs-3: calc(16px * var(--ui-scale))`. Förstoringen i css/style.css är ett tillägg som kan tas bort rad för rad när skalan bär den.
- Årsskalan dimmas inte längre under tur och lektion. `--parchment-dim` och `--control-line` är oförändrade (prövas först på en riktig duk).
