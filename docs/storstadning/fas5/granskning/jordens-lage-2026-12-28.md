# Expertgranskning av jordens läge, 2026-12-28

Batchgranskning (#4659, villkor 2) av jordens läge i dev-bygget (`main`, `?prova=jorden`, `?geologi=1&ma=66`). Fyra läs-endast-agenter: `forhistoriker`, `geograf`, `larare`, `ux-tillganglighet`. Ingen data eller kod ändrades. DasKrokodil har beslutat (2026-12-28) att ingen mätning görs i telefonen (#1521 stängs; villkor 1 i #4659 faller).

**Begränsningar:** förhistorikern och geografen gjorde stickprov och öppnade inte bygget; läraren läste bara data och texter; UX körde bygget (400 och 1280 px) men inte skärmläsare, platt vy eller `stangmatning.mjs`. Wikidata-värden och fjäderstudierna är inte kontrollerade mot original. Notis: slakten.json har 54 släkten (uppdraget nämnde 29).

## MÅSTE före release

### Fakta (källkontroll mot PBDB/Wikidata)
- **F1 `mosasaurus`**: spannet 100,5–61,66 Ma visas som släktets tid, men gruppen dog ut vid cirka 66 Ma. 61,66 kommer från fynd med intervallet "Late Maastrichtian–Early Paleocene". Notisen nämner bara Wikidata (82–65). Skriv notis som för Eurypterus eller visa 66.
- **F2 `iguanodon`** 154,8–66: 66 kommer från poster märkta "? Iguanodon sp.". Säkra fynd ligger i 143,1–100,5 (Wikidata 126–122). Skriv osäkerheten öppet.
- **F3 `massospondylus`** 237–174,7 (PBDB-posterna som öppnades har max 201,4; Wikidata 200–183) och `ichthyosaurus` 227,3–100,5: spannet förklaras inte i notisen.
- **F4 dinosaurieturen, steget `tyrannosaurus-triceratops`, `fact`**: "Stegosaurus hade varit utdöd i cirka 80 miljoner år" mot turens egna PBDB-spann som överlappar (161,5–93,9 resp. 83,6–66). Skriv vilken källas tider som avses och att spannen överlappar.
- **F5 samma steg, `text`**: Tyrannosaurus står vid Sonora (Mexiko) men Montana i fjäderdinoturen; skriv att platsen är ett exempel och förklara skillnaden.

### Tillgänglighet och gränssnitt
- **U1 Escape avslutar inte Pangea-turen** (dator); "?" och Meny stänger med Escape. Fokus ska tillbaka till startknappen; överväg synligt kryss i turkortet.
- **U2 Turbilder**: `<img alt="">` i knapp med `aria-haspopup="dialog"`; knappens namn är bara bildtexten ("Reconstruction"). Namnet ska innehålla arten ("Rekonstruktion, Mamenchisaurus, öppna större bild").

## BÖR

### Fakta
- `argentinosaurus`: Wikidatas "9,6–9,2" står oförklarat i notisen (uppenbart fel); säg det.
- Släkten där PBDB-spannet är mycket längre än Wikidatas (Deinonychus 143–94 mot 115–108 m.fl.): notisen ska synas i faktarutan.
- `fjaderdinosaurierna`: Archaeopteryx vid 145 Ma, Wikidata 150,8–148,5; Chicxulub vid 65 Ma medan texten säger 66.
- Cryolophosaurus kan inte roteras vid 185 och 195 Ma (beslut 3780): kontrollera att appen visar "saknar beräknat läge" och inte tyst hoppar över eller ritar på dagens plats.
- Stickprova mot PBDB: Lystrosaurus `[-174.83,-85.13]`, Tyrannosaurus `[-109,31]` (osäker position), Dilophosaurus i Indien `[79.53,19.25]`. Märk ungefärligt läge eller ta bort.
- Dickinsonia visar hela Ediacara (635–538,8) mot studiens 575–539; Hallucigenia har `group` "Onychophora" trots omtvistad placering.
- Åldersfloden i turtexterna: `herrerasaurus` (~100 ord, mest PBDB-metod, falsk exakthet "137,05–100,5") bör avrundas och metoden flyttas till lärarfältet; ord som "Wegeners modell", "sibiriska trapparna", "de fem stora massutdöendena" saknar förklaring.
- Missförstånd: ingen tur säger att människor inte fanns då; steget `i-dag` säger inte att kontinenterna fortfarande rör sig. Siffror måste hämtas ur källa.
- Lärarfältet kopplar bara till geografi 7–9 (Lgr22); NO/biologi (evolution, fossil) är ett antagande tills det kontrollerats mot Skolverkets text.
- Åk 4–6: ingen väg för yngre elever (du-form, kortversion).

### Utseende och tillgänglighet
- Mobil: turkortet tar två tredjedelar av höjden; stegtext klipps av fasta knappar. "Mer"-raden växer över globen och "Om kartan" hamnar under kanten.
- Kartskivans märkning som rekonstruktion syns bara i "Om kartan" och i turtexterna; ingen permanent rad vid årtalet (föreslag: "Rekonstruktion (modell)").
- `?geologi=1&ma=66` visar dagens kust, `?prova=jorden&ma=66` rekonstruktionen: rekonstruktionen styrs av `prova`. Beslutsfråga inför påslag.
- Textstorlek under 12 px (`.geo-ends` 11,5, `.geo-ov-head` 11,2); träffytor under 44 px (±1/±10 40×44, tidsreglage 40, "Turn off" 32 px hög); gråtexter ej kontrastmätta.
- Verifiera i bygget att `figureNote` ("förenklade illustrationer, lika stora") syns vid varje figursteg, och att kartskivorna bär märkningen utan färg som enda signal och inte ger streck vid datumgränsen (180°).

## SENARE
- Kartan snäpper till källans steg (saknar t.ex. 55, 75, 100, 110, 115, 145 Ma): visa det.
- Slagsida mot Nordamerika/Europa i fynden (PBDB-begränsning): säg det öppet. Saknas: efter K–Pg, Afrika-tungt trias, människans plats i jordens historia.
- `kind: "historisk"` används för fossilfoton och museimodeller; se över typnamnet. Filens `note` säger "läses inte av appen än".
- Pangea-/dinosauriefrågor som hänvisar till kartan behöver textalternativ.
- Rubrikblocket på dator (udda form), `prefers-reduced-motion` (kartglidning `MOVE_MS`), 3D-figurerna (~30 px på mobil, ingen textmotsvarighet).
- Ej granskat: skärmläsare, platt vy, `stangmatning.mjs`, översättningar av ändrade texter.

## Verkställning
Issues skapas per spår (fakta, geografi/källor, UX, beslut). Se kommentaren i #4659.
