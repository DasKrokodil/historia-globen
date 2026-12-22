# Stor användargranskning med personaagenter (2026-12-20)

Datum: 2026-12-20. Testad version: `main` 8cfe675. Metoden kommer från förstudien [docs/forstudier/2026-12-11-anvandartest-med-personaagenter.md](../forstudier/2026-12-11-anvandartest-med-personaagenter.md). Förra omgången: [2026-12-11](2026-12-11-persona-test-hela-omgangen-3394.md). Se även #4103 (öppet: UX-studie 2). Fyndkatalog: [2026-12-20-persona-test-fyndkatalog.md](2026-12-20-persona-test-fyndkatalog.md).

## Kort version

- **25 blinda körningar med 19 olika personor:**
  - iPhone 13 stående och liggande, iPhone 14 Pro och Android.
  - iPad stående och liggande.
  - Dator i storlekarna 1440, 1366 och zoom 125 %.
  - Projektor 1920×1080 och zoom 200 % (lågsyn och färgblindhet).
  - Tyska, spanska och franska.
- **Sammanlagt:** 614 handlingar och cirka 81 minuters körtid. Instrumentet mätte:
  - 21 möjliga döda klick.
  - 0 horisontell scroll.
  - 17 konsolfel, alla i en körning och alla från Cloudflare Turnstile i förslagsformuläret (testmiljön).
- **30 fyndkort** (S-01 till S-30) i [fyndkatalogen](2026-12-20-persona-test-fyndkatalog.md). Alla 30 är uppmätta eller sedda av minst två personor. Ytterligare ett tiotal hypoteser (en persona) står under "Utanför topp 30".
- **Jämfört med 2026-12-11:** av de 30 gamla fynden är 7 lösta, 10 delvis lösta och 13 kvar. Det som har lösts märks:
  - Dela visar en bekräftelse.
  - Ett öppet kort säger "du står nu på …".
  - Licensen finns i Om projektet.
  - Läraren hittade lektionen med ett tryck.
  - Hjälpen kallas "kort och tydlig".
- **De fem viktigaste fynden:**
  1. **Samtidigt är tom vid första trycket** (S-01). 12 av 19 personor fick "Händelser är avstängda, så listan är tom". Märket "av" ser dessutom påslaget ut. Kärnfunktionen kräver alltså ett extra steg. Beslut 1.
  2. **För många rutor ovanpå globen** (S-02, S-03, S-16, S-17):
     - Dagens citat (ett citat från 1893 vid året 1325) stör 11 personor.
     - På iPad täcker Visste du?-kortet halva globen.
     - Översättningsnotisen lägger sig över detaljkortet. När man stänger den försvinner kortet också. Två personor råkade ut för det på exakt samma ställe.
     - Lektionsläget öppnar egna kort och visar etiketter som inte hör dit. Läraren kallar det "ostadigt framför klass".
  3. **Text som klipps eller är för liten** (S-04, S-07, S-08, S-14, S-23):
     - "Fortsätt läsa ↓" ligger över texten i turerna.
     - Bildtexter slutar med "…".
     - Instrumentet mätte 9,5–11,5 px text i turkortets huvud och i krigsfokus.
     - Teckenraden under tidslinjen är 14 px hög.
     - I liggande läge visar lektionen två rader.
  4. **Man förstår inte vad man ser och hittar inte hem** (S-05, S-06, S-11, S-18, S-19, S-22):
     - Symbolerna på kartan och siffrorna i Samtidigt går inte ihop för personorna.
     - Länken "Visste du? → 491 f.Kr." förstås inte.
     - Skillnaden mellan tur och lektion är oklar.
     - Ingen rad säger vad sidan är.
     - Ingen hittar en Hem- eller Börja om-knapp, fast "Återställ vyn" finns i Mer.
  5. **Uppspelningen gör annat än man väntar sig** (S-10, S-24):
     - Korten pausar uppspelningen, och nedräkningen klipps.
     - Paus stoppar sent. Det kan delvis bero på testmiljön.
     - Spela i Följ plats står still vid första händelsen tills man trycker Fortsätt.
     - I krig fungerar samma sak bra ("känns som ett spel").
- **Behåll:** krig med Spela, turerna, lektionsbandet, raden "du står nu på …", Sök, källtransparensen (skeptikern: "här är sidan som bäst"), märkningen av AI-bilder, språkväljaren och Hjälpen. Se katalogens avsnitt G.
- **Inget är rättat och inga issues är skapade.** Katalogen har 18 snabba vinster utan beslut (avsnitt C) och tio beslut med rekommendation (avsnitt D).

## Hur körningarna gjordes

- **Blinda körningar:** 25 körningar med `claude -p` (Sonnet), var och en i en egen mapp utanför repot. Varje persona hade bara sitt personakort, sitt uppdrag och verktygen för att styra en Chromium med enhetsprofil (tryck och svep via Chrome DevTools). Körningarna startades med `tools/anvandartest/kor-vag.sh`, fyra åt gången.
- **Ingen läste utanför sin mapp:** 0 av 25.
- **Kostnad:** cirka 12,9 USD för alla 25 körningar. Siffran är i dollar eftersom tokenmåttet räknar in cache-läsningar och inte går att jämföra med förstudiens tak.
- **Personakorten** är desamma som 2026-12-11 (p1–p12) plus p13 (Jonas, Följ plats). Alla personor följer regeln om att vara gnälliga (7b i `.claude/agents/anvandare.md`) och bedömer aldrig fakta. Deras faktafrågor står i katalogens avsnitt H och går till `historiker`.
- **Startlägen:** Några körningar startade med djuplänk. p2 och p4 startade i lektionsläget för första världskriget, p6a vid 2560 f.Kr. över Giza. Övriga startade på vanliga startsidan vid 1325.
- **Bevisnivå:** samma som 2026-12-11. Samma persona på flera enheter räknas som en. Ett fynd är **bekräftat** om instrumentet mätte det eller om minst två olika personor såg det. Annars är det en **hypotes**.

## Mätinstrumenten

Körda utan agent på samma bygge (main `8cfe675`). Det som står här är **uppmätt** (Chromium med enhetsprofil, inte riktig Safari).

**Kollisionskartan** ([kollisionskarta.md](persona-omgang-2026-12-20/kollisionskarta.md)): 27 lägen × 8 enheter (iPhone 13 stående och liggande, Android, iPad stående och liggande, dator 1366 och 1440, projektor 1920).

- Ingen horisontell scroll, inga konsolfel och inget utanför skärmen i något läge.
- Text under 12 px finns nu bara i läget Följ Småland på dator och projektor (ett element). Förra omgången (U-08) fanns det på alla datorstorlekar, så det är bättre. Turkortet och krigsfokus mäts inte av kollisionskartan; personornas instrument mätte 9,5–11,5 px där (S-07, S-08).
- Fri glob vid start: 59 % iPhone, 47 % iPhone liggande, 58 % Android, 45 % iPad, 50 % iPad liggande, 59–74 % dator och projektor. Med Samtidigt öppen på iPhone liggande: 11 % (U-22 kvar).
- Följ plats: pausen står kvar i 6 sekunder på alla enheter. Fri karta vid första pausen på telefon: 50–62 %.
- Lägena "Visste du? → Läs mer" (alla enheter) och "Mer" (telefoner) nåddes inte av skriptet. Det beror på receptet i skriptet, inte på något fynd i sidan; se [tools/anvandartest/](../../tools/anvandartest/README.md).

**Stängmätningen** ([rapport.md](persona-omgang-2026-12-20/stangmatning/rapport.md), [data.json](persona-omgang-2026-12-20/stangmatning/data.json)), jämförd med [baslinjen 2026-12-12](2026-12-12-stangmatning-baslinje.md):

| | Dator 1280 | Mobil 400 | Baslinje 2026-12-12 (dator / mobil) |
|---|---|---|---|
| Ytor (registret + utanför) | 33, 32 nådda | 33, 32 nådda | 28 / 28 |
| Utan problem | 23 | 25 | 21 / 19 |
| Flera öppna samtidigt | 3 (händelsekortet, Månen, Släktlinjen) | 2 (Månen, Släktlinjen) | 0 / 0 |
| Escape stänger inte | 1 (Stäng platsens karta) | 0 | 0 / 0 |
| Stängsätt för litet | 0 | 1 (tidsintervallets kryss 43×44) | 0 / 2 |
| Namnlösa knappar | 0 | 0 | 0 / 0 |
| Par där Visste du?-kortets Dölj täcks efter B | 1 av 20 | 16 av 20 | 6 / 4 |

- Ny yta utan recept: `cluster-list` (listan när man trycker på en grupp markörer). Den mäts inte förrän ett recept läggs till.
- Släktlinjen kan ha fyra ytor öppna samtidigt.
- På mobil täcker nästan varje meny eller panel Dölj-knappen på Visste du?-kortet. Det stämmer med personornas klagomål om rutor över rutor (S-02, S-03).

## Benchmark

Hela rapporten: [docs/granskningar/2026-12-20-benchmark-globar-tidslinjer-spel.md](../granskningar/2026-12-20-benchmark-globar-tidslinjer-spel.md). 16 sidor öppnades i Chromium 2026-12-20 (Running Reality, OpenHistoricalMap, TimelineJS, HyperHistory, Chronas, NASA Eyes, earth.nullschool, Windy, Google Earth, Chronophoto, TimeGuessr, Wikitrivia, Kahoot, SO-rummet, Forum för levande historia, Rijksmuseum). Bara idéer, inget kopierat (beslut 2026-11-03). Tio sidor stoppades av bot-kontroll eller 403 och står i rapporten.

Topp 10 idéer (alla utom den första kräver ditt beslut):

1. **Lättare start.** Vår sida hämtar cirka 9,4 MB okomprimerat i 217 förfrågningar i testmiljön; Wikitrivia cirka 0,35 MB. Ladda data när den behövs och kontrollera komprimeringen i produktion (mät först mot den riktiga sidan).
2. Pilar för att hoppa till början och slutet av ett rike, ett krig eller en lång händelse (Running Reality).
3. I Dagens fråga: gissningen och facit på samma tidslinje ("cirka 56 år fel"), utan poäng (Chronophoto).
4. En liten kurva över rikets storlek i rikeskortet, plus "Spela rikets historia" (Chronas).
5. Globen först: inget täcker den vid första besöket (nullschool, Wikitrivia). Stöder S-02 och beslut 2.
6. En rad under turens och lektionens rubrik: "cirka N minuter · Lyssna · Dela · Quiz" (SO-rummet).
7. Quiz för de yngsta: frågan läses upp, och svaren skiljs åt med färg och form (Kahoot).
8. "Vid den här tiden" i rikeskortet: händelser i rikets område nära det valda året (Chronas).
9. Lättläst som eget språkval (Forum för levande historia). Stort.
10. Källor och Rapportera fel som en liten fast rad i hörnet (Running Reality).

## Begränsningar (läs innan du litar på något)

- **Agenter är inga människor.** De är tålmodigare och läser mer. Allt är hypoteser tills riktiga användare har bekräftat det (valideringsplanen, `docs/produkt/07`).
- **Chromium med enhetsprofil är inte riktig Safari eller Chrome på telefon.** Den halvritade globen och den mörka rektangeln på iPhone (p1, p6a, p12) kan vara fel i den emulerade grafiken. De måste ses på en riktig enhet.
- **Testartefakter, inte fynd:**
  - Utskriften "gör inget" (`window.print()` visar ingen ruta i testmiljön). Johan gav upp på utskrift i båda körningarna. Det säger något om hur viktig utskriften är för en lärare, men det mäter inte sidan.
  - Länkar som öppnas i ny flik syns inte (p5 källänken, p9 kaffeknappen).
  - Cloudflare-felrutan och 17 konsolfel i förslagsformuläret (p7).
- **Verktygsfel:** kommandot `tryckpa` hittade inte alltid knappar med tankstreck, apostrof eller ikon (p1-dator st 13, p1-iphone st 16, p9 st 21, p10c st 8, p12-ipad st 22 och 25). Mushjulet rullade inte mobilmenyn, men svep gjorde det (p4-liggande, p12-iphone). Döda klick som bara beror på detta räknas inte som fynd.
- **Pausfördröjningen vid snabb uppspelning** (p6b, p9) kan bero på att skärmbilden tar flera sekunder. Den bör mätas innan något ändras.
- **p8b är en simulering** som läser tillgänglighetsträdet. Den ersätter inte ett test med en riktig skärmläsare.
- **Instrumentet mäter bara sidans sista läge** i varje körning, inte startvyn. Fri glob, täckta mål och små mål gäller alltså där personan slutade.
- **Personorna P3–P13** skrevs av Claude utifrån förstudiens tabell och bär DasKrokodils antaganden bara så långt tabellen gör det.

### Tio minuter med en riktig användare och en riktig enhet

1. iPhone: Byt från Platt karta till Glob. Ritas globen hel? (utanför topp 30)
2. iPhone: Tryck på Samtidigt vid start. Vad väntar du dig, och vad betyder "av"? (S-01)
3. iPad: Vad ser du först? Kan du läsa Dagens citat? (S-02, S-16)
4. Dator, tyska: Byt språk, öppna en händelse och stäng notisen. Finns kortet kvar? (S-03)
5. iPhone liggande: Starta en lektion. Hur många rader ser du? (S-23)
6. Telefon: Följ Småland och tryck Spela. Vad väntade du dig? (S-24)
7. Dator: Tryck (i) vid "Två källor stämmer". Ser du förklaringen? (S-13)
8. Tryck ▶ och sedan ⏸. Stannar året direkt? (S-10)
9. En lärare: Starta en lektion på projektor. Är skärmen lugn nog? (S-17)
10. Skärmläsare (VoiceOver): Byt år med +1. Hörs det nya året? (utanför topp 30)

## Filer

- [Fyndkatalog](2026-12-20-persona-test-fyndkatalog.md), avsnitt A–H:
  - A: topp 30
  - B: jämförelse med 2026-12-11
  - C: snabba vinster
  - D: beslut
  - E: per enhet
  - F: per persona
  - G: behåll-lista
  - H: att kolla
- Loggar per körning: [persona-omgang-2026-12-20/loggar/](persona-omgang-2026-12-20/loggar/). Filnamnet är persona och enhet. I `p10a-anna-de-dator.md` står slutet med ett tecken per rad.
- Instrumentets mätningar: [persona-omgang-2026-12-20/matning/](persona-omgang-2026-12-20/matning/).
- Benchmark samma dag: [docs/granskningar/2026-12-20-benchmark-globar-tidslinjer-spel.md](../granskningar/2026-12-20-benchmark-globar-tidslinjer-spel.md).
- Personakort: [personer/](personer/). Verktyg: [tools/anvandartest/](../../tools/anvandartest/README.md).
- Tidigare omgångar för jämförelse:
  - [Hela omgången 2026-12-11](2026-12-11-persona-test-hela-omgangen-3394.md) och [fyndkatalogen](2026-12-11-persona-test-fyndkatalog-3394.md).
  - [Gnällpass 2026-12-12](2026-12-12-gnallpass-3489.md).
  - [Gnällpass om teman 2026-12-14](2026-12-14-gnallpass-teman.md).
