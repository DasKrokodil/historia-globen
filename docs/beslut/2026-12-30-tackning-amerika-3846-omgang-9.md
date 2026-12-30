# Täckning för Amerika, omgång 9 (#3846)

Beslutat på delegerat ok: DasKrokodil 2026-12-23 ("Kör på med allt i backloggen"); rekommendationen i #3761 följs.

## Beslut

Fem amerikanska regioner går från tre till fem händelser (räknat med `tools/regioner_tackning.py` 2026-12-30). Varje händelse har minst en öppnad källa (kontrollerad 2026-12-30) och är `source-checked`; `two-sources` sätts inte.

| Region | Händelser |
|---|---|
| Arica y Parinacota (Chile) | Jordbävningen och tsunamin 1868, Chinchorro blir världsarv 2021 |
| Puno (Peru) | Ångfartyget Yavari 1870, Candelariafesten 2014 |
| Chihuahua (Mexiko) | Staden grundas 1709, kristallgrottan i Naica 2000 |
| Puntarenas (Costa Rica) | Skattjägaren på Cocosön 1897, Corcovado blir nationalpark 1975 |
| Caracas (Venezuela) | Staden grundas 1567, upploppen Caracazo 1989 |

- **Arica 1868:** magnituden och antalet döda skiljer sig kraftigt mellan källorna (omkring 300 till 70 000 döda). Inget antal står i texten, och `note` förklarar varför. Skalvets mitt låg till havs, markören står i Arica.
- **Chinchorro:** världsarvet har tre delar. Markören står i Arica (`locationPrecision: region`).
- **Caracazo:** det officiella antalet döda är 276, men det är omstritt. Det står i `note`.
- Ingen ny händelse har kategorin krig.

## Inte byggt

Fyra amerikanska regioner har kvar tre händelser: Mato Grosso, Moquegua, Castries och Dominikanska republikens huvudstad.

Dominikanska republikens huvudstad valdes bort trots öppnade källor. Landet har åtta händelser, och med två till får det fler än nio. Då kräver `tests/viktiga-platser.test.mjs` att en händelse märks som `major`, och det valet lämnas till historikern. Uppslag med redan öppnad källa: Santo Domingo grundas 1496 eller 1498 (Unesco, Wikipedia) och Montesinos predikan 1511 (Wikipedia).
