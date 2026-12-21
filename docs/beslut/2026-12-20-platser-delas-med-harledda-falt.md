# Platserna delas i en lista med härledda fält och en gränsfil per plats (#4255)

**Datum:** 2026-12-20

**Beslut:** DasKrokodil valde **alternativ A** 2026-12-20 (svar i tråden: "4255: A"). Alternativen beskrivs i #4255: A (lista med uträknade fält och en gränsfil per plats), B (bara uppdelningen, utan uträknade fält) och C (bara utan indrag).

## Varför
`data/platser.json` var 22,2 MB (7,3 MB utan indrag, 1,9 MB med gzip) och lästes i sin helhet första gången Sök och följ öppnades eller en plats stod i adressen. Ungefär 82 % var gränserna (`boundary.geometry` och `boundary.neighbours`). Menyn, platskorten och ett tryck på kartan räknade dessutom vilka händelser som hör till varje plats ur gränserna för alla 299 platser på en gång (punkt-i-polygon för varje händelse), vilket tog 2,8 s på dator och cirka 20 s med strypt CPU (prestandagranskningen 2026-12-20). Med bara uppdelningen (B) hade alla gränser ändå behövt hämtas när menyn öppnas.

## Vad som gäller
- **Källfilen är oförändrad.** `data/platser.json` redigeras som förut, med gränser, grannländer och alla fält. Verktygen (`tools/platser_gransar.py`, `tools/ortnamn.py` …), `scripts/validate-site.py` och proven läser den som förut.
- **Det sidan läser är härlett och genereras** av `tools/dela_platser.py` (som `tools/dela_data.py` också kör):
  - `data/genererat/platser.json`: alla platser utan gränsens `geometry` och `neighbours`, med fyra härledda fält per plats: `bbox` (rutan runt gränsen), `bounds` (rutan som Platt vy och regionvyn ramar in), `eventIds` (händelserna som hör till platsen) och `wholeEvents` (händelser med `scope: "place"` där platsen är den minsta platsen som händelsen ligger i).
  - `data/platser/gransen/<id>.json`: platsens gräns (`geometry`), en fil per plats. Den laddas först när platsen följs, när ett turssteg visar den, när regionvyn öppnas, när konturerna syns inzoomat (bara platserna i bild) eller när Enter prövar platsen i mitten.
- **Händelserna räknas med exakt samma regel som förut** (`placeEvents` och `inPlace` i `js/place-geo.js`: gränsen, kustmarginalen på 20 km, grannländerna, syskonlandskapen och `includeEvents`). `tests/platser-delning.test.mjs` visar att Python och JavaScript ger samma urval för alla platser, och `tests/dela-platser-test.py` att kontrollen larmar när listan inte stämmer.
- **Grannländerna står bara i källfilen.** Sidan behöver dem inte längre, eftersom händelserna redan är räknade. Det gör gränsfilerna hälften så stora.
- **Listan beror på händelserna.** Flyttas, läggs till eller tas en händelse bort ändras platsernas `eventIds`. Därför bygger `tools/dela_data.py` listan också, och `python3 tools/dela_data.py --check` (som `scripts/validate-site.py` kör i CI) larmar när listan inte stämmer med `data/platser.json` eller med händelserna. CI kör dessutom `python3 tools/dela_platser.py --check`.
- **Inget byggsteg i webbläsaren** (CLAUDE.md punkt 1): filerna skrivs för hand av den som redigerar, checkas in och laddas som vanliga JSON-filer. Inga nya beroenden.
- **Datamodellen är densamma:** fälten är desamma och ligger bara i olika filer. Inget innehåll ändras (källpolicyn).

## Så redigerar man en plats
1. Ändra platsen i `data/platser.json` (eller kör `python3 tools/platser_gransar.py` för en ny gräns).
2. Kör `python3 tools/dela_data.py` (det räcker också med `python3 tools/dela_platser.py` om bara platserna har ändrats).
3. Checka in `data/platser.json`, `data/genererat/platser.json` och de ändrade filerna i `data/platser/gransen/`.

Ändras en händelse i `data/handelser/` kör man `python3 tools/dela_data.py` som förut; den skriver om platslistan samtidigt.

## Kvar att veta
- Listan räknas som om inga platser är utkast (`isVisibleReview` utan "visa utkast"). I dag är alla platser `source-checked`. Blir en plats utkast räknas de andra platsernas länkar (syskon, andra länders `includeEvents`) utan den, som sidan gör.
- Ändras en regel i `js/place-geo.js` ändras samma regel i `tools/dela_platser.py`; provet faller annars.
