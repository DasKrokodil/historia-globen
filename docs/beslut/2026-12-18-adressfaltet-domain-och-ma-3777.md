# Adressfältet för jordens läge: `d=geologic` och `ma` (#3777)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationerna i #3777 följdes.

**Datum:** 2026-12-18 · **Del av:** #1516, #397 · **Bygger på:** [förstudiens beslut](2026-12-15-jordens-historia-forstudiens-beslut.md), [dataformatet](2026-12-17-jordens-historia-dataformat.md), [genomgången av avstängningar](../forstudier/2026-12-17-jordens-lage-avstangningar.md)

## Beslut
1. **Tidsfältet i adressen heter `ma`** (miljoner år före nutid, decimaltal, 0–4600), till exempel `#d=geologic&ma=66`. Kort, kan inte förväxlas med `y` och är samma enhet som i datan. Tillståndets fält heter också `ma`. `d` är domänen (`geologic`; människans läge skriver inget `d`).
2. **Äldre länkar:** `y` skrivs inte i jordens läge. En äldre version av sidan hittar inget `y` och öppnar startläget, inte ett fel år. En länk utan `d` fungerar som i dag, och människans läge är oförändrat (inga nya fält i adressen eller i tillståndets JSON, `STATE_VERSION` oförändrad).
3. **I jordens läge skrivs bara `d`, `ma`, `c`, `l`, `k` och `g`.** Fälten som hör till människans läge (`y2`, `p`, `f`, `t`, `s`, `u`, `j`, `js`, `m`) skrivs inte och läses inte i en länk med `d=geologic`.
4. **Domänbyte avslutar tur, lektion, fokus, jakt, intervall och jämförelse** (`store.setDomain` i `js/state.js`, prövat i `tests/state.test.mjs`): lägenas `onExit` får `'domain'` som `takenBy`, ögonblicksbilderna återställs inte (de hör till den andra domänen), och fokus, intervall, jämförelse och valt objekt släpps. Ett byte av bara `ma` avslutar inget.
5. **Avstängd väg för besökare:** `GEOLOGIC_ENABLED` i `js/state.js` är `false`. `controllers/address.js` läser `d` och `ma` bara när den är på, och inget i gränssnittet kallar `setDomain`. Flaggan slås på när hela version 8 är klar (tidsreglaget #3778, avstängningarna #3779). Så länge den är av öppnas en länk med `d` som förut.
6. Testet i `tests/url-state.test.mjs` som stoppade att `d` skrevs är ändrat medvetet; det prövar nu det nya formatet. Länkarkivet (`tests/lankarkiv.json`) behöver inget exempel för `d` och `ma`, eftersom ingen släppt version har skrivit dem.

## Inte med i den här ändringen
- **`CLAUDE.md` punkt 3.** Den filen får bara DasKrokodil ändra. Förslag på ny text för punkt 3: "**Ett tidsläge styr allt.** `Timeline` äger tiden (ett år i människans läge, miljoner år före nutid i jordens läge) och skickar `change`; lager och paneler lyssnar och ritar om. Ett byte av tidsdomän avslutar tur, lektion, fokus och intervall." (Rubriken är i dag "Ett år styr allt".)
- Själva tidsreglaget i jordens läge (#3778) och avstängningarna per funktion (#3779). Därför öppnas en länk med jordens domän ännu inte på rätt tid för besökare; formatet, tillståndet och domänbytet är klara och provade i node.

## Varför
Förstudien (beslut 3 och 6 i 2026-12-15) kräver ett eget tidsfält bredvid domänen, så att jordens tid aldrig behöver gå via människoår. Att stänga vägen med en flagga gör att allt som ändrar tidens kärna kan byggas och provas utan att besökare ser det eller att något gammalt bryts.
