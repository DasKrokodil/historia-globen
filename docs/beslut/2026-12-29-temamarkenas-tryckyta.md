# Temamärkena: tryckyta 44 px på pekskärm (#5284, punkt 2)

Beslut: DasKrokodil 2026-12-28, "Ja, gör enligt rekommendationerna i #5284".

- `.tz-dot` (osynlig yta under temamärket, 6 × 6 px) är 44 × 44 px på pekskärm och i smal skärm (som Visste du?-ytan, #4348); på mus och bred skärm kvar 24 px. Närmaste märke vinner vid överlapp.
- Årtalsraden (`.ticks`, bara text) tar inga tryck där, eftersom den låg ovanpå ytans nedre del; trycket går ändå till reglaget.
- Klungorna för Visste du? ändras inte (egen yta enligt #4576, spridning i #5279). Temamärkena slås inte ihop till klungor.
