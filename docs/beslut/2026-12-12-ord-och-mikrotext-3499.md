# Ord och mikrotext som ingen förstod (2026-12-12, #3499)

Del av #3489 (gnällpasset) och #3460 (UX-genomgången), punkt P5. Underlag: `docs/ux-review/2026-12-12-gnallpass-atgardsforslag-3489.md`. DasKrokodil godkände orden i issuets tabell (D3).

## Beslut

1. **Raden "en tiondel ≈ N år" är borta som ständig rad.** Skalraden (`#timeline-scale-note`) visas bara när året flyttas över en skarv mellan två delar av reglaget, och säger då i vardagsord om tiden går snabbare eller långsammare: "Här går tiden snabbare: varje steg är längre." och "Här går tiden långsammare: varje steg är kortare." (`scale.faster`, `scale.slower`). Riktningen räknas ur samma tal som förut (`yearsPerTenth`); inget tal visas, och ordet "reglaget" blandas inte längre med "tidslinjen". Skillnaden mellan skarven mellan de två reglagen (1400 mot 1200 år) märks knappt, så under 25 % (`SCALE_NOTE_MIN_RATIO`) sägs inget. Raden visas inte längre vid tangentbordsfokus eller vid varje drag. Skärmläsaren får samma mening i statusraden. Hovringstexten på delarna (`scale.seg`) säger "cirka 420 år för varje 10 % av reglaget", utan ordet tiondel. Strängarna `scale.here`, `scale.hereIn`, `scale.new` och `scale.newFull` är borttagna på alla fem språk. Tidslinjens ojämna skala är oförändrad; det är bara förklaringen som ändrats.
2. **"Fun facten: källkontrollerad" blir "Källkontrollerad"** på Visste du?-kortet. Förklaringen om vad statusen gäller står kvar som hovringstext. Kriget, Riket och Landet behåller sitt ämne, eftersom de korten också rymmer händelser med egen status.
3. **"–" på Visste du?-kortet heter "Dölj"** (`ff.min`, med skärmläsartexten `ff.minLabel` omskriven så att den börjar med det synliga ordet). Kortet kan fortfarande fällas ihop och öppnas igen med fliken.
4. **BETA förklaras i språklistan** med en rad under språken (`lang.betaNote`): "Beta: översättningen är inte färdig. En del text visas på engelska eller svenska." Märket behåller varje språks egen stavning (beta, bêta, Beta). Den föreslagna texten "inte färdiggranskad" ändrades till "inte färdig", eftersom märket i `data/ui/sprak.json` visas när översättningen är ofullständig (`complete: false`), inte när den saknar granskning (fr, de och es är markerade som granskade).
5. **`focus.nearFirst`** skrivs om till "Vi visar händelser från ett bredare tidsfönster än det som syns på globen." och **`focus.note.empires`** säger "Cliopatria (forskningsdata om riken)".
6. **Språklistan i smal skärm** läggs vid skärmens vänsterkant (`position: fixed`, som upplysningen efter ett språkbyte). Den hängde vid språkknappens högerkant och låg 26–35 px utanför skärmen på spanska och franska i 400 px (mätt på main före ändringen, #3504); den nya beta-raden är inte orsaken men gjorde att kontrollen mätte den.
7. **Inte med:** "Börja om" (P7, #3501) och Samtidigt-märket (P4, #3498).

## Berör

`js/timeline.js`, `js/i18n.js`, `js/ui/funfact.js`, `index.html`, `css/style.css`, `data/ui/*.json` (fem språk; `data/oversattning.json` är oförändrad eftersom gränssnittstexterna inte ingår i den), tester, `docs/arkitektur.md`, `docs/kallor.md`.
