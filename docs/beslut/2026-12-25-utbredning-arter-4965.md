# Beslut: arters utbredning som färg som växer och krymper (#4965)

**Datum:** 2026-12-25 · **Status: godkänd av DasKrokodil 2026-12-25**, med orden "Ja, datamodellen för utbredningsanimationerna är okej." (förmedlat av tillsynssessionen, se #4965). Det gäller de fyra nya, frivilliga fälten nedan och inget annat i datamodellen.

## Beslut
1. **Ingen ny scen.** Den befintliga scenen `omraden` (bantuexpansionen) byggs ut. Den ritar redan mjuka, ungefärliga områden bara på land.
2. **Fyra nya, frivilliga fält** i filerna i `data/animationer/`. Utan dem är scenen exakt som förut:
   - `last` och `gone` (två nya kolumner): spannet då arten försvinner ur området. Då krymper det och tonar bort. De är tomma (`null`) när arten finns kvar.
   - `tone`: artens färg. Finns arten i `data/arter.json` används samma färg som där.
   - `walk`: en figur (`form`) och daterade platser (`points`: år, latitud, longitud) som den går mellan. `gone` är spannet då gruppen är borta och figuren tonar ut.
   - `camera` får ha flera lägen (år, latitud, longitud, zoom), så att kameran kan följa spridningen.
3. **Inga nya kategorier och inget nytt lager.** Animationen hänger på en befintlig händelse när det finns en.
4. **Figurerna** ligger i en egen fil, `js/figurer-arter.js`.

## Så visas osäkerheten
- Mjuk kant, halvgenomskinlig färg och glesa snedstreck. Aldrig en linje som ser ut som en gräns.
- Årtal som spann eller "cirka". Klockan räknar i hela tusental före 10 000 f.Kr.
- Varje område vilar på en daterad fyndplats eller en publicerad regional datering. Radien är vårt val och ingen källuppgift, och det står i bildtexten.
- "Sista kända fynd", inte "dog ut", utom där källan daterar försvinnandet.
- Är källorna oense står båda uppgifterna i texten.
- Figurens väg är förenklad, och det står i bildtexten. Är ingen riktning belagd (denisovaner) går ingen figur.
- Slutbilden visar hela den forna utbredningen svagt, annars vore kartan tom när arten är borta. Sista steget säger "Svag färg: där de har funnits". Har figuren tonat ut kommer den inte tillbaka.
- Kartan visar dagens kust, också under istiden.

## Figurerna av människoarter och beslut #1105
[Beslutet om rekonstruktioner](2026-11-14-rekonstruktioner-av-manniskoarter.md) säger att inget får visas som ingen källa stöder. DasKrokodil bad samma dag om mer människolika figurer, så människoarterna följer nu [ett eget beslut](2026-12-25-levande-manniskor-4965.md). Detta har de övriga stöd för:

| Figur | Vad källan ger | Vad som är en gissning |
|---|---|---|
| Ullhårsmammut | figuren som redan finns i `js/figurer-djur.js` | pälsens färg |
| Jättehjort | skovelhorn, hög manke med puckel och långa ben enligt skelettfynd | pälsens färg |
| Grottbjörn | brant panna, stort huvud och kraftig kropp enligt skelettfynd | pälsens färg; mankhöjden är inte belagd |

Gissningen står i animationens ruta. Människofigurernas text börjar med "Tolkning, inte en historisk bild".

## Källor i rutan
I artanimationerna fälls bildtext och källor ihop under "Om bilden och källan" även på dator. Annars blir de en vägg av länkar bredvid kartan.

## Ullhårig noshörning väntar
De flesta öppna raderna är DNA i sediment, en koordinat i källan är troligen fel, och dateringarna från Europas fastland har en licens som inte får användas som data. Kartan skulle få ett hål där arten levde. Därför byggs den inte förrän bättre öppna data finns.

## Varför
Rörelsen och osäkerheten är desamma som i bantuexpansionen. En egen scen hade dubblerat koden för skuggning, skyltar och Platt karta.

Lagret "Människans spridning" (`data/spridning.json`) lämnas orört. Det visar läget ett visst år. Animationen visar förloppet.

## Alternativ som valdes bort
- **Ny scen `utbredning`:** samma datamodell, men mer kod att underhålla.
- **Exakta kartor över utbredningen:** ser säkrare ut än forskningen är.

## Berör
`js/animationer.js`, `js/animationer/omraden.js`, `js/animationer/bana.js`, `js/figurer-arter.js`, `schemas/animation-track.schema.json`, `docs/datamodell.md`, `docs/animationer.md`. Bygger på [ramverket](2026-12-24-animationer-ramverk-4739.md).

## Omgång 3: Homo erectus och denisovaner
- **Homo erectus** visas som öar, för fynden är få. Ett ensamt fynd lyser upp till 120 000 år efter sin tid så att det hinner synas. Det är en visning och står i bildtexten.
- **Denisovaner** visas bara som platser som tänds och slocknar. Ingen figur går, för ingen vet hur de flyttade.
- **Taiwansundet:** käken är antingen 190 000–130 000 eller 70 000–10 000 år. Området följer det yngre spannet men slocknar redan för 30 000 år sedan, och skylten säger att åldern är omstridd.
- **Figuren** (erectus) tänds när Turkana nås och tonar ut efter det sista spannet för Sangiran. Däremellan och Ngandong finns inga rader, så figuren ska inte se ut att stå kvar där.
- **Sangiran** har två rader på samma plats: från cirka 1,8 och från cirka 1,3 miljoner år. Området tänds svagt vid den äldre åldern. Skylten kommer vid den yngre, då båda källorna räknar med människor där, så att den inte skymmer Dmanisi och Kina på smal skärm.
- **Händelsen om Ngandong** sade att Java nåddes för mer än 1,5 miljoner år sedan. Nu står båda åldrarna, 1,8 och 1,3 miljoner år, med källorna Husson m.fl. 2022 och Matsu’ura m.fl. 2020.
- **Utelämnat:** Trinil och de andra javanesiska platserna mellan Sangiran och Ngandong, som ligger inom samma område på kartan, Kocabaş och Sima del Elefante, eftersom arten är osäker, och Panxian Dadong, eftersom studien inte är granskad än.
- **Källor med NC-licens eller utan öppen licens** är bara länkade och använda för årtal och plats, enligt regeln i CLAUDE.md. Ingen text eller datatabell är kopierad.
- **Grottlejonet väntar.** Tio av elva rader är ett enda djur, så slocknande områden skulle visa var man har letat, inte var arten försvann.

## Omgång 4: moafåglarna
- **Färgen är en datormodell, inte fynd.** Inga öppna data räcker för hela Nya Zeeland: den stora fyndtabellen saknar licens. Modellen kommer ur en förhandsversion med CC BY (Tomlinson m.fl. 2023). Den granskade artikeln från 2024 är stängd och bara läst som sammanfattning. Åren är avlästa ur kartans färger, med ett fel på ungefär 16–32 år. Det står i steget och i bildtexten.
- **Fynden är prickar** med skylt, bara från Sydön. Taupo på Nordön är utelämnat, eftersom fyndet inte säger när arten försvann där.
- **Källorna är oense om slutet:** jaktplatserna slutar omkring 1415, det yngsta naturliga fyndet är från 1396–1442, och modellen räcker till 1567. Alla tre står nu också i händelsens not.
- **Grottlejonet väntar fortfarande** (se omgång 3), och den ullhåriga noshörningen väntar på öppna data från Europa.
- **Nära kartor:** när spåret zoomar mer än 2 är strecken tätare och utsnittet större på smal skärm. Det finns ingen ny inställning i datamodellen.

### Figuren: bergsmoa (Megalapteryx didinus)
| Drag | Stöd |
|---|---|
| Inga vingar | inget vingskelett är känt (Huynen m.fl. 2014) |
| Fjädrarnas färg | ljusbruna vid basen, mörka i spetsen, några vita spetsar (Rawlence m.fl. 2009). Hur tätt de vita satt är okänt |
| Fjädrar ner på benen | ett torkat ben med fjädrar (Anderson m.fl. 2010) |
| Tre tår framåt | moaspåren vid Kyeburn, av en annan och mycket äldre moa (Fleury m.fl. 2024) |
| Huvudet i höjd med ryggen, liten smal näbb | tolkning efter beskrivningar som bara är länkade underlag |
| Ögonfärg, hudfärg och gång | **gissningar** |
