# 2026-12-28: Menyn i nya sidan får Kartor, Lager och Stöd sidan (del av #4572)

**Bakgrund.** DasKrokodil provade nya sidan på dev (mobil) och saknade kaffeikonen, Platt vy, Gammal karta, Jämför två tider, upptäcktsresande och vyerna för språkfamiljer och ord. De fanns kvar i koden, men k1 döljer de gamla knapparna och Meny hade ingen väg till dem.

**Hans svar (ordagrant, #4572, 2026-12-28)** på mina tre rekommendationer: "Ja till alla tre". Rekommendation 1 var att Meny får tre nya poster: Kartor (Platt vy, Gammal karta, Jämför två tider), Lager (dagens lagerpanel som den är) och Stöd sidan (kaffeikonen/stödlänken).

**Min tolkning (inte hans ord):** ja till alla tre punkterna som jag formulerade dem. Startbilden (K1) och designbesluten C1–C4 ändras inte.

## Punkt 1: Kartor, Lager och Stöd sidan i Meny (den här pull requesten)

- **Kartor** är en rad i Meny (ikon, namn, pil) som fäller ut Glob, Platt karta, Gammal karta (resorna, upptäcktsresande) och Jämför två tider. Knapparna är de gamla (samma id, samma kod); de flyttas bara in under raden. Raden är hopfälld varje gång Meny öppnas.
- **Lager** är den gamla knappen, nu synlig igen i Meny. Den öppnar dagens lagerpanel som den är, med språkfamiljerna, orden, väsen, musik, relief och övriga lager.
- **Stöd sidan** är den gamla kaffelänken (ko-fi, ny flik), nu synlig igen i Meny med texten "Stöd sidan". Den döljs som förut för elever i lektionsläget och i presentationsläge.
- **Upptäcktsresande/resor:** de nås via Gammal karta (lagret `discovery`), alltså under Kartor. Ingen ny väg behövdes. Vyerna för språkfamiljer och ord ligger i Lager.
- Nya texter `amne.kartor` och `amne.stod` på alla fem språk. Inget raderat; gamla läget (`?vy=dagens`) är oförändrat.
- Skärmbilder: `docs/storstadning/fas5/bilder/meny-1-*.png` (400 och 1280 px).
