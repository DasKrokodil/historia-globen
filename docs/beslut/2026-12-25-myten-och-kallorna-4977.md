# Myten och källorna: en vy för historiska missförstånd (#4977)

Datum: 2026-12-25. DasKrokodil svarade "Ja" på rekommendationen i [förstudien](../forstudier/2026-12-25-historiska-missforstand.md). Senare samma dag tyckte DasKrokodil att 3D-figurerna såg docklika ut och svarade "Ja gör det" på förslaget att byta ut dem mot historiska bilder.

## Beslut
1. **Vyn byggs bakom `?prova=missforstand`**, med en samling, en jämförelse med historiska bilder och en bild i faktarutan. Den syns inte för vanliga besökare förrän DasKrokodil har provat den på dev.
2. **Nytt valfritt fält `compare`** i `data/missuppfattningar.json`: mytens bild och källsidans bild, med källa, bildtext och beskrivning för skärmläsare på fem språk. Ingen ny kategori, inget nytt lager.
3. **Historiska bilder i stället för 3D-figurer.** Mytens egen bild står bredvid en bild som visar vad källorna säger. Napoleon och pestdoktorn först. Vikingen har bara text tills en 1800-talsbild med horn och ett foto av en bevarad hjälm finns med tillåten licens. Ingen illustratör anlitas nu, och inga AI-bilder används i vyn.
4. **Väntar:** märkningen "Forskarna är oense" för omstridda frågor som Rapa Nui, och en felaktig bild av neandertalaren bredvid den rätta.

## Regler för vyn
- Rättelsen är rubrik. Myten är märkt "Många tror" och "Myten: stämmer inte", och dess bild har randad ram, så att den inte ser lika trovärdig ut som källsidan.
- Skyltar och bildtext står utanför bilden. Bildtexten säger vad, vem och år.
- "Det källorna säger" står bara över en bild som visar det. Annars står "Bild från tiden", som över Davids porträtt av Napoleon, och bildtexten säger vad bilden inte visar.
- Bara myter med en bra historisk bild på båda sidorna får en jämförelse. Övriga har bara text. Känsliga ämnen får ingen mytbild.

## Följd utanför provläget
Posten om pestdoktorns näbbmask är vanligt källkontrollerat innehåll. Den syns därför för alla, i faktarutan för digerdöden, i Sant eller myt? och bland Tidsresenärens rykten.
