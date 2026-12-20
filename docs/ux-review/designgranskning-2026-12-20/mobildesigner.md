> Kopia av rollrapporten från designgranskningen 2026-12-20, oförändrad utom bildlänkarna. De skärmbilder som valdes till huvudrapporten är länkade till grenen `skarmbilder` (https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/). Övriga filnamn och sökvägar under `/tmp/` fanns bara i granskningens arbetsmapp och är inte publicerade. Huvudrapport: [../2026-12-20-designgranskning.md](../2026-12-20-designgranskning.md).

# Mobil- och surfplattedesigner (MD), granskning 2026-12-20

Skärmbilderna ligger i `/tmp/claude-0/s/462931951233/scratchpad/design/bilder/MD/`. Storlekar som är granskade: 400x860 (m400), iPhone SE (se), iPhone 14 Pro (iphone14pro, bara startbild), iPhone 14 Pro liggande (land), iPad stående (ipadp) och liggande (ipadl). Allt är körat med berörings-emulering i Playwright. Det som inte är sett är markerat. Det jag inte har testat på riktiga enheter är hur notch, hemindikator och Safaris adressfält beter sig (Playwright emulerar inte safe area, så `env(safe-area-inset-*)` ger 0 här). Jag har läst i CSS att den finns på rätt ställen, men inte sett resultatet.

## 1. Helhetsintryck
- Mobilen känns som en egen design i stående läge: en överrad med tre pillerknappar (SV, Samtidigt, Meny), Visste du?-ark i botten, stora stegknappar (44 px) och en tidslinje som man når med tummen. Det är genomtänkt och snyggt.
- Pekytorna håller: alla knappar jag mätte är minst 44x44 px på 400 px. Ingen horisontell scroll i någon storlek (scrollWidth = bredd överallt).
- Det som skaver mest är att globen konkurrerar med fyra lager samtidigt: huvudets mörka band, Dagens citat-raden, Visste du?-arket och stegknapparna. På iPhone SE (320x568) är cirka hälften av globen täckt direkt vid start.
- Liggande telefon är den svagaste ytan. Det är datorvyn klämd ned: globen är en liten boll mellan ett toppband och stegknapparna, och alla ark (Samtidigt, detalj, tur) täcker hela eller nästan hela globen. I turläget syns inte ens knappen Nästa.
- Alla ark och menyer är stora textlistor som täcker 50-100 % av skärmen. Det finns ingen mellanstorlek "titta på kartan medan du läser".
- iPad är i praktiken datorvyn med stora pekytor. Det fungerar, men toppmenyn (tre rader pillerknappar) ligger längst från tummarna och Samtidigt-panelen täcker stegknapparna i stående läge.

## 2. Fynd

### MD-01 Liggande telefon: turkortets Nästa-knapp ligger utanför kortet
- Yta/bredd: Tur (Tre platser, 1324-1325), iPhone 14 Pro liggande 734x343.
- Såg: [`land-tour-run.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-land-tour-run.webp). Kortet (y 76-198) är klippt; "Läs om händelsen" och "Källor" bleknar ut i nederkanten. Mätning: kortet är 122 px högt men innehållet är 236 px; knappen Nästa ligger på y 214-258 och Lämna turen på y 261-305, alltså utanför kortet och bakom/under tidsraden (kortet scrollar internt). Av 343 px är bara 76 px (22 %) kartyta kvar, och den ligger bakom huvudbandet.
- Problem: den som går en tur i liggande läge (projektor via telefon, lärare med telefon i liggande) kan inte komma vidare utan att veta att kortet scrollar. Och kartan syns inte.
- Förslag: i liggande låg skärm (max-height 480px) lägg turkortet som en smal sidopanel till höger (bredd min(46vw, 340px), full höjd minus topp 56 px) med Nästa och Lämna turen fastsatta längst ned i kortet (position: sticky; bottom: 0). Kartan får då vänster halva. Gör bara stegindikatorn, rubriken och en rad text synliga; resten scrollar.
- Allvar: 4. Kostnad: medel. Beslut krävs: ja (layout ändras märkbart).

### MD-02 Liggande telefon: detaljarket lämnar två rader text och en strimma glob
- Yta/bredd: Händelse (faktaruta), 734x343.
- Såg: [`land-detail.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-land-detail.webp). Arket går över hela bredden (y 92-187 av 343) och visar rubrik + datum och en avklippt rad. Globen syns bara som en remsa ovanför (y 0-92) och den markerade pluspunkten (Ibn Battuta) hamnar under det mörka huvudbandet och är nästan osynlig. Stegknapparna ligger kvar under.
- Problem: man läser texten och ser inte var händelsen är, eller tvärtom. Det som arket finns till (koppla text och plats) går förlorat.
- Förslag: i liggande låg skärm, lägg detaljarket som en panel till höger (max-width 46vw, höjd calc(100dvh - 12px)), flytta globens centrum åt vänster med samma viewShift som redan finns (`offX` i globe.js) så att markerad punkt hamnar i vänster halva. Dölj stegknapparna medan arket är öppet i liggande (tidsraden räcker).
- Allvar: 4. Kostnad: medel-stor. Beslut krävs: ja.

### MD-03 Liggande telefon: globen är en bit mellan band och knappar
- Yta/bredd: Start, 734x343.
- Såg: `iphoneland-start.png`, `land-more.png`. Det mörka huvudbandet (y 0-75, hård nederkant) skär av globens topp; stegknappar (y 194-238) och Före 3000 f.Kr./3000 f.Kr.-i dag-knapparna (y 245-288) täcker botten. Synlig glob ca 120 px av 343 ovan stegknapparna. Tidslinjen och de två "sektionsknapparna" tar 150 px (44 %) av höjden.
- Problem: den viktigaste upplevelsen, att snurra globen, får en liten yta. Det mörka bandet med rak kant ser ut som ett fel, eftersom globens pergament skärs av.
- Förslag: i liggande, lägg Före 3000 f.Kr. och 3000 f.Kr.-i dag på samma rad som stegknapparna (rad: [<- Före] [-100 .. 25/s] [Nu ->], max 44 px hög) och sänk tidslinjen till 28 px spår + märken. Gör huvudbandet genomskinligt med gradient (linear-gradient(#0b1520e6, transparent)) i stället för hård kant. Mål: minst 200 px fri höjd för globen.
- Allvar: 3. Kostnad: medel. Beslut krävs: ja.

### MD-04 Liggande telefon: Samtidigt och Sök och följ täcker hela skärmen och Meny-raden
- Yta/bredd: Samtidigt-panelen och Sök och följ, 734x343.
- Såg: `land-panel.png`: panelen fyller hela höjden (y 58-335) och globen försvinner helt; överst bleknar "1300-TALET" bakom panelens kant. `land-focus.png`: Sök och följ börjar på y 8 och täcker de tre knapparna SV/Samtidigt/Meny, som bara syns som kanter. Kategorichippen "St..." klipps utan synlig fortsättning.
- Problem: man kan inte tolka en lista av händelser mot en karta när kartan är borta; och Meny går inte att nå utan att först stänga panelen med krysset.
- Förslag: i liggande, begränsa paneler till höger halva (width: min(50vw, 380px); top: 56px) och låt globen fylla vänster. Behåll topplisten synlig (panelens top = safe-area-top + 56px).
- Allvar: 3. Kostnad: medel. Beslut krävs: ja.

### MD-05 Samtidigt-panelen täcker 60 % av stående skärm; globen syns inte
- Yta/bredd: Samtidigt, 400x860 och SE.
- Såg: [`m400-panel.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-m400-panel.webp): panelen går från y 58 till 572 av 860 och lämnar en tunn bit glob (y 572-600) mellan panelen och Visste du?-arket. Kategorichipsen ("Amerika" klipps vid högerkanten) kräver sidscroll. På SE (`se-panel.png`) är det ännu värre.
- Problem: Samtidigt är appens huvudidé (se vad som hände samtidigt på kartan), men panelen visar bara listan. Globens markörer, som listan hör ihop med, är dolda. Chips-raden klipps utan indikator.
- Förslag: gör panelen till ett nedåtfällt ark med tre lägen (liknande Visste du?-arket): kompakt (rubrik + räknare + första 2 rader, 22 dvh), halv (45 dvh) och full. Starta i kompakt; globen flyttas upp (offY) så att markörerna syns ovanför. Låt chip-raden vika till två rader (flex-wrap) i stället för horisontell klippning.
- Allvar: 3. Kostnad: stor. Beslut krävs: ja.

### MD-06 Menyerna täcker globen och huvudets år; ingen skuggning bakom, olika bredd
- Yta/bredd: Meny, Lager, Sök och följ, Turer, 400x860 och SE.
- Såg: `m400-more.png`: menyn (y 58-710 av 860) täcker 76 % av höjden; i `m400-layers.png` och `m400-focus.png` är panelerna bredare (hela bredden minus 16 px) än Meny-rutan (bredd 270 px från höger); och de täcker årtalet "1300-TALET" så att det ses halvt bakom panelens kant. Lager-panelen visar fyra rader i två kolumner, men kolumnerna slutar vid x 658/800 och lämnar 55 px tomt till höger (kortens bredd följer inte raden). På SE (`se-more.png`) klipps "Lager"-raden i botten utan scrollindikator.
- Problem: tre olika panelbredder, olika kantavstånd; inget visar att listan kan scrollas. Användaren ser sällan globen medan en meny är öppen.
- Förslag: (a) samma bredd för alla menyer (left/right = gutter, 16 px) så att de ligger som "ark under toppraden"; (b) lägg en 24 px höga fade-gradient längst ned i scrollbara menyer (mask-image: linear-gradient(#000 calc(100% - 24px), transparent)); (c) låt Lager-kortens rutnät fylla panelens bredd (grid-template-columns: repeat(2, 1fr)); (d) dimma globen under öppen meny (rgba(3,8,13,.45)) så att panelen läses som ark.
- Allvar: 2. Kostnad: liten. Beslut krävs: nej.

### MD-07 Genomskinliga paneler läcker igenom bakgrunden (Hjälp, För lärare)
- Yta/bredd: Hjälp, För lärare, Jämför, 400x860.
- Såg: `m400-help.png`: ghosttexten "Dra upp för mer" och en kontur av stegknapparna syns genom Hjälp-dialogen vid "Undervisar du?" (y 1250-1310). [`m400-teacher.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-m400-teacher.webp): "VISSTE DU? 4" och stegknapparna lyser igenom bakom "Kopiera lärarlänk" och "Förintelsen: en lektionstur" (y 1260-1560).
- Problem: lägre läsbarhet, och det ser ut som en bugg; särskilt för elever som läser dessa texter.
- Förslag: höj bakgrundens opacitet i `.help-card` och `.teacher-card` till minst .96 (nu verkar den vara .8-.85) eller dölj det som ligger under (visibility: hidden på `.timebar` och Visste du?-arket medan en dialog är öppen, det är redan pausat).
- Allvar: 2. Kostnad: liten. Beslut krävs: nej.

### MD-08 Detaljarket skyler markerad punkt och huvudet tar markörer
- Yta/bredd: Händelse, 400x860 och SE.
- Såg: `m400-detail.png`: markörer (klungor 2, 41, 3 m.fl.) ligger synliga under den halvgenomskinliga huvudplattan (y 0-112), och en siffra 3 läser ihop med "1300-TALET". [`se-detail.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-se-detail.webp): arket (y 93-405 av 568) lämnar bara 90 px globen; den markerade pluspunkten ligger under huvudbandet vid y 135 och är grå och svår att se; "DAGENS CITAT · 1893" ligger delvis bakom arket.
- Problem: den markerade händelsen ska alltid synas när arket är öppet, och den gör det inte på SE. Spökmarkörer under texten stör.
- Förslag: när ett ark öppnas, beräkna den synliga ytan (mellan huvudets underkant och arkets överkant) och centrera globen på den markerade punkten i den ytan (offY = mittpunkt av synliga ytan minus canvasmitt). Göm Dagens citat-raden så länge något ark är öppet. Lägg `mask-image` på globens översta 112 px (fade) eller gör huvudplattan helt opak.
- Allvar: 3. Kostnad: medel. Beslut krävs: nej.

### MD-09 Dagens citat-rad tar 36 px av globens bästa yta på varje start
- Yta/bredd: Start, 400x860 och SE.
- Såg: [`m400-start.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-m400-start.webp), [`iphonese-start.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-iphonese-start.webp): raden "DAGENS CITAT · 1893 ▾ x" (y 73-106) ligger under huvudet, och den mörka plattan bakom skär av globen ovanför. Överst blir det ett mörkt fält 0-112 px (13 % av skärmen, 20 % på SE) innan globen börjar.
- Problem: en sekundär funktion äter förstaintrycket. På SE tar överdelen (huvud + citat) 115 px och Visste du? + stegknappar ytterligare 240 px, så globen får 213 px av 568 (37 %).
- Förslag: på höjd under 700 px: göm citatraden (visa den i Meny > Dagens citat, där knappen redan finns) eller flytta den till en liten pillerknapp bredvid årtalet. Gör huvudplattan en gradient i stället för kant.
- Allvar: 3. Kostnad: liten. Beslut krävs: ja.

### MD-10 iPhone SE: texten i Visste du?-fliken klipps och stegknappar är 33 px breda
- Yta/bredd: Start, SE 320x568.
- Såg: [`iphonese-start.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-iphonese-start.webp): "^ Dra upp för m" klipps vid högerkanten (y 706). Stegknapparna är 33x44 (-100, -10, -1) enligt mätning, alltså under 44 px bredd; "-100" fyller hela knappen med 12 px mono text.
- Problem: avklippt hjälptext ser slarvig ut, och smala pekytor ger felträffar (-10 mot -1).
- Förslag: på max-width 360px: göm "Dra upp för mer"-texten (handtaget och pilen räcker) eller korta till "Dra upp". Stegknappar: ta bort 25/s-knappen från raden under 360 px (visa den i Inställningar) och ge övriga sju minst 40 px bredd med gap 4 px.
- Allvar: 2. Kostnad: liten. Beslut krävs: nej.

### MD-11 Tumzonen: årtalsväxling ligger högt, uppspelning lågt, och "Samtidigt av" är otydlig
- Yta/bredd: Start, 400x860 (och iPhone 14 Pro 393x660).
- Såg: [`m400-start.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-m400-start.webp). Överraden har tre pillerknappar uppe (y 6-50) som är den längsta sträckan för en tumme på en stor telefon. Året (hoppa till år) sitter längst upp till vänster, men den dagliga handlingen är att bläddra i tid, och den ligger nere (bra). Pillret "Samtidigt av" visar "av" i ett litet märke men trycket öppnar en panel med 64 händelser: ordet "av" läses som att något är avstängt.
- Problem: årtalet som hoppar till år är den primära tidsnavigeringen men ligger i övre vänstra hörnet; Samtidigt-pillrets märke "av" betyder egentligen "inga markörer valda".
- Förslag: (a) flytta tryckytan för hoppa till år så att den även sitter vid tidslinjen (tryck på tidslinjens aktuella år-flagga öppnar samma formulär): redan delvis gjort ("tryck på året"); synliggör med en liten penna bredvid årtalsetiketten vid skrubbaren; (b) byt märket "av" till en neutral siffra eller ordet "visa" när funktionen är avstängd; (c) behåll överraden som den är för sekundära val.
- Allvar: 2. Kostnad: liten. Beslut krävs: ja.

### MD-12 Tidslinjens märken (diamanter) täcker spåret och är svårtryckta
- Yta/bredd: Tidslinje, 400x860, SE.
- Såg: [`m400-start.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-m400-start.webp), [`iphonese-start.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-iphonese-start.webp): Visste du?-diamanter ligger som en ojämn rad ovanför spåret (y 1600-1625 på 1720) och flera överlappar till kluster med 4-5 stycken i rad ("nere vid 1000-1500"). De är 13x13 px (mätt, osynlig träffyta finns enligt CSS-kommentar, #3464). Trycker man på kluster vet man inte vilken man får.
- Problem: på en 368 px bred skala ligger 40+ märken, så träffytan blir godtycklig. Elever kommer att dra i stället för att trycka.
- Förslag: slå ihop märken närmare än 10 px till ett märke med siffra (som kartklungorna) och öppna en lista vid tryck. Alternativt dölj märkena under 400 px och visa dem bara medan Visste du?-arket är öppet.
- Allvar: 2. Kostnad: medel. Beslut krävs: ja.

### MD-13 Gestkonflikt: dra globen mot arkets drag och tidslinjens dra
- Yta/bredd: Start/Detalj, 400x860.
- Såg (testat med CDP-touch): att dra tidslinjen horisontellt fungerar (1325 -> 278 på 100 px, sedan 1855 vid diagonal dra), `touch-action: none` är satt på spår, globen och handtag. Diagonal dragning på spåret ändrar året och ger ingen sidscroll. Jag såg inga konflikter. Det jag inte har testat är pinch över ett öppet ark, eller svep upp från botten (Safari-gest för app-växlaren) bredvid tidslinjen; spåret ligger på y 801-849 och `year-tip` på 840-860 nedanför, alltså i systemgestens zon på iPhone utan hemknapp.
- Problem (möjligt): spåret och tipset ligger inom ca 20 px från nederkanten; en svepgest från kanten kan tas av systemet. Safe area hanteras i CSS (`env(safe-area-inset-bottom)` på year-tip), men spåret självt sitter 20 px över.
- Förslag: se till att spårets nedre kant ligger minst 24 px över skärmens nederkant (utöver safe-area), och flytta tipset "Dra, eller tryck på året" till ovanför spåret så att den som trycker på kryss inte hamnar i systemgestzonen.
- Allvar: 2. Kostnad: liten. Beslut krävs: nej.

### MD-14 Platt vy: kontrollkolumnen kolliderar med huvudet och kartan skärs av
- Yta/bredd: Platt karta, 400x860.
- Såg: `m400-flat.png`: zoomknapparna (+, minus, jordglob) ligger i kolumn nere till höger från y 70 till 265, tätt under huvudet. Knappen "Affisch" är en textknapp ovanpå kartan med annan bredd än de tre ikonknapparna. Plus-knappen ligger på kanten mot huvudets plattan (y 70). Kartan är skuren i toppen av huvudplattan (rak kant).
- Problem: kontrollerna sitter högst upp, långt från tummen; "Affisch" ser ut som en egen kontroll, inte en del av zoomgruppen.
- Förslag: flytta zoomkolumnen till nedre höger, ovanför stegknapparna (bottom: 220 px; right: 16 px), gör "Affisch" till en ikonknapp (utskriftsikon) med samma 44x44 eller flytta den till Meny.
- Allvar: 2. Kostnad: liten. Beslut krävs: ja.

### MD-15 Jämför-läget: stegknappar lägger sig över Visste du?-arket
- Yta/bredd: Jämför, 400x860.
- Såg: `m400-compare.png`: stegknapparna (y 1205-1295 på 1720) hamnar över kvarlevan av Visste du?-arket ("Dra upp för mer" syns som spöktext mellan knapparna) och "EFTER 1335"/"Lämna jämförelsen" ligger under dem. Reglaget i mitten har sin tumme mitt på globen.
- Problem: överlappning, två element av olika slag stackade ovanpå varandra.
- Förslag: dölj Visste du?-arket i jämförläget (som redan görs i tur) och lägg Lämna jämförelsen i en egen rad ovanför stegknapparna.
- Allvar: 2. Kostnad: liten. Beslut krävs: nej.

### MD-16 iPad stående: Samtidigt-panelen täcker stegknapparna
- Yta/bredd: Samtidigt, iPad 810x1080.
- Såg: `ipadp-panel.png`: panelen (x 395-795, y 203-940 av 1080) går ned över stegknapparna +1, +10 och +100 (som sticker fram nedtill vid y 940) och halva globen. Globen flyttas inte åt vänster.
- Problem: panelen och stegknapparna överlappar; man kan inte hoppa i tid utan att stänga panelen.
- Förslag: begränsa panelens höjd till calc(100dvh - 330px) i stående surfplatta (stegknappsraden + tidslinjen kräver ca 180 px, huvud ca 200 px), och flytta globen till vänster med viewShift så att den ligger kvar synlig bredvid panelen.
- Allvar: 3. Kostnad: liten-medel. Beslut krävs: nej.

### MD-17 iPad: toppmenyn är en desktoprad som ligger längst från händerna
- Yta/bredd: Start, iPad stående och liggande.
- Såg: `ipadp-start.png`, `ipadl-start.png`: tre rader med pillerknappar med gruppetiketter (VY, STIL, UTFORSKA) högst upp till höger, en rad "Mer" och "Bjud på en kaffe" (en extern länk i samma nivå som navigeringen). Globen sitter mitt i bilden, stora ytor tomma till vänster. I stående tar menyn 390 px (18 % av höjden).
- Problem: iPaden hålls normalt med båda händer vid sidorna; huvudkontrollerna sitter uppe i mitten/höger. "Bjud på en kaffe" ligger lika prominent som Lager.
- Förslag: flytta Samtidigt, Teman, Sök och följ, Turer, Lager, Jämför till en vertikal pillerdocka vid vänster eller höger kant (vertikalt mitt i höjd) i liggande, som en tumvänlig kolumn; behåll toppraden för SV, Glob/Platt och Mer. Flytta kaffeknappen till Mer-menyn.
- Allvar: 2. Kostnad: stor. Beslut krävs: ja. **[större]**

### MD-18 Textstorlekar: 12 px är golvet för sekundärtexter
- Yta/bredd: 400x860.
- Mätt (font-size i computed style): 12 px för årsperioden "1300-TALET" (year-segment), Visste du?-etiketten, "Dra upp för mer" (ff-drag-hint), stegknappar (step, btn-speed), siffran på Samtidigt-märket och citat-radens etikett. 12,5 px för språk-/Samtidigtmärken. Brödtext i arken är 16 px och ser bra ut (`m400-detail.png`).
- Problem: elever i åk 4-6 och äldre läsare har svårt med 12 px mono i versaler med bokstavsavstånd. Stegknapparna är lagliga som tryckmål men "-100" i 12 px mono på mörk bakgrund är ett läskrav.
- Förslag: höj till 13 px (stegknappar 14 px) och, på stora telefoner (min-width 390px), 14 px för year-segment och ff-etiketten. Stegknapparnas höjd är redan 44 px, så de tål 14 px.
- Allvar: 2. Kostnad: liten. Beslut krävs: ja.

### MD-19 Tur: kortet och pausrutan tar 55 % av stående skärm
- Yta/bredd: Tur, 400x860 och SE.
- Såg: `m400-tour-run.png`: tur-kortet (y 365-663) + rutan "Turen: Tre platser, 1324-1325 · Turen styr tiden" (y 709-753) + de nedtonade stegknapparna och tidslinjen (y 760-860) lämnar kartan 365 px (42 %) över kortet. På SE (`se-tour-run.png`): kortet 87-405 av 568, rutan, stegknappar och tidslinje; kartan syns 0-87 (bakom huvudet) och några pixlar. "Nästa" ligger i högra hörnet (bra tumzon), men "Lämna turen" ligger under den i samma kolumn med ett litet avstånd.
- Problem: i en tur ska kartan följa texten (kameran flyttar sig till platsen), men markeringen ligger bakom kortet på SE. De nedtonade stegknapparna tar plats utan att göra något.
- Förslag: i turläge, göm stegknapparna och pausrutan (visa "Turen styr tiden" som en 12 px rad i kortets sidhuvud) och dra ned tidslinjen till en tunn rad; då får kartan ca 110 px till på 400x860.
- Allvar: 3. Kostnad: medel. Beslut krävs: ja.

### MD-20 Stäng-mönster: många sätt, olika platser
- Yta/bredd: alla ark, 400x860.
- Såg: Meny stänger vid tryck på Meny; Lager och Sök och följ har × uppe till höger (`m400-layers.png`), Samtidigt har ring-× ([`m400-panel.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-m400-panel.webp)), Hjälp har ring-× och dessutom "Stäng" i botten (`m400-help.png`), För lärare likaså ([`m400-teacher.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-m400-teacher.webp)), Om källorna har en "Stäng"-knapp i huvudet (`m400-sources.png`), Visste du? har "Dölj" och handtag, Detaljarket har ×. Tryck utanför arket stänger inte (jag testade inte att alla ark gör det; det syntes inte i skärmbilderna).
- Problem: användaren måste leta efter sätt att stänga; × är 40-44 px men sitter uppe medan tummen är nere.
- Förslag: gemensam regel för mobil: alla ark får ett grepphandtag som kan svepas ned för att stänga, och en stäng-knapp i arkets nederkant (som Hjälp/För lärare redan har) där innehållet är långt. Tryck på den dämpade globen utanför stänger (backdrop).
- Allvar: 2. Kostnad: medel. Beslut krävs: ja.

## 3. Topp 5 (gör först)
1. MD-01 och MD-02 (liggande telefon): lägg turkort och detaljark som sidopanel till höger och fäst Nästa/Lämna längst ned. Idag går turen inte att fortsätta i liggande utan att scrolla i kortet, och detaljarket lämnar ingen karta. Det är en funktionsbrist, inte bara estetik (allvar 4).
2. MD-08 + MD-09: centrera globen på markerad punkt i den fria ytan när ett ark är öppet och göm Dagens citat-raden vid låg höjd. Billigt och ger bäst effekt på SE och 400x860.
3. MD-06 + MD-07: enhetlig menybredd, scrollindikator och täta bakgrunder i Hjälp och För lärare. Liten kostnad, gör att menyerna känns som en design.
4. MD-05 + MD-16: Samtidigt-panelen som arket med tre lägen (mobil) och begränsad höjd (iPad stående). Samtidighet är appens idé, så den ska ses mot kartan.
5. MD-03: gör huvudplattan gradient och packa tidsdelen i liggande, så att globen får minst 200 px höjd. Det är den enskilt bästa ändringen för klassrumsprojektion från liggande telefon.

## 4. Utanför min roll
- Grafisk/visuell: den mörka plattan bakom huvudet har hård nederkant som skär av globens topp på alla mobilstorlekar ([`m400-start.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-m400-start.webp), `iphoneland-start.png`); markörernas siffror i klungor (`m400-detail.png`) har många färgringar som är svåra att tolka.
- Copy/UX-text: "Samtidigt av" (se MD-11); "Källkontrollerad" i Visste du?-kortet och "Händelsen: två källor stämmer" är bra, men märket "av" bör ses över av någon med språkroll.
- Tillgänglighet: Meny-pillrets text och mässingsknappar på mörk bakgrund har bra kontrast i det jag såg, men jag har inte mätt färgkontrast; `Om källorna` visade bara "Laddar källorna..." i min skärmbild (väntade inte på laddningen).
- Prestanda: sidan laddade klart inom ca 3,5 s i emuleringen, men jag har inte mätt något.
- Inte testat: Dagens fråga/quiz, projektor i klassrummet, bildlager, riktiga enheter med notch, tangentbord på mobil (årtalsfältet i hoppa till år) och Safaris adressfält (påverkar 100dvh).

## Fas 2: jämfört med användarna och benchmarken

Läst: fyndkatalogen (S-01 till S-30, avsnitt C och D), benchmarkets topp 10. Beslut D1-D10 = de tio ja-besluten, issues #4177-#4186 (jag har inte öppnat issuena och vet inte vilket nummer som är vilket beslut, så jag skriver "D1-D10").

### 1. Bekräftat
- MD-01 ↔ S-04 (Nästa/"Fortsätt läsa" i turkort, p4-liggande irritation 4-5) och S-23 (lektionskort två rader högt i liggande). Katalogen anger fri glob 13 % i p4-liggande; jag såg samma sak i land-tour-run.png (kartan bara bakom huvudbandet).
- MD-02 ↔ S-23 (detaljark som bara visar rubriken eller tre rader i liggande, p4-liggande st 14 och 18).
- MD-03 ↔ S-23 (fri glob 13 % och 11 % enligt mätning) och delvis S-15 (kluster täcks av tidsraden).
- MD-04 ↔ S-23 (Samtidigt-panelen överlappar tidsraden i p8c) och S-05 (flikraden klipps; jag såg "Amerika" klippas i m400-panel.png).
- MD-05 ↔ S-05 (avklippt flikrad, panelen i övrigt) och S-01 (tom/otydlig Samtidigt).
- MD-06 ↔ S-09 (menyn lång, klipps nedtill utan indikator; på SE klipps "Lager" i se-more.png) och S-30.
- MD-07 ↔ S-30 (genomskinliga paneler; samma sak, jag såg det i Hjälp och För lärare).
- MD-08 ↔ S-15 (markörer/etiketter under huvudet) och S-23.
- MD-09 ↔ S-02 och benchmark-idé 5 (globen först); beslut D2 (citatet hopfällt). Obs: på min 400x860-skärm är citatet redan en hopfälld rad (36 px), så D2 löser inte det jag mätte; det som kvarstår är raden plus plattan (se punkt 3).
- MD-11 ↔ S-01 (märket "av" läses som påslaget; 12 personer) och beslut D1.
- MD-12 ↔ S-21 (tidslinjens märken 13x13 px, 74 markeringar).
- MD-14 ↔ "Utanför topp 30, Platt karta" (zoomknappar bakom just nu/årtalet, "Affisch" förstås inte, p12-ipad, p13).
- MD-16 ↔ S-16 (iPad, kort och citat täcker globen) och S-23 (Samtidigt-panelen över tidsraden, 72 352 px² i p8c). Observera att S-16 gäller startkortet, mitt fynd panelen: samma familj, olika yta.
- MD-18 ↔ S-07 (12 px-golvet; katalogen mäter ännu mindre, 9,5-11 px i tur- och krigskort, som jag inte såg på min väg).
- MD-19 ↔ S-17 (lektion/tur rörigt) och S-04.
- MD-10 delvis ↔ S-21 (låsta tidsknappar 41x34 på iPhone, 37x44 på Android). Mina 33x44 på SE är en annan storlek men samma problemfamilj.

### 2. Bara jag såg
- MD-10 (SE: "Dra upp för m" klipps, stegknappar 33 px breda): tror på det. Det är mätt och sett i iphonese-start.png. Ingen persona hade SE.
- MD-15 (Jämför: stegknapparna ovanpå kvarlevan av Visste du?-arket): tror på det, sett i m400-compare.png. Katalogen har bara p12-androids "Jämför ger fel år efter Lämna".
- MD-17 (iPad: toppmenyn som en desktoprad, kaffeknappen lika prominent som Lager): det är en designåsikt, inte ett uppmätt problem; ingen persona klagade på iPaden i den delen. Jag stryker det som problem och behåller det bara som [större] idé, inte som rekommendation.
- MD-13 (systemgest i nederkanten): jag såg ingen konflikt i testet och kunde inte testa riktig iOS. Stryks som fynd, kvarstår som en checkpunkt för test på riktig iPhone.
- MD-20 (många olika stängsätt): jag testade inte att tryck utanför stänger, så påståendet är svagt. Katalogen har S-03 (kryss stänger fel sak) och S-12 (Mer stänger kortet), som är värre fel i samma område. Jag tonar ned MD-20 till allvar 1.
- MD-06 (Lager-kolumnerna fyller inte bredden, tre olika panelbredder): sett, men ingen annan nämner det. Kosmetiskt, allvar 1-2.

### 3. Användarnas och benchmarkens idéer ur min roll
- D1 (Samtidigt slår på Händelser vid första trycket): ja, men jag skulle koppla det till MD-05: öppna panelen som ett kompakt ark (cirka 22 dvh) på mobil så att globen syns, och först då är det en riktig förbättring. Att bara slå på räcker inte om panelen sedan täcker 60 % av skärmen.
- D2/benchmark 5 (citatet hopfällt, globen först): håller med. Jag går längre på mobil under 700 px höjd: flytta raden till Meny eller gör den till en liten pill bredvid årtalet. Annars fortsätter citatraden och huvudplattan att ta 112 px.
- D3/S-16 (Visste du? hopfällt på iPad): håller med; gränsen bör gälla ytans höjd och bredd (till exempel min-width 1100 px), inte enhetsklass, så att iPad liggande (1080x810) inte hamnar utanför.
- D4/S-17 (lektion: bara stegkortet): håller med. I liggande telefon är det avgörande och bör kombineras med MD-01: stegkortet som sidopanel med fast Nästa. Dölj stegknapparna i lektionsläge när skärmen ligger ned (S-23 föreslår samma).
- D6 (rad under titeln om vad sidan är, Börja om överst i Mer): ja till Börja om. Raden under titeln får plats på 400x860 men inte på SE eller liggande, där huvudbandet redan är för högt. Visa den bara från 700 px höjd och under tryck för första besöket.
- D8 (liten symbol i stället för GRAFISK SYMBOL): ja. Frigör höjd i detaljarket i liggande (se MD-02).
- Benchmark 10 (Källor och Rapportera fel som fast rad i hörnet av globen): säger emot på mobil. Hörnen är redan upptagna (huvud, Visste du?, stegknappar), och på SE finns knappt yta. Behåll i Meny och lägg en liten "Källor · Rapportera fel"-rad i faktarutans fot, där påståendet står. På dator kan hörnraden fungera.
- Benchmark övrigt, "tidspanelen i mobil som kan fällas ihop till en rad" (OpenHistoricalMap): stöder starkt för liggande telefon (MD-03). En hopfälld tidsrad (stegknapparna bakom ett tryck) ger globen 60-90 px höjd.
- Benchmark övrigt, "visningsläge för projektor och fysisk glob": ja. En mobil som speglas på projektor behöver samma läge, och det löser också att huvudbandet står över globen.
- S-30 (täckande bakgrund, visa före/efter): håller med. Jag skulle välja rgba .97 och behålla blur-effekten bara på Meny.
- S-08 (teckenraden): på mobil är raden i bottenkanten vid systemgestzonen (jfr MD-13). Lägg den ovanför tidsraden eller gör den till en "?"-knapp.
- S-21 (44 px osynlig träffyta på kluster): bra, men det löser inte att tidslinjens märken är 13 px och tätt packade (MD-12); där behövs sammanslagning av märken, inte bara större träffyta.
- Benchmark 7 (uppläsning och form+färg i quiz): jag har inte testat quizet; ingen åsikt ur min roll utom att svarsknapparna ska ligga i tumzonen (nedre hälften).

### 4. Rekommendation till DasKrokodil (rangordnat)
1. **Liggande telefon: tur och detaljark som sidopanel till höger, med Nästa/Lämna fast i foten; huvudbandet en gradient.** Varför: tre oberoende underlag (S-04, S-23, mina MD-01/02/03) ger fri glob 11-13 % och Nästa utom räckhåll i liggande. Kostnad: medel. Överlapp: D4 (lektionsläget) rör samma yta men löser inte liggande; resten är nytt.
2. **Centrera globen på den markerade punkten i fri yta när ett ark öppnas, och dölj citatraden under 700 px höjd.** Varför: på SE syns globen 37 % vid start (min mätning) och markerad punkt hamnar bakom huvudet (MD-08, S-15). Kostnad: medel (viewShift finns redan i globe.js). Överlapp: D2 (citat hopfällt) delvis; centreringen är ny.
3. **Samtidigt-panelen som ark med tre lägen (kompakt först) på mobil, med begränsad höjd på iPad stående.** Varför: S-01/S-05 visar att panelen är oklar, MD-05/MD-16 visar att den täcker 60 % av mobilen och stegknapparna på iPad. Görs tillsammans med D1. Kostnad: stor på mobil, liten på iPad. Överlapp: D1 (#4177-#4186, första trycket).
4. **Snabba läsbarhetsvinster på mobil: täta paneler (S-30), menyer med samma bredd, scrollskugga och öppen överst (S-09), 12-13 px golv (S-07/MD-18), "Dra upp"-texten bort under 360 px (MD-10), Jämför döljer Visste du?-arket (MD-15).** Varför: bekräftade av flera, små och riskfria. Kostnad: liten. Överlapp: inget av #4177-#4186 (de ligger i katalogens avsnitt C, snabba vinster).
5. **Platt vy: zoomknapparna nere till höger ovanför stegknapparna, Affisch som ikon, och tidslinjens märken som slås ihop vid täthet.** Varför: S-21 och p12/p13 visar att zoomknapparna ligger bakom just nu/årtalet och att Affisch förstås inte (MD-14), och märkena är 13 px (MD-12). Kostnad: liten för platt vy, medel för märkena. Överlapp: inget av #4177-#4186.
