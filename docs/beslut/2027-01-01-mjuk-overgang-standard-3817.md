# Mjuk övergång mellan glob och Platt karta blir standard (#3817)

**Datum:** 2027-01-01

## Beslut
DasKrokodil, ordagrant: "Ja".

Det var svaret på tillsynens fråga om den mjuka övergången mellan glob och platt karta ska bli standard (förut bara bakom `?prova=platt`).

**Tolkning (inte hans ord):** ett enda "Ja" svarade på två frågor i samma meddelande, den andra om #5701 (figurer till de sex buddhistiska platserna). Tillsynen tolkade det som ja på båda. Menade han bara #5701 stängs övergången av enligt nedan.

## Vad det innebär
- När man byter med Glob- eller Platt-knappen rullas klotet ut till kartan (och ihop igen) på 0,8 sekunder, också på historiagloben.se. Knapparna har samma funktion, etikett och id som förut.
- `prefers-reduced-motion` och Lugn rörelse ger ett direkt byte utan animation, liksom uppspelning, regionvyn och jämförelsen.
- `?prova=platt` är en giltig adress men ändrar ingenting, och ger ingen provmärkning.
- Platt vy är oförändrad efter övergången. Zoomkoppling och att ersätta Platt vy ingår inte; det kräver nytt beslut.

## Så stängs den av
En rad: `platt: false` i `js/prova-uppflyttat.js`. Då finns den bara i bygget för dev med `?prova=platt`, som före beslutet.

## Berör
Följer av [2026-12-23](2026-12-23-prov-platt-overgang-3817.md) och [2026-12-24](2026-12-24-prov-platt-markorer-3817.md), där standardläget krävde hans omdöme. `platt` står nu i `UPPFLYTTADE` (`js/prova-uppflyttat.js`) och i `UPP_GODKANDA` (`scripts/provlage.py`), som de tidigare uppflyttade områdena.
