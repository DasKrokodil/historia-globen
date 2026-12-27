# Provläget 3D-figurer: figurerna står på marken (#4906, del 1)

Datum: 2026-12-25. DasKrokodil, ordagrant: "Krigarna ser ut att sväva på kartan. De ser väldigt mycket ut som leksaker så ta fram ny design". Den här filen gäller den första meningen. Gäller bara `?prova=figurer` (och figurerna i `?prova=musik`).

## Orsaken (samma för alla stilla figurer, inte bara krigarna)
1. **Höjden:** figuren stod på markörens höjd, 1,2 procent av klotets radie ovanför marken. Mitt på skärmen märks det knappt, men mot kanten gled figuren ut från sin plats.
2. **Lutningen:** figuren lutade alltid lika mycket mot skärmens uppåt (drygt 60 grader från marken), var på klotet den än stod.
3. **Skuggan:** ingen skugga alls, så inget band ihop figuren med kartan. Krigarnas runda fot läste man då som en lös platta.

## Nu
- Fötterna ligger på marken vid händelsens plats.
- Vid klotets kant står figuren rakt ut från marken. Ju mer uppifrån platsen ses, desto mer reses den mot skärmens uppåt, annars syns bara hjässan eller taket. Figurer mot klotets kant lutar alltså med klotet, även byggnaderna.
- **Tak på lutningen:** på skärmen lutar en figur högst 50 grader från lodrätt. Utan tak låg höga figurer, till exempel Burj Khalifa, nästan vågrätt vid höger och vänster kant. DasKrokodil sa "Ok gör så" 2026-12-25 till ett tak på cirka 50–60 grader. 50 valdes efter skärmbilder i 400 px med 50, 55 och 60 grader, eftersom tornen då står rakast. Allra längst ner på klotet kan lutningen bli större, annars hamnar figuren i marken.
- Under figuren ligger en mörk, mjuk kontaktskugga och en svagare slagskugga åt höger och bakåt, eftersom ljuset kommer från vänster. Storleken räknas ur figurens nedersta del.
- Krigarnas runda fot är borta. Byggnadernas och konstverkens egna former är oförändrade.
- Tryckytan följer figurens lutning, från foten till toppen, och är minst 44 px bred. Står två figurer tätt vinner den närmaste.
- Punkt 3 i `2026-12-24-figurer-stilla-figur.md` gäller i övrigt som förut (storlek, tak, tryckyta, Platt karta).

**Känd gräns:** långt ner på klotet ses figuren mer uppifrån. Alternativet är att den hänger upp och ner.

Koden ligger i `js/figurer-mark.js` och gäller automatiskt för varje form i `js/figurer.js`. En ny form behöver bara ha sin undersida i y = 0.
