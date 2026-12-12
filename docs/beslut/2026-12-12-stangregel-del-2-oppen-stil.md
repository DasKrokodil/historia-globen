# Stängregeln del 2: öppen-stil och ett gemensamt mönster (#3497, del av #3489 och #3460)

**Datum:** 2026-12-12

## Beslut
DasKrokodil har beslutat (D1) att alla rullgardinsknappar får samma **fyllda** stil som Lager när de är öppna. Ingen ny text och ingen ny mekanism: en CSS-regel, ett prov och det här mönstret. Stängregistret (`js/surfaces.js`, [del 1](2026-12-12-stangregel-del-1.md)) är fortfarande enda sanningen om vad som är öppet.

### Öppen-stilen
- `.chip-btn[aria-expanded="true"]` (mässingsfyllning, mörk text, mässingsram) gäller Lager, Sök och följ, Teman, Turer, Mer och Meny, Språk och Samtidigt. Årtalet (Hoppa till år) får samma fyllning via `.year-jump[aria-expanded="true"]`; fyllningen lånar plats utanför knappen med `box-shadow`, så årtalet och raderna under flyttar sig inte. Siffran på Samtidigt vänds (mörk botten, mässingstext) så att den syns mot fyllningen.
- Inget byter storlek: bara färgerna ändras. De gamla öppen-stilarna för Språk, Mer och Meny (mässingsram och mässingstext, men ingen fyllning) är borttagna; en stängd Meny med ett valt läge (Platt karta, Upptäcktsresor) bär fortfarande mässingsramen.
- Alla rullgardinsknappar sätter redan `aria-expanded` (Lager, Sök och följ, Teman, Turer, Mer och Meny, Språk, Samtidigt och Hoppa till år); ingen JS behövde ändras.

### Valda lägen skiljs från öppna menyer
Glob och Platt karta (och Upptäcktsresor, som står i samma rad) var fyllda i mässing när de var valda, alltså exakt som en öppen meny. Det valda läget är nu en **ram i stället för en fyllning**: mässingstext, mässingsram plus en inre mässingslinje (`box-shadow: inset`, så storleken är oförändrad) och en något ljusare botten (`--night-3`). Det ovalda läget är som förut (grå kontrollram, pergamenttext). Bara `.view-mode` och `.style-mode` i Meny/Visa ändras; andra knappar med `aria-pressed` (filterchips, flikarna i Sök och följ, Spela) rörs inte, eftersom de inte står bland rullgardinsknapparna. Valet av ram i stället för fyllning är det minsta som skiljer dem tydligt: det valda läget syns fortfarande (färg och dubbel ram, inte bara färg) och ingen ny form, ikon eller text behövs. Alternativen (bockmarkering eller annan form) ändrar knapparnas bredd eller kräver nya texter.

### Mönstret: tre sorters ytor, en regel var
1. **Rullgardin** (Mer/Meny, Språk, Hoppa till år, Lager, Sök och följ, Turer, Teman): knappen är fylld och har `aria-expanded`; ytan stänger med knappen, ×, Escape och tryck utanför; högst en åt gången.
2. **Sidopanel och kort** (Samtidigt, händelse-, plats-, rike- och religionskort): × (44 px på mobil); Escape stänger det översta; tryck på kartan stänger inte Samtidigt-panelen (avsiktligt); i smal skärm högst ett; en öppnad meny eller dialog stänger korten (sedan [del 3](2026-12-12-stangregel-del-3-kort.md), #3522). **Undantag (del 3, beslut av DasKrokodil):** platskortet stängs av ett tryck på tom karta (trycket avmarkerar platsen), och händelsekortet gör likadant (trycket väljer det som ligger där, eller inget). **Turkortet** följer inte gruppens regel: det hör till läget tur och stängs inte av en meny eller dialog. Menyer och dialoger ligger över det, och menyerna lämnar dess Lämna turen fri i smal skärm.
3. **Dialog och ark** (Hjälp, Källor, Om, Citat, Inställningar, För lärare, Förslag, Kom igång): ×, Escape och "Stäng" längst ned i långa texter; ligger överst och stänger rullgardiner, sidopanel och kort; en åt gången.

**Utanför de tre sorterna (del 3):** Visste du?-kortet (innehåll, med Dölj) och Följ-bandet (ett läge med synlig utgång) stängs inte med Escape; det är uttalade undantag.

Nya ytor (till exempel kommande rullgardiner) följer sin sorts regel och anmäls i registret med `isOpen` och en knapp (`opener`); provet "stängregler" kräver det.

### Avvikelser från mönstret i koden (mätta 2026-12-12, inte rättade i del 2)
Det här är större än små CSS/ARIA-justeringar och lämnades till dirigenten. **Status efter [del 3](2026-12-12-stangregel-del-3.md) (#3518, DasKrokodil har beslutat):** 1, 2, 4 och 6 är rättade; 3 och 5 lämnas med flit. Texten under varje punkt är det som mättes i del 2 och är oförändrad.
1. **[Rättat i del 3]** **Rullgardin, "högst en åt gången":** Lager (gruppen `meny`) och Hoppa till år (gruppen `popover`) kan vara öppna samtidigt när den andra öppnas utan musen (mätt med `click()` utan `pointerdown`, på 1280 och 400 px): `CLOSES.meny` och `CLOSES.popover` stänger inte varandra, och "tryck utanför" är enda skyddet. Med mus och pekning stänger tryck utanför den förra.
2. **[Rättat i del 3]** **Dialog "stänger rullgardiner":** `CLOSES.dialog` är `['dialog', 'sidopanel', 'kort', 'besked']`, alltså inte `meny` eller `popover`. En dialog som öppnas med Lager öppen (mätt för Hjälp, Källor och Inställningar) lämnar Lager öppen; med mus och pekning stänger tryck utanför den, men inte med tangentbord eller skript.
3. **[Beslutat lämnas: inga kryss på Språk, Mer, Meny och Hoppa till år]** **Rullgardin, ×:** Språk, Mer, Meny och Hoppa till år har inget ×; de stängs med sin knapp (nu tydligt märkt av öppen-stilen), Escape och tryck utanför. Lager, Sök och följ, Turer och Teman har × (`.menu-x`). Förslag: godta undantaget för korta listor, eller lägg ett × i Hoppa till år.
4. **[Rättat i del 3: fast Stäng längst ned på mobil]** **Dialog, "Stäng" längst ned:** bara Källor (`#sources-close`) och Förslagets bekräftelse har en Stäng-knapp längst ned. Hjälp, Om projektet, Inställningar och För lärare rullar (mätt) men har bara ×; på 400 px är × `position: relative` i Hjälp, Om, Inställningar och För lärare, så det rullar bort med texten (på 1280 px är det `sticky`). Citat och Kom igång är korta och behöver ingen.
5. **[Beslutat lämnas: rikets och religionens rutor förblir `popover`]** **Sidopanel och kort:** faktarutan för en händelse ligger utanför registret med flit (del 1). Rikets och religionens rutor på kartan är registrerade som `popover`, inte som `kort`, så "smal skärm högst ett" gäller dem genom `popover`-gruppen och inte genom gruppen `kort`.
6. **[Rättat i del 3]** **Dialogknappar och `aria-expanded`:** Hjälp, För lärare, Om, Citat och Inställningar har `aria-expanded`, medan Källor, Kom igång (`#btn-intro`) och Lämna förslag bara har `aria-controls` eller `aria-haspopup`. De första fem får fyllningen när de är öppna (regeln gäller alla `.chip-btn` med `aria-expanded="true"`), de tre sista inte; en jämn markering vore `aria-expanded` på alla dialogknappar.

## Varför
Gnällpasset (#3489) visade att bara Lager visade att knappen var öppen (3 av 6 personor, bekräftat i CSS). Med en gemensam stil och ett skrivet mönster vet både besökare och agenter hur en yta ska öppnas och stängas.

## Prov
Webbläsarkontrollen "öppen-stil" (`tests/webblasare.mjs`, jobbet "lang" på dator och jobbet "mobil" på 400 px) öppnar varje rullgardinsknapp i tur och ordning och kräver `aria-expanded="true"`, en fyllning som skiljer sig från den stängdas med minst 3:1 (och från det valda läget Glob), text med minst 4,5:1 mot fyllningen, oförändrad storlek, högst en öppen knapp åt gången (via musen) och att knappen blir som förut när den stängs. Den kräver också att det valda läget (Glob) skiljer sig från det ovalda (Platt karta) och från öppen-stilen.

## Inte ändrat
Tema (mörkt observatorietema, mässing, CSS-variabler, de tre typsnitten), ytornas beteende och registret. Avvikelserna ovan åtgärdades inte i del 2; se statusen överst i listan.

## Berör
`css/style.css`, `tests/webblasare.mjs`, `tests/jobb.json`, `docs/arkitektur.md`; #3497, #3489, #3460, #3495, #3465.
