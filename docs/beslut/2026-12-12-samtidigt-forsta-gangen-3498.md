# Samtidigt första gången: märket säger "av" och panelen har en tydlig knapp (#3498)

**Datum:** 2026-12-12

Del av #3489 (gnällpasset) och #3460. DasKrokodil valde **D2 alternativ a**: behåll beteendet men gör det begripligt. Samtidigt slår **inte** på Händelser själv.

## Beslut
1. **Märket på Samtidigt-knappen** säger "av" (`panel.badgeOff`: av, off, aus, off, off) när lagret Händelser är av, i stället för streck (–, beslut 2026-12-11, #3404) eller 0. Märket har en ram i stället för mässingsfyllning (`.is-off`), så att det inte läses som ett antal. Knappens namn för skärmläsare börjar som förut med "Samtidigt" och säger att Händelser är avstängda.
2. **Panelen** förklarar i två meningar varför listan är tom (`panel.eventsOff`: "Händelser är avstängda, så listan är tom.", `panel.eventsOffHelp`: "Listan visar bara lagret Händelser, som är av. Markeringarna från Visste du?-kortet hör inte hit.") och har en **ifylld knapp** "Slå på Händelser" (`.panel-enable-events`, pergament på rubrikrött, minst 44 px) i stället för en textlänk. Förvalsbeslutet 2026-12-10 är orört: startvyn Visste du? har Händelser av.
3. **Fokus** flyttas efter trycket till den valda världsdelens flik i den nya listan (annars första raden), inte ut till Samtidigt-knappen.
4. **Förklaringen av flikarnas siffror** (`panel.countNote`, omskriven: flikarna räknar det som pågår och det som ligger nära, knappen bara det som pågår) står direkt under flikarna i stället för uppe i rubriken.

## Varför
Fem av sex personor i gnällpasset stötte på "–" och en tom ruta vid första trycket. Alternativ b (Samtidigt slår på Händelser själv) ändrar lager tyst, vilket är just det personorna klagar på, och rör förvalsbeslutet. Förstagångsbesökaren når nu en lista med händelser på två tryck från Samtidigt (öppna, Slå på Händelser). Texten om Visste du?-kortet svarar på frågan varför "Händelser är avstängda" står när kartan visar markeringar: de hör till kortet, inte till lagret Händelser.

## Öppet
- Ingen människa har prövat texterna ännu (5 förstagångsbesökare, 3 på telefon, före och efter står kvar i #3498).
- På mobil tar förklaringsraden under flikarna tre rader av listans höjd.

## Berör
`js/ui/panel.js`, `index.html`, `css/style.css`, `data/vyer.json`, `data/ui/*.json` (`panel.countNote`), `tests/webblasare.mjs`, `docs/arkitektur.md`, `docs/produkt/13-ordlista.md`.
