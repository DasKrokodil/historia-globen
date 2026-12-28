# "Välj ett ämne" ligger ovanför Visste du?-kortet (2026-12-28)

Del av #4572. Underlag: granskningsrapporten `docs/storstadning/fas5/granskning/ny-sida-2026-12-28.md`, avsnitt C2. Rapportens rekommendation var "ja, flytta den ovanför kortet och ge den egen luft". DasKrokodil svarade på mitt förslag med orden: "Gör som rekommenderat" (2026-12-28). Min tolkning: det gäller alla rekommendationer i rapportens avsnitt C och i min sammanställning.

**Gjort:** kortet och fliken står på tidsradens ovankant; ämnesraden lyfts med kortets höjd (`--ovan`, mäts med ResizeObserver i `js/amnen-ark.js`), så att "Välj ett ämne" alltid ligger cirka 12 px ovanför kortet, på mobil och dator. Min tidigare marginal på 12 px under raden (fynd 4) är borttagen, eftersom den inte behövs längre. När faktarutan (detail) är öppen är kortet dolt och raden ligger som förut. Bilder: `docs/storstadning/fas5/bilder/beslut-amne-ovanfor-400.png` och `-1280.png`.
