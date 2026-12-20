# Designgranskning av Historia-globen (2026-12-20)

Datum: 2026-12-20. Fyra designroller granskade sidan, först blint och sedan med användargranskningen och benchmarken bredvid sig. Rollrapporterna ligger oförändrade i [designgranskning-2026-12-20/](designgranskning-2026-12-20/). Skärmbilderna ligger på grenen `skarmbilder`, i mappen `designgranskning-2026-12-20/`.

Underlag som jämförs: [fyndkatalogen](2026-12-20-persona-test-fyndkatalog.md) (S-01 till S-30 och besluten D1–D10), [huvudrapporten från användargranskningen](2026-12-20-stor-anvandargranskning.md) och [benchmarken](../granskningar/2026-12-20-benchmark-globar-tidslinjer-spel.md) (topp 10 idéer).

## Metoden

- **Fyra roller:** grafisk designer (GD), interaktionsdesigner (ID), tillgänglighet (TG) och mobil- och surfplattedesigner (MD).
- **Blind fas:** varje roll körde sidan i Chromium (Playwright) på minst dator 1280×800 och mobil 400×860. MD körde dessutom iPhone SE, iPhone 14 Pro (också liggande) och iPad (stående och liggande). TG körde 1920×1080, zoom 200 % och 400 % och reducerad rörelse. I den här fasen fick ingen läsa användargranskningen, benchmarken eller issuena.
- **Fas 2:** därefter läste varje roll fyndkatalogen och benchmarken. De skrev ner vad som bekräftades, vad bara de själva såg (och strök det som inte höll) och hur de skulle utforma användarnas idéer.
- **Testad version:** granskarna körde `main` b7fd2a937. Den hade redan #4177, #4178, #4179, #4180, #4182, #4183, #4184 och #4186. Användargranskningen körde den äldre 8cfe675. Det som har kommit till `main` efter granskningen är bara #4198 (del av #4181) och nya bilder. Därför är nästan inget av fynden nedan löst sedan granskningen. Varje punkt är kontrollerad mot koden på `origin/main` (6c257f73f).
- **Allvar och kostnad** är granskarnas egna bedömningar. Allvar går från 1 till 4. Kostnaden följer fyndkatalogens skala: liten, medel och stor.

## Sammanfattning för DasKrokodil

1. Grundstilen håller. Alla fyra vill behålla observatoriet, pergamentet och mässingen. Förslagen gäller förfining, inte ett nytt tema.
2. Samtidigt är fortfarande otydlig efter #4177. Knappen öppnar panelen, men markörerna kan inte stängas av med den, och på mobil täcker panelen 60 % av skärmen.
3. På mobil ligger ark, menyer och paneler ovanpå varandra och genomskinliga. Det är det fel som flest roller har sett (ID, GD och MD, och S-30 och S-09 hos användarna).
4. Liggande telefon är den svagaste ytan. I en tur når man inte Nästa, och globen syns på 11–13 % av skärmen.
5. Text och kontrast räcker inte på projektor. Gränssnittet skalas bara upp i lektionskortet, och årsskalan dimmas till 1,9:1 under en tur.
6. Två billiga fel har bara designgranskarna sett: fokusringen syns inte på Visste du?-kortet (1,5:1), och glöden runt klotet är klippt rakt av.
7. Tre av rollerna säger nej till benchmarkens idé 10 (en fast rad i hörnet för Källor och Rapportera fel). De föreslår en rad i faktarutans fot i stället.
8. Det som återstår av #4181 (en ring på kartan och "Sluta följa") hänger ihop med en större fråga: utgångarna ur alla lägen heter olika saker.
9. Rekommendationen nedan har tio punkter. Punkterna 1–3 ger mest för minst. Tio ja/nej-frågor till dig står sist.

## Bekräftat från flera håll

Här står de fynd som både designgranskarna och användarna eller benchmarken har sett. "Flera roller" betyder att minst två designroller såg samma sak.

| Tema | Designfynd | Användare och benchmark | Flera roller |
|---|---|---|---|
| Samtidigt: "av", tomt läge, oklar modell | ID-01, ID-02, MD-11, MD-05 | S-01 (12 personor), S-05 | ja |
| Förvald region i Samtidigt ser ut som ett filter | ID-09, TG-13 | S-05 | ja |
| Dagens citat tar bästa platsen | GD-05, ID-07, MD-09 | S-02 (11 personor), benchmark idé 5 | ja |
| Visste du?-kortet är tungt och dubblerar ingångar | GD-10, ID-19 | S-16, S-18, S-14 | ja |
| Genomskinliga ytor och ark på varandra (mobil) | GD-17, MD-07, ID-04, MD-06 | S-30, S-09, S-12 | ja |
| Mobilmenyn klipps utan att man ser att den går att rulla | TG-09, MD-06, ID-17 | S-09 | ja |
| Liten text och svag hierarki, särskilt på projektor | GD-04, GD-16, TG-02, TG-14, MD-18 | S-07, S-08, S-17 | ja |
| Pekytor under 44 px | TG-05, MD-10, MD-12 | S-21 | ja |
| Tidslinjens romber klumpar ihop sig | GD-15, MD-12, ID-12 | S-21, S-08 | ja |
| Markörer och etiketter hamnar under knappar och sidhuvud | GD-12, MD-08 | S-15 | ja |
| Klustren är oläsliga vid klotets kant | GD-07 | S-06, S-21 | nej |
| Kartetiketter | GD-09 | S-14 | nej |
| Liggande telefon: tur, detaljark, paneler | MD-01, MD-02, MD-03, MD-04 | S-04, S-23 | nej (bara MD testade liggande) |
| Utgångar och "hem" | ID-05, MD-20, TG-04 | S-11, S-24 ("fem olika knappar tar en ut"), U-26 | ja |
| Ingen introduktion, Hjälpen saknar delar | ID-03 | S-22, S-29 | nej |
| Turlistan: raden fälls ut och de två knapparna förklaras inte | ID-10 | S-19, benchmark idé 6 | nej |
| Uppspelning och Spela i Följ | ID-13 | S-10, S-24 | nej |
| Tangentbordets ordning, Esc och fokus | TG-04, TG-11, TG-16 | S-02 (citatet före menyerna), U-26, p8a | nej |
| Skärmläsarens struktur (cirka 75 Visste du?-knappar, lång canvasetikett) | TG-10 | p8b (simulering), U-25 | nej |
| Platt vy: zoomknapparna och Affisch | MD-14 | "Utanför topp 30" (p12, p13) | nej |
| Sök: mycket filter före resultaten | ID-15 | S-25 (delvis) | nej |

## Det som bara designgranskarna såg

Fynden står kvar efter granskarnas egen genomgång i fas 2. Det som de själva strök står inte med.

- **TG-01 Fokusringen syns inte på Visste du?-kortet.** Mässing på pergament ger cirka 1,5:1, och kravet är 3:1. Allvar 4. Personan p8a testade tangentbordet bara på mörka ytor. Bild: [tg-fokus-kort](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/tg-fokus-kort.webp).
- **TG-03 Årsskalan dimmas till 1,9:1 under tur och lektion,** alltså just när eleverna behöver den. Bild: [tg-lektion-d](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/tg-lektion-d.webp).
- **TG-04 Esc avslutar en tur direkt, utan att fråga,** och turkortet saknar roll och namn för skärmläsare. TG strök själv sitt påstående om att stegen saknar rubriker.
- **TG-07** "Dölj" har 4,2:1, och AA kräver 4,5:1. **TG-06:** årsetiketterna krockar vid 1920 px. **TG-11:** det finns inga hopplänkar. Allvaret sänktes till 1–2. **TG-18:** handtaget säger "Dra upp" men är en knapp.
- **GD-03 Glöden runt klotet är klippt med en rak lodlinje** i startbilden. Orsaken (kamera eller klippning) har inte kontrollerats. Bild: [gd-39-glod-klippt-zoom](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-39-glod-klippt-zoom.webp).
- **GD-02 Sju olika panelbredder** (vänsterkant x 790–924 vid 1280 px), två ytfärger och tre rubrikstilar.
- **GD-01 Årtalets siffror i IM Fell** kan läsas som bokstäver ("1" som "I"). Granskaren sänkte själv allvaret till 2, eftersom ingen har testat med barn. Bild: [gd-24-forhistoria-d](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-24-forhistoria-d.webp).
- **GD-08 Rikespalettens mättnad och värmeglöd** bryter observatoriekänslan. Granskaren märker det **[större]** och kallar det en smaksak.
- **GD-11** sex olika knappstilar, och kaffeknappen väger lika tungt som navigeringen (även MD-17 och ID-08). **GD-13** rött används som varningsfärg i faktarutan. **GD-14** en halv textrad sticker ut under faktarutan. **GD-19** täckningsrutan i Upptäcktsresor är klippt. GD-18 (radier) och GD-20 (Jämförs linje) har låg prioritet.
- **ID-06 Efter en tur står man kvar på turens år** ("Du står kvar på år 793") och kommer inte tillbaka till sitt eget år. Texten finns kvar på main (`tour.left` i `data/ui/sv.json`). Bild: [id-43-tour-esc-d](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/id-43-tour-esc-d.webp).
- **ID-14 Tidslinjens skala byts tyst i Följ** (600 f.Kr.–1400 utan "//", och knapparna "Före 3000" försvinner).
- **ID-01 (tillägg till S-01):** stänger man Samtidigt-panelen ligger markörerna kvar, och "av" kommer aldrig tillbaka. Det stämmer med koden på main: knappen slår bara på Händelser (`js/ui/panel.js`, #4177) och stänger aldrig av dem. Bild: [id-81-panel-closed-d](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/id-81-panel-closed-d.webp).
- **ID-11** "Tillbaka" i förvarningen före Förintelsen säger inte vart man kommer. **ID-18b** Upptäcktsresor visar interna ord ("kartunderlag", "filsidor"). **ID-20** Jämför förklarar inte hur den fungerar.
- **MD-10 iPhone SE:** "Dra upp för m…" klipps, och stegknapparna är 33 px breda. **MD-15:** i Jämför lägger sig stegknapparna över Visste du?-arket. **MD-16:** på iPad stående täcker Samtidigt-panelen stegknapparna. **MD-19:** i en tur tar kortet och pausrutan 55 % av mobilskärmen.

## Där granskarna säger emot användargranskningen eller benchmarken

För varje fråga står först skälen för användarnas eller benchmarkens linje och sedan granskarnas motskäl.

### Benchmark idé 10: Källor och Rapportera fel som fast rad i hörnet

- **För:** Running Reality visar "Suggest an edit · Citations" hela tiden. Källorna är projektets kärna. Skeptikern (p11) saknade en kontaktväg.
- **Emot:** GD säger att ett femte element i hörnen gör sidan tätare. TG säger att raden blir ett tabbstopp till och mer text på 12 px över globen. MD säger att hörnen redan är upptagna på mobil och att det knappt finns plats på SE.
- **Granskarnas förslag:** en rad "Källor · Rapportera fel" i faktarutans fot, där påståendet står. Faktarutan har redan "Rapportera faktafel" (GD-14). MD tror att hörnraden kan fungera på dator. Görs den, ska den enligt TG ligga sist i Tab-ordningen, ha 44 px träffyta och inte visas i lektionsläget.

### #4177: Samtidigt slår på Händelser (ihopslaget)

- **För D1 som det byggdes:** startvyn är orörd. Händelser är av vid start enligt startvalet 2026-12-10, och ändringen är liten.
- **Emot (ID, MD):** ID såg en tom glob vid start och under uppspelning (ID-02). Med #4177 öppnar knappen panelen och tänder markörerna, men den kan inte släcka dem (ID-01). MD säger att det inte räcker att slå på Händelser när panelen sedan täcker 60 % av mobilskärmen (MD-05).
- **Granskarnas förslag:** dela upp knappen i en växel (fylld och `aria-pressed` när den är på) och en panel. ID vill att markörerna är på från start. MD vill att panelen öppnas som ett kompakt ark (cirka 22 dvh) på mobil.

### #4181: Spela i Följ plats (pull request #4198, delvis klar)

- **Löst på main sedan granskningen:** Spela rullar nu i tempo (1,8 s) fram till nästa händelse. Före start står raden "Spela rullar fram till varje händelse och stannar där." Pausen väntar fortfarande på Fortsätt ([beslutet](../beslut/2026-12-20-folj-plats-spela-rullar-4181.md)).
- **ID:s motförslag** var att Spela inte ska rulla fritt, eftersom gnällpasset 2026-12-14 ville ha "står still tills du trycker". ID föreslog "Spela till nästa händelse" och knappar för föregående och nästa händelse. Lösningen på main ligger nära: den stannar vid varje händelse och säger det i förväg. Följ plats har dessutom redan knapparna "Föregående händelse" och "Nästa händelse" (#3564). ID:s förslag om händelsesteg i den *vanliga* uppspelningen (ID-13) är fortfarande öppet.
- **Kvar i #4181:** en ring på kartan och "Sluta följa". Här drar förslagen åt olika håll. S-24 vill ha ett enda "Sluta följa". ID-05 vill ha samma ordform för alla lägen, "Lämna [läget]", och då blir det "Lämna Följ". I dag heter utgången "Tillbaka till hela tiden", "Sluta följa platsen" och "Sluta följa {plats}". Ordet bör väljas en gång för alla lägen och inte bara för Följ (beslutsfråga 7).

### D6 och #4182: raden under titeln (ihopslaget)

- **På main:** raden visas bara på stora och höga skärmar, aldrig på mobil eller iPad (`css/style.css`, `.brand-tag`). Det är avsiktligt.
- **ID:** raden behövs på mobil, eftersom ID inte såg den på 400 px.
- **MD:** raden får inte plats på SE eller liggande. Visa den bara från 700 px höjd och vid första besöket.
- **GD:** gör raden och namnet tydligare: namnet i cirka 22 px och raden i 14 px i `--parchment` i stället för dämpad 13 px.

### D2 och #4178: Dagens citat (ihopslaget)

- **För D2:** citatet börjar som en hopfälld rad. Det räckte för användarna.
- **Emot (GD, ID, MD):** raden ligger kvar i årtalsrutan. Dess "1893" läses som ett andra årtal bredvid året (GD-05). Öppnat täcker citatet raden "Från 1325 · Tillbaka" och stängs inte när året byts (ID-07). På mobil tar raden och plattan bakom den 112 px ovanför globen (MD-09).
- **Granskarnas förslag:** flytta citatet till Mer, där det redan finns, eller gör det till en liten ikon. Om det ska stanna kvar ska det stängas när året byts.

### S-07: golvet för textstorlek

- **Användarna:** minst 12 px.
- **GD:** 12 px bara för versaletiketter och 14 px för löpande text.
- **TG:** minst 14 px från 1600 px bredd och 16 px i lektionskortet.
- **MD:** 13 px på mobil och 14 px för stegknapparna.

### S-21: träffytor

- **Användarna:** 44 px osynlig träffyta på kluster och kryss.
- **MD:** det löser inte tidslinjens romber (13 px och tätt packade). De behöver slås ihop, till exempel till en siffra eller en täthetsremsa (MD-12, GD-15).
- **TG:** 44 px ska gälla pekskärm, inte mus. TG strök sitt eget förslag om 44 px på dator.

### Visningsläge för projektor (benchmark, övriga idéer)

- **TG:** gör det till lösningen på TG-02, en inställning som skalar upp 125–150 % och höjer kontrasten.
- **GD:** gör inget nytt läge. Ge lektionsläget större typ och dölj menygrupperna.
- **MD:** ja. Det behövs också när en mobil speglas på projektor.
- **ID:** ja, som en enda knapp. Märk det [större].

## Rekommendation (rangordnad, högst 10 punkter)

### 1. Samtidigt: en växel och en panel, och på mobil ett kompakt ark

- **Vad:** knappen "Händelser" eller Samtidigt slår på och av markörerna. Den är fylld och har `aria-pressed` när den är på. Panelen öppnas för sig. "Av" visas grått eller som "Visa". På mobil öppnas panelen först som ett kompakt ark, så att globen syns. På iPad stående begränsas panelens höjd så att den inte täcker stegknapparna. Region-flikarna visar "I bild" med en tunn ram i stället för en fylld knapp.
- **Varför:** ID-01, ID-02, ID-09, MD-05, MD-11, MD-16 och TG-13. Användarnas S-01 (12 personor) och S-05. Det är kärnfunktionen.
- **Kostnad:** medel. Arket på mobil är stort.
- **Beslut:** ja.
- **Överlapp:** #4177 (ihopslaget) täcker första trycket men inte uppdelningen eller arket.
- Bilder: [id-81-panel-closed-d](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/id-81-panel-closed-d.webp), [md-m400-panel](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-m400-panel.webp).

### 2. Mobil: en sak i taget och täckande ytor

- **Vad:** när en meny, panel eller dialog öppnas, fälls Visste du?-arket ner till handtaget. Menyer, Hjälp, För lärare och språklistan får täckande bakgrund (opacitet cirka 0,96–0,97). Mobilmenyn öppnas överst och får en skugga nedtill som visar att den går att rulla. Alla menyer får samma bredd.
- **Varför:** ID-04, GD-17, MD-06, MD-07, TG-09 och ID-17. Användarnas S-30, S-09 och S-12.
- **Kostnad:** liten till medel.
- **Beslut:** nej. Det rättar läsbarheten. Fyndkatalogen vill att du får se före och efter, eftersom det rör stilen.
- **Överlapp:** inget av #4177–#4186. Det ligger bland fyndkatalogens snabba vinster (avsnitt C, punkterna 5 och 18).
- Bilder: [id-63-yearjump-m](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/id-63-yearjump-m.webp), [gd-14-meny-m](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-14-meny-m.webp), [md-m400-teacher](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-m400-teacher.webp).

### 3. Billiga felrättningar som bara designgranskarna såg

- **Vad:**
  - en fokusring som syns på pergament: en mörkbrun ring och en gemensam token `--focus-ring` (TG-01, TG-12)
  - "Dölj" i en mörkare färg (TG-07)
  - glöden runt klotet ska inte klippas (GD-03)
  - ingen halv textrad under faktarutan (GD-14)
  - "Dra upp för mer" ska inte klippas på SE (MD-10, TG-18)
  - i Jämför döljs Visste du?-arket (MD-15, ID-20)
- **Varför:** fel i första bilden och i det första kortet alla ser. TG-01 har allvar 4.
- **Kostnad:** liten.
- **Beslut:** nej.
- **Överlapp:** inget.
- Bilder: [tg-fokus-kort](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/tg-fokus-kort.webp), [gd-39-glod-klippt-zoom](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-39-glod-klippt-zoom.webp).

### 4. Liggande telefon: tur och faktaruta som panel till höger

- **Vad:** under 480 px höjd blir turkortet och detaljarket en panel till höger, och Nästa och Lämna turen sitter fast i kortets fot. Globen flyttas till vänster halva. Samtidigt och Sök tar högst halva bredden. Sidhuvudet tonar ut i stället för att ha en hård kant. Tidsknapparna läggs på en rad och kan fällas ihop (benchmark OpenHistoricalMap).
- **Varför:** MD-01, MD-02, MD-03 och MD-04. Användarnas S-04 och S-23, där den fria globen var 11–13 % och irritationen 4–5.
- **Kostnad:** medel.
- **Beslut:** ja, eftersom layouten ändras.
- **Överlapp:** #4180 (lektionsläget, ihopslaget) rör samma yta men löser inte liggande läge.
- Bilder: [md-land-tour-run](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-land-tour-run.webp), [md-land-detail](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-land-detail.webp).

### 5. Läsbart i klassrummet: typskala, projektor och årsskala

- **Vad:**
  - en typskala i fem steg som CSS-variabler, med 14 px för löpande hjälptext (GD-04, MD-18, TG-14)
  - från 1600 px bredd skalas hela gränssnittet upp, och i Inställningar finns valet "Stor text (projektor)" (TG-02)
  - större text i lektionskortet (GD-16)
  - under tur och lektion dimmas inte årsskalan (från 1,9:1 till cirka 6,6:1, TG-03)
  - något ljusare `--parchment-dim` och `--control-line` (TG-08)
- **Varför:** användarnas S-07, S-08 och S-17. Läraren kallade lektionen "ostadigt framför klass".
- **Kostnad:** medel. TG-03 ensam är liten.
- **Beslut:** ja för skalan, inställningen och färgerna. Nej för TG-03. TG-08 bygger på en antagen modell av en projektor och bör prövas på en riktig duk innan färgerna ändras.
- **Överlapp:** #4180 ändrade innehållet i lektionsläget men inte storlekarna.
- Bilder: [tg-proj-start](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/tg-proj-start.webp), [tg-lektion-d](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/tg-lektion-d.webp).

### 6. Samma utgång i alla lägen och en väg tillbaka

- **Vad:**
  - Alla lägen lämnas med samma ordform på samma plats.
  - Efter en tur eller lektion finns länken "Tillbaka till {året du stod på}".
  - Esc stänger det som ligger överst och avslutar inte en tur utan att fråga. Turkortet får `role="region"` och ett namn.
  - Fokus går tillbaka till raden man kom från.
  - Förvarningens "Tillbaka" byts mot "Välj en annan tur".
- **Varför:** ID-05, ID-06, ID-11, TG-04, TG-16 och MD-20. Användarnas S-11, S-24 och U-26.
- **Kostnad:** liten till medel.
- **Beslut:** ja, eftersom beteendet och orden ändras.
- **Överlapp:** #4181 (det som är kvar: "Sluta följa"), #4182 (Börja om från början, ihopslaget) och #4183 (förvarningen, ihopslaget).
- Bild: [id-43-tour-esc-d](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/id-43-tour-esc-d.webp).

### 7. Startbilden: globen först och namnet tydligt

- **Vad:**
  - Dagens citat flyttas ut ur årtalsrutan, till Mer eller som en liten ikon. Om det stannar, stängs det när året byts.
  - Namnet sätts i cirka 22 px och raden under i 14 px.
  - På mobil under 700 px höjd göms citatraden, och plattan bakom sidhuvudet blir en gradient.
  - Hjälpen får med Samtidigt och Lager.
- **Varför:** GD-05, ID-07, MD-09 och ID-03. Användarnas S-02, S-22 och S-29, och benchmarkens idé 5.
- **Kostnad:** liten.
- **Beslut:** ja, eftersom startvyn ändras.
- **Överlapp:** #4178 och #4182 (båda ihopslagna) gjorde citatet hopfällt och lade till raden på dator. Det här går längre.
- Bilder: [gd-01-start-d](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-01-start-d.webp), [md-iphonese-start](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-iphonese-start.webp).

### 8. Kartan i fri yta: marginal, kluster och centrering

- **Vad:**
  - Etiketter och kluster håller sig borta från en marginal kring sidhuvudet och knapparna (GD-12).
  - Klustren glesas ut vid klotets kant och får en mässingsring med tunna kategorisegment (GD-07).
  - När ett ark öppnas, centreras globen på den markerade punkten i den yta som syns (MD-08).
- **Varför:** användarnas S-15, S-06 och S-21. Kartan blir oläslig i de populäraste årtalen, till exempel 1914.
- **Kostnad:** medel.
- **Beslut:** ja för klustrens utseende och nej för marginalen och centreringen.
- **Överlapp:** inget.
- Bilder: [gd-20-1914-d](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-20-1914-d.webp), [gd-38-1914-limb-zoom](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-38-1914-limb-zoom.webp), [md-se-detail](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-se-detail.webp).

### 9. Pekytor och tidslinjens märken

- **Vad:**
  - 44 px på pekskärm för stegknappar, Spela, kryss och klusterringar (en osynlig träffyta). På dator med mus ändras inget (TG-05).
  - Romber som ligger tätare än cirka 10 px slås ihop till en siffra eller en täthetsremsa (MD-12, GD-15).
  - En årsetikett följer pekaren eller fingret (ID-12).
  - Teckenraden får luft till nederkanten (S-08, MD-13).
- **Varför:** användarnas S-21 (där barnet missade) och S-08.
- **Kostnad:** medel.
- **Beslut:** ja för märkena och etiketten och nej för pekytorna.
- **Överlapp:** inget av #4177–#4186. Fyndkatalogens snabba vinst 17 täcker träffytorna.
- Bild: [md-m400-start](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/md-m400-start.webp).

### 10. Ett formspråk: panelmall, knapptyper och menyns grupper

- **Vad:**
  - En gemensam panelmall: bredd `--panel-w` (400 px), samma rubrikstil, samma kryss och samma yta (GD-02).
  - Tre knapptyper: primär, sekundär och tertiär (GD-11).
  - Kaffeknappen flyttas till Mer (GD-11, ID-08, MD-17).
  - Menyns grupper döps efter vad de gör (ID-08). En ordlista med några få termer används för samma sak (ID-16).
- **Varför:** varje panel ser ut som en ny app, och samma sak heter olika saker. Det har bara designgranskarna sett. S-30 gäller samma ytor.
- **Kostnad:** medel.
- **Beslut:** ja.
- **Överlapp:** inget.
- Bild: [gd-04-samtidigt-d](https://raw.githubusercontent.com/DasKrokodil/historia-globen/skarmbilder/designgranskning-2026-12-20/gd-04-samtidigt-d.webp).

**Utanför listan, men värt att veta:**

- **Rikespaletten (GD-08)** är märkt [större] och en smakfråga. Den står som beslutsfråga 10.
- **Turlistan** (ID-10, S-19) med tid, årskurs och filter ligger nära benchmarkens idé 6.
- **Uppspelningen** (ID-13) med steg till föregående och nästa händelse och en hastighetsväljare.
- **Sök** (ID-15) med filter som är hopfällda tills man skriver.
- **Platt vy** (MD-14) med zoomknapparna nere till höger och Affisch som ikon.
- **Skärmläsaren** (TG-10): kort canvasetikett och de cirka 75 Visste du?-knapparna samlade. TG vill att någon först provar med NVDA eller VoiceOver.

## Beslut DasKrokodil behöver ta

**DasKrokodil sa ja till alla tio 2026-12-20.** Besluten blev issue #4202–#4211 och felen issue #4212–#4216. Se [beslutsfilen](../beslut/2026-12-20-designgranskning-tio-beslut.md).

1. **Ska Samtidigt delas upp i en växel som tänder och släcker markörerna och en panel för listan?** Rekommendation: **ja** (punkt 1).
2. **Ska Händelser vara på redan när sidan öppnas?** Det ändrar startvalet från 2026-12-10. Rekommendation: **nej, inte nu.** Gör först punkt 1 och se i nästa användartest om globen fortfarande upplevs som tom.
3. **Ska turkortet och faktarutan ligga som en panel till höger när telefonen ligger ned?** Rekommendation: **ja** (punkt 4).
4. **Ska gränssnittet skalas upp på stora skärmar, och ska Inställningar få valet "Stor text (projektor)"?** Rekommendation: **ja** (punkt 5).
5. **Ska löpande hjälptext vara minst 14 px, med 12 px bara för korta versaletiketter?** Rekommendation: **ja.** Ta fram en bild före och efter först (punkt 5).
6. **Ska Dagens citat flyttas ut ur årtalsrutan och bara finnas i Mer (eller som en liten ikon)?** Rekommendation: **ja** (punkt 7).
7. **Ska alla lägen lämnas med samma ord?** Antingen "Lämna turen", "Lämna lektionen", "Lämna Följ" och så vidare, eller "Sluta följa" i Följ och "Lämna" i övriga lägen. Rekommendation: **ja till samma ordform.** Välj ordet innan resten av #4181 byggs (punkt 6).
8. **Ska Esc inte längre avsluta en tur utan att fråga?** Rekommendation: **ja** (punkt 6).
9. **Ska panelerna få en gemensam mall och knapparna tre typer, och ska kaffeknappen flyttas till Mer?** Rekommendation: **ja** (punkt 10).
10. **Ska benchmarkens idé 10 (en fast rad i hörnet för Källor och Rapportera fel) byggas?** Rekommendation: **nej.** Lägg i stället "Källor · Rapportera fel" i faktarutans fot. Samma svar gäller två stilfrågor som bara GD tog upp. Rikespalettens mättnad (GD-08, [större]): **nej nu.** Årtalets siffror (GD-01): **ja till ett prov** med en bild före och efter, inget mer.

## Inte granskat

Det här har granskarna själva skrivit att de inte har sett eller testat:

- **Dagens fråga och quiz:** ingen av de fyra hittade eller öppnade dem.
- **Riktiga enheter:** allt kördes i Chromium med emulering. Ingen har sett notch, hemindikator, `safe-area` eller Safaris adressfält (MD). Ingen har testat systemgesten i nederkanten på en riktig iPhone (MD-13 ströks och står kvar som en punkt att kontrollera). Den "tomma glob" som ID såg när Visste du?-arket var uppdraget kan vara en testartefakt (ID). Samma gäller den suddiga glöden i turens första steg (ID strök den).
- **Projektor:** ingen riktig duk. TG-08 bygger på en antagen modell för blekning. GD testade inte 1920×1080 och uppåt.
- **Skärmläsare:** ingen lyssnade med NVDA eller VoiceOver. TG läste bara ur DOM, och `aria-pressed` i filtren kontrollerades inte.
- **Tangentbordet:** inget helt flöde genom alla menyer och inte Tab-ordningen inuti menyerna. Ingen provade att stänga genom att trycka utanför (TG, MD).
- **Reducerad rörelse under uppspelning, tur och årshopp:** inte provat (TG-17).
- **Lektionsläget:** ID kom bara till förvarningen. TG startade en tur och inte en lektion. GD och MD såg lektionen.
- **Jämför och Platt vy på mobil (ID),** och Platt vy, Jämför, Teman och Upptäcktsresor i detalj (TG).
- **Utskrift och regionvyn på globen (GD).**
- **Förvarningen via Teman (ID).**
- **Offline:** utan nät faller webbfonterna tillbaka på systemets typsnitt. Det är inte testat (GD).
- **Prestanda:** inget är mätt. ID såg att skärmbilder ibland tog över 30 sekunder. Det är inte undersökt.
- **Andra språk än svenska:** ingen roll bedömde de, en, es och fr.
- **Fakta och innehåll:** ingen roll bedömde dem.
