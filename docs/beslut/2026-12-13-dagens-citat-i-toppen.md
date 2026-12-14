# Dagens citat i toppen av sidan (2026-12-13, #3558, del av #566)

## Beslut

DasKrokodil bad om att Dagens citat ska synas direkt på sidan, utan meny ("gör 3558"). Det görs som en liten rad under årtalet:

- Citatet står på sidans språk (är originalet på sidans språk visas det direkt), med vem som sagt det (och verket) och årtalet.
- En liten källänk (första källan i `sources`) och, när citatet är översatt, en knapp **Visa originalet** som fäller ut originalet med originalets språk som `lang`. Översättningen märks "Historia-globens egen översättning" (beslut 2026-12-03 gäller som förut).
- Citatet är högst två rader tills originalet visas, så att raden tar lite plats i 400 px.
- Samma urval som kortet (`js/citat-rules.js`): samma citat hela dagen för alla. Kortet under Mer finns kvar med hela texten, sammanhanget och knappen som hoppar till året.
- Raden döljs där toppen redan är trång eller upptagen: tur, lektion, presentation, platskartan, Platt karta, Jämför två tider, medan en teckenförklaring visas (Lager på; den ligger i samma kolumn under rubrikplattan), fokus som flyttar rubriken nedåt och låg liggande yta (≤ 480 px hög). Texten på raden tar inte tryck (drag, zoom och tryck går till kartan under); bara källänken och originalknappen gör det, med 44 px träffyta. I smal vy är raden tätare, och Visste du?-kortets maxhöjd räknar med den högre rubrikplattan. Saknas citatet eller laddas inte `data/citat.json` döljs raden.

Texten **"· även N år före och efter"** under årtalet är borttagen. Raden visar nu bara perioden ("1300-talet"). Förklaringen av de tonade markörerna står kvar i `title` på raden och som dold text för skärmläsare (#1191, #1307), och fönstrets avrundning (#1191) prövas mot den texten. Den osymmetriska formen ("2000 år före, 170 år efter" vid segmentgränser, #1319) och raden "Följer … · visar N år före och efter" i fokusläge är oförändrade; de är andra texter och kan tas upp separat om DasKrokodil vill ha bort dem också.

## Varför

Citatet gömdes bakom Mer → Dagens citat och blev sällan sett. "även N år före och efter" upprepade det som förklaringen och de tonade markörerna redan säger, och tog plats som citatet behöver.

## Följer av

Nya texter (`quote.strip.*`) finns på sv, en, de, es och fr. `time.windowYearsWords` är borttagen. Inga nya beroenden, ingen ny data. UX-granskning av ytan sker i batch före release (beslut 2026-11-23).

## Efter UX-granskningen (samma dag)

- Raden har en synlig etikett "Dagens citat" och, för översatta citat, märkningen av översättningen på samma rad. Årtalet i signaturen står i ljusare färg.
- **Visa hela** visas bara när texten är kapad och fäller ut den; **Visa originalet (språk)** styr bara originalet och säger originalets språk.
- I smal vy utelämnas verket i signaturen (det står i kortet under Mer).
- Förklaringen av tonade markörer, som försvann från raden under årtalet, står nu synligt i Hjälp, Mer om tidslinjen ("Tonade markörer", `help.s6`).
- Inte gjort: en inställning för att dölja raden (ny inställning, kräver DasKrokodils ja).
