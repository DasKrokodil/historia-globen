> Kopia av rollrapporten från designgranskningen 2026-12-20, oförändrad utom bildlänkarna. De skärmbilder som valdes till huvudrapporten är länkade till grenen `skarmbilder` (https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/). Övriga filnamn och sökvägar under `/tmp/` fanns bara i granskningens arbetsmapp och är inte publicerade. Huvudrapport: [../2026-12-20-designgranskning.md](../2026-12-20-designgranskning.md).

# Interaktionsdesigner (ID), granskning 2026-12-20

Skärmbilder: `/tmp/claude-0/s/462931951233/scratchpad/design/bilder/ID/`. Granskat med Playwright på 1280x800 och 400x860 (touch). Inte granskat: Jämför på mobil, Platt vy på mobil, quiz/Dagens fråga, lektionens egentliga steg (jag stannade vid förvarningen), tangentbordsnavigering i detalj.

## 1. Helhetsintryck
- Fungerar: tidsreglaget är riktigt bra som direktmanipulation (klick och drag på skalan, tydliga +/- steg, "Här går tiden snabbare: varje steg är längre" vid drag). Turläget är föredömligt: stegindikator, "Lämna turen", "Turen styr tiden" och ett utgångsmeddelande ("Turen är slut. Du står kvar på år 793."). Följ plats har en tydlig "FÖLJER"-rad med Spela/Fakta/Tillbaka.
- Skaver mest: (1) startläget är en tom glob, där huvudfunktionen "Samtidigt" står som "av" och ingen förklarar den. (2) Samma sak heter olika på olika ställen och lägena har olika utgångar. (3) Mobil: Visste du?-arket ligger över andra ytor och globen försvinner. (4) Det finns ca 11 ingångar i toppen plus Mer-menyn med 11 poster, utan tydlig modell för vad som är vy, filter, läge eller verktyg.
- Ingen introduktion vid första besöket. Kom igång finns bara under Mer.

## 2. Fynd

**ID-01 Samtidigt är både knapp, panel och läge, och "av" betyder inget**
Yta/bredd: start, alla. Skärmbilder: `01-start-d-t8.png`, `10-btn-panel-d.png`, [`81-panel-closed-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/id-81-panel-closed-d.webp), `83-panel-click-again.png`.
Sett: Knappen visar "Samtidigt [av]" men globen har då inga markörer. Klick öppnar panelen och siffran blir 64 och markörerna tänds. Escape/klick på knappen stänger panelen, men markörerna blir kvar och knappen visar fortfarande "60", ofärgad. Man kan inte stänga av markörerna igen via knappen, och "av" kommer aldrig tillbaka (jag testade fyra klick).
Problem: Knappen är samtidigt en växel, en panelöppnare och en räknare. Användaren vet inte om "60" betyder att något är på eller bara en siffra. Det är dessutom projektets huvudidé ("vad hände samtidigt") och den ser ut som ett avstängt tillval.
Förslag: Dela upp. Knappen "Händelser" slår på/av markörerna (aria-pressed, fylld när på), och en separat liten pil/siffra i knappen öppnar listan, eller låt listan följa panelens öppna läge. Byt "av" mot "Visa" när det är avstängt. Starta med markörer på (se ID-02).
Allvar 4. Kostnad medel. Beslut krävs: ja.

**ID-02 Tom glob i startläget och när man spelar upp**
Skärmbilder: `01-start-d-t8.png`, `22-drag-d.png`, `23-play-d.png`.
Sett: Startåret 1325 visar en tom glob (bara en bågformad linje). Drar man till 350 e.Kr. och spelar upp är globen helt tom, tidslinjen har bara Visste du?-romber och ingen händelsemarkör, och den förklarande raden "Tecken ● händelse ◆ Visste du?" nämner en prick som inte syns.
Problem: Förstagångsbesökaren ser en vacker men livlös glob och spelar upp tid utan att något händer. Återkoppling från uppspelningen saknas helt.
Förslag: Låt Samtidigt vara på som standard, eller visa åtminstone de "pågår då"-prickarna svagt. Rita händelsetäthet som en svag kurva eller prickar längs tidslinjens spår (vid sidan av romberna). Ta bort "● händelse" ur teckenförklaringen så länge den inte syns.
Allvar 4. Kostnad medel. Beslut krävs: ja.

**ID-03 Ingen introduktion; Kom igång är gömd under Mer**
Skärmbilder: `70-komigang-d.png`, `60-meny-m.png`.
Sett: Färsk besökare får ingen välkomstdialog. Kom igång (3 steg, "Ett år, en plats", hoppar till 1889) finns bara under Mer > Hjälp och guide. Hjälpen ("Så använder du globen", `71-hjalp-d.png`) nämner Dra globen, Byt år, Följ en berättelse men inte Samtidigt, Lager eller Jämför.
Problem: De tre första sakerna en nybörjare behöver (vad är det här, vad ska jag trycka på, hur går jag tillbaka) förklaras inte där man är.
Förslag: Vid första besök visa ett enda litet, avfärdbart kort nära klotet: "Dra i tidslinjen eller tryck på ▶. Tryck på Samtidigt för att se vad som pågick." Länka Kom igång därifrån. Lägg Samtidigt och Lager i Hjälpens tre steg. Flytta Kom igång till en synlig "?"-knapp bredvid SV.
Allvar 3. Kostnad liten. Beslut krävs: ja.

**ID-04 Mobil: Visste du?-arket täcker andra ytor och globen försvinner**
Mobil 400. Skärmbilder: `61-ff-m.png`, `61b-ff-m-wait.png`, [`63-yearjump-m.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/id-63-yearjump-m.webp), `64-tour-m.png`, `62-panel-m.png`.
Sett: När Visste du?-arket drogs upp finns ingen glob synlig, bara mörk yta ovanför arket (även efter 2,5 s). Öppnar man Turer, År-hopp eller Samtidigt medan arket är uppe hamnar de delvis bakom eller halvgenomskinliga ovanpå arket: Turer-rubriken ligger under arket, årsrutan syns genom arket med dålig läsbarhet (`63`).
Problem: Två ark på varandra, brutet z-ordning, och användaren tappar kontext. Globen försvinner trots att den är poängen.
Förslag: Öppnas en meny/panel eller dialog ska arket ner till minimerat läge (handtaget) automatiskt. Hög dimning-överdrag i stället för genomskinlighet. Kontrollera varför globen inte ritas när arket är uppe (jag såg det men kunde inte avgöra orsaken).
Allvar 4. Kostnad medel. Beslut krävs: nej (felrättning).

**ID-05 Olika namn och utgångar för samma sorts läge**
Skärmbilder: `41-tour-started-d.png`, `45-lesson-started-d.png`, `51-rom-d.png`, `40-...`(se Jämför i `10-btn-compare-d.png`).
Sett: Utgångarna heter "Lämna turen", "Lämna lektionen", "Tillbaka till hela tiden" (Följ), "Lämna jämförelsen", och "Börja om från början" (ett annat knappnamn i Just nu-raden och i Mer). Följ-läget har tre utgångar samtidigt (kryss i chipen, "Tillbaka till hela tiden", "Börja om från början"). Platt vy lämnas med Glob-knappen men Platt vy har dessutom en liten glob-ikon i kartkontrollerna.
Problem: Användaren lär sig inte ett mönster. Vad "Börja om" nollställer är oklart (tid? lager? läge?).
Förslag: En enhetlig utgångsrad: alltid samma plats (överst till höger i läget eller längst ner), samma ordform "Lämna [läget]". Byt "Tillbaka till hela tiden" till "Lämna Följ". Döp om "Börja om från början" till "Återställ allt" med en bekräftelse som listar vad som nollställs.
Allvar 3. Kostnad liten-medel. Beslut krävs: ja.

**ID-06 Utgång ur tur/lektion tar bort användarens plats i tiden**
Skärmbilder: [`43-tour-esc-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/id-43-tour-esc-d.webp).
Sett: Jag stod på 1325, startade en tur och lämnade den: "Turen är slut. Du står kvar på år 793. Starta om turen / Stäng". Det finns inget "tillbaka till 1325".
Problem: Kom igång lovar "Du kan hoppa tillbaka när du vill", men turen gör det inte. Följ-läget och Visste du?-hopp har "Från 1325 · Tillbaka", så mönstret finns men saknas här.
Förslag: Lägg "Tillbaka till 1325" som tredje länk i meddelandet, och låt Escape återställa förra tidsläget.
Allvar 3. Kostnad liten. Beslut krävs: nej.

**ID-07 Dagens citat ligger kvar över årtalet och är tidsfrämmande**
Skärmbilder: `30-citat-d.png`, `34-surprise-d.png`.
Sett: Rubriken "Dagens citat · 1893 ▾" ligger permanent under årtalet och stjäl fokus. Öppnat täcker citatet (ca 530 px brett) både titelraden och "Från 1325 · Tillbaka"-raden, och stängs inte när man byter år eller trycker på Visste du?. I plattvyn försvinner det.
Problem: Datavisualiseringens viktigaste element (året) delar yta med ett tidlöst citat från 1893 som inte hör ihop med året man tittar på. Förvirrar tidsmodellen.
Förslag: Flytta citatet till Mer (där det redan finns) eller till en liten dag-ikon. Om det ska stanna: stäng automatiskt vid årsbyte och placera det inte ovanpå återställningsraden.
Allvar 3. Kostnad liten. Beslut krävs: ja.

**ID-08 Fler ingångar än en förstagångsbesökare kan sortera (informationsarkitektur)**
Skärmbilder: `01-start-d-t8.png`, `10-btn-more-d.png`, `60-meny-m.png`.
Sett: Överst: SV, Glob/Platt karta (VY), Upptäcktsresor (STIL), Samtidigt, Teman, Sök och följ, Turer, Lager, Jämför (UTFORSKA), Mer, Bjud på en kaffe. Mer har 11 poster i 6 grupper. "Upptäcktsresor" under rubriken STIL är i själva verket ett annat grundkartlager med egen panel (`84-discovery-d.png`), "Teman", "Sök och följ" och "Turer" är tre sorters berättelseingångar, Lager är filtreringen och "Jämför" är ett eget läge.
Problem: Rubrikerna VY/STIL/UTFORSKA beskriver inte vad knapparna gör (läge, filter, innehåll). "Sök och följ" döljer att det är både sök och Följ-läget. Kaffeknappen konkurrerar med navigeringen på samma rad.
Förslag: Gruppera efter avsikt: VISA (Glob/Platt, Upptäcktsresor) | UPPTÄCK (Teman, Turer, Sök) | FILTRERA (Samtidigt, Lager) | JÄMFÖR. Döp "Sök och följ" till "Sök" och låt Följ vara en knapp på ett sökresultat. Flytta kaffeknappen till Mer.
Allvar 3. Kostnad medel. Beslut krävs: ja.

**ID-09 Samtidigt-panelens Region-chips ser ut som aktivt filter**
Skärmbilder: `10-btn-panel-d.png`, `80-panel-350-d.png`, `62-panel-m.png`.
Sett: En av regionknapparna (Afrika vid 1325, Europa vid 350) är fylld mässing från start, medan "Kategorier: alla 14" säger att inget är filtrerat. Förklaringstexten längre ner nämner inte det.
Problem: Fylld knapp läses som vald. Jag kunde inte avgöra om det är "regionen i bild" eller ett filter.
Förslag: Visa "I bild" som en tunn ram med liten etikett, och en tydlig "Alla"-chip som är vald som standard.
Allvar 2. Kostnad liten. Beslut krävs: nej.

**ID-10 Turlistan kräver två klick och ger lite beslutsstöd**
Skärmbilder: `40-tour-open-d.png`, `64-tour-m.png`.
Sett: Man måste klicka på titeln (öppnar dragspel) och sedan på "Starta turen". Meta ("Lektion · årskurs 7-9 · 30 min" eller "Cirka 12-13 år") visas bara på vissa. Lektion och tur ligger som två knappar i samma dragspel. Turerna ligger i en lång lista (över 30 poster, "Hur föll X?" många).
Problem: Långt, ojämnt och dolda knappar. Åk 4-9-läraren på projektor vill se "Lektion · åk 4-6 · 30 min" direkt.
Förslag: Visa alltid meta (tid, årskurs, lektion eller tur) på raden. Gör "Starta turen" och "Starta som lektion" synliga på raden eller som två små knappar vid hover/fokus. Lägg ett filter överst: Alla / Lektioner / Åk 4-6 / Åk 7-9.
Allvar 2. Kostnad medel. Beslut krävs: ja.

**ID-11 Förvarningsdialogen i lektionsläget: "Tillbaka" är oklart**
Skärmbilder: `45-lesson-started-d.png`.
Sett: Förvarning om Förintelsen med "Fortsätt / Tillbaka". Bakgrunden visar årtalet 793 e.Kr. och ett halvt tomt gränssnitt (mörkat) med knapparna "Skriv ut..." och "Lämna lektionen" ovanför.
Problem: Tillbaka vad? Till turlistan, till klotet? Dessutom syns "Lämna lektionen" på sidan men dialogen är modal. Bra att förvarning finns.
Förslag: Byt till "Fortsätt till lektionen" och "Välj en annan tur", så att resultatet syns i texten.
Allvar 2. Kostnad liten. Beslut krävs: nej.

**ID-12 Tidslinjen: skalan, precision och hopp**
Skärmbilder: `01-start-d-t8.png`, `20-yearjump-d.png`, `22-drag-d.png`, `51-rom-d.png`.
Sett: Skalan är icke-linjär med "//"-brott (tydligt först efter drag). Klick på skalan ger exakta år (1800 vid klick på 1800-brottet) men man kan inte se vilket år man pekar på innan man klickar, och 1 pixel är flera år. På mobil smälter romberna ihop till klumpar (`60-meny-m.png`, tidslinjen 400 px) så de inte går att särskilja. Årsrutan har ett skuggat penn-ikon-affordance som syns bara vid fokus (`20-yearjump-d.png`, då det dessutom ligger en ruta över Titel/Visste-du-kortet). Hopp-popovern innehåller både datuminmatning, f.Kr./e.Kr., 9 intervallknappar och "Idag", vilket är mycket.
Problem: Precisionen fungerar men saknar förhandsvisning och mobiltillräcklig tydlighet.
Förslag: Visa en svävande årsetikett vid pekaren (desktop) och under fingret (mobil, ovanför tummen). Klustra romberna på mobil till en täthetsstapel. Behåll hopp-popovern men sätt tidsintervallen under en ihopfälld rubrik, och sätt skrivrutans placeholder kortare ("t.ex. 1986").
Allvar 3. Kostnad medel. Beslut krävs: nej.

**ID-13 Uppspelning: "Fortsätt", hastighet och pausnivåer**
Skärmbilder: `23-play-d.png`, `41-tour-started-d.png`.
Sett: Hastighetsknappen "25 år/s" byter vid tryck till "100 år/s" (jag såg 25 till 100; i Följ visades 62 år/s) utan visuell förklaring av nästa värde, och den skriver ut sin etikett olika på mobil ("25/s") och dator ("25 år/s"). I tur visas ▶ som "Fortsätt" först efter pausen. Uppspelning på glob med få händelser är tyst och kan inte hoppa till nästa händelse.
Problem: Hastigheten som enda knappsyntax är opålitlig, och det saknas "hoppa till nästa händelse" som är det naturliga steget i ett tidsverktyg.
Förslag: Lägg ◀| |▶ "föregående/nästa händelse" till stegen (ersätt -1/+1 i uppspelning). Hastighet som liten segmentväljare (1x 2x 4x) eller visa nästa värde på hovertext. Behåll "år/s" även på mobil om utrymme finns.
Allvar 2. Kostnad medel. Beslut krävs: ja.

**ID-14 Platt vy: kortet täcker kartan och tidslinjens plats byts**
Skärmbilder: `35-flat-d.png`, `51-rom-d.png`.
Sett: Platt vy fungerar och Visste du?-kortet ligger över Nord- och Sydamerika. Tidsstegen är kvar. Tidslinjen i Följ-läge byter skala (visar 600 f.Kr.–1400 utan "//") och mister både "Före 3000 f.Kr." och "3000 f.Kr.–i dag"-knapparna utan att förklara att tidsaxeln nu är fokuserad.
Problem: Axelbytet är tyst. Användaren förstår inte att reglaget nu gäller en annan period.
Förslag: Skriv en etikett ovanför spåret: "Visar 750 f.Kr.–1474 (Rom)" med en länk "Hela tiden".
Allvar 2. Kostnad liten. Beslut krävs: nej.

**ID-15 Sök och följ: stängknapp som krockar, och sökfältet är inte i fokus på mobil**
Skärmbilder: `50-search-rom-d.png`, `10-btn-focus-d.png`.
Sett: Stängknappen (X) ligger ovanpå panelens hörn och överlappar sökfältets kant (vid 1240,207). Etikettfilter (Alla, Länder och landskap, Händelser, Krig, Stater..., Religioner, Resor, Teman, Nära en plats) tar 5 rader innan första resultatet, så resultaten syns först under ca 450 px. Vid skrivning "Rom" gav 39 träffar där Rom-riket stod först (bra relevans).
Problem: Mycket kromm före resultat. Det är inte tydligt hur man "följer" något från resultatet (jag klickade och kom in i Följ-läget direkt, vilket var bra men oförklarat).
Förslag: Dölj filterraderna i en "Filter"-ihopfällning tills man skriver, flytta stängkryssen utanför fältet, och lägg en tydlig etikett "Följ" på resultat som startar Följ-läget.
Allvar 2. Kostnad liten. Beslut krävs: nej.

**ID-16 Samma yta har flera namn (mikrotext)**
Skärmbilder: se ovan.
Sett: "Visste du?" (kort), "Fun facts" (i kod), "Händelser" (Samtidigt-tooltip: "Händelser är avstängda"), "Samtidigt" (knapp), "Samtidigt i världen" (panel), "Just nu" (rad i Följ), "Rike"/"Stater och områden"/"Försvunna länder"/"Dagens länder", "Lager"/"Förval", "Fler lager" (länk i kortet). Knappens aria-label för Samtidigt säger "Samtidigt, Här visas vad som pågick samtidigt, men Händelser är avstängda, så listan är tom." men ser inte likadan ut på skärmen.
Problem: Samma koncept under flera ord ger ingen modell. "Just nu" betyder ett år i historien, vilket krockar med "Idag".
Förslag: Ta fram en ordlista med tre till fem termer: Händelser, Visste du?, Tur, Lektion, Följ. Byt "Just nu" till "Följer:" och "Börja om från början" till "Återställ".
Allvar 3. Kostnad liten. Beslut krävs: ja.

**ID-17 Mobil: Meny är en helskärmslista utan kryss och Samtidigt ligger utanför den**
Skärmbilder: `60-meny-m.png`.
Sett: Meny-knappen öppnar en lång panel (ca 700 px) som täcker globen och inte rymmer allt utan scroll ("För lärare" är sista synliga). Ingen stängknapp utöver att trycka på Meny igen. Dagens citat bakom syns genom panelen.
Problem: Panelen blockerar hela globen när man valt ett läge, och det finns inget synligt sätt att stänga bort att trycka på samma knapp.
Förslag: Lägg ett kryss i panelens hörn, sätt de sex mest använda (Turer, Sök, Lager, Platt karta) som en flik-rad längst ner på mobil och lägg övrigt i "Mer".
Allvar 2. Kostnad medel. Beslut krävs: ja.

**ID-18 Laddning, fel och tomma tillstånd**
Skärmbilder: `41-tour-started-d.png`, `84-discovery-d.png`.
Sett: (a) Under turens första steg är globen inzoomad till en suddig glöd utan kustlinjer (hela globen ser ut att laddas), utan någon laddningsindikering. (b) Upptäcktsresor visar "Ingen kartpost gäller ännu för det här året. Filsidorna nedan gäller dekorationerna." och "Täckning ... 11 %" – ett tomt tillstånd med begrepp (kartunderlag, filsidor) som en elev inte förstår. (c) Jag såg inte något felläge och har inte testat offline eller trasig data.
Problem: Det finns inga laddningsstatus eller bra tomma tillstånd, och intern terminologi läcker ut.
Förslag: Visa ett diskret "Laddar kartan…" i klotet och ersätt tomtexten med "Det finns inga upptäcktsresor för år 350 än. Prova 1400-talet →" med ett hoppknappar.
Allvar 2. Kostnad liten. Beslut krävs: nej.

**ID-19 Visste du?-kortet: dubblerade ingångar och avklippt innehåll**
Skärmbilder: `01-start-d-t8.png`, `31-chip-d.png`, `51-rom-d.png`, `32-after-esc-d.png`.
Sett: Kortet visar tre bildkort med "Läs mer ›" och samma tre som chips under texten, den tredje chipen är avklippt vid kortets kant ("Tenochtitlan" halv). Kortet har Dölj, Källor, Nästa och "Visste du? → 491 f.Kr." Efter Dölj blir det en pill "Visste du? 4" nere till vänster, och under Följ finns "Visste du?" också som chip i Just nu-raden. Kortet återkommer efter Escape ur en händelse.
Problem: Duplicerade ingångar, avklippta chips, och en yta som dyker upp igen mot användarens vilja.
Förslag: Behåll bildkorten, ta bort chips-raden (eller låt kortet scrolla med synlig skuggad kant). Respektera Dölj även efter att man stängt en händelse. Döp "Visste du? → 491 f.Kr." till "Hoppa till 491 f.Kr.".
Allvar 2. Kostnad liten. Beslut krävs: ja.

**ID-20 Jämför: bra idé men otydlig**
Skärmbild: `10-btn-compare-d.png`.
Sett: Jämför visar "FÖRE 1325 / EFTER 1335", en lodrät mässingslinje med handtag över globen och en andra reglagelinje "Jämför två tider / Efter 1335". Inga förklaringar till vilken halva som visar vilket år, och Dagens citat/Visste du?-kortet ligger kvar och täcker vänstra halvan.
Problem: Man ser knappt skillnaden eftersom markörerna är desamma på båda sidor och ingen text förklarar att dra i handtaget.
Förslag: Skriv "Dra i linjen" som tips vid första öppning, och dölj Visste du?-kortet i Jämför.
Allvar 2. Kostnad liten. Beslut krävs: nej.

## 3. Topp 5
1. **ID-01 + ID-02**: ge Samtidigt en tydlig på/av-modell och låt den vara på från start, så att globen aldrig är tom. Det är produktens idé och den syns inte på första sidan.
2. **ID-04**: reparera mobilens lagerordning (Visste du?-arket över menyer, globen försvinner). Största användbarhetsbrottet jag såg.
3. **ID-03**: liten välkomsthjälp vid första besök, Samtidigt in i Hjälpen och en synlig hjälpknapp.
4. **ID-05 + ID-06**: enhetliga utgångar (samma ordform, samma plats) och "Tillbaka till 1325" efter tur.
5. **ID-08 + ID-16**: omgruppera huvudmenyn efter avsikt och städa namnen (ordlista), så att modellen går att förstå.

## 4. Utanför min roll
- Grafiker: i `34-surprise-d.png` och `70-komigang-d.png` visas "Visste du?"-kortet med blandade teckensnitt (fet serif, monospace-siffror, blå standardlänk "Källa: Great Pyramid of Giza – Wikipedia" på pergament). Citatpanelens halvgenomskinliga bakgrund skär mot titeln.
- Tillgänglighet: stängkryssen ×, "Dölj", och de små mono-etiketterna (Tecken-raden längst ner) är små och låg kontrast på mörk botten, och romberna på mobil är mycket små tryckmål. Jag har inte mätt.
- Innehåll: Dagens citat från 1893 på ett startår 1325 känns ovidkommande. Tidslinjens romber visar bara Visste du?, inte händelser.
- Prestanda: skärmbildstagning tog ibland över 30 s medan Kom igång-dialogen var öppen (en körning hann time out), vilket kan tyda på tung rendering. Ej undersökt.

## Fas 2: jämfört med användarna och benchmarken

Jag har läst fyndkatalogen (S-01..S-30 och avsnitt D), huvudrapporten och benchmarkens topp 10. Issuenumren nedan antar att #4177–#4186 följer beslutens ordning 1–10 (jag har inte öppnat issuena).

### 1. Bekräftat
- ID-01 ↔ S-01 (Samtidigt tomt/"av" ser påslaget ut; 12 av 19 personor). Jag såg dessutom att panelen kan stängas utan att markörerna släcks, så "av" aldrig kommer tillbaka. Det står inte i S-01.
- ID-09 ↔ S-05 (förvald Afrika/Europa-flik utan förklaring, siffror som inte går ihop).
- ID-03 ↔ S-22 (ingen rad som säger vad sidan är) och S-29 (Hjälpen täcker inte allt). Jag såg att Hjälpen saknar Samtidigt och Lager.
- ID-07 ↔ S-02 och benchmark 5 (Dagens citat vid fel år; nullschool: globen först).
- ID-19 ↔ S-18 ("Visste du? → 491 f.Kr." förstås inte) och S-14 (avklippt tredje chip).
- ID-10 ↔ S-19 (turraden fälls ut i stället för att starta, de två startknapparna förklaras inte). Benchmark 6 (SO-rummet: tid och verktyg på raden) pekar åt samma håll.
- ID-17 ↔ S-09 (mobilmenyn lång, utan tydlig utgång).
- ID-04 ↔ S-30 (halvgenomskinliga ytor ovanpå varandra) och stängmätningen (på mobil täcker nästan varje meny Visste du?-kortets Dölj). Min iakttagelse av en tom glob när arket är uppdraget liknar hypoteserna "halvritad glob/mörk rektangel på iPhone" (p1-iphone st 2, p12-iphone st 23–25). Jag körde headless Chromium, så det kan vara en testartefakt. Jag har inte avgjort det.
- ID-05 ↔ S-11 (Börja om hittas inte) och S-24 ("fem olika knappar tar en ut, och de betyder olika saker").
- ID-13 ↔ S-10 och S-24 (uppspelning och Spela i Följ). ID-12 ↔ S-08 och S-21 (teckenrad, små mål på tidslinjen). ID-16 ↔ S-01 ("Händelser är avstängda"). ID-15 ↔ S-25 (sök, delvis).

### 2. Bara jag såg
- ID-06 (efter tur: "Du står kvar på år 793", ingen väg tillbaka till 1325). Jag tror på det, jag såg det själv. Användarna testade inte det flödet.
- ID-14 (tidslinjens skala byts tyst i Följ: 600 f.Kr.–1400 utan "//", "Före 3000"-knapparna borta). Jag tror på det.
- ID-20 (Jämför saknar förklaring och Visste du?-kortet ligger kvar). Svagt, jag provade bara på dator. Behåll som låg prioritet.
- ID-11 ("Tillbaka" i förvarningen är oklart). Det är en ordfråga och jag står kvar vid den, men beslut 7 gäller redan att lägga till förvarning, så det är en detalj.
- Stryker: **ID-18 punkt a** (suddig glöd i turens första steg). Det kan vara kameran eller emulerad grafik och jag kan inte skilja dem åt. Punkt b (Upptäcktsresor: "kartunderlag", "filsidor") tror jag fortfarande på. **ID-13** halvan om att hastighetsknappen hoppar 25→100: jag såg bara ett tryck. Resten av ID-13 står kvar. Den "penna"-affordance jag nämner i ID-12 är för svag, stryks.

### 3. Användarnas idéer ur min roll
- **Beslut 1 (Samtidigt slår på Händelser vid första trycket, #4177):** rätt, men det räcker inte. Efter fixen kan man fortfarande stänga panelen medan markörerna står kvar. Jag vill ha två skilda saker: en växel (fylld och aria-pressed när på) och panelen. Gör "av" grått som S-01 föreslår.
- **Beslut 2 och 3 (citat och Visste du? hopfällt, #4178/#4179):** instämmer. Lägg till att citatet stängs automatiskt när året byts, annars täcker det "Från 1325 · Tillbaka" (`34-surprise-d.png`). Benchmark 5 ((?) vid årtalet i stället för en ruta) är bra, men det gör Dagens citat till något man söker upp, och det vore bättre i Mer.
- **Beslut 5 (Spela i Följ rullar fram till första händelsen, #4181):** jag skulle inte låta Spela rulla fritt. Gnällpasset 2026-12-14 ville ha "står still tills du trycker", och det är rimligt för läraren. Jag föreslår i stället att knappen heter "Spela till nästa händelse" och får en pil för "föregående/nästa händelse". Det löser S-24 utan att ändra beteendet för dem som gillade det.
- **Beslut 6 (rad under titeln, Börja om överst i Mer, #4182):** på dator finns raden redan ("Dra i tiden och se vad som hände samtidigt i världen"). Jag såg den inte på mobil 400 px (`01-start-m-t8.png`), så en rad behövs där. Döp knappen "Återställ", med en bekräftelse som säger vad som nollställs.
- **Beslut 4 (lektion bara med stegkort, #4180):** instämmer. Jag nådde bara förvarningen i lektionen och har inte sett stegen.
- **Beslut 7 (förvarning):** den fungerar i turen (`45-lesson-started-d.png`). Jag har inte provat via Teman.
- **Benchmark 2 (hoppa till början och slutet):** passar. Se ID-14, samma yta. **Benchmark 6 (rad under turer):** ja, och lägg ett filter Alla/Lektioner/Åk 4–6/Åk 7–9. **nullschool (visningsläge):** ja för projektor, som en enda knapp. Märk det **[större]**.
- **OpenHistoricalMap (tidspanel som fälls ihop på mobil):** inte prioriterat, det vore en ny yta. Händelsesteg ger mer.

### 4. Rekommendation till DasKrokodil
1. **Gör Samtidigt till en tydlig växel (på från start) plus en panel, med grå "av" och synlig pressed-state.** Det är kärnfunktionen och 12 av 19 personor fick en tom panel. Jag såg dessutom en tom glob vid start och i uppspelning. Kostnad: liten till medel. Överlappar #4177 (beslut 1), men växel/panel-delningen ingår inte.
2. **Mobil: minimera Visste du?-arket automatiskt när en meny, panel eller dialog öppnas, och ge dem täckande bakgrund.** Jag såg arket ligga över Turer och År-hopp och globen försvinna. Stängmätningen visar att 16 av 20 par på mobil täcker Dölj. Kostnad: medel. Överlappar inget av issuena (närmast S-30).
3. **Rensa startvyn: citat hopfällt (#4178), Visste du? hopfällt på iPad (#4179) och en rad under titeln på mobil (#4182).** Det ger en glob som syns och ett svar på "vad är det här". Kostnad: liten. Överlappar #4178, #4179 och #4182.
4. **Enhetliga utgångar och ett sätt hem:** samma "Lämna X" överallt, "Tillbaka till 1325" efter tur och lektion, och "Börja om" som "Återställ" med bekräftelse. Kostnad: liten till medel. Överlappar #4182 till viss del, men inte utgångsmönstret eller tur-återgången.
5. **Hjälp i tidsreglaget:** en synlig etikett för året under pekaren, "föregående/nästa händelse" som steg, och en rad med vilken period tidslinjen visar när skalan byts i Följ (ID-12, ID-13, ID-14). Kostnad: medel. Överlappar delvis #4181 (Spela i Följ), men inte etiketten, händelsestegen eller skalraden.
