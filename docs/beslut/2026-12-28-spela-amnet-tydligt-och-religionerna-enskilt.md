# Beslut 2026-12-28: Spela ämnet tydligt, ämnesbeskrivning och religionerna enskilt

Gäller bara provläget `?prova=amnen` (nya sidan, spår 2). Gamla läget (`?vy=dagens`) är oförändrat. Del av #4572.

## DasKrokodils ord (ordagrant)

Efter att ha provat dev på mobil, 2026-12-28:

> "När jag tryckte religion och spela ämnet förstår jag inte i vilken tid jag är i och varför det inte började med den första religionen. Ska det vara att man kan följa religion som helhet men sen kunna spela upp varje religion för sig?"

> "När jag valt ämnet makt och rikedom så står det inget om vad ämnet handlar om så jag vet inte vad jag ska förvänta mig."

På två förslag (1. Spela ämnet behåller "från året du står på" men visar det tydligt och får en knapp "Från början"; 2. Religion får en pil till de enskilda religionerna, var och en med egen Spela): "Tidigare frågorna kring religion 1-2: ja" (kommentar i #4572).

## Min tolkning (inte hans ord)

1. **Ämnesbeskrivning.** Ett valt ämne visar sin korta beskrivning ur `data/amnen.json` på en rad under ämnespillret. Inget nytt innehåll.
2. **Spela ämnet.** Fortsätter från året man står på, men raden säger det: före start "Börjar från 1405", under spelning "Spelar Religion från 1405 · 2 av 12". Knappen **Från början** hoppar till ämnets första händelse (tidigaste året bland ämnets synliga händelser) och spelar därifrån. **Spela om** är kvar. m är antalet händelser som spelas (högst 12 per spelning, som förut), inte ämnets hela antal.
3. **Religionerna enskilt.** Ämnet Religion får en pil till en lista med enskilda religioner, var och en med namn, antal händelser och egen Spela. Spela väljer ämnet Religion och spelar just den religionens händelser, från den första.

## Vad datan tillåter (och vad som saknas)

Kopplingen mellan en händelse och en enskild religion är fältet `religion` på händelsen (`data/events.json`, docs/datamodell.md). Av 298 synliga religionshändelser har **5** fältet (kristendom 2, buddhism 1, islam 1, sikhism 1). **293 saknar det.** `data/religions.json` har inga händelselistor per religion (bara `facts.origin`, samma fyra grundarhändelser, och ögonblicksbilder av områden) och `religions-polities.json` kopplar riken, inte händelser, till religioner.

Därför listas bara de fyra religioner som har minst en kopplad händelse, med en kort not om att bara en del av händelserna är kopplade. Ingen koppling har byggts ur minnet. Religionernas namn läses ur `data/religions.json` när pilen öppnas; inga nya namn, beskrivningar eller fakta har lagts till, så ingen ny källkontroll behövdes. Kategorier är oförändrade.

**Det som behövs för att alla religioner ska bli spelbara:** fältet `religion` (religionens id i `religions.json`) på de ca 293 religionshändelser som saknar det. Det är ett sakinnehållsarbete per händelse (vilken religion den hör till enligt händelsens egen källa; många gäller flera religioner eller tro utan namngiven religion) och görs i en egen datapull request med källa per händelse. Se issue/kommentar i #4572.
