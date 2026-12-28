# 2026-12-28: ämnesarket med en rad per ämne, turer och teman bakom ett tryck (C4, del av #4572)

**DasKrokodil valde k1 och mellanreleasen 2026-12-26** (ordagrant i #4572, kommentar 8103901669).

**DasKrokodil (#4572, 2026-12-28), ordagrant:** "Ja till alla fyra" på granskningens C1–C4 ([ny-sida-2026-12-28.md](../storstadning/fas5/granskning/ny-sida-2026-12-28.md), avsnitt C). C4 var: "Ämnesarkets innehåll (fynd 2): en rad per ämne, turer och teman bakom ett tryck. Rekommendation: ja." Ämnesnamnen behålls som i `data/amnen.json` (DasKrokodil 2026-12-27, i beslutet 2026-12-28-startbilden-slimmad-k1).

## Vad som ändrats (bara nya sidan; gamla läget och produktionen oförändrade)

- **En rad per ämne:** prick, namn, siffra, och en rad beskrivning under namnet (alla nio rader ryms på 400 × 800 utan scroll). Siffran står ensam; "908 händelser" finns kvar för skärmläsare. Förklaringen ovanför listan är kortare: "Siffran är antalet händelser. Alla har en källa." (förut "Antalet är händelser i datan. …").
- **Turer och teman bakom ett tryck:** en pil (›) vid raden öppnar ämnets turer och teman; de tunna "Turer i ämnet (18)" och "Teman i ämnet (3)" mellan ämnena är borta. Pilen finns bara på ämnen som har något, så inget dött klick. Det ligger kvar som förut i koden, bara dolt tills pilen trycks.
- **Beskrivningarna i `data/amnen.json` är förkortade till en rad** på alla fem språk (sv först). Bara förkortning: ingen ny uppgift tillkommer.
- Nya texter: `amne.more` (pilens namn) och kortare `amne.sheetNote`, på alla fem språk i `data/ui/`. Antalet oöversatta texter är oförändrat (inga).

## Min tolkning (byggsessionens, inte hans ord)

- "En rad per ämne" tolkade jag som namn + en rad beskrivning, inte bara namn.
- **Det som förkortningen tar bort och som DasKrokodil kan vilja ha kvar:** två upplysningar ur de långa texterna: att fredsslut och våld mot civila fördelas mellan Makt och riken och Krig och konflikter ("En del fredsslut finns här, andra under Makt och riken"), och att barn och familjeliv än så länge är en liten del av Människan och samhället. Båda är ärlighet om var saker ligger, inte påståenden om historien, men de syns nu inte i arket. Jag startade inte `historiker` eftersom inget sakinnehåll lagts till eller ändrats; vill DasKrokodil ha upplysningarna tillbaka är det ett separat litet issue (till exempel under pilen).
- Pilen är ett tecken utan ord (med namn för skärmläsare och som tooltip). Vill han ha ett ord, "Turer", är det en ändring i en sträng.
