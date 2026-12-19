# Avstängningar i jordens läge: domänvakten (#3779)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationerna i #3779 och genomgången i [docs/forstudier/2026-12-17-jordens-lage-avstangningar.md](../forstudier/2026-12-17-jordens-lage-avstangningar.md) följdes ("hellre stänga av än anpassa i 8.0"; grått reglage med kort förklaring; svenskan först, översättningarna i samma pull request).

**Datum:** 2026-12-19 · **Del av:** #3779, #1516, #397 · **Ändrar inget för besökare:** `GEOLOGIC_ENABLED` är `false`, så domänen är alltid människans utom i den dolda förhandsvisningen `?geologi=1`.

## Beslut
1. **En vakt, inte 123 ändringar.** De 123 träffarna på `formatYear` i 33 filer skrivs inte om. Varje fil är i stället avstängd i jordens läge (ytan är gömd, knappen avstängd, läget stoppat eller lagret av). Listan med ett skäl per fil är `tests/formatyear-inventering.json`, och `tests/formatyear-inventering.test.mjs` stoppar en ny fil med `formatYear` som inte står där (skriv skälet, eller använd `formatMa`).
2. **`js/controllers/domain.js` (domänvakten)** lyssnar på `domain` och gör fem saker: `body[data-domain]` (CSS gömmer årtalet, Samtidigt-listan, faktarutan, Visste du?, Dagens citat, teckenförklaringarna, tur-, lektions- och fokusraderna), knappar med `data-human-only` (Samtidigt, Teman, Sök och följ, Turer, Jämför, Upptäcktsresor, För lärare, Dagens citat, Kom igång, Återställ, Hoppa till år, Affisch) blir grå med förklaringen "Gäller inte jordens historia" som `title` och som rad vid tryck (samma text som i Lager, `layers.domainOff`), lagren räknas om, ytor som hör till människans år stängs och skärmläsarens statusrad töms.
3. **Lägena stoppas i tillståndet.** `store.canEnter(läge)` ger `false` för alla sex lägen i jordens läge (`js/state.js`), så Fokus, Tur, Lektion, Jakt, Intervall och Jämför inte kan börja av en länk, en knapp eller ett tangenttryck. Pangea-turen (8.3, #1520) får en egen post där när den finns. `tour.start` och `lesson.enter` säger själva nej (de ignorerade `enter`s svar), och adressen läser inte `t`, `s`, `m`, `u`, `j` eller `f` i en länk med `d=geologic` (`isGeoLink` i `controllers/address.js`).
4. **Lager utanför domänen ritar ingenting.** `LayerRegistry.stateFor(post, state)` ger ett lager utanför domänen ett tillstånd utan valda lager och utan fokus (`update`, `markers`, `marks`, `frame`, `frameAnimating`, `legend`), och `draw` hoppar över det. `layer.enabled` räckte inte: händelselagret och flera andra läser valen direkt ur `state.layers`.
5. **Platt vy gäller** (samma karta, annan projektion): kartan slutar ovanför jordens reglage (`flatmap.js`), och Affisch är avstängd. Dagens länder (platsernas tryck och hovringar) är av (`places.allowed()`).
6. **Skärmläsaren:** statusraden läser inte upp människoår i jordens läge (`announceYear`), och `Visste du?` är av.
7. **Jämförelsens besked:** `?jamfor=` i jordens läge ger "Jämförelsen gäller inte jordens historia" (`compare.blocked.domain`, fem språk) i stället för beskedet om tur och lektion.

## Prov
- `tests/formatyear-inventering.test.mjs` (alla `formatYear`-filer är bedömda) och `tests/state.test.mjs` (jordens läge stoppar alla lägen, människans läge som förut).
- Webbläsarkontrollen "jordens läge: domänvakten …" i `tests/webblasare.mjs`: ingen synlig text (inklusive skärmläsartexten) matchar f.Kr., e.Kr., "-talet" eller ett människoår; knapparna är grå med förklaring och öppnar inget; en länk med tur, lektion, uppdrag, jämförelse och fokus öppnar inget av dem; efter ett byte tillbaka till människans läge är allt som förut.

## Inte med här
- Månvyn: om Månen hör till människans läge eller till rymden avgörs av DasKrokodil (#3734). Den öppnas bara ur faktarutan, som är gömd i jordens läge, så frågan blockerar inget.
- **Rekommendation till DasKrokodil:** slå på jordens läge för alla (`GEOLOGIC_ENABLED`) först när kartbilderna per kartsteg (#51) och lägesväxlaren (#1517) finns; tills dess visar globen dagens kust under en tid som inte är dagens.
