# Myten och källorna: en vy för historiska missförstånd (#4977)

Datum: 2026-12-25. DasKrokodil svarade "Ja" på rekommendationen i [förstudien](../forstudier/2026-12-25-historiska-missforstand.md). Senare samma dag tyckte DasKrokodil att 3D-figurerna såg docklika ut och svarade "Ja gör det" på förslaget att byta ut dem mot historiska bilder.

## Beslut
1. **Vyn byggs bakom `?prova=missforstand`**, med en samling, en jämförelse med historiska bilder och en bild i faktarutan. Den syns inte för vanliga besökare förrän DasKrokodil har provat den på dev.
2. **Nytt valfritt fält `compare`** i `data/missuppfattningar.json`: mytens bild och källsidans bild, med källa, bildtext och beskrivning för skärmläsare på fem språk. Ingen ny kategori, inget nytt lager.
3. **Historiska bilder i stället för 3D-figurer.** Mytens egen bild står bredvid en bild som visar vad källorna säger. Napoleon, pestdoktorn och vikingen först. Samma dag bad DasKrokodil om bilder till alla, och alla 20 myter har nu minst en. Ingen illustratör anlitas nu, och inga AI-bilder används i vyn.
4. **Väntar:** märkningen "Forskarna är oense" för omstridda frågor som Rapa Nui, och en felaktig bild av neandertalaren bredvid den rätta.

## Regler för vyn
- Rättelsen är rubrik. Myten är märkt "Många tror" och "Myten: stämmer inte", och dess bild har randad ram, så att den inte ser lika trovärdig ut som källsidan.
- Skyltar och bildtext står utanför bilden. Bildtexten säger vad, vem och år.
- "Det källorna säger" står bara över en bild som visar det. Annars står "Bild från tiden", som över Davids porträtt av Napoleon, och bildtexten säger vad bilden inte visar.
- En myt med en bra bild på båda sidorna får en jämförelse. Finns bara en bra källbild visas den ensam. Känsliga ämnen (Tasmaniens aboriginer, moriori, Stora Zimbabwe) får ingen mytbild.
- Fotot av Fanny Cochrane Smith (`image.notice: "deceased"`) har en förvarning, eftersom det visar en avliden aboriginsk person. Bilden visas först när besökaren trycker på "Visa bilden", och aldrig i samlingen eller faktarutan. DasKrokodil sade ja till förvarningen 2026-12-25.
- "Från platsen" står över en bild av platsen eller ett föremål därifrån som inte själv visar det källorna säger.

## Följd utanför provläget
Posten om pestdoktorns näbbmask är vanligt källkontrollerat innehåll. Den syns därför för alla, i faktarutan för digerdöden, i Sant eller myt? och bland Tidsresenärens rykten.
