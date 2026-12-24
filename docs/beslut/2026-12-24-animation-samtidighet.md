# Animationer på globen: samtidigheten, ett tidsfönster i hela världen (#4739)

**Datum:** 2026-12-24 · **Del av:** #4739 · Bygger vidare på [serien](2026-12-24-animation-serie.md). DasKrokodil sa ja 2026-12-24: "Bygg serier och samtidighet".

## Beslut
1. **Scenen `samtidighet`** visar ett kort tidsfönster. Kameran står still, tiden går lika fort hela vägen, och platser lyser upp när deras händelse börjar.
2. **En punkt lyser under händelsens egen tid** i `data/events.json` och står sedan kvar svagare. I slutbilden lyser alla, så att man ser dem tillsammans.
3. **Den delar kod med `serie`.** Posten är också här en lista med händelser, utan egna fakta. `years` har bara två hållpunkter: fönstrets början och slut.
4. **Ingen rangordning.** Texten säger att platserna är samtida, aldrig vem som var störst, först eller mest utvecklad.
5. **Tre fönster från början:**
   - Åren 1000–1300: Gedi, Cahokia, Timbuktu, Angkor Wat, Cusco, Stora Zimbabwe och moai på Rapa Nui.
   - 2700–2300 f.Kr.: Stonehenge, Caral, Cheopspyramiden, Mohenjo-daro och Saqqaqkulturen. Det valdes för att det är lugnt, har fem världsdelar och ligger nära projektets idé om oväntad samtidighet.
   - Musik 1916–1917: La cumparsita, Pelo telefone och Livery Stable Blues. Alla tre ligger i Amerika, så kartan visar Amerika och Atlanten (`frame`).

## Osäkert
- Spannet i en händelse betyder olika saker: byggtid för Angkor Wat, stadens tid för Cahokia, osäker grundning för Gedi. Bildtexten säger att åren är ungefärliga.
- Moai dateras olika: händelsen har cirka 1250–1500, och en studie från 2020 låter plattformarna börja på 1300-talet.
- La cumparsita: Wikipedia anger 1916, Montevideos stad 1917. Händelsen har fått en not om det.
- Cheopspyramiden: murbruket ger 2620–2484 f.Kr., Store norske leksikon cirka 2509–2483 f.Kr. för kung Cheops.

## Konsekvenser
Arkitekturen är oförändrad. Nya fönster är en post, en fil i `data/animationer/` och inga ändringar i koden.
