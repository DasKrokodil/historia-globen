# 2026-12-21: Året står en gång i huvudet, och hjälptexten får marginal (#4347)

**Datum:** 2026-12-21

## Beslut

- I förhistoriens reglage upprepade raden under det stora årtalet samma år ("3002 F.KR." i mono under "3002 f.Kr."). Året står nu bara i huvudet (IBM Plex Mono, beslut 2026-12-21 om årtalets siffror); raden under är tom och tar ingen plats där den skulle bara ha upprepat året. Förklaringen av tidsfönstret finns kvar som dold text och i `title`. När sidorna av fönstret är olika långa (till exempel vid 10 000 f.Kr.) bär raden fortfarande den uppgiften, med året först som förut.
- Hjälptexten längst ner (skalraden "På en tidslinje på en meter …", teckenförklaringen och engångstipset) ligger inte längre mot skärmens nederkant: den är lyft 6 px på dator och 4 px i stående mobil, utan att tidsraden blir högre. I stående mobil kortas årtalens ruta lika mycket (strecket 2 px högre, 2 px mindre luft mellan strecket och siffrorna), eftersom kontrollen i #1713 kräver att teckenförklaringen ligger under årtalen. Telefonens egen kant (`env(safe-area-inset-bottom)`) ligger redan i tidsradens fyllnad och i tipsets läge. Liggande telefon rörs inte (hör till #4204).

## Berör

Detta ändrar den delen av [beslutet om det valda året vid reglagebytet (#2152)](2026-11-22-arsvisning-vid-reglagebytet.md) som sa att tidsfönstrets rad anger samma år som huvudet: huvudet, uppläsningen och Samtidigt anger fortfarande samma år, men raden under årtalet upprepar det inte. De två kontrollerna som läste raden (#2152 och #1101) och kontrollen om tidsfönstrets rad (#994, #995) är justerade efter det, utan att försvagas; en ny kontroll (#4347) prövar att året inte upprepas och att texten har marginal på 1280 × 800 och 400 × 800 px.
