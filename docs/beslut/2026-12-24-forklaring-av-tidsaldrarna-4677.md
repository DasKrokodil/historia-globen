# Tidsåldrarnas namn förklaras i jordens läge (#4677)

**Datum:** 2026-12-24 · DasKrokodil efter provet på telefon: "det finns ingen förklaring för vad de olika orden betyder". Bara i provläget `?prova=jorden`; villkoren i #4659 är oförändrade.

## Beslut
1. **Knappen "?"** ("Vad betyder orden?") står efter nivåerna i panelen. Rutan förklarar först de tidsåldrar tiden ligger i, sedan de andra namnen på skalan, och följer med när tiden går. På dator syns samma förklaring när muspekaren hålls över en nivå. Ett tryck på en nivå byter nivå, som förut.
2. **Årtal och nivå kommer ur `data/geologi.json`** (ICS, version 2026-06), aldrig ur texten. Gränserna kontrollerades om samma dag med `tools/geologi_ics.py` mot nyhämtade källor: ICS-tabellen i PDF och 70 gränser i Macrostrat stämmer. Den kända avvikelsen om felmarginalen vid ordovicium–silur (443,1 miljoner år, ±0,9 mot ±1,0) står kvar öppet i datan.
3. **Texterna ligger i `data/geologi-forklaringar.json`,** en per enhet (36), på alla fem språk. ICS-tabellen har bara namn och åldrar, så innehållet kommer ur National Park Service (public domain) och engelska Wikipedia (CC BY-SA 4.0, egna formuleringar). Status `source-checked`.
4. **Där källorna är oense väljs inget i tysthet.** Namnet Kambrium: National Park Service säger forntida walesiska stammar, Wikipedia det latinska namnet på Wales. Rutan säger därför inget om namnet. Om kryogenium sägs att forskarna är oense om isen täckte hela jorden, och om eoarkeikum att livets början är omstridd.
5. **Orsaker till massutdöenden nämns inte** (beslut 2026-12-19, #1518).

## Att granska före release
`forhistoriker` och `larare` i den vanliga batchen, och ett översättningspass för `en`, `de`, `es` och `fr`.
