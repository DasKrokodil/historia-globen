# Följ plats och Spela: baslinje för de nya mätlägena (#3577)

Datum: 2026-12-13. Mätt på `main` `258fd51ba` (efter #3562, #3563 och #3564), Chromium via Playwright med pekskärm, three.js från lokal kopia, egen port. **Inte riktig Safari.** Verktygen: lägena `följ-*` i `tools/anvandartest/kollisionskarta.mjs` och ytorna `platsens-karta`, `folj-smaland-paus` och `folj-kazakstan-paus` i `tools/anvandartest/stangmatning.mjs` ([README](../../tools/anvandartest/README.md), avsnittet "Följ en plats och spela"). Underlag: [2026-12-13-folj-plats-spela.md](2026-12-13-folj-plats-spela.md). Gnällpasset med personagenter är **inte** körd om; det beslutar dirigenten eller DasKrokodil.

Nästa körning jämförs mot den här tabellen. Mått vid första pausen efter Spela:

| Enhet | Plats | Lager | Fri karta | Fri yta | Pausen ligger | Fortsätt | Över kanten / avkortat | Står kvar 6 s | Meny stoppar spelet | Problemkoder |
|---|---|---|---|---|---|---|---|---|---|---|
| 393 × 660 | Småland | 5 | 292 px (44 %) | 52 % | följarket | 111 × 44 | 0 / 0 | ja | ja | – |
| 393 × 660 | Kazakstan | 4 | 344 px (52 %) | 63 % | följarket | 111 × 44 | 0 / 0 | ja | ja | – |
| 852 × 340 liggande | Småland | 7 | – | 18 % | följarket (kortet visar den) | 96 × 44 | 0 / 1 (bildtext i kortet) | ja | ej mätt (Meny syns inte) | `manga-lager` |
| 852 × 340 liggande | Kazakstan | 5 | – | 30 % | följarket (kortet visar den) | 96 × 44 | 0 / 0 | ja | ej mätt (Meny syns inte) | – |
| 360 × 740 (Android) | Småland | 5 | 372 px (50 %) | 52 % | följarket | 100 × 44 | 0 / 0 | ja | ja | – |
| 360 × 740 (Android) | Kazakstan | 4 | 418 px (56 %) | 66 % | följarket | 100 × 44 | 0 / 1 | ja | ja | `avkortad-text` |
| Dator 1366 × 768 | Småland | 8 | – | 31 % | tidsraden + kortet | 96 × 28 | 0 / 1 (bildtext i kortet) | ja | ja | – |
| Dator 1366 × 768 | Kazakstan | 6 | – | 50 % | tidsraden + kortet | 96 × 28 | 0 / 0 | ja | ja | – |

Siffrorna för 393 × 660 stämmer med beslutet för följarket (`docs/beslut/2026-12-13-folj-arket-3564.md`: 292 px och 44 % för Småland, 344 px och 52 % för Kazakstan), så mätlägena ser samma sak som den som byggde arket.

## Det de nya lägena ser som tidigare mätningar inte såg

- **Liggande 852 × 340, Småland: sju lager och 18 % fri yta** (hälften av ytan är rutor; årtal, platsens-karta-rutan, zoom, följarket, tidslinje, platskortet och etiketten). Kazakstan har fem lager och 30 %.
- **Liggande: "Sluta följa Småland" är 121 × 32 px som träffyta**, och Föregående, Nästa, Om platsen och Sluta följa är 31 px höga (under 44 px). Stängmätningens rad: `stangsatt-litet` på `folj-smaland-paus` och `folj-kazakstan-paus`.
- **Liggande: Meny syns inte medan en plats följs**, så Meny-provet kan inte köras där (ej mätt). Det är en observation, inte ett bevisat fel: man kan i stället sluta följa.
- **Android 360 px, Kazakstan: "Nästa: Guldmannen i Issykkurganen (400 f…" klipps** (33 px) i pausen.
- **Under 44 px i stående telefon:** × i Just nu-raden ("Ta bort Plats: Kazakstan") 28 × 28, markörerna 24 × 24 (kartans markörer, avsikt) och "Tecken" 49 × 14.
- **Escape i följarket:** Småland 393 × 660 och liggande Småland och Kazakstan: Escape stänger inte (uttalat undantag, stängregeln del 3). Kazakstan på 393 × 660 gav "ja" (Escape stängde något som gjorde att rutan försvann). Orsaken är inte utredd: kan vara platskortet som stängdes först. Att kolla vid nästa körning.
- **Pausen står kvar** i alla åtta fall (sex sekunder utan att man rör något, året oförändrat), och **Fortsätt flyttar spelningen** (kontrollen), så "Meny stoppar spelet = ja" är ett giltigt prov på de fyra enheter där Meny syns.

Ingen mätning här har ersatt personagenternas läsning: att en paus står kvar säger inte att man hinner läsa den, och att fri karta är 44 % säger inte att man ser var händelsen ligger.
