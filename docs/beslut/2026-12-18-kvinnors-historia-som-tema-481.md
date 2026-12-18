# Kvinnors historia som tema över personer och händelser (#481, #2645)

**Beslutat på delegerat ok: DasKrokodil 2026-12-18 (nattkörningen, #3805); rekommendationen följdes**

**Datum:** 2026-12-18

## Beslut
1. **Kvinnors historia byggs som ett tema i `data/teman.json`** (id `kvinnor`), med den befintliga temamotorn: ett namngivet urval av redan källkontrollerade händelser. Inget nytt fält, ingen ny kategori, inget nytt beroende och ingen ändrad arkitektur. Det är det som DasKrokodil svarade den 2026-12-01 ("Ja, som vy efter #161") och som beslutet [2026-12-01](2026-12-01-personer-urvalsregler-161.md) punkt 6 säger: en vy ovanpå personerna och teman, inte en egen insamling med egna uppgifter.
2. **Urvalet, första steget:** de 20 kvinnor som redan finns bland de 115 personerna (alla avlidna) plus 32 befintliga händelser där kvinnor är ämnet: kvinnliga härskare och ledare, författare och konstnärer, rösträtt och rättigheter (tolv länder), idrott, rymdfärder och miljörörelser. En händelse tas bara med när kvinnan eller kvinnorna är det som händelsen handlar om, enligt dess egen text, inte när en kvinna bara nämns. Gravfynd och figurer (till exempel Venusfigurerna) tas inte med, eftersom de säger lite om kvinnors historia i sig.
3. **Kvot per världsdel redovisas, den styr inte urvalet** (som beslutet 2026-12-01 punkt 2): Europa 21, Asien 15, Afrika 7, Amerika 6, Oceanien 3 av 52 poster; 10 av 52 (19 procent) börjar före år 1500. Slagsidan mot Europa, 1900-talet och mot kvinnor i politik och konst skrivs öppet i temats introduktion ("Urvalet har slagsida mot Europa och 1900-talet, och många kvinnor saknas"). Kvinnorna är en femtedel av personerna (20 av 115), vilket är ett skäl att i nästa steg lägga till fler avlidna kvinnor ur den fullständiga poolen i #3108, med tyngdpunkt före år 1500 och utanför Europa.
4. **Kvinnor i varje tema:** temat tar inga händelser ur andra teman och lägger ingenting i dem; kvinnorna finns kvar i sina egna teman, och temat Kvinnors historia visar dem samlade. Att varje tema ska ha en kvinnlig röst bedöms tema för tema när de byggs (#481, "Att tänka på").
5. **Källor:** temats introduktion beskriver bara urvalet och påstår inget historiskt, så `sources` är tom och nivån är `source-checked` (lägsta nivån bland händelserna). Allt faktainnehåll ligger i händelserna och deras egna källor.

## Varför
Rikard ville ha kvinnors historia som ett eget tema (2026-11-01), och beslutet 2026-12-01 valde vyn ovanpå personerna i stället för en egen insamling, så att urvalet inte dubbleras. Temamotorn klarar det utan ändring, så steget går att göra direkt och granska i batch före release.

## Berör
#481, #2645, #161, #2643, #461 (rösträtten: fler länder läggs till när #461 har byggts), `data/teman.json`, [2026-12-01-personer-urvalsregler-161.md](2026-12-01-personer-urvalsregler-161.md).
