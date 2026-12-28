# Tidsresenärens illustrationer (#472)

Bilderna i `images/resa/` är AI-genererade illustrationer. DasKrokodil skapade dem med Google Gemini 2026-12-23 och laddade upp originalen på grenen `Resa` (`images/incoming/`). De visar påhittade platser och figurer och får inte presenteras som historiska; spelsidan säger det längst ned. **Licens (DasKrokodil 2026-12-28, #5135):** AI-genererade illustrationer (Google Gemini, 2026-12-23), skapade av DasKrokodil, CC BY 4.0. Att Googles användarvillkor för Gemini tillåter att resultatet ges ut under en öppen licens är DasKrokodils kontroll som kontoinnehavare; ingen agent har öppnat villkoren.

Efterbehandling (2026-12-23): vit bakgrund gjord genomskinlig, Tick och souvenirerna delade i var sin fil, maskinens mellansteg sammansatta ur bilderna 3, 5 och 6, motorluckan i de trasiga stegen mörkad, allt sparat som WebP.

## Prompter

Nedan är förlagan. Vid körningen ändrades detta: Tick fick bara ögon i ansiktet, antenner i stället för ögonskaft och steampunkdrag (goggles, kugghjul, rör, verktygsbälte); Tick och tidsmaskinen är steampunk, miljöerna inte; "genomskinlig bakgrund" byttes mot ren vit.

### Stilblock

```text
We are creating a consistent set of illustrations for a children's game (ages 10+) about a time traveller. Please keep this style for every image in this chat.
Style: warm hand-made storybook illustration, clear rounded shapes, confident dark-brown outlines of even weight, flat colors with soft shading and a subtle paper grain. Cozy "old observatory" mood.
Palette: parchment #ecdfc2, night blue #0b1219, ocean blue #13324a, brass #d6b06a, with muted brick red and sage green as accents.
Rules: no text, letters, numbers or logos anywhere; not a photograph, not 3D render; no real persons; no identifiable real places, monuments, flags or religious symbols; nothing scary or violent. Every image should read well when shown small on a phone.
Wait for my first image request.
```


### 1. Tick, figurblad
- Fil: `resa-tick.png`
- Storlek: 1536x1024 (3:2, liggande)
- Genomskinlig bakgrund: Ja
- Referens: Ingen. Det här är stilankaret: gör om tills du är nöjd, och bifoga den sedan i alla följande.

```text
Character sheet for Tick, a friendly little snail guide whose shell IS a brass pocket watch (round cream dial, two simple hands, small ticks instead of numbers, winding crown on top). Soft sage-green body, two eye stalks with big warm eyes, small smile. Six separate full-body poses on one sheet, evenly spaced in a 3x2 grid, same design and proportions in every pose: neutral smiling, waving hello, surprised, thinking, cheering, pointing to the right. Transparent background.
```

### 2. Titelbild
- Fil: `resa-titel.png`
- Storlek: 1024x1536 (2:3, stående)
- Genomskinlig bakgrund: Nej
- Referens: Bifoga 1.

```text
Title art. A child-sized time machine (rounded wooden boat-shaped cart with brass rivets, a red seat, a lever, a glass dome and two spoked wheels) has just broken down on a hill at night; small brass parts fly off into swirling rings of light in a starry sky. Tick (from the attached sheet) looks up, surprised. Calm empty sky in the top quarter and calm dark ground in the bottom fifth (space for title and button).
```

### 3. Tidsmaskinen, trasig
- Fil: `resa-maskin-0.png`
- Storlek: 1536x1024 (3:2, liggande)
- Genomskinlig bakgrund: Ja
- Referens: Bifoga 1 och 2 (samma maskin som i 2).

```text
The time machine from the attached title art, side view, centered, filling about 80 percent of the width. Five parts are missing: the glass dome, the antenna with a small star lamp, the gear engine in the middle of the hull, the left wheel and the right wheel. Where each part belongs, show a simple dashed pale outline of its shape. The hull rests on two wooden blocks. No question marks, no characters. Transparent background.
```

### 4. Torget
- Fil: `resa-torg.png`
- Storlek: 1536x1024 (3:2, liggande)
- Genomskinlig bakgrund: Nej
- Referens: Bifoga 1.

```text
Town square of an invented storybook harbor town at dusk, seen straight on like a stage set. Left: a wooden notice board with blank paper notes (scribble lines only). Right: a market stall with a striped awning, fruit and pots, nobody behind it. Back: simple cozy houses with lit windows, bunting, a glimpse of sea. The front half is open cobblestone (room for the time machine and Tick, which are added separately). Keep the board, the stall and the main houses inside the central two thirds so the image can be cropped for phones.
```

### 5. Tidsmaskinen, halvlagad
- Fil: `resa-maskin-half.png`
- Storlek: 1536x1024 (3:2, liggande)
- Genomskinlig bakgrund: Ja
- Referens: Bifoga 3 och be ChatGPT redigera just den bilden.

```text
Edit the attached image. Keep the exact same machine, size, position and camera. Put back the gear engine and both wheels, and remove the wooden blocks. The glass dome and the antenna are still missing and shown as dashed outlines. Transparent background.
```

### 6. Tidsmaskinen, hel
- Fil: `resa-maskin-hel.png`
- Storlek: 1536x1024 (3:2, liggande)
- Genomskinlig bakgrund: Ja
- Referens: Bifoga 5 (redigera den).

```text
Edit the attached image. Keep the exact same machine, size, position and camera. Add the glass dome and the antenna with its glowing star lamp; no dashed outlines remain. A soft warm glow and a few sparkles show that it works. Transparent background.
```

### 7. Tidsmiljö, långt tillbaka
- Fil: `resa-miljo-tidig.png`
- Storlek: 1536x1024 (3:2, liggande)
- Genomskinlig bakgrund: Nej
- Referens: Bifoga 4.

```text
Scene meaning 'very long ago': a gentle river valley at dawn, a few simple huts of wood and reed, a campfire, woven baskets, hills and a wide sky. Invented fantasy-storybook place: not any real place, monument, culture, flag or symbol. No people in close-up. Keep the lower third calm and simple (game panels go there).
```

### 8. Tidsmiljö, däremellan
- Fil: `resa-miljo-mellan.png`
- Storlek: 1536x1024 (3:2, liggande)
- Genomskinlig bakgrund: Nej
- Referens: Bifoga 4 och 7.

```text
Scene meaning 'in between': an invented walled hill town in afternoon light, timber and stone houses, a wooden bridge, a windmill, a small sailing boat on the river. Same horizon height as the attached valley scene. Invented fantasy-storybook place: not any real place, monument, culture, flag or symbol. No people in close-up. Keep the lower third calm and simple (game panels go there).
```

### 9. Tidsmiljö, nära vår tid
- Fil: `resa-miljo-sen.png`
- Storlek: 1536x1024 (3:2, liggande)
- Genomskinlig bakgrund: Nej
- Referens: Bifoga 4 och 7.

```text
Scene meaning 'closer to our time': an invented city street at blue hour, brick houses, street lamps, a tram, bicycles, a distant balloon, blank shop signs. Same horizon height as the attached valley scene. Invented fantasy-storybook place: not any real place, monument, culture, flag or symbol. No people in close-up. Keep the lower third calm and simple (game panels go there).
```

### 10. Uppdragsgivare: arkivarien
- Fil: `resa-jobb-arkiv.png`
- Storlek: 1024x1024 (1:1)
- Genomskinlig bakgrund: Ja
- Referens: Bifoga 1, och från andra figuren även den första uppdragsgivaren.

```text
An elderly archivist with round glasses, holding a teetering stack of blank scrolls and folders. One single character, half-body, facing slightly left, friendly expression, simple timeless invented clothing that does not belong to any real people, country or period. Transparent background.
```

### 11. Uppdragsgivare: kuriren
- Fil: `resa-jobb-kurir.png`
- Storlek: 1024x1024 (1:1)
- Genomskinlig bakgrund: Ja
- Referens: Bifoga 1, och från andra figuren även den första uppdragsgivaren.

```text
A cheerful parcel dispatcher with a cap and a satchel, holding out a package tied with string. One single character, half-body, facing slightly left, friendly expression, simple timeless invented clothing that does not belong to any real people, country or period. Transparent background.
```

### 12. Uppdragsgivare: budbäraren
- Fil: `resa-jobb-spion.png`
- Storlek: 1024x1024 (1:1)
- Genomskinlig bakgrund: Ja
- Referens: Bifoga 1, och från andra figuren även den första uppdragsgivaren.

```text
A playful secret messenger in a hooded cape, finger to lips, holding a sealed envelope and a small lantern. One single character, half-body, facing slightly left, friendly expression, simple timeless invented clothing that does not belong to any real people, country or period. Transparent background.
```

### 13. Uppdragsgivare: fotografen
- Fil: `resa-jobb-foto.png`
- Storlek: 1024x1024 (1:1)
- Genomskinlig bakgrund: Ja
- Referens: Bifoga 1, och från andra figuren även den första uppdragsgivaren.

```text
A photographer with a wooden box camera on a strap and a few blank postcards in hand. One single character, half-body, facing slightly left, friendly expression, simple timeless invented clothing that does not belong to any real people, country or period. Transparent background.
```

### 14. Uppdragsgivare: tolken
- Fil: `resa-jobb-sprak.png`
- Storlek: 1024x1024 (1:1)
- Genomskinlig bakgrund: Ja
- Referens: Bifoga 1, och från andra figuren även den första uppdragsgivaren.

```text
An interpreter with a brass ear trumpet and an open book filled only with soft wavy lines. One single character, half-body, facing slightly left, friendly expression, simple timeless invented clothing that does not belong to any real people, country or period. Transparent background.
```

### 15. Uppdragsgivare: reportern
- Fil: `resa-jobb-reporter.png`
- Storlek: 1024x1024 (1:1)
- Genomskinlig bakgrund: Ja
- Referens: Bifoga 1, och från andra figuren även den första uppdragsgivaren.

```text
An eager young adult reporter with a notebook and pencil behind the ear. One single character, half-body, facing slightly left, friendly expression, simple timeless invented clothing that does not belong to any real people, country or period. Transparent background.
```

### 16. Souvenirer
- Fil: `resa-souvenirer.png`
- Storlek: 1536x1024 (3:2, liggande)
- Genomskinlig bakgrund: Ja
- Referens: Bifoga 1.

```text
Six separate small objects in a 3x2 grid with generous space between them, each centered in its cell, same scale and lighting. Top row: a glass marble, a brass button, a wooden whistle. Bottom row: a seashell, a box of crayons (blank box), a spinning top. No characters. Transparent background.
```

