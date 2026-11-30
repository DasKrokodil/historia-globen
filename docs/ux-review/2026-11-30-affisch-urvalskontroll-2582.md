# Affisch A: urval och kontroll för steg 1 (#2582)

[Exempelbladet för år 1000](2026-11-30-affisch-exempelblad-2582.md) ska godkännas innan utskriftslayouten i steg 2 börjar. Underlag: `9ad678e0`. Ingen appfunktion, faktadata, licens eller granskningsnivå har ändrats. Det är en dokumentationsleverans, inte en godkänd historisk helhetsgranskning eller ett tryckfärdigt blad.

## Hur urvalet gjordes

Appens `selectEventsForYear` i `js/date-events.js` användes med händelser där `review` inte är `draft`. Filtret kräver att start/slut överlappar året och tar bort gamla, öppna bakgrundsintervall enligt befintlig regel. Det ger **43 kandidater för år 1000** på detta underlag.

Sex poster valdes manuellt för geografisk och innehållslig variation. Det är inte de sex första posterna i filordning och inte en generell automatisk urvalsregel. `region(lat, lon)` i `js/model.js`, med koordinaterna i varje posts `location.coordinates`, ger **fem världsdelar: Europa 1, Afrika 1, Amerika 1, Oceanien 1, Asien 2**. Detta kontrollerar appens geografiska fördelning, inte markörernas exakta arkeologiska position.

| Nummer | Händelse-id | Befintlig nivå | Vad som kontrollerats i öppnad källa |
|---|---|---|---|
| 1 | `island-blir-kristet` | `two-sources` | Alltinget och den uttryckliga dateringsskillnaden 999/1000. Bara en källa öppnades på nytt. |
| 2 | `djenne-djenno` | `source-checked` | Mali, närheten till Djenné och ungefärligt bosättningsspann. |
| 3 | `sagan-om-genji` | `source-checked` | Författare, tidigt 1000-tal och 1021; Heian-kyō/Kyoto kontrollerades separat i den registrerade stadskällan. Exakt början år 1000 är inte belagd. |
| 4 | `polynesier-nar-hawaii` | `source-checked` | Polynesisk ankomst och omstridda dateringar. Källans ingress/brödtext ger olika slut på spannet, vilket står i exempelbladet. |
| 5 | `chaco-canyon` | `source-checked` | New Mexico och kulturellt centrum 900–1150. |
| 6 | `nalanda` | `source-checked` | Lärosäte, närhet till Rajgir i Bihar och ungefärligt verksamhetsspann. |

Källorna är redan registrerade Wikipedia-artiklar; inga nya källor har lagts till. Detta pass har inte prövat de oberoende andrakällorna eller gjort en fullständig granskning av varje ursprunglig faktatext. Exempelbladet innehåller därför kortare påståenden än de fulla posterna. Historikerns batchgranskning före release återstår enligt issuet.

## Tre begärda kontrollfall

- **Rikt år, 1000:** 43 synliga kandidater, sex föreslagna kort över fem världsdelar. Ursprunglig PNG-affisch begränsar listan till åtta, men är inte underlag för att de första åtta är det bästa pedagogiska urvalet.
- **Tunt år, 2026:** samma filter ger en synlig post (`rysslands-invasion-av-ukraina`). Ingen ny faktatext om detta pågående krig skrivs här. Prototypen ska ge ett kort och en förklaring om urvalet, aldrig fylla upp till sex. Ett tunt appurval säger inget om hur mycket som hände i världen.
- **Osäkert tidsspann:** Hawaii och Genji visar varför ett överlappande intervall inte säkert belägger samtidighet under ett exakt år. Sådana poster måste märkas, och får inte få falsk exakthet när texten kortas.

Ett helt tomt urval ska dessutom provas med styrt testunderlag när prototypen byggs. Produktionsdata ändras inte för att skapa testfallen.

## Bedömning och nästa beslut

Förslaget uppfyller breddmålet, men **har en pedagogisk risk**: flera poster är långa verksamheter eller ungefärliga dateringar. Ett obetingat »allt detta hände år 1000« vore missvisande. Exempelbladet säger i stället exakt hur urvalet gjorts och behåller osäkerheten vid varje kort. Ingen lärare har provat om formuleringen förstås.

**Rekommendation till DasKrokodil:** godkänn innehållsförslaget med dess osäkerhetsrader som underlag för en begränsad prototyp, eller ange vilka poster som ska bytas. Innan godkännandet byggs varken HTML-utskriftsvy, print-CSS eller produkttext. Steg 2–3 i #2582 återstår, liksom den senare faktagranskningen. Inga nya issues har skapats.
