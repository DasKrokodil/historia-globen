# Granskningens dagsrättning: inga globetiketter under medaljerna (2026-12-28)

Del av #4572, fynd 8 (kollisionsregeln) i `docs/storstadning/fas5/granskning/ny-sida-2026-12-28.md`. DasKrokodil valde k1 och mellanreleasen 2026-12-26 (ordagrant i #4572, kommentar 8103901669).

Etikettreglerna i `js/controllers/labels.js` räknar nu medaljerna (`.prova-medalj`) som blockerade ytor, som knapparna längst ned, så att en händelseetikett inte läggs bakom en medalj och klipps. Raden "Du tittar på 1325" och antalet medaljer är DasKrokodils beslut och rörs inte. Bild: `docs/storstadning/fas5/bilder/granskning-b-etiketter-1325-efter-400.png`.
