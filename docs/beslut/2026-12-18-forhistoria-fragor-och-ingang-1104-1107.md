# Förhistorien: frågorna i #1104 och elevens väg in i #1107

**Beslutat på delegerat ok:** DasKrokodil 2026-11-14 (”Följ rekommendationerna” på båda issues) och 2026-12-15 (nattkörningen, #3805). Ett beslut om att redovisa det som redan är byggt och lägga till quizfrågor; inget i gränssnittet ändras.

**Datum:** 2026-12-18

## #1104, fråga 1 och 2 (Fokus på en art)
Artlagret finns sedan #3721–#3727 (`data/arter.json`, temat *Människoarter*, arttabellen och kroppskonturerna). Så här är det byggt, och det blir svaret:

1. **Vilket år visar rubriken när fyndet har ett spann?** Spannets början. Raden i arttemat hoppar till fyndets startår (`row.year` i `js/focus/theme.js`), klippt till tidslinjens gränser; ligger fyndet före reglagets början visar kortet det verkliga årtalet och noten `theme.beforeScale`.
2. **Pausar uppspelningen vid arter?** Nej. Uppspelningen hoppar inte mellan arter. Ett klick på en artrad pausar uppspelningen och flyttar året (`app.timeline.pause()`), så att eleven kan läsa kortet.

Resten av #1104 var redan byggt: minsta Samtidigt-fönster och text för tomt läge (#1958), epokknapparna (#3965) och att ett slutår i förhistorien inte ger riken (#756).

## #1107 (elevens väg till förhistorien)
- **Snabbhopp och epokknapp:** #3965.
- **Tur, lärarfält och elevblad:** turerna *Människans vandring* och *Stenåldern i Norden* med lektionsfält (#4030, #4034); *Människans vandring* har också lektionsläge (tidslås 100 000–10 000 f.Kr.).
- **Samtidighetsjakt före 3000 f.Kr.:** uppdraget för år 10 000 f.Kr. på lektionen *Människans vandring* (#4030).
- **Ordlista:** förhistoria, stenålder och epokerna finns i `docs/ordlista-oversattning.md` (avsnitt 13).
- **Quiz:** fem nya frågor i `data/quiz.json` ur redan källkontrollerade händelser: *Ordna i tid* för människans spår (Blombosgrottan, Chauvetgrottan, White Sands, jordbrukets början) och för Nordens stenålder (nätet från Antrea, Tybrind Vig, Alvastra, Egtvedflickan), samt tre *Vad kom först* (Madjedbebe och Chauvet, Chauvet och jordbruket, Barumkvinnan och Alta). Inga årtal står i filen; svar och avstånd räknas ur händelserna, ungefärliga årtal skrivs ”cirka”. Händelser med omstridda dateringar (Monte Verde, Kalvträsk) är med flit inte med.

## Ändrar inte
Ingen ny kategori, inget beroende, ingen ändring av datamodell eller gränssnitt. Fråga 1 och 2 kan ändras av DasKrokodil; då blir det ett nytt issue.
