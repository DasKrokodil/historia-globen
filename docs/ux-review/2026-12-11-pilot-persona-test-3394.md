# Pilot: persona-test med användaragenter (#3394)

2026-12-11. Fas 1 i [förstudien](../forstudier/2026-12-11-anvandartest-med-personaagenter.md). Körd mot `main` `88cc615` (byggd kopia av sidan), Chromium via Playwright, mobil (iPhone 13, 390×664) och iPad liggande (1080×810). Verktyg: [tools/anvandartest/](../../tools/anvandartest/README.md). Loggar, mätningar och de citerade skärmbilderna ligger i [persona-pilot-2026-12-11/](persona-pilot-2026-12-11/).

**Bevisnivå i rapporten.** *Uppmätt* = instrumentet mätte det. *Bekräftat* = uppmätt, eller sett av minst två oberoende körningar (en persona som körts två gånger räknas som en). *Hypotes* = en körning. Allt som personorna säger är hypoteser tills en riktig användare bekräftat det ([07-valideringsplan](../produkt/07-valideringsplan.md)).

## 1. Kort

- **Metoden fungerar.** Tre persona-körningar (Maria på mobil, Nora på mobil via delad länk, Johan på iPad) gav konkreta, återkommande fynd. Agenterna begick mänskliga misstag, blev irriterade (1–4 av 5), gav upp en uppgift och tyckte om saker. De första tre körningarna (underagenter) läste inte utanför sin mapp, vilket transkripten visar. De tre blinda körningarna (`claude -p`) sparade bara slutsvaret, så deras läsning går inte att granska i efterhand; de säger i loggen att de inte tittade utanför mappen. `kor-persona.sh` sparar nu hela transkriptet.
- **Piloten hittade fyra fel i själva metoden, alla rättade** (avsnitt 2). Det viktigaste: de första körningarna fick projektets CLAUDE.md i sitt sammanhang, så de var inte blinda. De kördes därför om blint, och huvudfynden blev desamma.
- **Nio fynd är bekräftade eller uppmätta och tre är hypoteser** (avsnitt 3). Kollisionskartan bekräftar också ett tidigare expertfynd (11 px-text i Lager).
- **Kostnad:** 122 000–159 000 tokens per körning (de tre första, enligt agenternas egen rapport), 3–7 minuter. En full omgång på 26 körningar blir därför omkring 3–4 miljoner tokens, i nedre delen av förstudiens spann (4–10).
- **Mitt förslag:** kör hela omgången, men i två vågor (först åtta körningar, sedan resten), eftersom upprepningen redan i piloten är stor och vi kan stanna när nya körningar bara bekräftar gamla fynd. Du godkänner personakorten först (se avsnitt 7).

## 2. Vad piloten lärde om metoden (rättat i verktygen)

| # | Fel | Hur det upptäcktes | Åtgärd |
|---|---|---|---|
| M1 | **Agenterna var inte blinda.** De startades som underagenter i repot och fick projektets `CLAUDE.md` (som beskriver Samtidigt, Platt vy, Källor …) som inbyggd kontext. | Texten stod i varje agents transkript | De tre körningarna gjordes om som egna `claude -p`-processer i en mapp utanför repot. Kontrollerat att en sådan process inte har någon CLAUDE.md. Skriptet `tools/anvandartest/kor-persona.sh` gör det och vägrar en mapp i repot. De första körningarnas loggar sparas för jämförelse |
| M2 | **Skärmbilden var dubbelt så stor som koordinaterna** (mobil, pixeltäthet 2). Maria tryckte fel två gånger och en sådan miss såg ut som ett "dött klick" | Marias logg ("bilden är dubbelt så stor") och instrumentet | Skärmbilder tas nu alltid i skärmens egna pixlar |
| M3 | **"Ingen reaktion" på utskrift var ett mätartefakt.** Johan såg inget när han tryckte Skriv ut elev- och lärarblad, men en huvudlös webbläsare visar ingen utskriftsdialog | Provkörning: knappen anropar `window.print()` en gång | Instrumentet räknar nu utskrifts- och urklippsanrop. Utskriften är **inget fynd** |
| M4 | Döda-klick-mätningen larmade falskt på flikbyten | Marias Afrika-flik | Mätsignaturen räknar nu `aria-selected` och listans innehåll. Fortfarande en grov indikator |

**Är agenterna trovärdiga som människor?** Delvis ja. De följde reglerna (förväntan före handling, "Att kolla" utan faktafynd, inga personuppgifter), gav konkreta förslag och ärliga omdömen ("jag hade inte stannat om kartan inte varit så fin"). Men: alla tre klarade eller nästan klarade sina uppgifter, de läste långa kort, och Maria glömde en gång att skriva förväntan före handlingen. De är alltså tålmodigare än en riktig besökare. Det är precis varför fynd kräver två körningar eller en mätning, och varför ett test med riktiga personer (förstudien, avsnitt 11) fortfarande är värt att göra.

**Blind mot icke blind.** Huvudfynden (Samtidigt 0, Kom igång som byter år, öppet kort som ligger kvar, Dela hittas inte, lärarvägen) återkom i båda omgångarna. Någon påverkan från CLAUDE.md på det som rapporterades syns inte, men den kan inte uteslutas för uppgiftsvalet och därför är bara de blinda körningarna underlag nedan.

## 3. Fynd (kandidater till fyndkort)

Allvar: **B** blockerar, **V** viktigt, **Ö** önskvärt. "Ja" i sista kolumnen = kräver DasKrokodils ja (utseende, funktion, startvy).

| ID | Fynd | Var det sågs | Nivå | Förslag (förstautkast) | Allv. | Ja? |
|---|---|---|---|---|---|---|
| U-01 | **Händelselagret är av vid första besöket.** Märket säger "Samtidigt 0", och listan säger "Slå på Händelser". Besökaren läser 0 som "här finns inget" | Maria (steg 8), Johan ("förstår inte vad siffran räknar"); även första omgången. Uppmätt: en delad länk från startvyn bär `l=funfacts,moments` och Samtidigt-listan är tom | **Bekräftat** | Antingen slå på Händelser vid start, eller låt märket och listan säga "Händelser är av" i stället för 0. Se [startvy-förstudien #2559](2026-11-30-startvy-forstudie-2559.md) först | V | ja |
| U-02 | **"Kom igång" byter år och plats utan förvarning** (Eiffeltornet 1889). Besökaren tappar sin plats i tiden, och "Hoppa över" ger olika resultat | Maria (steg 4, 7), Nora (steg 8, 9); även första omgången | **Bekräftat** | Säg i steg 1 att året byts, och återställ året och kameran när introduktionen stängs. Det finns redan en "Tillbaka"-rad efter hopp (#997) som kan återanvändas | V | ja |
| U-03 | **Ett öppet kort ligger kvar när året eller skalan byts** (Tenochtitlan 1325 kvar vid 1889, pyramidkortet kvar vid 3001 f.Kr.) och täcker kartan | Maria (steg 7), Nora (steg 6, 11, 12); även första omgången | **Bekräftat** | Stäng kortet vid årsbyte, eller märk det "Från 1325" | V | ja |
| U-04 | **Tidslinjens skalbyte är oförklarat** ("Ny skala: en tiondel ≈ 1200 år"), och ett svep hamnar oförutsägbart (214 e.Kr., 2302 f.Kr., 2467 f.Kr.). **Ingen "Hem" eller "Början"**. "25/s" och "Visste du? 1" förstås inte | Maria (steg 10–11), Nora (steg 7, 10–11) | **Bekräftat** | Förklara skalbytet med enklare ord vid själva bytet; en knapp "Tillbaka till idag" eller "Början"; skriv "25 år/s" | V | ja |
| U-05 | **Dela går inte att hitta på en liten telefon, och ger ingen synlig bekräftelse.** (a) I Meny ligger Dela under skärmkanten (knappens överkant 694 av 664 px). (b) Efter tryck stängs menyn och "Länken är kopierad" syns bara som uppläsningsstatus och som text på en knapp i den stängda menyn | Maria (gav upp, steg 38–40), Johan (steg 12). **Uppmätt**: se [skärmbilden](persona-pilot-2026-12-11/bild/dela-efter-tryck-iphone.png) | **Bekräftat, uppmätt** | Flytta Dela högre upp i Meny eller lägg en Dela-knapp på korten; visa "Länken är kopierad" som en synlig rad (samma mönster som felraden #1324) | V | ja (placering) |
| U-06 | **Visste du?-kortet täcker globen vid start på en liten telefon**, och en mörk platta ligger över globen. Johan på iPad: kortet täcker halva globen | Maria (steg 0, 1), Johan (steg 0); även första omgången. Uppmätt: fri glob 38 % vid start på iPhone (31 % med kortet utfällt, 48 % på iPad). **Obs:** den mörka plattan kan vara ett ritartefakt i emulerad grafik | **Bekräftat** (täckningen); plattan ska provas på riktig telefon | Låt kortet starta litet på alla storlekar. [05](../produkt/05-ux-oversikt.md) (#1867) säger att det ska göra det, och de här körningarna visar det öppet | V | ja |
| U-07 | **Samtidigt-listan är svår att läsa**: litet rullfönster (1–2 poster), den öppnas på Europa så att pyramiderna (Afrika) inte syns, och regionsiffrorna summerar inte till siffran på knappen | Maria (steg 14–17), Nora (steg 3, 5); även första omgången | **Bekräftat** | Högre lista; "Alla" som första flik; en rad som förklarar att siffran på knappen och flikarna räknar olika | V | ja |
| U-08 | **11 px-text i Lager** (`view-chip-desc` och rubriken) på iPad och dator | Instrumentet. Samma fynd som N2 i [releasegranskningen 2026-12-06](2026-12-06-release-6-7-0.md), alltså **inte rättat** | **Uppmätt** (upprepat) | 12 px | Ö | nej |
| U-09 | **Lärarvägen går via Mer › För lärare**, och Turer saknar årskurs och tid. Johan gick först fel | Johan (steg 1–6), även första omgången. Samma persona två gånger | **Hypotes** (stark) | Märk lektionsturer i Turer med årskurs och tid, eller lägg "För lärare" som egen knapp | V | ja |
| U-10 | **Tom rubrik "För skolan" i Mer-menyn i lektionsläge** och Dela under "Hjälp projektet" | Johan (steg 11) | **Hypotes** | Dölj tomma rubriker | Ö | nej |
| U-11 | **Texten "…en tiondel ≈ 71 år" överlappar "Dra här för att byta år"** längst ned | Maria (steg 7); syns också i startbilden på dator | **Hypotes** | Flytta tipset | Ö | nej |
| U-12 | **Små ytor i mobil (uppmätt):** kartans klungor 28×28 px, Stäng i faktaruta 30×30 px, filterchips i Sök och följ 38–40 px, inställningarnas kryssrutor 16×16 px (etiketten kan vara större) | Instrumentet (iPhone, 44 px-gränsen) | **Uppmätt** | Osynlig träffyta på 44 px | Ö | nej |

**Inte fynd:** utskriften (M3), och Marias missade "Stäng" och "−100" (M2, hennes egna tryckfel i en för stor bild).

## 4. Det som fungerar bra (behåll)

- **Turerna, särskilt krigsturen** ("det bästa på sidan", Maria: 15 steg i rad utan problem, kartan följer med, "Det här vet vi från källorna"). Johan: lektionsläget (dolda menyer, band, stegräknare, "Lämna lektionen" går snabbt).
- **Introduktionens förklaring av samtidighet** (Nintendo och Eiffeltornet 1889): Nora och Maria förstod idén först där.
- **Öppenheten om källor** ger förtroende hos både Maria och Johan ("två källor stämmer", antal källor, öppen osäkerhetsnot, källregistret).
- **"För lärare"-panelen** ("Ingen inloggning och inga elevkonton", årskurs och tid per lektion).
- Samtidigt-panelens egen förklaring av skillnaden mellan det som pågår och det som ligger nära i tid.

## 5. Kollisionskartan (lager A)

Mätt på 18 lägen (iPhone), 19 (iPad) och 19 (dator) med [kollisionskarta.mjs](../../tools/anvandartest/kollisionskarta.mjs). Hela tabellen: [kollisionskarta.md](persona-pilot-2026-12-11/kollisionskarta.md).

- **0 konsolfel och 0 horisontell scroll** i alla 56 mätta lägen. "Mer" saknas i mobil (innehållet ligger direkt i Meny), så det läget är inte mätt där.
- **Andel av ytan där man når globen** på iPhone: 38 % vid start, **5–8 % så fort Samtidigt, Sök och följ, Lager, Turer, Hjälp eller För lärare är öppna**, 0 % i Källor och introduktionen (helskärm, avsiktligt). iPad: 13–73 %. Dator: 44–81 %.
- På iPhone ligger Samtidigt-, Sök- och Lager-menyn **ovanpå Visste du?-kortet, som ligger kvar under** (överlapp 80 000 px² i Sök och följ). Det är värt att titta på i skärmbilderna innan det kallas fel.
- Se U-08 och U-12 för mätta text- och träffytefynd.

## 6. Ändringar gjorda i verktygen efter piloten

Skärmbilder i skärmens pixlar; mätsignaturen med flikval; räkning av utskrift och urklipp; `kor-persona.sh` som kör en persona blint utanför repot. Kvar att göra: `tryckpa` ska hitta en knapp med bindestreck i texten (Johan, steg 3), och drag på pekskärm bör provas mot globens egna gester.

## 7. Port: ska hela omgången köras?

**Rekommendation: ja**, i två vågor.

1. **Personakorten.** Pilotens tre kort (Maria, Nora, Johan) fungerade. Resten av personorna i förstudiens avsnitt 4 skriver jag innan våg 1, och de bär dina antaganden, så du godkänner dem först.
2. **Våg 1 (8 körningar):** P3 Ida, P4 Elias, P5 Sofia, P6b Ove, P6c Tuva, P8a tangentbord, P10a tyska, P12a rastlös klickare på mobil. Efter den avgör vi om våg 2 (resten, ca 18) behövs eller om bara nya fynd ska följas upp.
3. **Tak:** förslag 5 miljoner tokens för hela omgången, så stannar jag och rapporterar.
4. **Riktig telefon:** U-06 (den mörka plattan) och U-05 (Dela under skärmkanten) går att bekräfta på ett par minuter på en riktig iPhone. Se tiominuterslistan i förstudiens avsnitt 13.
