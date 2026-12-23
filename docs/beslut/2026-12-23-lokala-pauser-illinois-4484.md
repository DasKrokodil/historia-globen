# Lokala pauser i Illinois och en viktig händelse på Kuba (#4484)

Med de nya händelserna från tiden före 1500 har delstatskortet Illinois tio synliga händelser och landskortet Kuba tio. Ingen av dem var markerad `top` eller `major`, och då skulle uppspelningen stanna vid alla. Testet i `tests/viktiga-platser.test.mjs` kräver ett urval.

- **Illinois** får en lista i `localStops`, samma mekanism som för Kalifornien, Västra Kapprovinsen och Västbengalen ([beslut 2026-12-16](2026-12-16-lokala-regionpauser-3751.md)). USA har redan nio viktiga händelser, som är taket, så en `major` i Illinois gick inte. Urvalet är sju händelser spridda över tiden: hundgravarna i Koster, Cahokia, Cahokia överges, branden i Chicago 1871, Vivekananda 1893, den första kärnreaktorn 1942 och valet av Barack Obama 2008.
- **Kuba** har kubanska revolutionen markerad med `major` (gjord i samma dagkörning, #3731).

Urvalet är gjort i dagkörningen 2026-12-23 och är ett förslag: DasKrokodil kan byta ut stoppen i `data/platser.json` och ta bort markeringen i `data/handelser/1946-1979.json`.
