# Jämför två tider: reglaget och gränssnittet (steg 3 av #248, #3485)

**Datum:** 2026-12-13
**Status:** byggt. DasKrokodil sa ja till rekommendationen i #3485 ("ja till rekommendationerna", 2026-12-12). Bygger på [ritvägen i steg 1](2026-12-12-jamfor-tva-tider-ritvag.md).

## Beslut (det som är nytt)
- **Ett reglage på en glob.** Huvudtiden ("före") visas till vänster om skiljelinjen, den andra tiden ("efter") till höger. Linjen flyttas med en mässingsknopp som är en riktig `input type=range` (pilar, PageUp/PageDown, mus och touch); den är en rak, lodrät linje på skärmen i alla kameralägen (klippplanet går genom kameran, `Globe._updateCompareClip`).
- **Bara på dator.** Knappen Jämför (Utforska-raden) döljs i smal skärm, och på mobilens bild vägrar `blocked()` ('narrow') med en text. Mobilen öppnas först efter mätning på en riktig telefon (beslutet 2026-12-12).
- **Två årtal, var och ett med eget hopp.** Huvudårtalet i sidhuvudet och dess tidsreglage är oförändrade; "Efter" har ett eget årtal bredvid (samma ruta Hoppa till år, `setupYearJump(...).attach`) och en egen rad med tidsreglage över det vanliga (`input type=range` över det reglage som året hör till; pilar, PageUp/PageDown, Home och End ger samma steg som tidslinjen). Raden Lämna jämförelsen och Escape (i jämförelsens delar) går ur.
- **Nytt läge `jamfor` i `MODE_RULES`** (docs/arkitektur.md, tabellen). Jämförelsen äger tiden och är exklusiv: den avslutar Fokus och intervallet, stoppas av tur, lektion och jakt, och avslutas av allt som börjar. Inget återställs vid utgången. Tidslåset påverkas inte. Platser öppnas inte med Enter medan jämförelsen pågår (`place.enterBusy.jamfor`).
- **Startparet:** den andra tiden hamnar tio steg efter huvudtiden; ligger huvudtiden så nära dagens datum att det inte ryms flyttas huvudtiden tillbaka, så att "efter" aldrig ligger före "före" (`defaultPair`).
- **Den andra bilden ritas bara om när något i den ändrats** (kommentaren i #3485): `paintKey` (år, påslagna lager, kategorier, tagg, namnstorlek, zoomnivå, språk, bildstorlek) och `app.compare.invalidate()` när något har laddats klart (lagrens `refresh` och `refreshSoon`, platsernas gränser, typsnitt). Att huvudtiden flyttas eller spelas upp kostar ingen ny uppritning och uppladdning.
- **Provparametern `?jamfor=<år>`** finns kvar och startar läget (på dator); den ger `window.__jamfor` till proven.
- **Delbar länk** kom i ett senare steg (#3550, [beslutet](2026-12-13-jamfor-delbar-lank.md)): `j` och `js` i adressen.

## Kvar från rapporten i #3485 (inte med i steg 3)
- Bildlager, kartbottnar, spridning, grundkarta och Upptäcktsresornas dimma är fortsatt av i jämförelsen (`noCompare`, raden i Lager säger varför); de behöver minne per vy.
- 3D-markörer (händelser, rikenas medaljer) och klick hör bara till huvudtiden. Det skarpa utsnittet är av medan jämförelsen är på.
- Mätning på en riktig telefon.

## Texter och tillgänglighet
Alla texter (`top.compare*`, `compare.*`, `place.enterBusy.jamfor`) finns på fem språk. Knoppen har `aria-valuetext` som säger "Före: …, efter: …"; startmeddelandet och den andra tidens år läses upp i statusraden. `ux-tillganglighet` granskar före release.

## Berör
`js/controllers/compare.js`, `js/compare-rules.js`, `js/ui/comparebar.js`, `js/globe.js`, `js/state.js`, `js/timeline.js` (`setupYearJump.attach`), `js/main.js`, `index.html`, `css/style.css`, `data/ui/*.json`; #248, #3484, #3485.
