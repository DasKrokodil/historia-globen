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
[Beslutet om rekonstruktioner](2026-11-14-rekonstruktioner-av-manniskoarter.md) säger att inget får visas som ingen källa stöder. Därför har figurerna inget hår och inga ansiktsdrag, huvud och händer har samma stenton som statyerna, och hållningen är rak. Detta har de stöd för:

| Figur | Vad källan ger | Vad som är en gissning |
|---|---|---|
| Neandertalare | bred nedre bröstkorg och höft (Gómez-Olivencia m.fl. 2018), breda kroppar och korta lemmar (Weaver 2009), enkla, osydda kläder som en poncho (Wales 2012, en modell; Gilligan m.fl. 2024) | skinnets snitt och färg, fotbeklädnaden |
| Homo sapiens | smalare kropp (Weaver 2009), sydda kläder enligt fynd av sylar (cirka 70 000 år) och nålar (cirka 40 000 år) (Gilligan m.fl. 2024) | plaggens snitt och färg |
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
