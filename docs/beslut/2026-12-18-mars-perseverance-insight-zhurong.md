# Mars: Perseverance, InSight och Tianwen-1 (Zhurong) med en källa för koordinaten (#3740)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationen följdes.

**Datum:** 2026-12-18 (genomfört av nattkörningen)

## Beslut
Ur issuet #3740 (rekommendation: "Ja, efter U5", U5 = [#3739](2026-12-18-mars-landningsplatser.md)): "Först en öppnad källa med koordinater per plats (NASA/JPL, PDS, CNSA eller en vetenskaplig artikel); saknas källa: lämna platsen utan post."

1. **Koordinatkälla:** NASA GISS Mars24 (landarlistan, uppdaterad 2023-12-09), som är en NASA-källa med en koordinat per landare i två decimaler: Perseverance 77,45° Ö 18,44° N, InSight 135,62° Ö 4,50° N, Zhurong (Tianwen-1) 109,93° Ö 25,07° N. Samma källa används redan för de äldre landningsplatserna i #3739. NSSDCA:s sida för Mars 2020 har ingen koordinat, och NSSDCA:s sida för InSight anger bara "västra Elysium Planitia"; ingen CNSA-sida eller NSSDCA-sida för Tianwen-1 gick att öppna.
2. **Nivå: `source-checked`, inte `two-sources`.** Wikipedia ger samma värden (InSight 4,5024° N 135,6234° Ö, Tianwen-1 25,066° N 109,925° Ö, Octavia E. Butler Landing 18,44° N 77,45° Ö) men är en sekundärkälla som inte är oberoende av NASA, så den ger inte en andra oberoende källa för koordinaten. USGS/IAU Gazetteer används bara för att kontrollera att punkten ligger inom det namngivna området (Jezero, Elysium Planitia, Utopia Planitia); Jezero i Gazetteer är kratern, inte landningspunkten, och posten säger det.
3. **Tre nya händelser** i `data/handelser/1980-.json` (precis som i #3739; `location` är uppskjutningsplatsen: Cape Canaveral, Vandenberg, Wenchang) och tre poster i `data/rymd.json`. Datum i världstid. Bara det som en öppnad källa säger står i texten.
4. **Schiaparelli** (ESA, havererade den 19 oktober 2016 i Meridiani Planum) får ingen post: det var ett haveri, inte en landning, och bara GISS ger en träffpunkt (353,79° Ö 2,07° S, cirka 5,5 km väster om den planerade landningspunkten). Ingen annan källa har öppnats, och platsen ligger i området där Opportunity redan har en post. Kan tas upp i ett eget issue om DasKrokodil vill.
5. **Nya källor:** NASA NSSDCA för Mars 2020 och InSight, NASA:s sida om Octavia E. Butler Landing (namnet), Wikipedia (CC BY-SA 4.0) för Tianwen-1, InSight, Octavia E. Butler Landing och uppskjutningsplatserna Vandenberg och Wenchang. Ingen text kopieras.

## Berör
#3740, #3739, #3738; `data/handelser/1980-.json`, `data/rymd.json`, `data/sources.json`, `README.md`, `tests/rymd-mars.test.mjs`, `tests/webblasare.mjs`.
