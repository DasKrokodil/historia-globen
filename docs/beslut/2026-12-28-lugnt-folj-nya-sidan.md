# 2026-12-28: Lugnt Följ i nya sidan, utan de gamla chipsen (del av #4572)

**Bakgrund.** När DasKrokodil på dev valde temat "Språk och skrift" läckte det gamla Följ-läget in: raden "Just nu" med chips ("Tema: …", "Förval ändrat", "Visar ± år …") och rutan "Lager medan du följer". Det blev rörigt.

**Hans svar (ordagrant, #4572, 2026-12-28)** på min rekommendation 2 (temaläget Följ blir ett lugnt uppspelningsfält i nya sidan utan de gamla chipsen): "Ja till alla tre".

**Min tolkning (inte hans ord):** ja till att nya sidan inte visar de gamla chipsen och lagerrutan under Följ. Gamla läget (`?vy=dagens`) är oförändrat.

## Vad som gjorts

- I nya sidan (`body.prova-amnen`) göms raden Just nu (`.just-nu`) helt och rutan "Lager medan du följer" när den bara innehåller temats lager (`data-bara-tema`, satt i `js/ui/legend.js`). Dolt med css; inget raderat. Det gäller varje Följ (tema, krig, rike, religion, plats), eftersom chipsen annars kommer tillbaka där; "Lämna Följ" i fältet gör det × på chipset gjorde.
- **Fältet som står kvar** är det befintliga fokusfältet (`#focus-bar`): Spela, Föregående/Nästa händelse, Spola tiden, Om temat och Lämna Följ. Jag valde att behålla det i stället för att bygga om det till `.amnen-spela` (minst ändring, och Spela ämnet byggs om av en annan session). Kontrollerat i webbläsaren, 400 och 1280 px: Nästa och Föregående byter händelse (1254 f.Kr. och 3300 f.Kr. för "Språk och skrift"), Spela och Pausa fungerar ("Fortsätt"), Spola tiden tar fokus, Om temat öppnar kortet, Lämna Följ stänger fältet.
- Lagren når man nu via Meny > Lager (punkt 1, egen pull request).
- Upptäcktsresande/resor nås via Meny > Kartor > Gammal karta (se beslutet om Kartor, Lager och Stöd sidan); ingen ny väg behövdes.
- Raden "Pausad vid … Nästa: …" göms också när fokusfältet har Spela/Fortsätt (tillsynens mobiltest: bara ett fält och det aktuella kortet ska synas). Kontrollerat med "Språk och skrift" och "Bildkonst och konsthantverk" på 400 px.
- Inga nya texter.

## Öppet

Fokusfältet och det öppna temakortet ligger över varandra på mobil. Det är fönsteröverlappningen som dagsrättningssessionen tar (#5190); jag rör det inte här.

Skärmbilder: `docs/storstadning/fas5/bilder/folj-2-lugnt-400.png` och `-1280.png`.
