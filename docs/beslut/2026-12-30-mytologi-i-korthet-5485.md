# Beslut 2026-12-30: Grekisk och nordisk mytologi i korthet

Del av #5485.

## DasKrokodils ord (ordagrant)

> "Jag hade velat att det fanns en lite sammanfattning kring tex grekisk mytologi osv."

> "Skriv sammanfattning kring grekisk och nordisk mytologi"

Det andra var svaret på rekommendationen: ett kort "i korthet" överst i gruppen Gudar och hjältar i väsenlistan, med källor och fem språk.

## Vad som byggs

- Två sammanfattningar i listan över väsen, under **Gudar och hjältar**: **Grekisk mytologi i korthet** och **Nordisk mytologi i korthet**. De är öppna från början och går att fälla ihop.
- Varje sammanfattning har tre stycken om det som berättas och sedan **Vad är belagt?**, som skiljer berättelserna från det man vet, nämner dem som tror på gudarna i dag och pekar på källorna.
- Första steget i turerna om Herakles och Tor har en mening som talar om var sammanfattningen finns. Ingen länk, för det kräver ny kod.
- **Nytt valfritt fält:** `intros` i `data/prova-vasen.json`, beskrivet i [datamodell.md](../datamodell.md) och kontrollerat i `scripts/validate-site.py`.

## Val: två sammanfattningar i samma grupp

Herakles ska stå under den grekiska och Tor under den nordiska. Varje sammanfattning räknar därför upp sina gestalter (`beings`). Rubriken Gudar och hjältar är kvar, och väsendena får inget nytt fält. Alternativet, en ny grupp per mytologi på varje väsen, hade ändrat fler poster.

## Källor

| Uppgift | Källa som öppnats |
|---|---|
| Kaos och jorden, Kronos som slukar barnen, Zeus på Kreta, titanerna, Zeus som kung | Hesiodos, Theogonin, rad 116, 453–506, 617–885 ([Theoi](https://www.theoi.com/Text/HesiodTheogony.html)) |
| Gudarnas områden, att de tolv varierar, hjältarna, romarna, dyrkan, tiden då myterna skrevs ned | [Store norske leksikon](https://snl.no/gresk_mytologi) |
| Dagens utövare, hellenism | [Wikipedia](https://en.wikipedia.org/wiki/Hellenism_(modern_religion)) |
| Is och eld, Ymer, de två träden, jorden som stiger ur havet, de två människorna | Snorres Edda, Gylfaginning ([Project Gutenberg](https://www.gutenberg.org/ebooks/18947)) och [Store norske leksikon](https://snl.no/norr%C3%B8n_mytologi) |
| Asar och vaner, Loke, Yggdrasil, Bifrost, när och var myterna skrevs ned, ortnamn och bildstenar | [Store norske leksikon](https://snl.no/norr%C3%B8n_mytologi) |
| Skapelsen, Ragnarök och den nya jorden i eddadikten | Voluspo, inledningen ([Wikisource](https://en.wikisource.org/wiki/The_Poetic_Edda_(tr._Bellows)/Voluspo)) |
| Dagens utövare på Island | [Wikipedia](https://en.wikipedia.org/wiki/%C3%81satr%C3%BAarf%C3%A9lagi%C3%B0) |

## Min tolkning (inte hans ord)

- Övriga mytologier i inventeringen får sin sammanfattning först när han har sett de här två.
- Egen startsida per mytologi är fortfarande nästa steg efter piloten; texterna kan flyttas dit.
