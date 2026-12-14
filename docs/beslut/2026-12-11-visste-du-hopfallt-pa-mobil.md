# Visste du?-kortet börjar hopfällt på mobil (#3412)

**Datum:** 2026-12-11

## Beslut
Under 761 px bredd (samma gräns som kortets ark nedtill, `max-width: 760px`) börjar Visste du?-kortet **hopfällt** vid ett nytt besök: den stängda panelen med "Visste du?" och antalet kort visas nederst, och globen syns först. På bredare skärm är kortet öppet vid start som förut.

Detta ändrar punkt 4 i [beslutet 2026-12-10 (startvyn, #2559)](2026-12-10-startvy-visste-du-2559.md) ("Kortet är öppet i startvyn") för små skärmar; övriga punkter gäller oförändrade (startvyn Visste du?, år 1325, raden Visa riken och Fler lager, företräde, sparat vyval). DasKrokodil svarade "ja" på punkt 2 i [besluten efter persona-testet](2026-12-11-ux-genomgang-besluten-3394.md) ("Visste du?-kortet hopfällt på mobil", följd i #3412), med förbehållet att den mörka plattan ska kontrolleras på en riktig iPhone först.

## Varför
Fyndet U-06 i persona-testet (#3394, [fyndkatalogen](../ux-review/2026-12-11-persona-test-fyndkatalog-3394.md)): på iPhone är bara 38 % av ytan fri glob vid start (31 % med kortet utfällt), och flera personor tyckte att kortet täckte globen. Kortet var hopfällt vid start före #2559 (beslutet [2026-11-16, #1867](2026-11-16-visste-du-kortet-1867.md): "startar litet"); #2559 öppnade det på alla skärmar för att kartan annars är tom i vyn Visste du?, eftersom kortets händelser bara markeras när kortet är öppet. På mobil väger en synlig glob tyngre.

## Hur det fungerar
- **Bara vid själva starten** (`FunFacts.openForStart(true)` i `js/ui/funfact.js`, anropad från `js/main.js` när adressen är läst). Ett tryck på handtaget öppnar kortet, och det valet sparas som förut (`hg-ff-min`). Startläget sparas aldrig.
- **Spela öppnar kortet** som förut (#1867, `openForPlay`): den som trycker Spela får kortet, och uppspelningens paus vid nya Visste du?-kort gäller då. Medan kortet är hopfällt pausar uppspelningen inte vid kort (oförändrat, `!ff.minimized` i `js/controllers/playback.js`).
- **Väljer besökaren vyn Visste du? i Lager** öppnas kortet som förut (`layers.onChoose`): det är ett uttryckligt val och kartan vore annars tom.
- **Kortet förblir öppet vid start** på skärmar över 760 px, och i liggande telefon över den bredden (`WIDE_QUERY` är oförändrad).
- Vägen vidare (Visa riken, Fler lager) ligger i kortet och syns därför först när kortet har öppnats i mobil; Lager nås som alltid från toppraden.

## Öppet
- Förbehållet om en riktig iPhone är inte prövat här (testerna körs i Chromium med programvarurendering). Den mörka plattan bakom den stängda panelen behöver ses på en iPhone före release.

## Berör
`js/ui/funfact.js`, `js/main.js`, `tests/webblasare.mjs` (kontrollen "startvyn: ett nytt besök börjar i Visste du? …"), #3412, #3394, #2559, #1867.
