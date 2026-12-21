# Stora knappar med ord och ikon, och lappen "Börja här!" (#4262)

**Datum:** 2026-12-21
**Beslutat av:** DasKrokodil, beslut 4 i designalternativen 2026-12-20 ("Börja här!" som lapp) och granskningen 2026-12-21 (ikonerna, I-05, I-06, I-13, L-11, T-09, T-29).
**Gäller:** `index.html` (ikonblad, knappar, lapp), `css/style.css`, `js/ui/borjahar.js`, `js/main.js`, `js/ui/tour.js`, `data/ui/*.json`, tester.

## Beslut

1. **En ikonregel.** Alla ikoner i knappar är egna SVG-ikoner i repot, ritade i en ruta på 24 × 24 med linjebredd 1,5, rundade ändar, ingen fyllning och `currentColor`. Storleken är `--icon-size: 18px` (gånger `--ui-scale`) och linjen `--icon-stroke: 1.5`, båda i `:root`. Inga ikonbibliotek, inga loggor från andra tjänster, inga nya beroenden. Vindrosen är projektets egen och används inte som ikon i knapparna.
2. **Ett blad med `<symbol>`** i `index.html` (28 symboler, `<svg id="icon-sprite" aria-hidden="true">`), som används med `<use href="#i-…">`. Inget byggsteg. Varje ikon i en knapp har `aria-hidden="true"`; ordet bär namnet.
3. **Ikon före ordet** i knapparna som syns framme (språk, Samtidigt, Händelser, Turer, Meny) och i alla val i Meny (Glob, Platt karta, Upptäcktsresor, Jämför, Lager, Teman, Sök, Hjälp, Kom igång, För lärare, Om projektet, Källor, Inställningar, Integritet, Dagens citat, Dela, Lämna förslag, Bjud på en kaffe, Börja om). Den externa länken i Bjud på en kaffe har ikonen `i-extern` i stället för tecknet ↗.
4. **Stora knappar.** Knapparna överst och valen i Meny är minst 44 px höga på dator (`--btn-big-h`), på pekskärm som förut. Menyn är tre kolumner från 1100 px bredd så att den inte växer ned över tidsraden. På telefonbredd är raden överst tät: ikonen på Händelser döljs högst 430 px och ikonen på Samtidigt högst 370 px, så att raden inte bryts i tre rader på franska och spanska. Raden får bryta till två rader upp till 600 px (förut 430) så att den inte hamnar över årtalet.
5. **Pennan vid årtalet syns hela tiden** (L-11, 70 % i vila, full vid hover och fokus).
6. **Tipset (T-29)** blir "Dra i tidslinjen eller tryck på årtalet för att hoppa" (fem språk) och döljs efter första draget som förut.
7. **Lappen "Börja här!"** (`js/ui/borjahar.js`) ligger ovanför Visste du?-kortet (på surfplatta över fliken) med en pil mot det, texten "Börja här! Läs kortet nedanför.", en länk till samma introduktion som Kom igång och ett kryss på 44 × 44 px.
   - **Ingen ny ruta:** den är ingen modal (`role="note"`, ingen fokusfälla, tar inget tryck från globen) och den är ett *besked* i stängregistret (`js/surfaces.js`): Esc stänger den centralt och varje annan yta (meny, panel, dialog) stänger den.
   - **Visas bara vid ett första besök med startvyn:** aldrig med en delad adress, i tur, lektion, fokus, presentationsläge, dukläge eller platskarta, och bara när kortet syns och lappen får plats ovanför det.
   - **Visas inte igen** när den stängts eller när besökaren har börjat (första trycket på något, Enter, mellanslag eller piltangent). Valet sparas i `localStorage` (`hg-borja-har`); utan lagring visas den en gång per sidladdning. Ett tryck på lappens egna kryss eller länk räknas som stängning, inte som "började".
   - **Står still** med Lugn rörelse och `prefers-reduced-motion`; annars en kort ingång och en liten nick med pilen (tre gånger).
8. **Ankaret är kortet, inte knapparna överst.** Raden överst är för trång på mobil och tipset vid tidslinjen är en rad på 20 px med många layoutregler. Prototypens lapp pekade också på Visste du?-kortet.

## Avgränsning (görs inte här)

- Play-, paus- och "igen"-ikonerna och tecknet ▶ i Fortsätt och Spela klart hör till #4346 (PR #4389, `js/ui/icons.js`). Spelknappen är orörd.
- Knappen "Lämna förslag" byter inte namn här; det görs i #4355.
- Rubrikerna för grupperna i Meny på mobil (Karta, Visa, Hjälp, Om, Dela) har ingen ikon än.
- Märket i sidhuvudet (vindrosen, #4357) är en annan uppgift.

## Granskning

Ingen expertagent fanns i den här körningen. Gränssnitt, tillgänglighet och de fyra översättningarna (en, de, es, fr; artigt tilltal) har granskats av den som byggde, enligt checklistan nedan, och ska ingå i batchgranskningen före release (`ux-tillganglighet` och översättningspasset).

- Måtten mäts i webbläsartestet (minst 44 px, ikonregeln, ingen sidrullning, pennan synlig) på dator och mobil.
- Lappen har rollen `note`, rubrik via `aria-labelledby`, kryss med namn, och ligger ovanför kortet utan att täcka något.
- Tyska tipset är kortat till en rad på 400 px.

## Tester

- `tests/ikoner.test.mjs` (bladet, ikonregeln, ikonen i varje knapp), `tests/borja-har.test.mjs` (reglerna, markeringen, rörelsen, texterna).
- `tests/webblasare.mjs`: "stora knappar med ord och ikon" och "Börja här!" (båda med "(#4262)"), samt lappen som en yta i "stängregler". Testsidor börjar med lappen redan sedd (`hg-borja-har=1`), så att den inte ändrar mått i andra prov; de egna proven tar bort den inställningen.
