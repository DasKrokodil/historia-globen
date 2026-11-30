# Faktapipeline: kandidater och råmaterial samlas in i förväg

**Datum:** 2026-11-30 (DasKrokodil i chatten: "ja till 1–6", på rekommendationen i #2580)

**Underlag:**
- kartläggningen [docs/granskningar/2026-11-30-faktabehov-per-milstolpe.md](../granskningar/2026-11-30-faktabehov-per-milstolpe.md);
- förstudien [docs/granskningar/2026-11-22-pipeline-forstudie.md](../granskningar/2026-11-22-pipeline-forstudie.md);
- [beslutet 2026-11-22 om bildpipelinen](2026-11-22-bildpipeline-pilot.md). Punkt 5 i det beslutet sa att faktapipelinen kräver en egen beslutsfil. Det är den här.

## Beslut

1. **Faktapipelinen startas** för täckningsluckorna i 6.7.0 och länderna i 6.6.3–6.6.5 (#2583).
   - Ett skript skriver kandidater ur Wikidata till `data/utkast/` med `review: "draft"` och utan `summary`.
   - Kvoten är per världsdel, med högst 25 % krig per batch (som #61).
   - Programmet sätter aldrig `two-sources`, aldrig `review` över `draft` och skriver aldrig utanför `data/utkast/`.
   - En agent öppnar källan, skriver texten och flyttar posten till `data/handelser/` som i dag. Källpolicyn gäller oförändrad.
2. **Hämtningen får gå i GitHub Actions** när Wikidata ber oss vänta (HTTP 429). Arbetsflödet följer mönstret i `bild-ej-hamtade.yml`: det körs för hand, och resultatet hamnar på en egen gren utan pull request. Skriptet går också att köra för hand (#2583).
3. **Jordens historia hämtas** (tidsskalan ur ICS-tabellen och kartorna ur PaleoCoastlines) när licens- och källkontrollen i #1510 är klar, enligt #1514 och #1515. Råfiler bearbetas av skript och checkas inte in i full storlek.
4. **Kandidatlistor för Idébanken** tas fram för personer (#161), byggnadsverk (#162), medicin (#85), teknik (#1111), universitet och bibliotek (#482) och politisk historia (#461). Listorna har bara antal per världsdel, Q-id, år och plats, ingen text. Arbetet görs efter att skriptet i punkt 1 är prövat (#2584). Idéerna stannar i Idébanken tills DasKrokodil väljer.
5. **Källsökning** görs för de sex behov som saknar källa med förenlig licens: #55, #8, #58, #249, #2544 och #2345 (#2585). Utfallet avgör om version 9 ligger kvar i planen.
6. **Ingen insamling i förväg** för skola, lärarstöd, turer, mytologi och andra kurerade teman. Den faktan skrivs när funktionen byggs, eftersom presentationen avgör vad som behövs.

## Ändrad regel

Regeln "Stora datamängder fylls på först när tekniken för dem fungerar" i [versionsplanen](../referens/versionsplan.md) gäller fortfarande det som **visas** på globen. Kandidater och råmaterial i `data/utkast/` får samlas in i förväg, eftersom appen inte läser den katalogen.

## Varför

Ett program kan hämta årtal, plats och gränser men inte avgöra om en uppgift stämmer. Därför gör pipelinen kontrollen billigare men inte onödig: förstudien uppskattade besparingen till 10–30 % för fakta. Insamling i förväg lönar sig där datamodellen är känd (täckning, länder, Jordens historia) och där listorna hjälper till att välja (Idébanken). Den lönar sig inte för kurerat innehåll, där det som ska visas styr vilken fakta som behövs.

## Berör

- [docs/referens/versionsplan.md](../referens/versionsplan.md) (regeln om stora datamängder)
- [docs/kallor.md](../kallor.md), avsnittet "Utkast från massimport" (uppdateras i #2583)
- `tools/`, `tests/`, `.github/workflows/` och `data/utkast/` (i #2583)
