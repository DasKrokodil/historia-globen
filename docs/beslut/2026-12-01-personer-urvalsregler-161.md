# Personer: urvalsregler före bygget (#161, #2642)

**Datum:** 2026-12-01 (DasKrokodil: "Gör enligt rekommendation", [#161](https://github.com/DasKrokodil/historia-globen/issues/161) och [#2629](https://github.com/DasKrokodil/historia-globen/issues/2629))

## Beslut
1. **Bara avlidna personer.** Levande personer tas inte med, och inga uppgifter om levande personer läggs i datan, inte heller i noter eller i "levde samtidigt som".
2. **Inga kvoter per världsdel eller kön (DasKrokodil 2026-12-03).** Urvalet styrs av hur viktig personen är, inte av en kvot, eftersom en kvot riskerar att viktiga personer tappas bort och mindre viktiga kommer med bara för att kvoten ska hållas. Urvalet tas ur kandidatlistorna i #2584. Första omgången är 50–100 personer från vetenskap, konst, politik, religion och idéer. Fördelningen per världsdel och kön redovisas öppet i urvalets pull request (#2643) som information, men den styr inte urvalet. Hur slagsida ändå upptäcks och bemöts är en öppen fråga, se nedan.
3. **DasKrokodil godkänner urvalet före bygget** (#2643). Inga personer läggs in i `data/handelser/` innan dess.
4. **Källor:** födelse- och dödsår och -ort ur Wikidata (CC0) plus en vanlig källa enligt källpolicyn, båda öppnade. Osäkra år skrivs med `~` i `edtf`, och är källorna oense står det i `note`. Utan två källor som stämmer blir nivån högst `source-checked`.
5. **Porträtt** är historiska porträtt från Wikimedia Commons med fri licens, med licensen kontrollerad per fil ([bildreglerna](../referens/bilder.md), #299). Riktiga personers ansikten får visas (beslut 2026-10-30, se #161).
6. **Kvinnors historia** (#481) byggs som en vy ovanpå det här temat, inte som en egen datafil.
7. **Urvalsmetod utan kvoter (DasKrokodil 2026-12-03: ja till historikerns rekommendation).** Kvotförslaget är struket.
   - **Global tröskel.** Varje avliden kandidat ur #2584 får en poäng som skript räknar ur Wikidata (CC0), till exempel antal språkversioner, plus antal oberoende uppslagsverk med egen artikel. Alla som klarar tröskeln kommer alltid med. Ingen tas bort av regionala skäl.
   - **Regional väg in.** Wikipedias poäng speglar Wikipedias egen slagsida. Därför kommer också den med som ligger i topp inom sin egen kulturkrets och har egen artikel i minst två oberoende uppslagsverk, gärna regionala (till exempel Encyclopaedia Iranica eller Dictionary of African Biography). Ett uppslagsverk som inte går att öppna eller har oklar licens räknas inte, och det skrivs ut.
   - **Öppen redovisning, ingen kvot.** Poäng, källor och fördelning per världsdel, kön och period redovisas i #2643. Fördelningen styr inte urvalet. Avviker den kraftigt görs en kontrollrunda bland dem som precis missade tröskeln, med samma mått, och tillägg föreslås med skäl. DasKrokodil beslutar.
   - **Samtidighet som skiljekriterium.** Vid lika poäng väljs den vars livsspann överlappar flest andra regioners personer och händelser. Det är aldrig inträdeskrav.
   - Villkor: poängen räknas av skript ur öppnade källor (inga värden ur minnet), tröskeln fastställs av DasKrokodil på ett provurval om ungefär 20 namn innan listan körs, och alla personer får högst `source-checked` tills två källor stämmer. Svagheten är mer arbete för agenten och att regionala uppslagsverk ibland inte går att nå.
   - Förkastade alternativ: ren rangordning efter Wikipedia-mått (ger den slagsida vi vill undvika) och rangordning per fält (en kvot i förklädnad).
8. **Maxantal (DasKrokodil 2026-12-03: ja till rekommendationerna, högst 5 personer synliga samtidigt som standard).** Bedömt av `ux-tillganglighet`, `larare` och `historiker`; siffrorna är uppskattningar och ingen täthet är mätt.
   - **Tak i datan: 100 i första omgången, 150 som övre gräns.** Alla tre är överens. Ett lägre tak än så blir i praktiken en kvot i förklädnad och slår hårdast mot de tunna delarna (före 1500 har Afrika 53 kandidater och Oceanien 0 i kandidatrapporten, [docs/granskningar/2026-12-01-kandidatlistor-teman.md](../granskningar/2026-12-01-kandidatlistor-teman.md)).
   - **Taket klipper inte rangordningen.** Tröskeln avgör vilka som kommer med. Klarar fler tröskeln än taket tillåter höjs tröskeln, och DasKrokodil beslutar. Klarar färre den blir det färre personer. Den regionala vägen in räknas utanför tröskeln så att den inte konkurrerar om platserna.
   - **Visningstak per år, inte utgallring.** Plottrighet uppstår vid ett visst år, där livsspann överlappar (till exempel 1500–1900), och inte av det totala antalet. Personer med högst poäng visas först och resten fälls ihop ("+ N till") eller nås via sök och en lista "Personer vid detta år". Ingen person tas bort ur datan.
   - **Synliga samtidigt: högst 5 som standard** på globen (högst 3 i regionvy eller tur), fler i utfällt läge. Experterna skilde sig (UX och läraren 5, läraren 8–10 för åk 7–9 och vuxna, historikern 12–15). 5 är beslutat som standard, och siffran för utfällt läge provas på riktiga data.
   - **Personer avstängda som standard eller högst 5 synliga**, eget tema "Personer" med filter per fält (vetenskap, konst, politik, religion, idéer), och en egen markörform så att färg inte är den enda skillnaden.
   - **Kärnlista** på cirka 30–40 namn som alltid visas, förslagsvis ur befintliga turer och perioder. DasKrokodil beslutar vilka som ingår. Lärarförslaget om kursplanens namn är inte kontrollerat mot Skolverkets text.
9. **Levande personer filtreras bort före poängsättningen.** Kandidatlistan kräver bara födelsedatum, så levande personer måste tas bort först.
10. **Datamodellen (DasKrokodil 2026-12-03: ja).** **en person är en vanlig händelse** i `data/handelser/` med livet som spann (`start` = födelseår, `end` = dödsår, `edtf` med osäkerhet), `location` där livsverket gjordes, och personen ingår i temat Personer i `data/teman.json`. Det kräver ett nytt värde `kind: "person"` och två valfria fält för födelse- och dödsort (`born`, `died`, var och en `{ location, place }`), som behöver DasKrokodils ok, ett schema och [datamodell.md](../datamodell.md) i samma pull request som de första personerna (#2644). "Levde samtidigt som …" genereras då ur datan som **förslag** (spann som överlappar minst tio år, olika världsdelar) i `data/utkast/`. Ett förslag blir ett Samtidigt-kort först när det har skrivits och kontrollerats som vanligt, med källa för alla led.

## Inte beslutat (frågor till DasKrokodil)
Inget just nu. Tröskeln (provurval om cirka 20 namn) och kärnlistan (30–40 namn) fastställs av DasKrokodil i urvalets pull request (#2643), och siffran för synliga personer i utfällt läge provas på riktiga data.

## Varför
Personer ger den starkaste kopplingen till projektets idé om samtidighet, men urvalet är det svåra. Godkänt urval och bara avlidna personer minskar risken för personuppgifter om levande, och öppen redovisning av fördelningen gör slagsida synlig. Kvoter valdes bort för att de kan tränga undan viktiga personer.

## Berör
#161, #2642, #2643, #2644, #2584, #481, #299, `data/teman.json`, `data/handelser/`, [2026-11-08-temaformat-398.md](2026-11-08-temaformat-398.md).
