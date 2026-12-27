# Midway i 3D ersätter skissen (#4925)

**Datum:** 2026-12-25

## Beslut
DasKrokodil, på frågan om försöket i 3D ska ersätta den vanliga animationen: "1 Midway 3D ska ersätta."

- Slaget vid Midway visas i 3D i provläget `?prova=animationer`, utan den extra flaggan `krig3d`. Flaggan och `data/prova-krig3d.json` är borttagna.
- Skissen med tecken för samma slag är borttagen.
- Bytet ligger i en egen pull request, så att det går att backa.

## Vad som skiljer
- 3D-versionen visar bara de amerikanska hangarfartygens anfall på förmiddagen. Bombningen av Midway på morgonen, och träffarna på Yorktown och Hiryu senare samma dag, står i bildtexten. Sluttexten med utgången och de döda på båda sidor är oförändrad.
- Meningen "Ett försök med 3D-figurer" är borttagen ur bildtexten. Inga andra texter och inga fakta är ändrade.
- Spårfilen får sakna rader när scenen inte har några mätvärden (`source`, `places` och `times` räcker).

## Berör
`data/moments.json`, `data/animationer/slaget-vid-midway.json`, `js/animationer/sjoslag.js`, `js/animationer.js`, `schemas/`, [försöket](2026-12-25-midway-3d-forsok-4904.md), [försöket med slagen](2026-12-24-krigsanimationer-forsok-4739.md).
