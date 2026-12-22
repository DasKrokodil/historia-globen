> Kopia av rollrapporten från designgranskningen 2026-12-20, oförändrad utom bildlänkarna. De skärmbilder som valdes till huvudrapporten är länkade till grenen `skarmbilder` (https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/). Övriga filnamn och sökvägar under `/tmp/` fanns bara i granskningens arbetsmapp och är inte publicerade. Huvudrapport: [../2026-12-20-designgranskning.md](../2026-12-20-designgranskning.md).

# Grafisk designer (GD) – designgranskning av Historia-globen, 2026-12-20

Granskat i Chromium via Playwright på 1280×800 och 400×860 (ingen horisontell scroll på 400 px, scrollWidth = 400). Skärmbilder: `bilder/GD/`. Allt nedan är sett i webbläsaren eller avläst ur CSS/computed style. Ej sett: Dagens fråga och quiz (hittade inte ingången), projektorstorlek (1920×1080 och uppåt), utskrift, regionvyn på globen.

## 1. Helhetsintryck
- Grundstilen håller: pergament på djupblått hav, mässing som accent, årtalet i IM Fell som hjälte. Första bilden ([`01-start-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-01-start-d.webp)) säger "observatorium" tydligt, och lektionsläget (`31-lektion-d.png`) har riktig dramatik.
- Gruppmärkningen i knappraden (VY / STIL / UTFORSKA som små mässingsetiketter på ramen) är elegant och redaktionell.
- Skaver mest: formspråket är inte enhetligt. Sidopanelerna har sju olika bredder, två olika ytfärger (pergament/mörk) och tre rubrikstilar.
- Storleksskalan är för kompakt: nästan all hjälptext är 12 px mono, hierarkin mellan 12, 12,5, 13 och 14 px är knappt märkbar, och det är tunt för klassrumsprojektor.
- Brandet är svagt: "Historia-globen" står i 17 px dämpad grå och ser ut som en bildtext, inte som ett namn.
- Kartgrafiken i tät lägen (1914, 1939) tappar läsbarhet: klustermarkörer staplas, flaggor och rikesnamn krockar, och de pastellfärgade riken drar bort känslan av mörkt observatorium.
- Första bilden har många kanter (ramade grupper, pill-knappar, kort, kantlöst citatfält) men ögat leds inte; "Visste du?"-kortet och globen konkurrerar.

## 2. Fynd

**GD-01 – Årtalets siffror i IM Fell läses som bokstäver**
- Yta/bredd: årtalshuvudet, dator och mobil. Bilder: [`01-start-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-01-start-d.webp), [`24-forhistoria-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-24-forhistoria-d.webp), `31-lektion-d.png`, `33-1914-m.png`.
- Sett: 76 px IM Fell visar siffran 1 som romerskt "I", 0 som litet "o" och 3/4/9 med nedhäng (`3001` blir "3OOI", `1940` får ett litet "o" bredvid nedhängande 4:an). På mobil krymper det till cirka 24 px och blir en liten dekor, inte hjälten.
- Varför: årtalet är sidans viktigaste data. Barn i åk 4–6 kan läsa "I325" som bokstäver, och radens höjd hoppar mellan olika årtal.
- Förslag: behåll IM Fell för århundradet och prefix men sätt själva årtalet med `font-variant-numeric: lining-nums` om fonten har det, annars med IBM Plex Mono 500 i 56 px/`--parchment`, eller Fell med fast `letter-spacing: .02em` och `font-feature-settings: "lnum"`. Mobil: höj från cirka 24 px till `clamp(34px, 9vw, 44px)`. Testa på 1325, 1940, 3001 f.Kr.
- Allvar 3 · Kostnad liten · Beslut: ja (utseende på sidans signatur)

**GD-02 – Sidopanelerna saknar gemensamt formspråk**
- Yta/bredd: dator, alla högerpaneler. Bilder: [`04-samtidigt-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-04-samtidigt-d.webp), `05-teman-d.png`, `06-sok-d.png`, `07-turer-d.png`, `08-lager-d.png`, `26-hjalp-d.png`, `28-install-d.png`.
- Sett: vänsterkanten ligger på x≈864 (Samtidigt), 870 (Teman), 862 (Sök), 890 (Turer), 790 (Lager), 924 (Hjälp), 884 (Inställningar). Samtidigt är ett pergamentkort med dubbel röd/mässingsram, de andra mörka. Rubriker: Fell 21 px (Samtidigt, Hjälp, Inställningar), mono versaler i mässing (Teman, Sök, Turer, Lager). Krysset ligger på olika höjd (y=213, 207, 207, 207, 206).
- Varför: varje meny känns som en ny app; ögat får inte lära sig var rubrik, kryss och innehåll finns. Panelbredden hoppar medan man växlar mellan Teman och Lager.
- Förslag: en gemensam panelmall: bredd 400 px (`--panel-w`, finns redan), `top: 180px`, `border-radius: var(--r)` (10 px), `border: 1px solid var(--line)`, `background: var(--night-2)`, rubrik Fell 22 px/1.2 i `--parchment` plus en mono-etikett 12 px i `--brass` vid behov, kryss 36×36 px i övre höger. Håll Samtidigt-panelen pergament bara om den ska vara avsiktligt "kartblad", annars mörk.
- Allvar 3 · Kostnad medel · Beslut: ja

**GD-03 – Atmosfärens glöd är klippt med en rak lodlinje**
- Yta/bredd: dator, startläge och flera lägen. Bilder: [`01-start-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-01-start-d.webp), [`39-glod-klippt-zoom.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-39-glod-klippt-zoom.webp), `09-jamfor-d.png`.
- Sett: blå glöd runt klotet slutar tvärt vid x≈393 på vänstersidan (en ren vertikal kant från cirka y=270 till 640). I `03-detalj-d.png` är glöden rund. Klotet självt är runt; det är glödskalet (BackSide-sfären i `js/globe.js`, rad ~145) som skärs, troligen av kameravinkel/clipping vid `setViewOffset`.
- Varför: det är första bilden. En klippt glöd ser ut som ett renderingsfel och förstör den mjuka observatoriekänslan.
- Förslag: öka skalets radie och `far`-planet, eller lägg glöden som en CSS `radial-gradient` bakom canvasen (`rgba(40,90,150,.35)` → transparent vid 1.12× radien). Kontrollera även att `near/far` täcker skalet när `viewShiftPx` är satt.
- Allvar 3 · Kostnad liten · Beslut: nej

**GD-04 – Typografiskalan är för tät och för liten, särskilt för projektor**
- Yta/bredd: dator och mobil, nästan alla ytor.
- Sett (computed style, startläge): 12 px är den vanligaste storleken (mono: Dagens citat, kategoritexter, reglage, "Visste du?"-etikett, "1 av 4", "Källkontrollerad"; sans: Dölj, Läs mer, Före 3000 f.Kr., chips). Ytterligare 12,5/13/14 px. Brödtext i detaljvyn 15–19 px. Hjälptexten i Lager/Inställningar är mono 12 px dämpad.
- Varför: skillnaden 12 → 12,5 → 13 → 14 px skapar ingen hierarki, bara brus. På projektor och för åk 4 är 12 px mono med dämpad färg svårläst. CSS:en har cirka 25 olika px-storlekar.
- Förslag: en skala med fem steg: 12 px (bara versaletiketter med `letter-spacing:.08em`), 14 px (kontroller och metadata), 16 px (brödtext/kortrubriker i sans), 20 px (Fell, kortrubriker), 28 px (Fell, panelrubriker); årtal separat. Höj all löpande hjälptext från 12 till 14 px och byt mono-brödtext (t.ex. inställningarnas förklaringar i `28-install-d.png`) till Instrument Sans 14 px/1.5 i `--parchment-dim`. Lägg storlekarna som `--fs-1…--fs-5` i `:root`. I lektionsläget: `font-size: clamp(16px, 1.4vw, 22px)` för kortets text.
- Allvar 3 · Kostnad medel · Beslut: ja

**GD-05 – Varumärket och sidhuvudet är för tyst; "Dagens citat" tar bästa platsen**
- Yta/bredd: dator och mobil. Bilder: [`01-start-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-01-start-d.webp), `01-start-m.png`.
- Sett: "Historia-globen" 17 px Fell i `--parchment-dim`, undertexten 13 px grå. Under årtalet ligger en rad "DAGENS CITAT · 1893 ▾ ×" i mono 12 px, med eget kryss, i samma ruta som årtalet. På mobil ligger raden direkt under 1325 och drar 40 px av prime höjd ovanför klotet.
- Varför: den enda text som ska fastna (namn, löfte) är dämpad, medan en sekundär funktion (citat från 1893, ej kopplat till 1325) får första raden. Citatets "1893" krockar dessutom visuellt med årtalet 1325 – två årtal i samma ruta.
- Förslag: höj namnet till 22 px i `--parchment` med `letter-spacing:.01em` och lägg undertexten i 14 px; flytta Dagens citat till Mer-menyn (finns redan där, `btn-quote`) eller visa det som liten notis först vid första besöket; behåll annars bara en mässingsprick/ikon. Ta bort dubbelkrysset.
- Allvar 3 · Kostnad liten · Beslut: ja

**GD-06 – Årtalsrutan dubblerar sig själv i mono-underraden**
- Yta/bredd: dator. Bilder: [`24-forhistoria-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-24-forhistoria-d.webp).
- Sett: stort "3001 f.Kr." (Fell, 76 px + kursiv f.Kr.) med raden "3001 F.KR." (mono 12 px) precis under. Vid 1325 säger raden "1300-TALET", vilket är nyttigt, men före 3000 f.Kr. upprepar den bara siffran.
- Varför: dubbelt innehåll utan nytt värde, och versalerna "F.KR." ser ut som ett fel.
- Förslag: visa raden bara när den tillför något ("1300-talet", "Bronsåldern", "Yngre stenåldern") och i så fall med epokens namn; annars dölj. Skriv "f.Kr." med gemener i mono också.
- Allvar 1 · Kostnad liten · Beslut: nej

**GD-07 – Klustermarkörer staplas och blir en klump vid klotets kant**
- Yta/bredd: dator, 1914 och lektion. Bilder: [`38-1914-limb-zoom.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-38-1914-limb-zoom.webp), `37-lektion-kluster-zoom.png`, [`20-1914-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-20-1914-d.webp).
- Sett: siffrorna 4, 10, 11, 2, 15, 6, 7, 6 ligger tätt och delvis över varandra längs Europas kant (limb). Segmenterade ringar (kategorifärger i rosa, grönt, blått, orange) bildar en flerfärgad klump. Flaggor och lagerprickar sticker fram bakom. Vid 1939 ligger siffror ovanpå rikesnamn ("Kungariket Italien" med markör över).
- Varför: det är kartans kärna, och just i populära årtal (krig) blir den oläslig. Ringfärger i många toner delar ingen tydlig kodning med räknaren.
- Förslag: öka klustergrid vid klotets kant (kollisionsavstånd 36 px → 44 px) och minska markörens diameter nära limb med `cos`-vikt; ge ringen en enda `--brass` ytterring plus de små kategorisegmenten som 3 px tunnare inre ring; `paint-order: stroke` med 3 px `--medal` kontur runt siffran. Rikesnamn: dölj dem under en markör (z-ordning) eller flytta etiketten 12 px.
- Allvar 3 · Kostnad medel · Beslut: ja

**GD-08 – Riklagrets pastellpalett bryter observatoriekänslan**
- Yta/bredd: dator och mobil, Makt och gränser. Bilder: [`20-1914-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-20-1914-d.webp), `31-lektion-d.png`, `32-lektion2-d.png`.
- Sett: rosa, laxorange, grönt, lila och blått fyller länder med hög mättnad och stora orange "värmeglöd" (Europa vid 1939 lyser orange/röd). Det går mot den dämpade mässing/pergament-paletten på startvyn.
- Varför: glödfläckarna ser ut som en heatmap och döljer kartan under; mättnaden konkurrerar med markörer och etiketter. Läsbarheten (kontrast text mot land) varierar mycket.
- Förslag: sänk rikesfyllningens opacitet till cirka 0,45 och mättnad ~-25 %, begränsa till en palett om 6–7 toner som harmoniserar med `--land`/`--brass`; minska glödradien (värmefläckarna) till cirka 60 % och lägg till `mix-blend-mode: soft-light` så att kustlinjen syns. Kantlinjer i `--parchment` 1 px med 0,5 alfa.
- Allvar 2 · Kostnad medel · Beslut: ja **[större]**

**GD-09 – Kartetiketter: rotade kursiva rikesnamn och hovringsetiketter är svårlästa**
- Yta/bredd: dator, 1914 och lektion. Bilder: `37-lektion-kluster-zoom.png`, [`20-1914-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-20-1914-d.webp).
- Sett: rikesnamn i kursiv Fell med vitt/ljust och mörk kontur, böjda längs kartan ("Kungariket Rumänien", "Kungariket Irak"), ofta i 12–14 px och ibland vända uppochned. Händelseetiketter är mörka pill med 12 px Instrument Sans italic och en 6 px färgprick.
- Varför: i tät kartyta flyter etiketter ihop med land; kursiv liten text med kontur har lågt eget kontrastomfång. Lutande text är svår för unga läsare.
- Förslag: rikesnamn i versaler/`small-caps` Fell 13 px med `letter-spacing:.06em` och 2 px mörk halo (`paint-order: stroke`); håll dem horisontella under 40° lutning. Händelseetiketter: 13 px, ej kursiv, `background: rgba(11,18,25,.88)`, 1 px `--control-line`.
- Allvar 2 · Kostnad medel · Beslut: ja

**GD-10 – "Visste du?"-kortet är för tungt och för likt ett annat kort**
- Yta/bredd: dator och mobil. Bilder: [`01-start-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-01-start-d.webp), `11-visste-m.png`, `01-start-m.png`.
- Sett: på dator ett 380×335 px pergamentkort längst ned till vänster med tre bildfält som drar ihop rubrik, mono-etikett i versaler ("VISSTE DU? · NÄRA I TID: CIRKA 1 ÅR ISÄR", två rader), "1 AV 4", Dölj-knapp, Fell-text 19 px och tre chips där den tredje beskärs. Mobil: ett pergamentark som tar halva höjden (`11-visste-m.png`).
- Varför: etiketten i mono-versaler är lång och bryts; bilderna har både rubrik, Läs mer-knapp och i ett fall stämpeln ILLUSTRATION – tre lager ovanpå små 125 px bilder. Det är sidans enda ljusa föremål och drar ögat från globen och från tidslinjen.
- Förslag: kortare etikett ("Visste du? · 1 av 4", undertexten flyttas till en mono-rad i `--ff-ink-soft`); en Läs mer-knapp per kort i stället för tre; ta bort bildernas rubrikstämpel eller ta bort chipsen (inte båda). Sätt min-höjd så att det tredje chipet inte skärs (se bortklippt "Tenochtitlan" i alla dator-bilder).
- Allvar 2 · Kostnad medel · Beslut: ja

**GD-11 – Dominansen: många knappstilar och en trång högerövre kontrollyta**
- Yta/bredd: dator. Bilder: [`01-start-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-01-start-d.webp), `10-mer-d.png`.
- Sett: sex olika knappar: pill med ram (Glob, Teman), fylld mässing (aktiv), mono-pill (SV, ±1), runda kryss, "Bjud på en kaffe ↗" med större ram, fylld stor mässingsknapp (3000 f.Kr.–i dag) och en annan tom pill (Före 3000 f.Kr.). Tre grupper med ram i övre högra hörnet (VY, STIL, UTFORSKA) plus Mer och Kaffe, 4 nivåer av ram: grupp, pill, aktiv, hover.
- Varför: aktiv/passiv status skiljs på fylld/tom men "Före 3000 f.Kr." (tom) och "3000 f.Kr.–i dag" (fylld, aktiv?) ser ut som motsatta tillstånd fast de är navigering. Kaffeknappen har samma tyngd som sidans huvudkontroller.
- Förslag: tre knapptyper: primär (fylld `--brass`, mörk text), sekundär (1 px `--control-line`, transparent) och tertiär (text + chevron). Kaffeknappen: tertiär, flytta till Mer-menyn eller sidfot, ingen ram. Nivåknappen "3000 f.Kr.–i dag": sekundär med brass-ram, inte fylld.
- Allvar 2 · Kostnad liten · Beslut: ja

**GD-12 – Kontrollerna täcker kartinnehåll i datorvyn**
- Yta/bredd: dator. Bilder: [`20-1914-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-20-1914-d.webp), `31-lektion-d.png`.
- Sett: vid 1914 ligger Europas klustermarkörer (4, 10, 11, 15) rakt under grupperna "UTFORSKA"; klotet är centrerat men innehållet hamnar bakom knapparna. I lektionsläget överlappas ramen "UTFORSKA" av en markör (`31-lektion-d.png`, x≈1030,y≈57).
- Varför: markörer under knappramen är inte klickbara och ser ut som fel.
- Förslag: flytta klotets mitt cirka 40 px nedåt och vänster när flera markörer ligger i de övre 160 px, eller ge kontrollgruppen `background: rgba(11,18,25,.86)` med `backdrop-filter: blur(6px)` så att markörerna syns som skuggor bakom. Alternativt reservera en 120 px hög kartfri remsa.
- Allvar 2 · Kostnad medel · Beslut: nej

**GD-13 – Kortet och panelen har olika ytor och tre olika ramar (pergament/rödbrun/mässing)**
- Yta/bredd: dator och mobil. Bilder: `03-detalj-d.png`, `12-detalj-m.png`, [`04-samtidigt-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-04-samtidigt-d.webp), `13-samtidigt-m.png`.
- Sett: faktarutan är pergament med dubbel ram (röd 1 px + mässing 2 px), "M" som initial i röd, plats och kategori i röd mono. Samtidigt-panelen har samma dubbla ram men rubriker i rött; övriga paneler (Teman, Sök) är mörka med enkel `--line`. "Källor och osäkerhet" är i rött fet text, 13 px, och ser ut som en varning snarare än en folding.
- Varför: rött betyder fara i resten av gränssnittet (`--danger`). Det är dessutom den mest textrika delen av detaljvyn och drar därför ögat till metadata, inte till historien.
- Förslag: byt det röda (`--rubric: #9c2a1e`) för initial och etiketter till `--ff-ink-soft`/`--brass-deep` på pergament, behåll rött bara för initialen. "Källor och osäkerhet" i `--ff-ink-soft` 13 px 500 med chevron, ej fet. Bilden i detaljvyn (cirka 580 px bred) kan få en 1 px innerram `rgba(34,25,12,.4)`.
- Allvar 2 · Kostnad liten · Beslut: ja

**GD-14 – Detaljvyns text och knappar klipps i nederkanten**
- Yta/bredd: dator 1280×800. Bild: `03-detalj-d.png`.
- Sett: kortet slutar vid y≈665 men under mässingsramen syns en halv textrad ("Rapportera faktafel", klippt) som sticker ut under kortets underkant, vid y≈662–668.
- Varför: ser ut som ett överflöd/renderingsfel.
- Förslag: lägg `padding-bottom: 12px` på kortet och `overflow: hidden` på den yttre ramen, eller fäst "Rapportera faktafel" i en sticky fotrad med `background: var(--vellum)`.
- Allvar 2 · Kostnad liten · Beslut: nej

**GD-15 – Tidslinjen: små diamanter, tät klump och svag skala**
- Yta/bredd: dator och mobil. Bilder: [`01-start-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-01-start-d.webp), `01-start-m.png`, [`24-forhistoria-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-24-forhistoria-d.webp).
- Sett: diamanterna är cirka 12 px och klumpar ihop sig (t.ex. 2–3 ihop vid x≈60–75, 560–610); axeltexten är mono 12 px i `--parchment-dim` och står 8 px över skärmkanten; på mobil är diamanterna så täta att de blir ett vitt band med snirkliga ändar. Brasstexten "På en tidslinje på en meter…" i fet mono ligger nära skärmbotten och på samma rad som skalan.
- Varför: tidslinjen är huvudkontrollen. Diamanter och glidare skiljer sig för lite, och dämpad text på mörk botten når bara cirka 7,5:1 men i 12 px.
- Förslag: skalan 13 px mono i `--parchment` (0,8 opacitet), 16 px mellanrum; klumpad täthet som en ljusare "histogramremsa" (höjd 8 px, `--brass` 0.25–0.7 alfa) i stället för enskilda diamanter över ≥3 stycken; handtaget 16×26 px med `--brass-light`; flytta förklaringsraden till 14 px över skalan.
- Allvar 2 · Kostnad medel · Beslut: ja

**GD-16 – Lektionsläget: tonad uppspelning och svag hierarki på projektor**
- Yta/bredd: dator. Bilder: `31-lektion-d.png`, `32-lektion2-d.png`, `36-lektion-m.png`.
- Sett: kortet är 380 px bredd med text 15 px; steg- och kapitelrader i mono 12 px; tidsknapparna och årtalen på skalan nedtonade till nästan osynliga (12 px, `--control-line` 0,4 alfa); toppbanderollen i mono 13 px. Rubrik "Polen, 1 september 1939" i Fell 22 px är tydlig, men det är det enda.
- Varför: på en klassrumsprojektor (1280×720 eller 1920×1080 från 5 m) blir 12–15 px oläsligt, och nedtonade kontroller försvinner helt. På mobil tar toppbandet två rader (cirka 150 px) och korten täcker zoomknapparna (`36-lektion-m.png`).
- Förslag: `.app.lesson .tour-card { width: min(560px, 38vw); }` med text `clamp(17px, 1.5vw, 24px)`/1.55, rubrik `clamp(26px, 2.2vw, 34px)`; steg-etiketten 14 px; banderollen en rad med ellipsis och Lämna lektionen som primärknapp; tonade kontroller `opacity .6` inte `.35`. (Projektorstorlek ej testad av mig; värden är förslag.)
- Allvar 3 · Kostnad medel · Beslut: ja

**GD-17 – Meny på mobil är halvgenomskinlig och släpper igenom text**
- Yta/bredd: mobil 400. Bild: [`14-meny-m.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-14-meny-m.webp).
- Sett: Meny-ytan har så låg täckning att faktakortet bakom syns genom knappar ("Mansa Musa i K…", "VISSTE DU", brödtexten) och krockar med menyknapparnas text och ramar. Samtidigt-panelen (`13-samtidigt-m.png`) har samma problem i nederkanten där det underliggande kortets chips skymtar.
- Varför: dubbla texter försämrar läsbarheten och ser slarvigt ut.
- Förslag: `background: color-mix(in srgb, var(--night-2) 96%, transparent)` plus `backdrop-filter: blur(10px)`; stäng underliggande kort när meny/panel öppnas på smal skärm (hänger på ytregistret).
- Allvar 2 · Kostnad liten · Beslut: nej

**GD-18 – Radier, linjer och mikrotypografi: många små varianter**
- Yta/bredd: alla. Källa: `css/style.css`.
- Sett: `border-radius` används med 1, 2, 3, 4, 6, 8, 10, 16 px, 50 %, 999 px (cirka 45 st 8 px, 35 st 999 px, 29 st 6 px, 29 st 3 px). `letter-spacing` varierar mellan .02, .04, .05, .06, .08, .1 em. Kortradier är 10 px (kort), 8 px (knappkort), 16 px (arken) och 999 px (pillar).
- Varför: mikrovariationer ger en känsla av "nästan lika men inte" och försvårar framtida underhåll.
- Förslag: fyra radietokens: `--r-s: 6px` (chips, inputs), `--r: 10px` (kort, paneler), `--r-l: 16px` (ark), `--r-pill: 999px`; två etikettspärrningar: `.06em` (mono-versaler ≥12 px) och `.1em` (små kapitäler).
- Allvar 1 · Kostnad medel · Beslut: nej

**GD-19 – Upptäcktsvyn är det vackraste läget men får en kantig informationsruta**
- Yta/bredd: dator. Bild: `18-om-d.png`, `19-hjalp-d.png` (upptäcktsvy bakom).
- Sett: pergamentglob med kompassros och "Terra incognita" är sidans starkaste bild. Täckningsrutan uppe till vänster ("Täckning i nuvarande kartunderlag… 15 %") är mono 12 px, dämpad och klipps mitt i en rad ("inte ett mått på all mänsklig" avklippt); den hamnar tätt ovanför "Visste du?"-kortet utan luft.
- Varför: den bästa grafiken får den sämsta förklaringen, en klippt text i en mörk låda.
- Förslag: Sans 13 px/1.45, `max-height` borttaget eller scroll med fade; bredd 320 px; lägg 16 px luft ned till kortet; rubriken i Fell 17 px.
- Allvar 2 · Kostnad liten · Beslut: nej

**GD-20 – Jämför-läget: skiljelinjen går genom hela vyn**
- Yta/bredd: dator. Bild: `09-jamfor-d.png`.
- Sett: en 2 px mässingslinje från skärmens topp till botten går över knapparna längst upp, markörer och knoppen på 38 px sitter över Egypten. Klustermarkörer ritas över/under linjen. Skiljelinjen når även headerns knappar.
- Varför: linjen skär i UI-lagret och döljer knapparna; knoppen skymmer data.
- Förslag: begränsa linjen till klotets höjd (y 110–660) med mjuk 24 px fade i ändarna, knoppen 28 px med `--brass-light`-ring och skuggning, och placera knoppen vid klotets nedre kant istället för mitten.
- Allvar 1 · Kostnad liten · Beslut: ja

## 3. Topp 5
1. **GD-03 (klippt glöd)** – ett rent fel i sidans första bild, billigt att rätta.
2. **GD-02 (enhetliga paneler)** – största vinsten i upplevd kvalitet och underhåll; tokens finns redan.
3. **GD-04 (typografiskalan)** – höjer läsbarhet för barn och projektor med få regler.
4. **GD-01 (årtalssiffror)** – sidans signaturelement ska vara omedelbart läsbart; även mobilstorlek.
5. **GD-07/GD-08 (kluster och rikespalett)** – det som gör kartan läsbar i de mest populära epokerna (krig); GD-08 är **[större]**.

## 4. Utanför min roll
- UX: "Visste du? 4"-pillen på mobil ("Dra upp för mer") är otydlig, och tre klick krävs för att nå en tur som lektion (Turer → expandera → Starta som lektion).
- UX/tillgänglighet: Dagens fråga och quiz hittade jag inte i gränssnittet; krysset "×" i citatraden är cirka 18 px och ligger precis intill fältet.
- Innehåll: "Visste du?"-kortets etikett ("Nära i tid: cirka 1 år isär") är lång och abstrakt för åk 4.
- Teknik: panelerna ändrar bredd vid växling (`--panel-w` används inte genomgående); webbfonter laddas från Google Fonts, så offline/klassrum utan nät faller tillbaka på Georgia och system-sans (ej testat).
- Tillgänglighet: ej kontrastmätt på kategoriringar; jag mätte bara att små texter är 12 px.

## Fas 2: jämfört med användarna och benchmarken

Läst: fyndkatalogen (S-01..S-30, avsnitt D), huvudrapporten och benchmarken. Issuenumren #4177–#4186 känner jag inte en och en; jag anger i stället vilket av de tio besluten (D1–D10 i katalogen) som överlappar.

### 1. Bekräftat
- GD-05 (Dagens citat tar bästa platsen) ↔ S-02 (11 personor, irritation upp till 4; citatet före menyn i Tab-ordningen). Samma slutsats som beslut D2 (hopfällt). Benchmarken ger stöd: idé 5 (globen först, inget över den).
- GD-10 (Visste du?-kortet för tungt) ↔ S-16 (iPad: kortet och citatet täcker halva globen; uppmätt bara 29 % av globen fri). Jag såg det på dator och mobil, de på iPad. Stöd för D3.
- GD-04 (typskalan, 12 px) ↔ S-07 (uppmätt text under 12 px i tur-, krigs- och teckenytor) och S-08 (teckenraden). De har mätt det jag bara såg i computed style.
- GD-16 (lektionsläget på projektor) ↔ S-17 (p2-projektor: "ostadigt framför klass") och S-07 (projektor). D4 löser röran; min punkt om textstorlek ligger utöver den.
- GD-17 (genomskinliga menyer på mobil) ↔ S-30 (3 personor; Samtidigt-panelen och kortet syns igenom) och S-03/huvudrapportens "rutor över rutor".
- GD-12 (kontroller täcker markörer) ↔ S-15 (etiketter och kluster under menyknappar, årtal och tidsrad; uppmätt).
- GD-07 (kluster staplas) ↔ delvis S-06 (symboler och siffercirklar förstås inte, 11 personor) och S-21 (klusterringar 28×28 px). De ser begriplighet och träffyta, jag ser överlapp; samma ring.
- GD-15 (tidslinjens täta diamanter) ↔ S-21 (punkter 6×6 px, 119 st i p5).
- GD-09 (kartetiketter) ↔ S-14 (etiketter klipps vid kanten).
- GD-14 (halv textrad under faktarutan) ↔ S-14 i närheten (klippta bildtexter), men inte samma sak.

### 2. Bara jag såg
- GD-03 (klippt glöd vid x≈393): ingen annan nämner det. Jag står kvar vid det: skärmbilderna [`01-start-d.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-01-start-d.webp) och [`39-glod-klippt-zoom.png`](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-39-glod-klippt-zoom.webp) visar en rak kant, och den syns inte i `03-detalj-d.png`. Orsaken (kameran/frustum) är min gissning och ej verifierad.
- GD-01 (siffrorna i IM Fell): ingen användare nämner det. Bedömningen att barn läser "1" som "I" är min hypotes; ingen persona har testat det. Står kvar som designfynd, men sänker allvaret från 3 till 2 tills det testats.
- GD-02 (sju panelbredder, tre rubrikstilar): ingen annan har tagit det som helhet. Står kvar; siffrorna (x=790..924) är mätta av mig på 1280 px.
- GD-08 (rikespalettens mättnad och värmeglöd): bara jag. Det är en smakfråga mot ägarens stil; jag förordar en försiktig sänkning, inte omritning. Märkt [större] kvarstår.
- GD-13 (rött som varningsfärg i faktarutan), GD-18 (radietokens), GD-19 (klippt täckningsruta), GD-20 (jämförlinjen): bara jag, låg bevisnivå (en granskare). GD-20 stryker jag till allvar 1 och "kan vänta".
- Struket: i GD-15 skrev jag att dämpad text når "cirka 7,5:1". Det har jag inte mätt; påståendet stryks. GD-06 (dubbel årtalsrad före 3000 f.Kr.) är trivialt och bör hanteras bara om någon ändå rör årtalsrutan.

### 3. Användarnas idéer ur min roll
- **Beslut D2 + benchmark idé 5 (citatet hopfällt, globen först):** instämmer, men gå längre än "hopfälld rad". Ta bort citatraden ur årtalsrutan helt och lägg den som en liten mono-etikett med ikon under namnet, 12 px, som öppnas på tryck. Skälet: radens "1893" står bredvid årtalet 1325 och ser ut som ett andra årtal (GD-05).
- **D3 (Visste du? hopfällt på iPad):** instämmer. Gör hopfälld höjd lika på mobil och iPad (cirka 52 px, rubrik plus räknare) så att formspråket är detsamma; det är stilmässigt rent.
- **D4 (lektionen visar bara stegkortet):** instämmer starkt, och lägger till typstorlek för projektor: stegkortets text `clamp(17px, 1.5vw, 24px)`, rubrik `clamp(26px, 2.2vw, 34px)` (GD-16). Utan det blir kortet rent men fortfarande svårläst från klassrummets bakre rad.
- **D6 (en rad under titeln som säger vad sidan är):** instämmer, men sätt raden i 14 px Instrument Sans i `--parchment` (inte den dämpade 13 px-grå som undertexten har nu) och höj namnet till cirka 22 px (GD-05). Då får namn och löfte en hierarki utan ny ruta.
- **D8 (liten symbol i stället för stor "GRAFISK SYMBOL"-ruta):** instämmer. Behåll symbolen i kategorins färg men i 28 px bredvid rubriken, inte i en fylld ruta.
- **S-30 (täckande bakgrund på paneler, "visa före och efter"):** instämmer och gör det i samma arbete som GD-02: en panelmall med `background: color-mix(in srgb, var(--night-2) 96%, transparent)` plus `backdrop-filter: blur(10px)`.
- **S-07/S-08 (minst 12 px):** jag tycker att 12 px är för lågt som golv för löpande text; golvet 12 px bör gälla bara versaletiketter, annars 14 px (GD-04). Teckenraden: 12 px och 44 px träffyta håller jag med om, men raden bör flyttas upp ur skärmkanten (8 px luft finns inte idag).
- **S-15 (etiketter ska undvika sidhuvud och tidsrad):** instämmer; en kartfri marginal på cirka 120 px upptill är bättre än att flytta etiketter en och en (GD-12).
- **Benchmark idé 10 (Källor/Rapportera fel som fast rad i hörnet):** jag avråder: ett femte element i hörnen ökar tätheten. Hellre en tunn rad inuti faktarutan, som den redan har ("Rapportera faktafel"), och bättre luft där (GD-14).
- **Benchmark "visningsläge för projektor" (övriga idéer):** bra, men det är i praktiken GD-16 plus att dölja menygrupperna; jag föreslår det som ett lektionsläge med större typ, inte ett nytt läge.
- **Benchmark idé 4 (rikets storlek som kurva) och idé 3 (stapel mellan gissning och facit):** har jag inte designat. Kurvan bör ritas i mässing på `--night-2` med samma 1 px-linjer som tidslinjen, så att den hör till samma formspråk.

### 4. Rekommendation till DasKrokodil (rangordnad)
1. **Gör en gemensam panelmall och täckande bakgrund** (GD-02 + GD-17 ↔ S-30). En bredd (400 px), en rubrikstil (Fell 22 px), ett kryss, täckande yta. Varför: störst intryck av kvalitet, löser läsbarhetsfyndet S-30 och gör senare paneler billiga. Kostnad: medel. Överlappar inget av de tio besluten.
2. **Rätta den klippta glöden runt klotet** (GD-03). Varför: första bilden, ett uppenbart fel som ingen annan rapporterat. Kostnad: liten. Ingen överlapp.
3. **Typskala med golv 14 px för löpande text och större lektionstext** (GD-04 + GD-16 ↔ S-07, S-08). Varför: användarna har mätt liten text, projektorn och klassrummet är en huvudmålgrupp. Kostnad: medel. Överlappar delvis D4 (lektionsläget) men D4 ändrar inte storlekar.
4. **Genomför D2, D3 och D6 med den hierarki jag föreslår** (namn 22 px, löfteraden 14 px, citatet som liten etikett, hopfälld Visste du? på iPad) (GD-05, GD-10 ↔ S-02, S-16, S-22). Varför: användarna är eniga och det frigör globen vid första bilden. Kostnad: liten. Överlappar D2, D3 och D6 direkt.
5. **Kartfri marginal och bättre klusterlayout** (GD-12 + GD-07 ↔ S-15, S-21, S-06). Varför: markörer under knappar går inte att trycka, och klumpar vid klotets kant är oläsliga i krigsepoker. Kostnad: medel. Ingen överlapp. (Rikespalettens sänkning, GD-08, vore nästa steg men kräver ditt ja eftersom det rör stilen.)
