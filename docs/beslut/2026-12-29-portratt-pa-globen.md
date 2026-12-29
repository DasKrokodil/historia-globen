# Porträtt av personer på globen (#5326)

Datum: 2026-12-29. Beslutat av DasKrokodil i #5326 ("Ja till 5326").

## Beslut

- Pilot med 13 personer (listan: händelser med `figure: "portrait"` i `data/handelser/`). Personen står som en stilla figur på globen: en oval mässingsram på en liten fot med personens egen bild, på samma sätt som tavlorna (`painting`) men med kaméns ovala form (#3149) så att man ser skillnaden på tavla och person.
- Bara fria porträtt (Public domain, CC0, CC BY) av avlidna personer, med bilden redan i kortet och bildtexten som märkning (posthumt eller senare verk står i bildtexten). Ingen illustration av ett verkligt ansikte; person utan fri bild behåller kamén.
- Högst tre porträtt samtidigt (`MAX_PORTRATT` i `js/figurer.js`), resten står kvar som kamé. Det vanliga taket för figurer gäller också.
- Bilden beskärs till ovalen med ansiktet i mitten (`PORTRATTSMITT`); raden under rubriken säger att porträtten är riktiga bilder, inte illustrationer, när bara porträtt syns.
- Valet av de 13: de vars bild redan ligger i `images/events/` och där ansiktet ryms i ovalen utan att klippas; blandade epoker, världsdelar och kön. Fler personer läggs till genom att sätta `figure: "portrait"` på en person med fri bild; testet `tests/personportratt.test.mjs` håller antalet inom pilotens 10–15 tills DasKrokodil bestämt annat.

## Varför

DasKrokodil 2026-12-29: "Jag hade också velat se bilder på personerna på globen på samma sätt som tavlorna visas men kanske i en annan sorts ram."
