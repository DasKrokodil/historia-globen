# Personer: urvalsregler före bygget (#161, #2642)

**Datum:** 2026-12-01 (DasKrokodil: "Gör enligt rekommendation", [#161](https://github.com/DasKrokodil/historia-globen/issues/161) och [#2629](https://github.com/DasKrokodil/historia-globen/issues/2629))

## Beslut
1. **Bara avlidna personer.** Levande personer tas inte med, och inga uppgifter om levande personer läggs i datan, inte heller i noter eller i "levde samtidigt som".
2. **Urvalet har kvoter per världsdel och kön** och tas ur kandidatlistorna i #2584. Första omgången är 50–100 personer från vetenskap, konst, politik, religion och idéer. Fördelningen per världsdel och kön mäts och redovisas i urvalets pull request (#2643).
3. **DasKrokodil godkänner urvalet före bygget** (#2643). Inga personer läggs in i `data/handelser/` innan dess.
4. **Källor:** födelse- och dödsår och -ort ur Wikidata (CC0) plus en vanlig källa enligt källpolicyn, båda öppnade. Osäkra år skrivs med `~` i `edtf`, och är källorna oense står det i `note`. Utan två källor som stämmer blir nivån högst `source-checked`.
5. **Porträtt** är historiska porträtt från Wikimedia Commons med fri licens, med licensen kontrollerad per fil ([bildreglerna](../referens/bilder.md), #299). Riktiga personers ansikten får visas (beslut 2026-10-30, se #161).
6. **Kvinnors historia** (#481) byggs som en vy ovanpå det här temat, inte som en egen datafil.

## Inte beslutat (frågor till DasKrokodil)
**Kvoternas storlek.** Förslag: ingen världsdel tar mer än en tredjedel av omgången och inget kön mer än två tredjedelar.

**Datamodellen.** Rekommendation: **en person är en vanlig händelse** i `data/handelser/` med livet som spann (`start` = födelseår, `end` = dödsår, `edtf` med osäkerhet), `location` där livsverket gjordes, och personen ingår i temat Personer i `data/teman.json`. Det kräver ett nytt värde `kind: "person"` och två valfria fält för födelse- och dödsort (`born`, `died`, var och en `{ location, place }`), som behöver DasKrokodils ok, ett schema och [datamodell.md](../datamodell.md) i samma pull request som de första personerna (#2644). "Levde samtidigt som …" genereras då ur datan som **förslag** (spann som överlappar minst tio år, olika världsdelar) i `data/utkast/`. Ett förslag blir ett Samtidigt-kort först när det har skrivits och kontrollerats som vanligt, med källa för alla led.

## Varför
Personer ger den starkaste kopplingen till projektets idé om samtidighet, men urvalet är det svåra. Kvoter, godkänt urval och bara avlidna personer minskar risken för slagsida och för personuppgifter om levande.

## Berör
#161, #2642, #2643, #2644, #2584, #481, #299, `data/teman.json`, `data/handelser/`, [2026-11-08-temaformat-398.md](2026-11-08-temaformat-398.md).
