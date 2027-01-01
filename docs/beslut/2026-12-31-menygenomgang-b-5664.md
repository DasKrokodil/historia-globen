# Menygenomgången: kortmall, läsbarhet, träffytor och rörelse (#5664)

**Datum:** 2026-12-31

DasKrokodil 2026-12-31 (ordagrant): "Bara fortsätt med rekommendationerna så länge det går".

**Tolkning (inte hans ord):** ja till rekommendationerna i #5664. Den här delen (byggsession B) tar kortmallen, typ och kontrast, träffytor och rörelse, i egna pull requests. Följ-kortet för alla lägen och sammanslagningen av Meny byggs inte här.

## Beslut: kortmallen (nr 10)
Tokens i `:root` i `css/style.css`:

| Token | Värde | Gäller |
|---|---|---|
| `--card-pad` | 16 px | luften i korten |
| `--card-border` | `--control-line` | ramen på alla kort, menyer och kartrutor |
| `--card-shadow` | `0 10px 30px` svart 40 % | en skugga |
| `--card-x-edge` | 4 px genomskinlig | krysset: 44 px knapp, 36 px synlig ring |

- **Mässing som ram** bara för det aktiva: turkortet och Följ.
- **Sektionsrubriker** i alla kort: mässing, IBM Plex Mono, versaler, 0,06 em, 12 px (13 px i mobil). "Strax före eller efter" i Samtidigt är fortfarande dämpad, så att det nära skiljs från det som pågick. Menyns etiketter Visa, Om och Dela byter därmed från dämpad Instrument Sans (#5350 d) till den gemensamma stilen.
- **Ersätter** panelmallens 32 px-ring på dator (#4210) och dialogfamiljens 44 px-ring (#5350 c): nu 36 px överallt.

## Beslut: text och kontrast
- **Källraderna och "Källor"** i händelsekortet och Visste du? är minst 13 px (förut 12 och 12,5).
- **Medan man följer något** börjar sidhuvudets uttoning under texten, så att figurnoten och "f.Kr." inte hamnar på ljust land. Mätt över enfärgat ljust land på dator: noten 1,2–1,4:1 före, 5,2:1 efter; "f.Kr." 2,0:1 före, 6,6:1 efter.
- **Händelsekortets metarad:** datumet i IBM Plex Mono, platsen i Instrument Sans med nål, kategorin i en egen bricka.

## Beslut: träffytor på mobil
Utökningarna är osynliga. De flesta ytor i granskningen hade redan 44 px när man mäter var ett tryck faktiskt träffar (inte rutans storlek). Rättade: Samtidigt-listans handtag (28 → 44 px), Visste du?-handtaget (40 → 44), källänkarna i händelsekortet och Visste du? (18 → cirka 40–44), "Stöd" i Om (17 → 42), intervallets − och + (38 → 44) och "Fortsätt läsa" i turkortet.

## Beslut: rörelse
- **Samma ingång** (`ff-in`, 0,22 s, toning och 8 px) för Samtidigt, Meny, Sök, ämnesarket, händelsekortet och turkortet (klassen `.kort-in`).
- **Tryckrespons:** knappar och chips blir 3 % mindre medan de hålls nere (`scale`, som inte stör en befintlig `transform`).
- **En puls på "Nästa"** första gången besökaren startar en tur, sedan aldrig igen (`hg-tour-puls`, glöms med "Glöm mina inställningar").
- Allt gäller bara utan reducerad rörelse och utan Lugn rörelse. **Tolkning (inte hans ord):** "den första turen" är besökarens första tur, inte en viss tur.
- **Lugn rörelse även vid rullning:** faktarutan och språkbordet rullar inte längre mjukt när Lugn rörelse är på (egen pull request, #5672).

## Medvetet lämnat
- **Uttoning när ett kort stängs** byggs inte i det här passet.
- **Källänkar i samma textrad** delar på höjden: radavståndet är inte ändrat.
- **Rikessymbolen i turkortet** (26×26 i granskningen) hittades inte som tryckbar yta i de turer som mättes.
- **Klungorna på klotet** har redan en osynlig 52-px-yta; där två ligger tätt vinner den översta.
- **Källraden utan rullning på mobil:** korta händelser (Skotten i Sarajevo) visar den i halvt ark. Längre (Slaget vid Hastings, 400×800) har den cirka 60 px under kanten. Att lyfta upp den ovanför brödtexten skulle ändra #5350 e, och att krympa bilden mer ändra #5599, så det är inte gjort.
- **"Stäng"-pillen** längst ned i Hjälp-familjen och Källor på mobil är kvar tills DasKrokodil har bestämt om ett kort bara ska stängas med krysset.
- **Ljust kort = utvald fakta (Visste du?), mörkt kort = verktyg.** Händelsekortet blir inte ljust.
- Liggande, låga skärmar (under 481 px höjd) behåller sin tätare luft.
- DOM-struktur och id är oförändrade, eftersom proven och lektionsläget pekar på dem.

## Varför
Korten hade redan samma radie, rubrik och nästan samma skugga, men luft, ramfärg, kryss och rubriker spretade.

## Berör
`css/style.css`, `index.html`, `js/ui/panel.js`, `js/ui/tour.js`, `js/amnen-ark.js`, `js/sprakbord.js`, `docs/animationer.md`, `tests/panelmall.test.mjs`, `tests/panelens-farger.test.mjs`, `tests/webblasare.mjs`, #5664.
