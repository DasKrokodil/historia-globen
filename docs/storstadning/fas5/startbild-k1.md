# Startbilden i nya sidan enligt K1, kombination A

Datum: 2026-12-27/28. Beslut: [docs/beslut/2026-12-28-startbilden-slimmad-k1.md](../../beslut/2026-12-28-startbilden-slimmad-k1.md). Del av #4572.

Mätt med Playwright (Chromium, dev-bygget med `PROVLAGE = true`, utan `?prova=`), med och utan ändringen (main `c9c36e99`). "Start" är sidan utan delad adress: hemvyn (år 2600 f.Kr., mammut och pyramid). "1325" och "2000" är delade adresser (`#y=…`), där hemvyn inte används.

**Så räknas.** *Kontroller* = synliga knappar, länkar, fält, reglage och globens canvas i bildrutan, utan kartans markörer (medaljer, klungor, riksmärken, etiketter), som räknas för sig. *Fri yta* = andel av skärmen som inte täcks av kort, knappar, textrader i sidhuvudet och tidslinjen (mitt eget mått, samma för före och efter; fas 0:s och p0:s mått är inte jämförbara med det).

| Mått | Mål | Före 400 px | Efter 400 px | Före 1280 px | Efter 1280 px |
|---|---|---|---|---|---|
| Kontroller vid start (utanför kartan) | högst 7–8 | 20 | **8** | 19 | **8** |
| …med kartans markörer (2 medaljer) | | 22 | 10 | 21 | 10 |
| Fri yta vid start | över 58 % | 41,7 % | **61,1 %** | 67,5 % | **72,2 %** |
| Kontroller år 1325 (utanför kartan) | | 10 | 7 | 10 | 8 |
| Kontroller år 2000 (utanför kartan) | | 11 | 7 | 12 | 8 |
| Fri yta år 1325 / 2000 | | 66,7 / 66,0 % | 63,8 / 68,6 % | 78,9 / 78,7 % | 80,0 / 80,0 % |
| Sidoscroll | ingen | ingen | ingen | ingen | ingen |
| Konsolfel | inga | 0 | 0 | 0 | 0 |

Fri yta år 1325 på 400 px går ned (66,7 → 63,8 %) eftersom meningen om sajten tar två rader; startvyn är det som målet gäller.

Kontrollerna efter vid start (400 px): globens canvas, årtalet (Hoppa till år), Sök, Meny, Källor (på kortet), Välj ett ämne, Spela och tidsreglaget. Före: bland annat Samtidigt, handtag, Dölj, fyra källänkar, två rader med händelser, "Visa stater och områden", "Fler lager", Källor och Överraska mig.

| Tryck | Mål | Före | Efter |
|---|---|---|---|
| Hastings med källa | färre än 6 | 3 (Sök, träffen, källraden; källänkarna syns då) | 3 (oförändrat) |
| Sök "Rom" | högst 3 | 2 (Sök, träffen) | 2 (oförändrat) |
| Samtidighet (pyramiderna och mammutarna) | 0–1 | 0 (hemvyn) | 0 |

**Startvikt:** oförändrad. Det enda nya är `js/amnen-start.js` (cirka 1 kB) och CSS-rader; ingen ny fil hämtas vid start och inget nytt lager laddas. Rymdobjekten (banorna) hämtas inte längre vid start i nya sidan (de är av), så starten blir marginellt lättare.

**Inget lager, ingen streckad provruta och inga spridda figurer vid start** (kontrollerat 400 och 1280 px, start, 1325 och 2000): väsen, musik, relief och rymdobjekt är av; `#prova-note` är tyst (ingen ram); figurnoten och tomma-ytor-noten är dolda.

## Bilder (före → efter)

| | Före | Efter |
|---|---|---|
| Start 400 | ![](bilder/start-fore-400.png) | ![](bilder/start-efter-400.png) |
| Start 1280 | ![](bilder/start-fore-1280.png) | ![](bilder/start-efter-1280.png) |
| 1325, 400 | ![](bilder/start-fore-400-1325.png) | ![](bilder/start-efter-400-1325.png) |
| 1325, 1280 | ![](bilder/start-fore-1280-1325.png) | ![](bilder/start-efter-1280-1325.png) |
| 2000, 400 | ![](bilder/start-fore-400-2000.png) | ![](bilder/start-efter-400-2000.png) |
| 2000, 1280 | ![](bilder/start-fore-1280-2000.png) | ![](bilder/start-efter-1280-2000.png) |

## Vad som återstår och varför
- **Hemvyn som startbild** fanns redan (kuraterat Visste du?-kort `mammut-pyramid`, two-sources, #5056): den görs nu tydlig (meningen i kortet, inget som tävlar). Inget nytt datamodellsbeslut behövdes.
- **Delade adresser** (`#y=1325` med flera) visar fortfarande en tät glob med många markörer: det är datan för det året, och en delad länk ska visa det som delades. Bara noterna och extra knappar är dolda där.
- **Källraden under texten vid start** (K1) och **Samtidigt-knappen vid start** väntar till första trycket: se avvägningarna i beslutsfilen. DasKrokodil kan vända dem.
- **Laddvikten** (K4) är inte rörd.
- **Översättning:** ingen ny text; meningen är den befintliga `brand.tagline` på alla fem språk. UX-granskning och översättningspass 29 dec enligt plan.

## C2 och C3 (beslut 2026-12-28, [beslutsfil](../../beslut/2026-12-28-amnesknapp-ovanfor-kortet-samtidigt-fran-start.md))

Samma mätskript före och efter (Chromium, dev-bygget, utan `?prova=`; main `1c5d0daf`). Obs: mitt mått för fri yta räknar hela sidhuvudets ruta som täckt och är därför lägre än tabellen ovan; jämför bara före mot efter här.

| Mått | Före 400 | Efter 400 | Före 1280 | Efter 1280 |
|---|---|---|---|---|
| Kontroller vid start (utanför kartan) | 8 | **9** (Samtidigt) | 8 | **9** |
| Fri yta (mitt mått, se ovan) | 48,2 % | 48,2 % | 68,3 % | 67,2 % |
| "Välj ett ämne" till kortet | under kortet (kortet 18 px från knappen) | **16 px ovanför kortet** | under | **16 px ovanför** |
| Sidoscroll / konsolfel | inga | inga | inga | inga |

Hastings med källa, Sök "Rom" och samtidighet (0 tryck, hemvyn) är inte omräknade: ändringen flyttar bara knappen och visar Samtidigt tidigare, den lägger inga tryck till.

| | Före | Efter |
|---|---|---|
| Start 400 | ![](bilder/c2c3-fore-400.png) | ![](bilder/c2c3-efter-400.png) |
| Start 1280 | ![](bilder/c2c3-fore-1280.png) | ![](bilder/c2c3-efter-1280.png) |
| 1325, 400 | | ![](bilder/c2c3-efter-1325-400.png) |

## C4 (beslut 2026-12-28, [beslutsfil](../../beslut/2026-12-28-amnesarket-en-rad-per-amne.md))

Ämnesarket på 400 px: förut tre ämnen i bild och en lång lista med "Turer i ämnet (18)" och "Teman i ämnet (3)" mellan ämnena; nu alla nio rader (alla ämnen plus åtta) i bild utan scroll, en rad beskrivning per ämne. Sidoscroll ingen, konsolfel inga.

| | Före | Efter |
|---|---|---|
| Ämnesarket 400 | ![](bilder/c4-fore-400.png) | ![](bilder/c4-efter-400.png) |
| Pilen öppnad (Makt och riken) | | ![](bilder/c4-efter-oppen-400.png) |
| Ämnesarket 1280 | | ![](bilder/c4-efter-1280.png) |
## C1 (beslut 2026-12-28, [beslutsfil](../../beslut/2026-12-28-klotet-hogre-upp-pa-mobil.md))

Mätt på bild (400 px, startvyn, samma skript före och efter): avståndet från sidhuvudets sista rad (cirka 108 px) till klotets överkant går från cirka 86 px till cirka 34 px (klotets överkant 194 → 142 px från skärmens topp). Datorn (1280 px) är oförändrad. Kontroller vid start 9, sidoscroll ingen, konsolfel inga.

| | Före | Efter |
|---|---|---|
| Start 400 | ![](bilder/c1-fore-400.png) | ![](bilder/c1-efter-400.png) |
| Start 1280 (oförändrad) | ![](bilder/c1-fore-1280.png) | ![](bilder/c1-efter-1280.png) |
