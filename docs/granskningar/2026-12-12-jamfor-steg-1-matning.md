# Jämför två tider, steg 1: mätning av det som byggdes (#3484)

**Datum:** 2026-12-12. **Gäller:** dator. Mobil är inte mätt och läget är av på mobil (beslutet 2026-12-12: DasKrokodil mäter först på en riktig telefon).

Det här är mätningen efter bygget, i samma form som [förstudiens rapport](2026-12-12-jamfor-tva-tider-minne-andra-lagerbild.md) (#3453). Läget finns bara med `?jamfor=<år>` i adressen. Siffrorna i "Förstudien sa" är därifrån.

## Metod

Samma som i förstudien: Playwright med Chromium utan grafikkort (WebGL i programvara, SwiftShader), 1400×900, bildpunktstäthet 1, lagerbild 4096×2048, appens förval av lager ("standard") och den tunga uppsättningen (händelser, riken, religioner, vägar, gränser, krig, spridning, fun facts). Huvudtid 1420, andra tid 1750 (`?jamfor=1750#y=1420`). Minnet är summan av process-PSS för renderar- och grafikprocessen (`/proc/<pid>/smaps_rollup`), median av tre nystartade webbläsare, efter skräpsamling och ett par sekunders vila. "Utan läget" är en sida utan parametern, som en besökare får den. Tiden är median av 20 omritningar (`refresh()`, och en rendering av klotet med `gl.finish()`) efter uppvärmning, tre nystarter. Mätningen gjordes med rikeslagret och de lager som stöds (bildlagren, spridningen och dimman är av i jämförelsen). Mätkoden ligger inte i repot (den behöver en lokal webbserver och en webbläsare; stegen är beskrivna här).

## Minne (renderare + grafik, MB, median av tre nystarter)

| Steg | MB | Skillnad mot utan läget |
|---|---|---|
| Utan läget (som besökare) | 491,5 (renderare 260,8 + grafik 230,6) | |
| Med läget på, standardlager | 598,7 (renderare 324,8 + grafik 273,8) | **+107** (renderare +64, grafik +43) |
| Med läget på, tunga lager (spridningen är av i jämförelsen) | 610,5 | +119 (varav tyngre lager i sig) |
| Efter att läget stängts (kontrollmätning, tre nystarter) | 507,6 (renderare 277,0 + grafik 230,2) | +17, men grafiken är tillbaka på 230,2 |

- En första körning med samma kod före arkitektgranskningens rättningar gav +99 MB; bruset mellan körningarna är alltså cirka ±8 MB. Räkna med **cirka +100 MB**.
- Förstudien sa +78 MB (canvas 32 MiB + textur 42,7 MiB). Det byggda läget kostar mer: förutom canvasen och texturen håller sidan den andra tidens egna data i minnet (rikesfilerna och symbolerna för 1750 laddas också).
- Att stänga läget släpper grafikminnet helt (texturen och sfären, `Globe.disableCompare`) och canvasens bildminne (bredd och höjd sätts till 0). Renderaren behåller cirka 17 MB: den andra tidens laddade data.
- Mobilprofilen är inte mätt här (läget är av på mobil). Förstudiens uppskattning på mobil var +22 MB.

## Tid (median, ms; 95:e percentilen inom parentes)

| | Utan läget | Med läget | Skillnad |
|---|---|---|---|
| Den andra tidens ritning (`registry.update` + `registry.draw` + `commit`), standard | – | 6,3 | |
| Den andra tidens ritning, tunga lager | – | 7,1 | |
| `refresh()` i sin helhet, standard | 13,9 (16,1) | 21,0 (26,5) | +7,1 |
| `refresh()` i sin helhet, tunga lager | 17,8 (24,0) | 22,3 (25,3) | +4,5 |
| Rendering av klotet med uppladdning av bilderna, standard | 91 (95) | 194 (225) | +103 |
| Rendering av klotet med uppladdning av bilderna, tunga lager | 140 (152) | 236 (266) | +96 |

- Förstudien sa cirka 10 ms för två års ritning; den andra tidens ritning tar 6–7 ms och huvudtidens är oförändrad. Skillnaden i hela `refresh()` varierar mellan körningar (+2 till +8 ms).
- Uppladdningen till grafiken (tre nystarter, ms; en separat körning):

| | Utan läget | Med läget |
|---|---|---|
| Bildruta när inget laddas upp | 0,7 | 2,4 |
| Ny uppladdning av lagerbilden | 101,7 | 104,3 |
| Första uppladdningen av den andra bilden | – | 260,9 |
| Ny uppladdning av den andra bilden | – | 249,0 |

**Fynd:** den andra bilden laddas upp 2,4 gånger långsammare än lagerbilden (249 mot 102 ms), trots samma storlek, mipmaps och anisotropi. Utan mipmaps tar den andra bilden 83 ms, och en ny textur på lagerbildens canvas går lika fort som förut (108 ms): skillnaden ligger alltså i canvasen, inte i texturen. Den mest sannolika orsaken är att webbläsaren programvarurasterar en canvas som skapas senare (lagerbilden fick grafikkortets väg), och det går inte att avgöra utan ett riktigt grafikkort. Förstudiens uppladdningstid (64 ms) mättes på en annan canvas; den här körningen mäter lagerbildens uppladdning till 102 ms mot 67 ms då, så siffrorna i programvaruläget varierar mellan körningar med tiotals procent.

## Vad det betyder

- Den andra tiden ritas om vid **varje** `refresh()`, också när bara huvudtiden har flyttats och den andra bilden är oförändrad. I programvaruläget kostar det cirka 100 ms extra per omritning, nästan allt är uppladdningen. På ett riktigt grafikkort är uppladdningen mycket snabbare, men det är inte mätt. Att rita om och ladda upp den andra bilden bara när något i den har ändrats (år, lager, zoomnivå, språk, data som har laddats) är den tydligaste förbättringen att ta i steg 3 (#3485), när det är känt vad som flyttar den andra tiden.
- Minnet per telefon är fortsatt inte mätt; läget är av på mobil.

## Vad provet visar (inte siffror utan rätt bild)

`tests/webblasare.mjs` ("jämför två tider (#3484)"): med huvudtid 1110 och andra tid 1111 ritas två bilder av olika innehåll; efter att huvudtiden flyttats till 1111 är huvudtidens bild lika med den andra tidens bild; efter att jämförelsen stängts är den rena ritningen av 1111 lika med den, och 1110 ritad rent är lika med huvudtidens första bild. **0 pixlar skiljer** i alla tre jämförelserna. Med områdenas minne gemensamt för de två vyerna (gamla läget) fäller samma prov: bilderna skiljer sig. Rikena laddas i olika ordning i olika sidor och kanterna blir då lite olika i enstaka pixlar (cirka 150–500 av 8 miljoner), så jämförelsen görs i en och samma sida.
