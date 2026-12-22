# Rad under titeln och Börja om från början överst i Mer (#4182)

**Datum:** 2026-12-20 (DasKrokodil: "Ja till alla" i tråden om användargranskningen, beslut 6; fynden S-22 och S-11)

## Beslut (byggt)
- **Rad under titeln (S-22):** `Dra i tiden och se vad som hände samtidigt i världen.` (`brand.tagline`, alla fem språk, artigt tilltal i de, es, fr). Inga faktapåståenden. Raden ligger i sidhuvudet (`.brand-tag`) och syns **bara på stor och hög skärm** (minst 1101 px bred och 700 px hög) och inte i lektion, tur, fokus, regionvy eller jämförelse. På mobil 400 px, iPad och låg skärm är den dold (`display: none`), så att sidhuvudet inte blir högre och globen inte tappar plats; där är titeln redan dold och årtalet är det som visas. Visste du?-kortets maxhöjd sänks med 22 px när raden syns, så att raden Tillbaka inte hamnar under kortets bilder.
- **Börja om från början (S-11):** knappen `#btn-restart` (förut Återställ vyn, #3501) heter nu **Börja om från början** och är **första posten i Mer**, före Hjälp och guide, avskild med en linje. Samma id, samma funktion (`js/controllers/restart.js`) och samma nycklar (`restart.button`, `restart.title`); ingen dubblett. Knappen i raden Just nu har samma funktion och får samma namn.
- Ordlistan (docs/ordlista-oversattning.md) är uppdaterad.

## Inte gjort här
- Felrättningen så att Platt karta också nollställs och en Ångra i 5 sekunder (fyndets förslag): beslutet gäller bara namn och plats ("nej för namn och felrättning, ja för att flytta den överst"), så beteendet är oförändrat.

## Berör
`index.html`, `css/style.css`, `data/ui/*.json`, `tests/webblasare.mjs`, `tests/hjalp-tva-nivaer.test.mjs`, `tests/just-nu-rules.test.mjs`.
