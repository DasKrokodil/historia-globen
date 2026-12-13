# Följ en plats på telefon: mätfynden från #3577 verifierade (#3580)

**Datum:** 2026-12-13. Uppföljning av följarket ([beslut 2026-12-13, #3564](2026-12-13-folj-arket-3564.md)) och mätbaslinjen ([docs/ux-review/2026-12-13-folj-plats-matbaslinje-3577.md](../ux-review/2026-12-13-folj-plats-matbaslinje-3577.md)). Inga nya texter och inga nya beroenden; CSS-regler och ett mått i `js/controllers/region.js`.

Mätt i Chromium med pekskärm (Playwright, inte riktig Safari) på `main` `9819ca81c` och på grenen, med mätlägena `följ-småland-paus` och `följ-kazakstan-paus` i `tools/anvandartest/kollisionskarta.mjs` och `stangmatning.mjs` (iphone14pro, iphone14pro-liggande, android) och ett eget prov på 852 × 340, 852 × 393, 740 × 360, 667 × 375, 393 × 660 och 360 × 740 som mäter varje knapp i Följ-raden med `elementFromPoint` från mitten (så att den osynliga `::after`-ytan räknas och det som ligger över räknas bort).

## Utfall per punkt

### 1. Träffytor i liggande: delvis mätartefakt, ett verkligt fel (rättat)
- **Föregående, Nästa och Om platsen** var 31 px höga som ruta men **44 px att träffa** (852 × 340 och 852 × 393): den osynliga `::after`-ytan (#1309) finns. Där var mätningen elementets egen ruta, inte träffytan.
- **Utgången** ("Sluta följa Småland", "Tillbaka till hela tiden") var verkligen för liten: **145 × 32 px** (852 × 340 och 852 × 393) och **132 × 34 px** (740 × 360, 667 × 375). Den kortas med ellips (`overflow: hidden`, regeln från #1952), och det klipper dess egen `::after`.
- **Rättat:** i liggande telefon med pekskärm (`max-height: 480px`, liggande, `pointer: coarse`) är knapparna i Följ-raden själva minst 44 px höga när en plats följs, som i följarket i stående telefon och som Fortsätt bredvid dem.
- **Före → efter** (träffyta, utgången): 852 × 340 och 852 × 393: 145 × 32 → 145 × 44 (Småland), 157 × 32 → 157 × 44 (Kazakstan); 740 × 360 och 667 × 375: 132–143 × 34 → 132–143 × 44. Alla knappar i raden är nu minst 44 × 44.
- **Raden växer inte** på 852 × 340, 852 × 393 och 740 × 360 (62, 62 och 115 px, som före). Fri yta i liggande 852 × 340 är oförändrad: Småland 18 %, Kazakstan 30 %. Undantag: på 667 × 375 i Kazakstan bryts knapparna till två rader redan före ändringen, och den andra raden (Om platsen, Platsens karta, Tillbaka) blir 10 px högre (raden 157 → 167 px).

### 2. Meny syns inte i liggande: avsiktligt (inte ändrat)
I bred, låg layout (över 760 px bred, högst 480 px hög) är knapparna överst dolda medan ett kort är öppet ([#1667](../arkitektur.md): de låg över kortets kryss) och i platsens karta (regionvyn, samma regel). Vid den första pausen är händelsekortet öppet (pausen står där, #3564), och för Småland också platsens karta. Mätt på 852 × 340: när kortet (och platsens karta) stängs är Mer tillbaka, och Fortsätt och Mer tryckta samtidigt lämnar året orört och spelknappen på "Spela" (#3564 punkt 5 gäller). Ingen meny går att öppna medan knapparna är dolda, så spelningen kan inte gå vidare bakom en meny; Fortsätt/Paus finns i Följ-raden. På 740 × 360 och 667 × 375 (smal layout) syns Meny för Kazakstan och pausar spelningen.

### 3. Avkortad Nästa-text: verkligt (rättat)
"Nästa: Guldmannen i Issykkurganen (400 f.Kr.)" kortades med tre punkter på 360 × 740 (325 px text i 292 px) och, som skärmbilden visar, också på 393 × 660 (mätningen räknade inte den raden där). **Rättat:** i följarket i stående telefon bryts raden på högst två rader (`-webkit-line-clamp: 2`). Hela texten fanns redan i `title` ("Nästa paus: …") och för skärmläsare (pausrutan är `role="status"` med hela texten). Arket blir cirka 15 px högre bara när texten är lång; Fortsätt och Nästa står kvar i skärmen ovanför tidsraden. Fri karta, Kazakstan: 393 × 660 344 → 329 px (52 → 50 %), 360 × 740 418 → 403 px (56 → 54 %); över gränsen 40 %. Småland oförändrat (292 px, 44 %; 372 px, 50 %). Problemkoden `avkortad-text` är borta.

### 4. Escape i följarket: avsiktligt (inte ändrat)
Orsaken: Escape stänger det översta, i en fast trappa, och sist lämnar det Följ för en plats eller ett tema (`js/controllers/focus.js`, "Escape stänger först det som ligger ovanpå. När temakortet redan är stängt lämnar nästa Escape temat", sedan #1380). Mätt på grenen:
- **Småland 393 × 660:** platsens karta är öppen (regionvyn äger Escape). Escape 1 stänger platsens karta, Escape 2 slutar följa. Därför "stängde inte" i mätningen: den tittade bara på Följ-raden efter första Escape.
- **Kazakstan 393 × 660 och 360 × 740:** inget kort och ingen yta i stängregistret är öppen, så Escape 1 slutar följa (Följ-raden försvinner). Därför "ja".
- **Liggande 852 × 340:** händelsekortet är öppet: Escape 1 stänger kortet, (Småland: Escape 2 stänger platsens karta,) nästa Escape slutar följa.
Det strider inte mot stängregeln: Escape stänger det översta öppna (registrets ytor och korten först, `surfaces.anyOpen()` och `#detail`), och Följ avslutas först när inget ligger ovanpå. Ett förbehåll: [stängregeln del 3](2026-12-12-stangregel-del-3-kort.md) skriver att "Följ-bandet stängs inte med Escape (uttalat undantag)"; det stämmer när ett kort ligger ovanpå, men för en plats eller ett tema lämnar Escape fokuset när inget ligger ovanpå. Stängmätningen (`escUndantag` för `folj-*-paus`) bör därför läsa "nej" som undantag bara när något ligger ovanpå; det är mätverktyget, inte appen, och ändras inte här.

### 5. Sju lager i liggande, Småland: lämnat (rekommendation)
Mätt på 852 × 340 vid första pausen: sju lager (årtalet, rutan Platsens karta, zoomknapparna, Följ-raden, tidslinjen, händelsekortet och etiketten vid markören), fri yta 18 % (Kazakstan: fem lager, 30 %). Oförändrat av den här ändringen. Ingen enkel och säker förenkling hittades som inte tar bort något besökaren behöver (kortet visar pausen, rutan är vägen ut ur platsens karta). Rekommendation till ett eget issue, om DasKrokodil vill: i liggande telefon kan etiketten vid markören döljas medan händelsekortet visar samma händelse, och rutan Platsens karta kan bli bara knappen Stäng (utan förklaringsraderna) medan ett kort är öppet. Båda ändrar utseendet och kräver beslut.

## Tillägg: kontrollen #1952 var röd sedan följarket (rättat)
Dirigenten lade till webbläsarkontrollen "regionvyn på en liggande telefon: … (#1952)", grön på `8a62f9e89` och röd sedan #3576 (`258fd51ba`). Två orsaker, båda följder av att följarket (#3564) lägger Följ-raden direkt ovanför tidsraden (`--timebar-top`), 15–16 px högre än förut i liggande telefon:
- **Glob 800 × 360, kortets kryss gick inte att trycka på.** `placeGlobeChip()` lägger rutan Platsens karta ovanför Följ-raden, så den flyttades upp från 53 px till 37 px. Rutan ligger med flit över kortet (`--z-regionruta`, #1900), och kortets kryss (27–71 px) täcktes i mitten. Förut låg rutan också över krysset, men under dess mittpunkt. **Rättat:** med platskortet öppet (`.has-detail`) står rutan i bred, låg layout till vänster om kortet (`right: gut + 394 px + 8 px`), så att varken krysset eller Lämna platsens karta täcks; årtalet till vänster täcks inte på 800 px.
- **Platt karta 640 × 360, Affisch låg under Följ-raden.** Zoomknapparna stod i en kolumn (4–192 px) och Följ-raden börjar nu vid 183 px. **Rättat:** i smal, låg liggande layout står de två och två (+ −, Hela världen Affisch, 114 × 92 px, slutar vid 96 px); i bred låg layout är de oförändrade. Två kolumner med Affisch över båda (som i bred layout) provades först men tog så mycket karta att den fria ytan blev 43,8 % (golvet är 44 %). `ZOOM_LOW.narrow` i `js/controllers/region.js` (måttet som ramen räknar med) är ändrat till 114 × 92.
Kontrollen är oförändrad och grön, liksom "regionvyn: Lämna platsens karta går att trycka på på låg yta … (#1900)" (rättad i #3581, ihopslagen i grenen).

## Prov
Två nya kontroller i `tests/webblasare.mjs` (mobiljobbet), röda på `main` och gröna på grenen:
- "följarket i liggande telefon: varje knapp i Följ-raden har minst 44 × 44 px träffyta och raden blir inte högre (#3580)" (852 × 340 Småland och Kazakstan, 740 × 360 Kazakstan). Röd på `main`: `focus-exit 145×32`.
- "följarket: "Nästa: …" bryts på högst två rader i stället för att kortas, och Fortsätt och Nästa står kvar i skärmen (#3580)" (360 × 740 Kazakstan). Röd på `main`: 325 px text i 292 px.

Skärmbilder före och efter (852 × 340 Småland, 740 × 360 och 360 × 740 Kazakstan): grenen `skarmbilder`, mappen `issue-3580/`.

## Berör
`css/style.css`, `js/controllers/region.js`, `tests/webblasare.mjs`; #3580, #3577, #3564, #3557, #1667, #1952, #1900, #1309, #3522.
