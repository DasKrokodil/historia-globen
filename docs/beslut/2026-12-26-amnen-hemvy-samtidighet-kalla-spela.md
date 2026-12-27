# Ämnena, spår 2C: hemvy, samtidighet, källa på kortet och Spela ämne (provläget ?prova=amnen)

Beslutat av DasKrokodil 2026-12-26: han valde k1 (Dagens sajt, rensad, med scener) och mellanreleasen, ordagrant i #4572, kommentar 8103901669 ("Ja, förbered PRen och kör spåren samt med de föreslagna valen med förval."). Det här är byggbeskrivningen för issue #5056.

## Vad som byggs (allt bakom ?prova=amnen, av som standard)

- `js/amnen-hemvy.js` (regler, testade i node) och `js/ui/amnen-kort.js` (gränssnitt). Inga fakta i koden: hemvyns ögonblick är Visste du?-kortet `mammut-pyramid` i `data/funfacts.json`; det måste vara `two-sources`, och året tas ur händelsernas överlapp i datan (och måste ligga i kortets eget `show`-fönster, annars ingen hemvy). Startbilden är en stillbild och startar ingenting självt.
- Regeln "något led": Visste du?-kortet syns när något led ligger i det valda ämnet (his-p0 K1), via `FunFacts.ledRegel`. Utan valt ämne gäller regeln som förut. Raden "Samtidigt i andra ämnen" räknas ur ämnena i `data/amnen.json` (spår 2A).
- Källan under texten: en rad per led ur `data/sources.json`; ett led utan källa står kvar med "källa saknas". "Källorna skiljer sig" visas intill statusraden när någon händelse har en anteckning av typen `disagreement`.
- Sök tar årtal (`1066` ger Hastings först; f.Kr. räknas astronomiskt) och följer ämnet: träffar i ett annat ämne ritas inte som markörer, står sist och märks "Annat ämne".
- Spela ämne: ändligt, "N av M", "Slut på ämnet", läsfartstakt (160 ord per minut, 4–14 s), startar aldrig av sig självt, pausar vid tragedier (`tragedy` i `data/moments.json`) och vid katastrofer.
- Långt tryck på globen öppnar Samtidigt; den synliga knappen Samtidigt är alternativet.
- Ny text på alla fem språk i `data/ui/` (nycklar `amnen.*`).

## Inte med (se issuet "Överlämning 2C")

De 22 gamla temana som underrader i Sök, Enter på globen som öppnar Samtidigt, och Tillbaka/adress (spår 1A, #5049).
