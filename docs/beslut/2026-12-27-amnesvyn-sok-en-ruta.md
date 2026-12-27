# Ämnesvyn: Sök som en ruta med grupperade träffar (2026-12-27, #5089)

DasKrokodil valde koncept k1 och mellanreleasen 2026-12-26 (ordagrant i #4572, kommentar 8103901669). Ämnesvyn ligger av som standard bakom `?prova=amnen`.

**Val (V2 i `docs/storstadning/fas4/kombination.md`, k1):** i ämnesvyn döljs de elva flikarna, Ordna-raden och Gruppera efter tid i Sök. Kvar är en ruta: fältet har fokus vid öppning, och träffarna står i grupper efter slag (Linjer, Händelser, Teman, Länder och landskap …), den bästa gruppen först. Under en sökning är grupperna utfällda och visar sitt antal.

**Gruppering:** efter slag, som den befintliga fliken Alla redan gör; ingen ny gruppering och ingen ny sökkod (`search-index.js` och `focusmenu.js` är orörda). Bara CSS sist i `css/style.css`.

**Följd:** ett sparat sorteringsval (`hg-focus-sort`) syns inte i ämnesvyn men gäller; "Rensa" i träffraden återställer det. Villkoren i kombination.md (årtal, böjningsformer, engelska, flera ord, sök under ämne) är sökkvalitet och hör till egna issues.

Reversibelt: en CSS-regel.
