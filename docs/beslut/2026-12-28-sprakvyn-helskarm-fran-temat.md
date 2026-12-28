# 2026-12-28: språkvyn som helskärmsscen från temat Språk och skrift (steg 1 av #5229)

**DasKrokodil (#5229, 2026-12-28), ordagrant:** på frågan om steg 1 (raden "Se språken" i temat Språk och skrift som öppnar helskärmsscenen) ska göras efter releasen svarade han: "Ja". Hans idé tidigare samma dag var att språkvyn (Språkens historia, #4725), som tändes på ett eget klot, ska kunna läggas på den stora globen när språktemat tänds. Releasen av nya sidan är ute, så steg 1 görs nu.

**Bara steg 1.** Steg 2 och 3 (gemensam tid, lager på stora globen) är inte beställda och rörs inte. Dialogens egen tid, brottet 1500 och de fyra sätten att titta är oförändrade. Pilotbeslutets punkt 4 ([2026-12-24-sprakens-historia-pilot-4725.md](2026-12-24-sprakens-historia-pilot-4725.md)) gäller alltså som förut.

## Vad som ändrats

- **Raden "Se språken"** i temakortet för `sprak-skrift` (bredvid "Öppna första kapitlet"), bara i nya sidan; `?vy=dagens` är orört. Raden ritas om varje gång kortet ritas om (omslag/innehåll, startrutan i `?prova=teman`). Följ-läget, temats händelser och kameran rörs inte.
- **Scenen är dagens nattklot** (`js/sprakhistoria.js`, `ritaNatt` oförändrad) i samma dialog, som helskärm på mobil och som stort fönster på dator. Den får märket "Språk och skrift", en synlig **Lämna**-knapp (minst 44 px; korset döljs i scenen), Escape stänger, fokus går in i scenen och tillbaka på raden "Se språken" när den stängs (temakortet ritas då om; öppna kort stängs av en dialog enligt stängregistret).
- **Medaljer och Samtidigt-bågar syns inte** i scenen (klassen `sprak-scen` på `body` döljer dem; dialogen täcker dessutom fönstret), och **inga andra fönster är öppna samtidigt**: dialogen går genom stängregistret (`surfaces.opened`).
- **Listan med språk i text och aria-live följer med** oförändrade.
- **Punkterna** (`js/sprakhistoria-klot.js`) har en ljus kontur och skiljs åt på form, inte bara färg: cirkel (läsbart eller talas), ring (skrivs men talas inte, eller inga belägg), fylld romb (texterna slut, eller talas inte längre), öppen romb (mörker: inga texter, men språk) och kvadrat (del som ett nytt språk växte ur). Formerna gäller även när dialogen öppnas från Lager, eftersom klotet är gemensamt.
- **Teckenförklaringen** ligger bakom en "?"-knapp (44 px, `aria-expanded`), stängd från start, och läggs ovanpå globen så att klotet inte krymper.
- **Ny gränssnittstext** i alla fem `data/ui/{sv,en,de,es,fr}.json` (`theme.sprak.open`, `prova.sprak.scen.*`, `prova.sprak.fork.*`), artigt tilltal. Ingen ny data, ingen ny kategori, inget nytt beroende.
- **Kontroll:** `Språkvyn från temat (sprakscen)` i jobbet amnen (`tests/jobb.json`), på 400 och 1280 px. Skärmbilder: `docs/storstadning/fas5/bilder/5229-*.png`.

## Min tolkning (byggsessionens, inte hans ord)

- "Provläge eller bakom nya sidan": jag valde nya sidan (`arNyaSidan`), eftersom raden är en del av temakortet i nya sidan och gamla läget ska vara orört. Det finns därför inget eget `?prova=`-namn.
- Funktionen som öppnar scenen (`app.oppnaSprakScen`) ligger tidigt i `js/main.js`, så att raden fungerar även när temat börjar ur en adress innan starten är klar.
- Formerna ändrar punkterna också i den gamla dialogen (Lager > Språkens historia). Vill DasKrokodil ha dem oförändrade där är det en liten ändring.
