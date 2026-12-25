# Provläget 3D-figurer: fordon och föremål omritade efter riktiga förebilder (#4906)

Datum: 2026-12-25. DasKrokodil: "inga figurer får se ut som leksaker". Stilgranskningen på #4906 (kommentar 8064479029) pekade ut 18 äldre fordon och föremål (grupp 3). De ritas om här, i små omgångar. Gäller bara figurerna i `?prova=figurer`. Figurerna är illustrationer, inga rekonstruktioner, och inga uppgifter i `data/` har ändrats.

## Beslut
1. Varje fordon byggs i förebildens egna mått (meter eller fot) och skalas sedan. Då blir proportionerna rätt av sig själva. Inget görs större för att synas.
2. Finns en namngiven förebild för händelsen ritas den, inte en allmän symbol: Rocket, Wright Flyer, Ariane 1. Den fria dubbeldäckaren med propeller i nosen är därför ersatt.
3. Alla delar slås ihop till ett nät med gemensam stil (`fardig` i `js/figurer-fordon.js`): dämpade färger, lite ojämn ton, mörkare mot marken, inga konturlinjer. Det ger ett ritanrop i stället för hundra. Figuren byggs i små steg, så att kartan inte hackar.
4. Spår under tåg och startbord under raketen hör till förebilden. Annars ingen platta.
5. Fronten är vänd snett mot betraktaren.

## Förebilder och källor
Alla sidor är öppnade 2026-12-25. Bilderna från Wikimedia Commons är bara använda för att jämföra form och proportioner. Inget är kopierat.

| Figur | Förebild | Källa | Vad som kommer ur källan | Valt, inte belagt |
|---|---|---|---|---|
| `locomotive` | Rocket, 1829 | https://en.wikipedia.org/wiki/Stephenson's_Rocket, foto av kopian från 1934: https://commons.wikimedia.org/wiki/File:York_-_National_Railway_Museum_-_1934_replica_of_Rocket_-_1.jpg | drivhjul 1,435 m fram, löphjul 0,76 m bak, hjulbas 2,16 m, panna 1 m × 2 m, cylindrar i 38 graders lutning, skorsten 4,9 m; gult och vitt, krona på skorstenen och tender med tunna efter kopian | antalet ekrar, tenderns mått, kopparfärgad eldstad |
| `steam-train` | Vulcan Foundrys lok till Great Indian Peninsula Railway, 1851 | https://en.wikipedia.org/wiki/List_of_earliest_GIPR_locomotives och ritningen https://commons.wikimedia.org/wiki/File:GIPR_Locomotives_no.2-9_Blueprint.jpg | hjulföljd 2-4-0, hjulens mått och avstånd, skorsten, kupolformad eldstad och tender efter ritningen | färgerna. Samma figur används för två senare järnvägar, där den är en allmän symbol |
| `vintage-racer` | Bugatti Type 35B, segraren i Monaco 1929 | https://en.wikipedia.org/wiki/Bugatti_Type_35 och fotot https://commons.wikimedia.org/wiki/File:William_Grover-Williams_Bugatti_Monaco_1929.jpg | hjulbas 2,4 m, längd 3,68 m, bredd 1,32 m, hästskoformad kylare, gjutna fälgar, spetsig svans, grön; åtta ekrar, gälar och rem över huven efter fotona | grön nyans, sätenas färg. Startnumret är utelämnat |
| `launch-rocket` | Ariane 1, 1979 | https://en.wikipedia.org/wiki/Ariane_1, foton https://commons.wikimedia.org/wiki/File:Ariane_1_Le_Bourget_FRA_001.jpg och https://commons.wikimedia.org/wiki/File:First_Ariane_launch.jpg | 50 m hög, 3,8 m i diameter, tre steg, fyra motorer, torn bredvid; stegens gränser, fenor och mörka band efter fotona | startbordets och tornets mått. Flaggor och märken är utelämnade |
| `bullet-train` | främre vagnen i 0-serien, 1964 | https://en.wikipedia.org/wiki/0_Series_Shinkansen, foto https://commons.wikimedia.org/wiki/File:089-SFEC-YORK-20070827.JPG | vagn 25 m × 3,38 m, vit med blått band vid fönstren och blå nederdel; rund noskåpa, runda strålkastare och vindruta efter fotot | antalet fönster |
| `biplane` | Wright Flyer, 1903 | https://en.wikipedia.org/wiki/Wright_Flyer, foton https://commons.wikimedia.org/wiki/File:WrightFlyerSmithsonianMay1982.jpg och https://commons.wikimedia.org/wiki/File:Wright_Flyer_AN0231034.jpg | spännvidd 12,29 m, längd 6,43 m, hängande vingar, dubbelt höjdroder fram och sidroder bak, två skjutande propellrar på 2,59 m, medar, motorn till höger och piloten liggande till vänster | antalet spryglar. Piloten är en figur utan ansiktsdrag, inget porträtt |
