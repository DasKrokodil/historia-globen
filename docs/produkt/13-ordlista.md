# 13. Projektordlista

**Status:** tre begrepp tillagda inför v6.8.0 2026-12-14 (Jämför, Just nu och Dagens citat; "Nytt på sidan" uppdaterad), resten genomgången inför v6.7.0 2026-12-06 mot `main` `61486ea`: elva nya begrepp i besökarlistan, "Stat" ändrad, "Samtidigt", "Plats" och "Rike" kompletterade, tre arbetsbegrepp tillagda; allt ur `data/ui/sv.json`, koden och `docs/beslut/` (ordlistan är inte avstämd mot [översättningsordlistan](../ordlista-oversattning.md) här). Utkast 2026-11-08 (#919, DasKrokodil: "ja enligt rekommendationerna"). Ordlistan förklarar **projektets egna begrepp**, så att människor och agenter menar samma sak. Den är inte översättningsordlistan, som gäller språk, tidsangivelser och typografi ([docs/ordlista-oversattning.md](../ordlista-oversattning.md), #896). Definitionerna är hämtade ur CLAUDE.md, [arkitektur.md](../arkitektur.md), [datamodell.md](../datamodell.md) och `index.html`; stämmer något inte med koden gäller koden. Ett nytt begrepp läggs till här i samma pull request som det införs.

## För besökaren (så det står i gränssnittet)

| Begrepp | Betyder |
|---|---|
| **Glob / Platt karta / Upptäcktsresor** | De tre **vyerna** (knapparna under Vy): klotet, samma bild som en platt karta, och Upptäcktsresor med gammal kartstil och dimma. Bara en åt gången. Ett namn överallt i gränssnittet: "Upptäcktsresor" (inte "upptäcktsvyn"); kategorin Upptäckter är något annat. |
| **Samtidigt** | Knappen och panelen **"Samtidigt i världen"**: händelserna vid det valda året, per världsdel. **Talet på knappen** räknar bara det som pågår just då; det som ligger nära i tid står i listan men räknas inte, och panelen säger det med en rad direkt under flikarna när det finns sådana händelser (#2956, #3498, `panel.countNote`). När lagret Händelser är av står "av" på märket (`panel.badgeOff`). |
| **Samtidigt (definitionen)** | Händelserna **pågår minst ett gemensamt år**, räknat på start och slut (#1311, beslut 2026-11-13-definition-av-samtidigt). Samma regel i fun facts, quizet och Samtidighetsjakten (`js/samtidighet.js`). När ett årtal är ungefärligt står det "ungefär samtidigt". |
| **Nära i tid** | Inget gemensamt år, men högst ett visst antal år isär; antalet år står alltid med ("33 år isär"). Gränsen står i datan och beror på sammanhanget: fun facts 100 år före vår tideräkning och 50 år efter (`near` i `data/funfacts.json`), jakten uppdragets fönster (25 år för år 1500), och på globen händelserna inom tidsfönstret runt året, som visas **tonade**. De är inte samtida, bara nära i tid. Raden under årtalet visar fönstret avrundat, "1300-talet · ±40 år" (i ord för yngre läsare: "även 40 år före och efter"), och förklaringen står i radens hovringstext (#1191). |
| **Visste du?-kortet** (hette Samtidigt-kortet till #1867) | Kortet som lyfter fram en oväntad samtidighet (fun facts m.m.). Kan pausa uppspelningen, och öppnas när besökaren trycker på Spela (#1867). Heter "Visste du?", och samma ord står på teckenförklaringen under tidslinjen, i Lager och som rubrik för fun fact-kortet (#1306). |
| **Fun fact** | En samtidighet mellan två eller flera händelser, till exempel att pyramiderna byggdes medan de sista mammutarna levde. Varje led har källa. Varje fun fact har en relation i tid (`relation`), som kortet visar: **Samtidigt**, **Nära i tid: N år isär** eller **Jämför avstånd i tid** (till exempel att Kleopatra levde närmare månlandningen än pyramidbygget). |
| **Långt tillstånd** | Något som **pågick** (ett rike, en kultur), till skillnad från något som **hände**. Fältet `lasting` på händelsen; typas med källor i omgångar (#1311). Omgång 1 (#1451) är Samtidighetsjaktens kandidater år 1500. I gränssnittet heter det **pågick då** (jakten). |
| **Sök och följ** | Knappen där man söker och väljer något att **följa**: krig, rike, land, religion eller resa. Medan man följer något kallas läget **"följer"** ("när du följer en händelse"); ordet "Fokus" och "fokusläge" används inte i gränssnittet (#1140). I kod, filnamn och adress (`f=`) heter det fortfarande `focus`. |
| **Tidsfönstret** | Raden under årtalet: århundradet och hur många år före och efter året som globen också visar ("1300-talet · även 38 år före och efter", #1307; en rad om vad de tonade markörerna betyder står under teckenförklaringen och i mobil, och den säger att de inte är samtida, bara nära i tid). Bredden följer tidslinjens skala, så antalet år byter med var man står. Etiketter och rader i listan säger riktningen i tid: "4 år före (1912)", "om 2 år (1918)", "om 21 år" (#994, #995, #1306). Sök och följ använder ett bredare fönster (fyra gånger så brett) och säger det. |
| **Två reglage (tidsreglagen)** | Tidslinjen har två reglage, **"Före 3000 f.Kr."** och **"3000 f.Kr.–i dag"**, och reglaget som visas räknas ur året (`scaleForYear`, #1958; `docs/beslut/2026-11-19-tva-reglage-1958.md`). Året −3000 är sista året i det första reglaget och −2999 det första i det andra. Ett drag stannar vid reglagets kant; stegknappar, piltangenter och uppspelning går över skarven. |
| **Nivåväxlaren och dörren** | Raden av knappar ovanför tidsreglaget som växlar mellan reglagen (#1959), med en **dörr** (pil) vid kanten som för över till det andra reglaget. Ett ord för varje nivå; delas med lägesväxlaren (#1517). |
| **År sedan** | Förhistoriska händelser visar "≈ N år sedan" (#1979) räknat från i dag, avrundat till tusental, bredvid årtalet som räknas från år 1; ett (i) förklarar skillnaden. Räknas från spannets äldsta ände. Nollpunkten för BP (1950 eller 2001) väntar på beslut (#2158). |
| **Tidsgrupperna i Samtidigt** | Panelen delar varje världsdel i tre grupper efter hur nära i tid händelserna ligger året (#1312, `docs/beslut/2026-11-18-panelens-tre-tidsgrupper-1312.md`). I förhistorien kan "Strax före eller efter" betyda tusentals år (#2158). |
| **Tidsintervall** | Året plus ett slutår (`y2`): man väljer från och till i årshoppet eller en epok med ett klick. Riken och religioner visas för slutåret. Utesluter att följa något och uppspelning. |
| **Epok** | Ett namngivet tidsspann ur `data/perioder.json` (Lgr22, Nordens forntid, antiken, industrialiseringen); blir ett tidsintervall. Listar aldrig händelser. |
| **Plats** | Ett kort om en platss historia (`data/platser.json`, #579) med dagens gräns som kontur; följs i Sök och följ (`place` i koden) eller genom ett tryck på platsens prickade kontur när man har zoomat in (#1161); knappen i kortet heter **Visa på kartan** i alla vyer och storlekar. Den öppnar **Platsens karta** (tekniskt `regionvy`) där den ryms, annars ramas platsen in på Platt karta (#1948). Fliken och gruppen i Sök och följ heter **Länder och landskap** (#1947, hette Platser till 2026-11-18; id `Platser` i koden) och står direkt efter Alla, grupperad efter världsdel, land och landskap; på kortet står typen (till exempel Självstyrt område, Land, Landskap i Sverige). Ordet **region** betyder fortsatt världsdel. Skilt från fliken **Nära en plats** (#15, hette Vad hände här? till 2026-11-18 och dessförinnan Plats), som söker händelser nära en punkt; flikens id i koden är fortfarande `Plats`. |
| **Tema** | Ett namngivet urval av befintliga händelser (`data/teman.json`) med en introduktion; följs i Sök och följ (`focus` av typen `theme` i koden). |
| **Förval** | De åtta knapparna överst i Lager (Visste du?, Översikt, Alla händelser, Bara kartan, Makt och gränser, Linjer och resor, Människans spridning, Framsteg). Förut "förinställda vyer"; i gränssnittet heter de **Förval** och ordet **Vy** används bara för Glob / Platt karta (beslut 2026-12-12, #3468). I koden heter de fortfarande vyer (`data/vyer.json`, `view-chip`). |
| **Linjer** | Lagret `routes` i Lager (före #3468 "Resor och handelsvägar"): resor, handelsvägar, kablar, järnvägar och förmörkelsens skugga. Förvalet som slår på det heter **Linjer och resor**. Stilen Upptäcktsresor är något annat och behåller sitt namn. |
| **Översikt** | Det förval i Lager som är startvy vid ett första besök: ett **urval** av händelser som ofta tas upp i skolan och i uppslagsverk (fältet `significance`, cirka 120), med samma lager som Standard. Inte "de viktigaste" och inte Lgr22. Raden överst i Samtidigt säger "Översikt: ett urval" med knappen Visa alla. Standard visar alla händelser; en lektion visar alltid alla (#1139). |
| **Plats (fliken)** | "Nära en plats" i Sök och följ (hette Vad hände här? till 2026-11-18, #1947): händelser inom 300 km från en plats ur datan, äldst först. |
| **Platsens karta** | Den skarpa, inzoomade kartan som "Visa på kartan" öppnar för en plats (förut **regionvyn**, #1641, #1644; titeln i gränssnittet är "Platsens karta: <plats>"). Visar bara platsens gräns och dess händelser, och raden vid årtalet säger att den visar händelser som har börjat senast kartans år (#2695). Ett **landskap** öppnar den av sig självt när det får den (högst 15 grader på marken sedan #2700, beslut 2026-12-02; 5 grader i beslutet 2026-11-29). Namnet "Platsens karta" överallt är inte beslutat (beslutet 2026-11-29, punkt 4). |
| **Landskap** | Plats av typen `landskap` (25 stycken i `data/platser.json` 2026-12-06), en del av ett land, till exempel Skåne. Skilt från **region**, som bara betyder världsdel. |
| **Kartbotten** | Det som ritas under platsens karta: papperskartans yta och dagens sjöar och floder (`data/vatten.json`), märkta i rutan som dagens vatten. Regionala rasterskivor (`kind: grund` i `data/bildlager.json`, #2702) har en mekanism men ingen rad i datan än. |
| **Riksmärke / rikesyta** | **Riksmärket** är flaggan, symbolen eller den moderna återgivningen som sitter på ett rikes yta (#301, #1148). **Rikesytan** är själva området; sedan #2574 går den att trycka på. Riken utan faktaruta får ett kort med namn, kartdatans årsspann och gränsnotis. |
| **Stat utan känd gräns** | En historisk stat som ingen öppen källa vi använder har en gräns för; den visas som en **romb på huvudstaden** de år den fanns, och faktarutan säger "Ingen känd gräns" (`capitalPoint`, #2930). Inget rike ritas för hand. Formatet är byggt men ingen stat är inlagd än (2026-12-06). |
| **Släktband** | Föregångare och efterföljare för ett rike som finns kvar som rike (`lineage`, #1116), till skillnad från ett **försvunnet land** (`vanished`). Bara släktband som Wikidata anger och som en andra källa har en motsvarighet till. |
| **Dagens länder** | Raden högst upp i ett rikes faktaruta som hoppar till avsnittet med länder vars kort på sidan visar riket, med åren då riket täcker landet (#2770). Riket kan ha haft andra gränser än landet har i dag. |
| **Idag i historien** | Hopfälld del i Hjälp med händelser vars säkra startdatum (dagsprecision) är dagens datum, äldst först; döljs när det inte finns några (#489, prototyp). Inte samma sak som Hoppa i tiden. |
| **Ögonblick** | Ett kort sken på kartan vid en händelse som besökaren startar själv med "Spela ögonblick" i faktarutan (typen `pulse`, `data/moments.json`, tre händelser, prototyp, #2605). Ringen visar var det hände; ingen text eller uppgift tillkommer. |
| **Läs upp (uppläsning)** | Knappen i händelserutan som läser rubrik, tid, plats och sammanfattning med webbläsarens egen talsyntes (#2661). Visas bara när en röst för sidans språk finns. |
| **Nytt på sidan** | Hopfälld del under Om källorna med releasepunkter ur `data/nytt.json` (#553); döljs när filen saknar releaser. Har releaserna 6.8.0 och 6.7.0 (2026-12-14). |
| **Jämför / Jämför två tider** | Läget där en **skiljelinje** delar globen: året före på ena sidan och året efter på den andra (raden **Efter** i tidslinjen styr det andra året). Delbar länk. Lager som inte stöds är avstängda medan det är på (`js/ui/comparebar.js`, #248, v6.8.0). Gränssnittet säger "två tider"; texterna på de andra språken säger "år" där det är årtal. |
| **Just nu** | Raden under årtalet **medan man följer något** (Fokus) som visar märken för det som styr kartan (det man följer, förvalet i Lager, kategorierna), med × på varje märke och **Återställ vyn**. Ersätter underrubriken så länge den syns (`js/ui/justnu.js`, #3466, beslut 2026-12-12). **Tillbaka** är knappen som återställer året efter ett hopp (`js/controllers/jump-back.js`). |
| **Dagens citat** | Raden i toppen med ett känt citat per dag ur `data/citat.json` (41 citat), med person eller verk, år, källänk och "Visa originalet" på originalspråket; samma citat för alla en given dag (#566, #3558, v6.8.0). Även under Mer. |
| **BP (före nutid)** | Tidsskala med 1 januari 1950 som nollpunkt: 1950 BP = 1 f.Kr. Nya uppgifter från källor som anger cal BP skrivs som astronomiskt år `1950 − BP`; äldre poster lämnas (beslut 2026-12-03). Skilt från **år sedan**, som är i dag minus årtalet. |
| **Urvalsraden** | Raden överst i fliken Länder och landskap: "Ett urval: N länder. Fler kommer." (#1261). N är länderna på nivån land i trädet, räknade ur de laddade platserna; en siffra för hur många länder som finns (till exempel "cirka 200") står inte där, eftersom den saknar källa. Ger en sökning i fliken inget land står "Landet finns inte bland korten ännu" och en knapp till **Nära en plats** med sökordet med sig. |
| **Följer (läge)** | Läget där ett krig, rike, en religion, resa eller ett tema följs (kallades förut Fokus och fokusläge). Övriga lager dämpas, och uppspelningen pausar vid viktiga händelser. Bandet överst heter "Följer". |
| **Förval** | En namngiven kombination av lager, överst i Lager-menyn. Startvyn **Översikt** visar urvalet av händelser (#868) med Visste du?-kortet och Riken, utan resor och krigsområden (#1574, 2026-11-14); förvalet **Alla händelser** (tidigare Standard) visar alla fem lagren och alla händelser. Förvalet Händelser och riken är borttaget. De synliga namnen är översatta, men förvalens interna id:n och lagerval är oförändrade (#1001). |
| **Lager** | Menyn där man väljer vad som syns (händelser, riken, religioner, vägar m.m.), kategorier och inställningar. |
| **Faktaruta** | Rutan som visar en händelse, ett rike eller en religion med text, bild, källor, osäkerhet och granskningsnivå. |
| **Tur** | En guidad berättelse som spelas steg för steg ur `data/turer/`. |
| **Berättelseläge** | Turens kapitel och frågor "Att fundera på", som läses upp med steget. |
| **Slutkort** | Kortet i slutet av en tur eller när man har följt något, med det viktigaste att ta med sig. |
| **Lektion / lektionsläge** | En tur med lärarfält. Länken med `m=lektion` döljer menyerna, låser år och lager och visar bandet med "Lämna lektionen". |
| **Elevblad / lärarblad** | Utskriften ur en lektions data: eleven får frågor med skrivrader (och i åk 4–6 ordförklaringar och rubriken Sista frågan i stället för Exit ticket), läraren får årskurs, tid och förkunskaper, och ett svarsblad med förväntade svar och deras källor när lektionen har sådana (#1316). |
| **Samtidighetsjakten** | Elevuppdraget under Mer: hitta händelser i olika världsdelar som pågår uppdragets år eller ligger nära i tid (inom uppdragets fönster). Du-form. |
| **Quiz** | "Vad hände samtidigt?" ur befintliga fun facts, bara med par som pågår samma år, och frågorna **Sant eller myt?** ur missuppfattningarna, som inte räknas i poängen, och **Vad kom först?** och **Vad låg närmast i tid?** ur `data/quiz.json`, där svaret räknas fram ur händelsernas årtal (#846). |
| **Introduktion** | De tre stilla stegen för nya besökare. Knappen heter "Kom igång" och ligger under Mer (#996). |
| **Missuppfattning** | Ett vanligt felaktigt påstående, vad källorna säger och ursprunget; visas i faktarutan. |
| **Mer / Meny** | **Mer** (dator) samlar Källor, Hjälp, Quiz, Jakten och Dela. **Språk** är knappen med jordglob och språkkod (till exempel SV) i raden överst (#1167). **Meny** (mobil) är panelen bakom knappen i raden överst. |
| **Dela** | Kopierar en länk som bär år, kamera, det man följer, lager och kategorier. |
| **Källor / Om källorna** | Sidan med källpolicy, granskningsnivåer och källregister. |
| **Granskningsnivå** | `draft` (visas inte), `source-checked` (källan öppnad och kontrollerad), `two-sources` (jämförd med en andra, oberoende källa). |

## Innehållet

| Begrepp | Betyder |
|---|---|
| **Händelse** | En post i `data/handelser/` med id, kategori, start/slut, plats, titel, sammanfattning, källor och granskningsnivå. |
| **Krig** | En händelse med `kind: "war"` och spann; slag pekar på kriget med `partOf`. Har ett **krigsområde** som ritas runt platserna. |
| **Rike** (polity) | Ett område över tid ur `data/empires/`, byggt ur Cliopatria. Se avsnittet "Land, rike, stat, nation, plats och tema" nedan. |
| **Väg / resa** | Linje som ritas fram över tiden (`data/routes/`). |
| **Urval** | Det som kommit med på globen. Gjort av en ensam redaktör; kriterier i [08](08-urvalsriktlinje.md). |
| **Kärnhändelser** | Den godkända listan av händelser som ska finnas ([karnhandelser.md](../karnhandelser.md)). |
| **EDTF / precision** | Hur osäkerhet och noggrannhet i datum skrivs (`~`, `?`, spann) och Wikidatas skala 0–11. |
| **Omstridd gräns** | En nutida gräns- eller statusfråga som ritas enligt **Sveriges hållning (UD)**, med källa. |

## Land, rike, stat, nation, plats och tema (#1266)

Eleven ska inte tro att land och rike är samma sak. Orden nedan beskriver **hur projektet använder dem** i data, kod och gränssnitt; de är inte uppslagsverkens fullständiga definitioner. Översättningarna står i [ordlista-oversattning.md](../ordlista-oversattning.md), avsnitt 17.

| Begrepp | Betyder i Historia-globen | I data och kod |
|---|---|---|
| **Plats** (samlingsordet) | Ett kort om ett områdes historia med en **dagens gräns** som kontur: händelserna inom gränsen i tidsordning. Samlingsordet för alla platstyper (land, självstyrt område, senare landskap, delstat, Bundesland, kanton). Kortet säger vilken typ platsen är; samlingsordet står bara i gruppen **Platser** och i rubriken **Plats** på kortet. Platsen lägger inte till några fakta själv; allt historiskt står i händelserna och deras källor. | `data/platser.json`, fokus av typen `place` (`js/focus/place.js`), `place.*` och `focus.tab.places` i `data/ui/` |
| **Land** | **Dagens land, med dagens gräns, under hela tidsspannet.** Ett land är en plats av typen `country` (beslut 2026-11-12, [länderna före regionerna](../beslut/2026-11-12-landerna-fore-regionerna.md)), inte ett eget fokus. Kortet visar allt som hänt inom dagens gräns, också när området hörde till andra riken eller inte var en stat alls. Därför står den fasta raden "Linjen på kartan visar dagens gräns, inte den gräns som gällde då" (`place.borderNote`). Skriv gärna "området som i dag är Sverige" när det gäller tiden före dagens land. | `type: "country"`, `place.type.country` |
| **Försvunnet land** | Undantaget från "dagens land": ett land som **inte finns längre** (till exempel Tjeckoslovakien), med årtal då det bildades och upplöstes och vilka länder det blev. Det är ett **rike** i datan, inte en plats, och listas under fliken Försvunna länder i Sök och följ. Ordet "land" används där för att gränssnittet säger så; inget försvunnet land har ett platskort med dagens gräns. | grupp med `vanished` i `data/empires/index.json`, `facts.kind.vanished`, `focus.tab.vanished` |
| **Självstyrt område** | En plats som har eget styre men inte är ett självständigt land (Grönland). Typen sätts bara när den finns i redan källkontrollerade händelser. | `type: "autonomous"`, `place.type.autonomous` |
| **Rike** | **En statsbildning som fanns under en viss tid, med gränser som ändras** år för år. Samlingsordet i gränssnittet för alla statsbildningar ur Cliopatria: kejsardömen och kungadömen, men också kalifat, kolonialvälden och republiker som USA och Mexiko under deras historia. Rikets kontur är den gräns som gällde det valda året, inte dagens. Ett rike och ett land kan ha samma namn (riket Sverige och landet Sverige) men är olika saker: riket har en historisk gräns som ändras, landet har dagens gräns. Områden som inte var en stat (stadsstater, kulturer) kallas inte rike ([beslut 2026-11-13](../beslut/2026-11-13-omraden-som-inte-ar-stat-1300.md)). | `data/empires/`, lagret Riken (`layer.areas`), `facts.kind.empire`, fokus av typen `empire` |
| **Stat** | En politisk organisation med makt över ett område och dess folk. Ordet är fortfarande **ingen datatyp**, men det är inte längre bara en förklaring: Hjälp har sedan 2026-12 raden "Vad betyder land, stat och rike?" (`help.glossary.*`: "Staten styr ett område genom sin regering och sina myndigheter"), och "Stat utan känd gräns" är en typ av rikeskort (`facts.kind.capitalPoint`). Det används också i förklaringar ("statsreligion", "områden som inte är en stat") och i namn som källorna själva använder (Amerikas konfedererade stater). Både riken och dagens länder är stater, men en plats behöver inte vara det (Grönland). | `capitalPoint` för stat utan gräns; `facts.stateReligion` |
| **Nation** | En **grupp människor** som delar identitet, ofta språk och historia, eller medborgarskap i en stat; alltså människorna, inte området. En stat kan rymma flera nationer, och en nation kan bo i flera stater. Ordet är **inget begrepp i gränssnittet** och ingen datatyp, och det används inte som synonym till land. Används det i en text ska det betyda folket. | inget fält |
| **Region** | **Världsdel** (Europa, Asien, Afrika, Amerika, Oceanien), som förut. Används inte om landskap, delstater eller andra delar av ett land; de är platser med en egen typ. | `REGIONS` i `js/model.js`, `region.<id>` i `data/ui/` |
| **Tema** | Ett namngivet **urval av befintliga händelser** med en introduktion, till exempel teknik. Har ingen gräns och inget område; händelserna kan ligga var som helst i världen. Skilt från en plats (urval efter gräns) och från en epok (ett tidsspann). | `data/teman.json`, fokus av typen `theme` (`js/focus/theme.js`), `theme.*` i `data/ui/` |
| **Kapitel** | En befintlig händelse i ett tema, i tidsordning. Temaboken har omslag, Innehåll och kapitelsidor. "Kapitel X av Y" anger platsen i urvalet; Föregående/Nästa finns i fokusraden. | `js/focus/theme.js`, `js/ui/panel.js`, `theme.book.*` i `data/ui/` |

**Varför orden hålls isär:** dagens gräns läst som en gammal gräns ger fel bild ("Sverige har alltid sett ut så"), och ett rike läst som ett land ger samma fel åt andra hållet. Rikets kontur och landets kontur ser olika ut på kartan av samma skäl.

## Teknik

| Begrepp | Betyder |
|---|---|
| **Ett år styr allt** | `Timeline` äger året och skickar `change`; allt annat lyssnar. |
| **Lager (modul)** | Kod i `js/layers/` med `update(state)` och `drawOverlay(ctx, W, H)`, anmäld i **lagerregistret**. |
| **baseCanvas / overlayCanvas** | De ekvirektangulära bilderna (4096 × 2048) som läggs på klotet och visas i Platt vy. |
| **Ekvirektangulär** | Den platta kartprojektionen som beslut 1 bygger på. |
| **State** | Det gemensamma tillståndet i `js/state.js` (år, fokus, lager, filter). |
| **Genererade filer** | `data/events.json` och `data/genererat/`; byggs av `tools/dela_data.py` och redigeras aldrig för hand. |
| **Översättningsspärren** | `tools/oversattning.py`: stoppar ny text utan översättning och inaktuella översättningar. |

## Arbetssätt och projekt

| Begrepp | Betyder |
|---|---|
| **Ensam redaktör** | DasKrokodil bestämmer ensam vad som tas med och vad som görs. Input är välkommen. |
| **Dirigent** | Claude Code på DasKrokodils konto: triagerar, sätter `redo` och granskar. |
| **Arbetare** | En agent (Claude Code, Codex, Copilot) som tar ett `redo`-issue. |
| **Orkestern** | `/orkester`: ett avgränsat pass med högst fyra pull requests (`.orchestra/project.md`). |
| **`redo` / `pågår`** | Etiketterna för "kan tas" och "någon arbetar på det". Bara dirigenten eller DasKrokodil sätter `redo`. |
| **`beslut-krävs`** | Issuet väntar på DasKrokodils ja; har en "Rekommendation till DasKrokodil". |
| **`main` / `production` / dev** | `main` = development (dev.historiagloben.se), `production` = historiagloben.se. Bara release-PR går till `production`. |
| **Release-PR** | Pull requesten `main` → `production` med releasemallen. |
| **Kökontroll** | Lätt kontroll av status, krockar och nästa issue efter varje pull request. |
| **Blind-spots-runda** | Codex självkritiska analys av tomma, delvis tomma och blandade lägen (rapport i `docs/granskningar/`). |
| **Täckningsrunda** | Mätning av vad som saknas per period, världsdel och kategori (`python3 tools/tackning.py`). |
| **Utkast ur minnet** | Ett utkast som en agent skrivit ur minnet och som bara får ligga i `data/utkast/minne/` (appen läser det inte) tills det jämförts med källan; källans värde skrivs, utkastets aldrig (beslut 2026-12-01, `python3 tools/kalla_hamta.py jamfor`). |
| **Källcache** | Gemensam cache av öppnade källsidor (`tools/kalla_hamta.py`, #2631), så att samma källa inte öppnas om för varje händelse. |
| **Faktapipeline** | Förberedande insamling av kandidater och råmaterial i förväg (beslut 2026-11-30): `tools/faktakandidater.py` skriver bara `draft` utan text under `data/utkast/fakta/`, `tools/temakandidater.py` listor och rapport under `data/utkast/teman/`. Båda körs som arbetsflöden med `workflow_dispatch`. |
| **Linser** | Granskningsperspektiven i [06](06-granskningsperspektiv.md). |
| **PRS** | Produktkravsspecifikationen, [09](09-kravspecifikation.md). |

## Att kontrollera vid uppdatering (varje release)

- [x] Har ett begrepp tillkommit eller bytt namn i gränssnittet (se `index.html`, `data/ui/sv.json`)? *2026-12-06: ja, se de nya raderna; hela `sv.json` är inte genomläst, så ett begrepp kan saknas.*
- [ ] Står något här som inte längre stämmer med koden? *Inte genomgånget rad för rad 2026-12-06; "Mer / Meny" (Källor, Hjälp, Quiz, Jakten och Dela) och "Introduktion" är inte omkontrollerade.*
