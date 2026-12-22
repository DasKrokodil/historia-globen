# Jordens skalpost, formatet "cirka N miljoner år sedan" och kartstegen (#3778)

**Datum:** 2026-12-18. **Gäller:** del 2 av #1516 och av #397, steg 3 i byggordningen i `docs/forstudier/2026-12-15-jordens-historia-version-8.md`. Inget syns för besökaren: allt ligger bakom `GEOLOGIC_ENABLED = false` (#3777).

## Vad som beslutas (förslag där det står förslag)
1. **Skalan är en post, byggd ur data.** `js/jordens-skala.js` bygger posten ur `data/geologi.json` (ICS 2026-06) och en ny liten fil `data/forntida-kartsteg.json`. Åldrarna står bara i tabellen; ett nytt tabellår ändrar skalan utan kodändring. En trasig tabell (saknad enhet, glapp mellan segment, oordnade kartsteg) ger ett fel vid bygget, inte en tyst felaktig skala.
2. **Skalan stannar vid period** (fråga 1 i #3778, rekommendationen "ja"). Epoker saknas i `geologi.json`; de kan läggas till utan formatändring (`level`, `parent`), men fart och steg behöver då en nivå till.
3. **Segmenten** är Hadeikum, Arkeikum, Proterozoikum, Paleozoikum, Mesozoikum och Kenozoikum, med 5, 12, 20, 22, 22 och 19 % av reglagets längd (**förslag**: fanerozoikum, där händelserna och kartorna finns, får 63 %). Tiden går framåt: äldst till vänster, i dag till höger. Hadeikum börjar vid domänens gräns (4600 Ma), inte tabellens 4567.
4. **Upplösning och steg (förslag):** 100 Ma före 1000 Ma, 50 Ma före fanerozoikum, 5 Ma före kenozoikum, 1 Ma före kvartär och 0,1 Ma därefter; stegknapparna är 100, 10, 1 och 0,1 Ma. Gränserna är tabellens egna.
5. **Uppspelningsfart (fråga 2 i #3778): förslag, inget bestämt.** Miljoner år per sekund per nivå: eon 50–500 (förvald 100), era 10–100 (25), period 1–25 (5). Rekommendationen i issuet är att DasKrokodil provar i den dolda länken innan något bestäms; siffrorna är därför lätta att ändra (`SPEEDS` och `DEFAULT_SPEED` i `js/jordens-skala.js`).
6. **En gräns hör till den yngre enheten.** 66 Ma är i paleogen, inte i krita, och 0 hör till kvartär. Det är en konvention för visningen, inte ett påstående om var gränsen "egentligen" går.
7. **Kartsteg:** källans 81 egna steg (0–535 Ma) ligger som data i `data/forntida-kartsteg.json`, byggd av `tools/forntida_rotation.py --kartsteg-ut` ur filnamnen på kustskivorna i PaleoMAP PaleoCoastlines v7.3 (CC BY 4.0, källpost `paleocoastlines-v7-3`); ett prov jämför den med verktygets utkast. Tiden får det närmaste steget (vid lika avstånd det yngre), utan mjukning mellan stegen (beslut 10 i designbeslutet). Tid äldre än 540 Ma har ingen karta. Avståndet till steget (luckorna är 5–15 Ma) skrivs i svaret så att visningen kan säga "närmaste karta".
8. **"Cirka N miljoner år sedan"** skrivs av `formatMa(ma, margin)` i `js/model.js`. Avrundning efter osäkerheten: ±5 eller mer ger jämna tiotal, ±0,5 eller mer hela miljoner, annars en decimal; utan margin hela miljoner från 100 Ma. Under en miljon år visas hela år med två gällande siffror ("cirka 12 000 år sedan"), och 0 blir "i dag". Hela frasen ligger i språkfilerna (`time.ma.ago.one` och `.other`, `time.ma.yearsAgo`, `time.ma.today`), eftersom ordföljd och böjning skiljer (tyskans "vor etwa 66 Millionen Jahren" kan inte byggas av en befintlig nominativsträng).

## Inte med här
Tidsreglagets ritning av posten, uppspelning i jordens läge och grundkartans växling till kartstegen. Det ligger i nästa steg (#3779 och kartan i #51/#1517); det här är mått, funktioner och prov.

## Prov
`tests/jordens-skala.test.mjs` (segment som ansluter, rundtur mellan tid och läge, upplösning, enhet vid en tid, fart, kartsteg, trasig tabell, människans skalor orörda) och `tests/jordens-format.test.mjs` (alla fem språk, böjning, avrundning, oförändrat `formatYearCount`).

## Den dolda förhandsvisningen (tillägg 2026-12-18, nattkörningen, del av #3778)
- **`?geologi=1`** (och valfritt `&ma=252`, annars 66) i adressen monterar jordens tidsreglage överst i tidsraden (`js/geologic-preview.js`, kopplad i `js/main.js` efter `address.start()`). Människans tidsreglage döljs med klassen `geo-preview` på `body`; utan flaggan händer ingenting och tabellerna hämtas inte. Exempel: `?geologi=1&ma=252`.
- **Inte kopplad till adressfältet.** Hashen skriver fortfarande människans vy; kopplingen (att `d=geologic&ma=…` läses och skrivs av `controllers/address.js`) görs när `GEOLOGIC_ENABLED` slås på, så att människans läge inte riskeras i förväg. `GEOLOGIC_ENABLED` är fortfarande `false`.
- **Avstängningarna är #3779:** i förhandsvisningen visar globen, händelserna och panelerna fortfarande människans läge (de Lager som inte gäller är gråa sedan #4027). Det är avsett och ska inte tolkas som jordens historia.
- **Siffrorna** för segmentbredd och uppspelningsfart är förslagen ovan; DasKrokodil provar dem i den här länken. Kartraden säger vilket av de 81 kartstegen som gäller; själva kartbilderna (#51, #1517) finns inte än.
