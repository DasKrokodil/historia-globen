# Staters släktträd: alternativ B, eget ark med träd (2026-12-15, #385)

**Beslut av DasKrokodil 2026-12-15:** "Jag vill ha alternativ B. Ja till resterande rekommendationer." Underlag: UX-förslaget i [#385](https://github.com/DasKrokodil/historia-globen/issues/385) (tre alternativ, prototyper och skärmbilder på grenen `skarmbilder`, `issue-385/`). **Inget byggs nu**; bygget läggs som issues och påbörjas först när DasKrokodil ger startsignal.

## Beslut
1. **Släktträdet byggs som alternativ B:** ett eget ark som öppnas med knappen "Visa släktträd" i Kortfattat. Före-kolumn till vänster, riket i mitten med årtal, efter-kolumn till höger, grenar som SVG; bottenark över hela bredden på mobil. Dagens textrader (Föregångare, Efterföljare) stannar kvar i kortet som textalternativ. Bygget är ändringen av gränssnittet, inte av klotet (arkitekturbeslut 1 och 4 påverkas inte: trädet är DOM och SVG i en panel).
2. **Grenar får peka på ett land** via ett nytt valfritt fält `place` (ett id i `data/platser.json`). Det är en ändring av datamodellen och är godkänd här. Utan det blir Sovjetunionens träd bara text.
3. **Raden "Blev" döps om till "Efterföljare"** (`facts.lineage.successors`) på alla fem språk.
4. **En gren som leder till ett kort utan släktband får "Tillbaka till {rike}"** (till exempel via befintliga `focus-origin`, #1713).
5. **Österrike-Ungerns föregångare "Kejsardömet Österrike" ska peka på gruppen `habsburgska-riket`**, som Tysk-romerska rikets efterföljare med samma Wikidata-post (Q131964) redan gör.
6. **Alternativ A (hopfälld rad i faktarutan) byggs inte.** Alternativ C byggs inte.

## Kvar att tänka på vid bygget (ur UX-förslaget)
- Arket är en ny yta: den ska ligga direkt efter öppningsknappen i DOM eller göra kortet bakom `inert` (Tab gick annars ur arket till kortet bakom), registreras i `js/surfaces.js` och i stängreceptet i `tools/anvandartest/stangmatning.mjs`, få ett z-index-lager i `:root` och en rad i testet för stängregler (#3495). Arkets höjd begränsas så att menyraden inte täcks.
- Kontrast och färgblindhet: grå nod = streckad ram, dämpad text, ingen pil; följbar nod = hel ram och pilen ▸. Aldrig bara färg.
- Tangentbord: ett tabbstopp, pilar till närmaste följbara nod, Home/End, Enter följer riket, Escape stänger. Skärmläsare: `ul`/`li` i regioner, knappnamn "Följ {namn} i Fokus".
- Årtal: bara de som källorna anger (kartans år med texten "enligt kartan" för riken med `lineage`); inga "före"/"efter"-årtal på grenar som saknar årtal.
- Ny gränssnittstext på fem språk, ett översättningspass och `ux-tillganglighet` på det byggda före release.

## Berör
#385, #1116, [beslutet om släktband](2026-12-04-slaktband-lineage.md), [beslutet 2026-11-10](2026-11-10-version-6-3-0-teman.md), `docs/datamodell.md` (när `place` byggs), `js/ui/panel.js`, `js/surfaces.js`, `data/empires/index.json`.
