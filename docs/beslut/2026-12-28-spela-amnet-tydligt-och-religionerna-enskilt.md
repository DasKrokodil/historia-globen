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

## Tillägg: ämnets figurer och konstverk

DasKrokodils fråga 2026-12-28 (#4572): "När jag valt ett ämne är det tänt som ett lager så jag kan se figurer och konstverk osv på globen och snurra fritt?" Svar: "Ja, tänd ämnets figurer".

**Min tolkning (inte hans ord):** när ett ämne är valt visas figurerna och konstverken för ämnets kategorier och globen går att snurra fritt; figurer för andra kategorier visas inte; "Samtidigt: alla ämnen" som i dag. Animationer, väsen, musik och relief per ämne är inte beslutade och görs inte.

**Utredning:** en ändring behövs inte. En stilla figur (`js/figurer.js`, fältet `figure` på händelsen) står i markörens ställe och ritas bara när markören är aktiv, och markörerna filtreras redan på ämnets kategorier (`panel.setFilters`). Figurerna är påslagna som standard på nya sidan (`AV_VID_START_NYA_SIDAN` släcker bara väsen, musik och relief), så ett valt ämne visar redan bara sina egna figurer. Kontrollerat i webbläsaren vid år 2501 f.Kr.: alla ämnen 6 figurer från flera kategorier, Kultur och arkitektur 4 (alla kultur), Religion 1 (religion), alla igen 7. Därför lades ingen ny kod eller `lager`-ändring i `data/amnen.json` (styrdaLager och aktivtAmne rörs inte). En ny webbläsarkontroll låser beteendet. Taket är som förut 8 figurer samtidigt (4 på smal skärm), de som är mest vända mot betraktaren. Figurer per ämne enligt fältet `figure`: Kultur och arkitektur 187, Vetenskap och hälsa 126, Jorden och himlen 62, Handel och resor 53, Människan och samhället 45, Religion 43, Makt och riken 22, Krig och konflikter 7.

**Förslag till DasKrokodil (görs inte):** vilket område som hör till vilket ämne.
- Animationer (126 filer i `data/animationer/`, filnamn = händelse-id, alla har en händelse): följ händelsens ämne. Krig 33, Jorden och himlen 32, Vetenskap och hälsa 20, Handel och resor 16, Makt och riken 9, Människan 8, Kultur 6, Religion 2. Förslag: tänds med ämnet, samma regel som figurerna.
- Musik (`data/musik.json`, 32 stycken med `events`): följ ämnet Kultur och arkitektur, eller de ämnen styckenas händelser tillhör.
- Väsen (`data/prova-vasen.json`, 21 väsen ur folktro och sägner): passar Religion (tro och myter) eller Kultur; kräver DasKrokodils val.
- Relief: hör till Jorden och himlen (landformer), inget annat ämne.

## Tillägg: Personer och Kvinnors historia som egna rader

DasKrokodil 2026-12-28 (#4572), på frågan om Personer och Kvinnors historia ska få en egen synlig rad längst ned i Välj ett ämne, med samma urval och kamé-markörer, utan ny data och utan ändrade kategorier: "Ja, gör det".

**Min tolkning (inte hans ord):** två egna rader, "Personer" och "Kvinnors historia", efter de åtta ämnena (efter alla ämnen, sist i listan). Namn och första meningen av beskrivningen ur temats egna fält `name` och `intro` (alla fem språk), antalet är temats synliga händelser. Ett tryck på raden väljer temat som underraden gjorde (`startFocus('theme:…')`, samma tillstånd), och en egen Spela spelar temats händelser från den tidigaste, med samma fält och Från början som ämnena. De är borttagna som underrader under Makt och riken (inte dubblerade). Kategorier, data och Visste du?-medaljerna är orörda.

## Tillägg: knappen säger startåret

Tillsynens förtydligande efter designgranskningen, inom DasKrokodils ja till att visa var spelningen börjar: knappen heter "Spela från <år>" (före start), "Från början" ligger bredvid som andra val, och den separata raden före start är borta så att det blir en rad.

## Tillägg: ämnets områden (animationer, väsen, musik, relief)

DasKrokodil 2026-12-28, på mitt förslag om vilket område som hör till vilket ämne: "Gör som rekommenderat".

**Min tolkning (inte hans ord):** förslaget gäller som det stod. Animationer och figurer hör till sina händelser och följer redan ämnets kategorier, så de kräver ingen ändring. De tre områden som är av vid start tänds av sitt ämne i Lager: **Religion tänder Väsen** (jag valde Religion framför Kultur, eftersom väsendena är folktro och sägner), **Kultur och arkitektur tänder Musik**, **Jorden och himlen tänder Relief**. Valet sparas inte (`localStorage` rörs inte) och släpps när ämnet byts eller släpps, så att besökarens egna val gäller i övrigt. Ingen ny data, inga ändrade kategorier, ingen ny text.
