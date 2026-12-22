# Visste du?-kortet börjar hopfällt även på iPad (2026-12-20, #4179, del av #4103)

Beslutat: DasKrokodil sa ja 2026-12-20 ("Ja till alla", beslut 3 i användargranskningen, fynd S-16). Utvidgar [beslutet 2026-12-11 (#3412)](2026-12-11-visste-du-hopfallt-pa-mobil.md), som bara gällde mobil.

## Beslut

Vid ett nytt besök börjar Visste du?-kortet hopfällt, som fliken "Visste du? 1" nere till höger, även på surfplatta, stående och liggande:

- 761-1100 px bredd (CSS:ns surfplattegräns), och
- iPad med pekskärm (`pointer: coarse`) upp till 1194 px (iPad Air 1180 px, iPad Pro 11 tum liggande 1194 px).

Dator med mus (över 1100 px) ändras inte: kortet är öppet vid start som förut. Mobil (högst 760 px) ändras inte: hopfälld panel.

## Hur det fungerar

- Samma mekanism som på mobil: `FunFacts.openForStart(true)` öppnar inget vid själva starten (`tabletStart` i `js/ui/funfact.js`). Ett tryck på fliken fäller ut kortet, och valet sparas som förut (`hg-ff-min`). Startläget sparas aldrig.
- Spela öppnar kortet, och ett val i Lager av vyn Visste du? öppnar det, som förut.
- Ett sparat eget val (öppet eller hopfällt) går före startläget.
- Kortets maxhöjd och läge mot Dagens citat (#4178, #4190) är oförändrade; hopfällt kort lämnar globen fri.

## Varför

Fyndet S-16: på iPad låg kortet över halva globen vid start (i liggande iPad var bara 29 % av globen fri). Provet i `tests/webblasare.mjs` ("surfplatta: Visste du?-kortet börjar hopfällt på iPad ...") körs i 820x1180, 1180x820, 768x1024 och 1024x768 (hopfällt, går att fälla ut) och 1280x800 (öppet).

## Öppet

Ingen riktig iPad har prövats (Chromium med pekemulering). `ux-tillganglighet` granskar i batch före release; 1194 px-gränsen för pekskärm är en gissning om iPad-format och kan justeras.

## Berör

`js/ui/funfact.js`, `tests/webblasare.mjs`, #4179, #4178, #3412, #4103.
