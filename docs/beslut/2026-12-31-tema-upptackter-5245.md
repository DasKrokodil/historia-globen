# 2026-12-31: ämnet Upptäcktsresor och raden "Se resorna" (#5245)

**DasKrokodil (2026-12-31), ordagrant:** "Gör som rekommenderat på dem och kör granskningen. Datasessionerna kan vänta. Annars kör i den upptäcktsresor och alltså 1:an och menyn 2:an." (svar på frågan om bland annat #5245, se kommentaren i issuet).

**Tolkningen (tillsynens och byggsessionens, inte hans ord):** ja till ett nytt tema "Upptäcktsresor" i `data/teman.json` (ingen ny kategori) med raden "Se resorna" som en länkande rad, inte en helskärmsscen, till turerna, Upptäcktsvyn och Spela resan.

## Namnet

Namnet "Upptäcktsresor" är DasKrokodils ord. Granskarna var oense: språkgranskningen föreslog "Resor och expeditioner", historikern och UX-granskaren råder att behålla namnet eftersom urvalet har färder över land (bland annat Mount Everest). DasKrokodil har ännu inte svarat på namnfrågan. Ett byte är en ändring av en rad (`name` i `data/teman.json`). På engelska heter temat "Voyages of discovery", som följer kategorin `upptackter`.

## Vad som byggts

- **Temat `upptacktsresor`:** 41 befintliga, källkontrollerade händelser, vyn Resor (lagren Händelser och Linjer), ikonen ankare. Inledningen på fem språk beskriver bara urvalet. Ingen ny händelse, ingen ny källa.
- **Temats linjer:** alla resor i `data/routes/` med kategorin upptäcktsresor hör till temat, även de som inte har en kopplad händelse. Annars hade till exempel Cooks och Zheng Hes resor varit dämpade i sitt eget ämne. Datan i `data/routes/` är oförändrad.
- **Raden "Se resorna"** i temakortet (bara nya sidan, som "Se språken"): fäller ut listan i kortet med Upptäcktsvyn (knappen heter "Visa gamla kartan") och resorna. Lämna och Escape fäller ihop den och ger fokus tillbaka till raden.
- **Att följa en resa** från listan ger i följraden knappen "Till ämnet Upptäcktsresor".
- **Spela resan** finns för fartygsresor med dagdatum (samma villkor som knappen under årtalet) och börjar ett par dagar in i resan, så att stoppet vid avresan inte pausar direkt. Den visas inte vid lugn eller minskad rörelse.
- **Liten ändring i `js/timeline.js`:** uppspelningens tidssteg kan inte längre bli negativt. Första bildrutan kunde annars flytta tillbaka året till avresedagen och pausa resan.
- **Liten ändring i `js/figurer.js`:** valet Följ skeppet står kvar på en följd resa även innan skeppet syns, så att det inte slås av vid avresedagen.

## Avvikelser

- Urvalet är handplockat. Zhang Qian, Mansa Musa, Mendaña, Balboa, Junko Tabei med flera finns som händelser men är ännu inte med i temat.
- Listan "Se resorna" (24 resor i `data/routes/`) och temats händelser (41) är olika urval.
- "Turerna" i beslutet är tolkade som resorna i `data/routes/` (Columbus, Cook, Magellan med flera), inte turerna i `data/turer/`.
- Koden är något mer än ett tema och en rad: listan ligger i `js/focus/resor.js`. Ingen ny scen och ingen ändrad datamodell.
