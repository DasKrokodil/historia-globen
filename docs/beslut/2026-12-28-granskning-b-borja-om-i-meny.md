# Granskningens dagsrättning: Börja om syns i Meny på nya sidan (2026-12-28)

Del av #4572, fynd 6 i `docs/storstadning/fas5/granskning/ny-sida-2026-12-28.md`. DasKrokodil valde k1 och mellanreleasen 2026-12-26 (ordagrant i #4572, kommentar 8103901669).

**Orsak:** Börja om från början (`#btn-restart`) fanns i koden men hela raden `.menu-end` doldes av `body.prova-amnen` (CSS-raden för det k1 döljer), så besökaren hittade den aldrig. Raden visas nu. Knappen ber först om bekräftelse och återställer året, startbilden, lagren och alla kategorier, vilket också släpper ett valt ämne (provat). Ingen ny text. Min tolkning: "Lämna turen" som återställer året rörs inte; den går redan tillbaka till året man var på, och problemet i loggen var tidsskalan, som är ett Tillbaka-beteende (DasKrokodils beslut). Bild: `docs/storstadning/fas5/bilder/granskning-b-borja-om-efter-400.png`.
