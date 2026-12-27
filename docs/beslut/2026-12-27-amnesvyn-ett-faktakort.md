# Ämnesvyn: ett faktakort för alla tidsåldrar (2026-12-27, #5089)

DasKrokodil valde koncept k1 och mellanreleasen 2026-12-26 (ordagrant i #4572, kommentar 8103901669). Ämnesvyn ligger av som standard bakom `?prova=amnen`.

**Val (G3 i `docs/storstadning/fas4/kombination.md`, k1):** de 16 tidsåldersskinnen i faktarutan (`.frame-*`, #129) stängs av i ämnesvyn. Alla kort får samma kant och samma skugga som grundkortet. Klassen `frame-*` ligger kvar på kortet och datan är orörd; utan provläget är skinnen som förut. Bara CSS, sist i `css/style.css`.

**Inte med:** typsnittsregeln (Instrument Sans för text, Plex Mono bara för tal). Den kräver ett eget beslut av DasKrokodil (ark-p0, punkt 3) och görs inte här.

Reversibelt: raderna tas bort, eller provläget lämnas.
