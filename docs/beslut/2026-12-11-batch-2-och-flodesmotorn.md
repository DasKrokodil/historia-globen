# Batch 2 för himlen, miljö, transport och mat, och flödesmotorn (2026-12-11)

**Beslut av DasKrokodil 2026-12-11:** ja till rekommendationerna efter batch 2 (pull requests #3343, #3349, #3360 och #3368).

## Beslut
1. **Flödesmotorn (#2604): ja.** Animerade flöden ritas på en egen ekvirektangulär flödescanvas (1024×512, högst 2048×1024) enligt [beslutet om flödesmotorn](2026-12-11-flodesmotor-ritvag.md). Villkoren där gäller: mätning på en riktig telefon, källbelagd omfattning med spann och teckenförklaring, stillastående vid paus och minskad rörelse. Bygget görs i #2604 / #399.
2. **Regel för globala händelser:** egen fråga i #3386. Miljö nr 30 (2024 över 1,5 °C) byggs inte förrän regeln är beslutad.
3. **Miljöhistoria får 55 händelser** ("omkring 50–55"). Alla är källkontrollerade och väl spridda; inga tas bort för att nå en rund siffra.
4. **Londonsmogen har kategorin `katastrofer`** (utsläpp med många döda, enligt beslutet 2026-12-11), inte `klimat`.
5. **Förmörkelsen vid Isandlwana behålls som egen händelse** på samma plats som slaget; samtidigheten är poängen. Noten ska peka på slaget (#3388).
6. **De tre befintliga händelserna i temat Mat och grödor** (vin i Areni, afrikanskt ris i Nigerdeltat, första teodlingen på Ceylon) ligger kvar i temat.
7. **Transport och kommunikation stannar på 35 händelser nu.** KDKA, Benguelabanan och Tōkaidō-vägen tas i en batch 3 tillsammans med linjerna när flödesmotorn finns (#3389).
8. **Skuggband för förmörkelser:** eget beslutsissue, #3387, med en pilot för 1919 som rekommendation.

## Varför
Flödesmotorns mätning visar att omritning av alla lager tar bildfrekvensen från 60 till cirka 4 bilder/s, och att en egen flödescanvas håller sig inom 1–25 ms. Övriga punkter följer rekommendationerna efter batch 2: ärlighet om plats och osäkerhet, källpolicyn och teman utan nytt arbete där det går.

## Berör
#2604, #399, #2641, #2658, #2659, #2660, #3386, #3387, #3388, #3389. Arkitekturbeslut 1 och 4 påverkas inte: allt ritas fortfarande på en ekvirektangulär canvas.
