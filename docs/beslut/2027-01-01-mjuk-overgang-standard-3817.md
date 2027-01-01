# Mjuk övergång mellan glob och Platt karta blir standard (#3817)

**Datum:** 2027-01-01

## Beslut
DasKrokodil, ordagrant: "Ja".

Det var svaret på tillsynens fråga om den mjuka övergången mellan glob och platt karta ska bli standard (förut bara bakom `?prova=platt`).

**Tolkning (inte hans ord):** ett enda "Ja" svarade på två frågor i samma meddelande, den andra om #5701 (figurer till de sex buddhistiska platserna). Tillsynen tolkade det som ja på båda. Menade han bara #5701 stängs övergången av enligt nedan.

## Vad det innebär
- När man byter med Glob- eller Platt-knappen rullas klotet ut till kartan (och ihop igen) på 0,8 sekunder, även i produktionsbygget. historiagloben.se får den först med en release som han godkänner. Knapparna har samma funktion, etikett och id som förut.
- Med rörelsen öppnas Platt karta centrerad på det man såg på klotet, och på vägen tillbaka vrids globen till kartans mitt (som i provet). Vid ett direkt byte behåller båda sin egen mitt, som förut.
- `prefers-reduced-motion` och Lugn rörelse ger ett direkt byte utan animation, liksom uppspelning, regionvyn och jämförelsen.
- `?prova=platt` är en giltig adress men ändrar ingenting, och ger ingen provmärkning.
- Platt vy är oförändrad efter övergången. Zoomkoppling och att ersätta Platt vy ingår inte; det kräver nytt beslut.

## Inte mätt på riktig telefon
Gränsen i uppdraget var minst 30 bilder per sekund i mobilemulering. Den gick inte att visa: testmaskinen saknar grafikkort och ritar WebGL i mjukvara (400 × 800, dubbel pixeltäthet). Övergången gav 4–7 bilder per sekund (1–2 med fyra gånger strypt processor), och en enda bild av dagens glob tog 114 ms på samma maskin. Siffrorna säger därför inget om telefoner. Väntan före rörelsen (0,2–0,5 s) var inte längre än det direkta bytet (0,4–0,7 s). Markörerna, etiketterna och bågarna (steg 2) är inte provade på riktig telefon. Tillsynen valde att göra den till standard ändå, och DasKrokodil provar på sin telefon efter sammanslagningen.

## Så stängs den av
En rad: `platt: false` i `js/prova-uppflyttat.js`. Då finns den bara i bygget för dev med `?prova=platt`, som före beslutet.

## Berör
Följer av [2026-12-23](2026-12-23-prov-platt-overgang-3817.md) och [2026-12-24](2026-12-24-prov-platt-markorer-3817.md), där standardläget krävde hans omdöme. `platt` står nu i `UPPFLYTTADE` (`js/prova-uppflyttat.js`) och i `UPP_GODKANDA` (`scripts/provlage.py`), som de tidigare uppflyttade områdena.
