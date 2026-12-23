# Skog förr i Nordamerika ur LegacyVegetation (#3799)

**Datum:** 2026-12-23. Beslutat på delegerat ok: DasKrokodil 2026-12-23 ("Kör på med allt i backloggen", #4497). #3799 var parkerat tills en annan källa med känd, förenlig licens gick att hämta från molnet; det villkoret är uppfyllt.

## Beslut
- **Källa:** LegacyVegetation för Nordamerika (Herzschuh, Ewald, Schild m.fl. 2025, PANGAEA 963612, **CC BY 4.0**) i stället för Dryad-filen, som fortfarande svarar 403. Samma sorts modell (REVEALS), 1 040 platser.
- **Samma lager, samma bild:** Nordamerika ritas i de 25 bilder som redan finns, med samma tidsfönster och klasser. Kartans ruta blir `[-165, 10, 60, 80]`. Ingen ny rad i Lager och ingen ändrad datamodell.
- **Från platser till rutor:** underlaget är per plats. Vi tar medelvärdet per plats och tidsfönster och sedan medelvärdet av platserna i varje ruta om 1°. Artikeln säger att små sjöar och myrar ska användas som medelvärde av flera platser.
- **Randig (osäker) ruta:** en enda plats som inte är en stor sjö (minst 50 hektar), eller spridning minst lika stor som värdet. Det motsvarar regeln för Europa. Ungefär hälften av rutorna blir randiga.
- **Två metoder sida vid sida:** Europa och Nordamerika är beräknade av olika forskargrupper på olika sätt. Osäkerhetstexten säger det och råder till försiktighet när man jämför.

## Varför
Lagret visade bara Europa, och det gav en skev bild. Den nya källan går att hämta öppet och har tydlig licens både på posten och i artikeln.

## Berör
`tools/skog_forr.py`, `data/bildlager.json`, `images/lager/skog-forr-*.png`, `data/utkast/skog-forr/`, `data/sources.json`. Ersätter raden om Nordamerika i [beslutet 2026-12-17](2026-12-17-skog-forr-pa-globen-3798.md).
