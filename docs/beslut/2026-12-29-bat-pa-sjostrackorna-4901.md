# Ibn Battutas resa: en båt på sjösträckorna (#4901)

**Datum:** 2026-12-29 · **Del av:** #4901 · Beslut av DasKrokodil ("Jag vill ha en båt där", 2026-12-29), på tillsynens fråga om vandraren ska gå till fots också över havet.

## Beslut
1. **Där den ritade linjen går över hav** byts vandraren mot en enkel segelbåt (`sailboat`, `segelbat()` i `js/figurer-skepp.js`), och är tillbaka till fots på land. Växlingen sker på raderna i `sea[]` i `data/animationer/ibn-battuta-resa.json`, med figuren i `seaFigure` (nya valfria fält i scenen `rutt`, beskrivna i `docs/datamodell.md`).
2. **Sträckorna är räknade ur kartan, inte ur minnet:** en etapp (två rader) räknas som sjöväg när minst hälften av punkterna på linjen mellan dem ligger på vatten i Natural Earth 1:10m (`data/land-10m.json`, samma landyta som globen). Nilen och en rak linje mellan Kairo och Marocko, där kartans kustlinje ger falska träffar, är inte med.
3. **Båten påstår ingen fartygstyp.** Källorna anger inte färdsätt för varje etapp, så den är en generell segelbåt med ett trekantigt segel, märkt som illustration som all figur. Gandhis saltmarsch och övriga rutter är oförändrade (de har inget `sea`).

## Osäkert
Vissa etapper längs kusten (Östafrika, Indiens västkust) räknas som sjöväg därför att den raka linjen mellan två rader skär över vatten; i verkligheten kan delar ha gått över land. Det kan finare rader i `rows` rätta till.
