# Stängregeln del 3: sex avvikelser från mönstret (#3518, del av #3489 och #3460)

**Datum:** 2026-12-12

## Beslut
DasKrokodil har beslutat (ja till rekommendationen i #3518) att avvikelserna 1, 2, 4 och 6 i listan i [del 2](2026-12-12-stangregel-del-2-oppen-stil.md) rättas, och att 3 och 5 lämnas. Ingen ny arkitektur, ingen ny mekanism och inga nya texter: `common.close` ("Stäng") finns redan på alla fem språk.

### Rättat
1. **Lager och Hoppa till år stänger varandra, också med tangentbord.** `CLOSES.meny` stänger nu också `popover`, och `CLOSES.popover` stänger också `meny` (`js/surfaces.js`). Förut hjälpte bara "tryck utanför", som kräver `pointerdown`; Enter på knapparna lämnade båda öppna. Samma regel gäller intervallformuläret och rutorna på kartan (rikets, religionens och vägens), som är popovers: en öppnad meny stänger dem och tvärtom.
2. **En dialog stänger rullgardiner.** `CLOSES.dialog` stänger nu också `meny` och `popover`, så att Hjälp, Källor och Inställningar öppnade med Lager öppen stänger Lager. Platskortet, Samtidigt-panelen och den andra dialogen stängs som förut, och jakten (`uppdrag`) står kvar.
4. **Fast "Stäng" längst ned på mobil** i Hjälp, Om projektet, Inställningar och För lärare (≤760 px). Korten rullar och × är där `position: relative`, så det rullade bort med texten; Stäng ligger kvar i kortets underkant (`.help-foot`, `position: sticky`), är en hel rad med minst 44 px höjd och stänger kortet som ×, med fokus tillbaka till knappen som öppnade det. Texten är `common.close`, som Källors Stäng. Över 760 px är raden dold (× ligger kvar överst, sticky). Citat och Kom igång är korta och får ingen.
6. **`aria-expanded` på Källor, Kom igång och Lämna förslag**, som de andra dialogknapparna: `false` när dialogen är stängd, `true` medan den är öppen. Det sätts av dialogens `hidden`, så att det stämmer oavsett vad som öppnade den (Lämna förslag öppnas också från Hjälp och Om projektet). Knapparna får därmed den gemensamma öppen-stilen ([del 2](2026-12-12-stangregel-del-2-oppen-stil.md)) medan dialogen är öppen.

### Lämnas med flit
3. **Inga kryss på Språk, Mer, Meny och Hoppa till år.** De stängs med sin knapp, Escape och tryck utanför; ett kryss i en så liten meny tar plats utan att tillföra något.
5. **Rikets och religionens rutor på kartan förblir `popover`.** Det är en intern gruppering som inte syns för besökaren.

## Varför
Gnällpasset (#3489) och UX-genomgången (#3460) visade att stängregeln hade luckor som bara syntes med tangentbord (ytor som låg öppna samtidigt) och på mobil (dialoger vars kryss rullade bort). Rättelserna följer mönstret i del 2 utan att ändra utseendet i övrigt.

## Prov
- `tests/surfaces.test.mjs`: Lager och Hoppa till år stänger varandra i båda riktningarna, en dialog stänger rullgardiner och popovers, och `CLOSES` innehåller de nya grupperna (men sidopanelen stänger inte popovers och dialogen stänger inte jakten). Tre äldre prov som angav det gamla beteendet ("popoverna rörs inte") är uppdaterade till det beslutade; ingen kontroll är borttagen eller försvagad.
- Webbläsarkontrollen "stängregler: Lager och Hoppa till år stänger varandra med tangentbord, en dialog stänger Lager, Stäng längst ned på mobil, aria-expanded (#3518)" (`tests/webblasare.mjs`, datorjobbet, egna sidor på 1280, 810 och 400 px): Enter på Lager och Hoppa till år i båda ordningarna, Hjälp, Inställningar och Källor öppnade med Lager öppen, "Stäng" längst ned i de fyra dialogerna på 400 px (syns också när kortet rullats överst och nederst, täcks inte, minst 44 × 44 px, stänger kortet och nollställer `aria-expanded`; dold på 1280 och 810 px) samt `aria-expanded` på de åtta dialogknapparna, öppna och stängda.

## Inte ändrat
Rättat i uppföljningen (#3533, DasKrokodil sa ja till rekommendationen): Meny och Mer (`ViewMenu` och `ExtraMenu` i `js/ui/viewmenu.js`) anmäler nu sig som öppnade i registret när de öppnas (`onOpen`, kopplad i `js/main.js` till `surfaces.opened('viewmenu')` och `surfaces.opened('extra')`, som för Lager, Språk och Turer). En öppnad Meny (mobil) eller Mer (dator) stänger därmed en öppen Hoppa till år och andra menyer också med tangentbord. Att Lager öppnas ur Meny på mobil är oförändrat: Lager stänger Meny (som förut, #1167), och en öppnad Meny stänger Lager utan slinga (`set(false)` anropar inte `onOpen`). Prov: `tests/surfaces.test.mjs` och delen (a2) i webbläsarkontrollen "stängregler" (#3518).
Tema, mässing, typsnitt och CSS-variabler, datamodellen och alla texter är oförändrade.

## Berör
`js/surfaces.js`, `js/main.js`, `js/ui/help.js`, `index.html`, `css/style.css`, `tests/surfaces.test.mjs`, `tests/webblasare.mjs`, `docs/arkitektur.md`, `docs/beslut/2026-12-12-stangregel-del-2-oppen-stil.md`; #3518, #3489, #3460, #3495, #3497.
