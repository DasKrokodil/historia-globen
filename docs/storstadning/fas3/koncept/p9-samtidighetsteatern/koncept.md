# Samtidighetsteatern (p9-samtidighetsteatern)

Prototyp: `http://localhost:8852/p9-samtidighetsteatern/index.html` (bara medan min server körs; filerna ligger i den här mappen). Deep links för prov: `?tema=mat`, `?akt=mammut-pyramid`. Fristående sida, slås aldrig ihop med appen.

## Mening (29 ord)

Ett tema i taget visas som en scen med två till fyra rutor där appens egna figurer och animationer spelar upp det som hände samtidigt, och en liten glob visar var.

## Det vilda:

**Tidslinjen och årtalsvalet är borta helt.** Ingen kan dra, skriva eller hoppa till ett år. Tiden är något man tittar på (ett stort årsspann per scen), inte något man styr. Man väljer tema och sök, sedan går man scen för scen. Globen krymper från hela skärmen till en cirkel på 84 px. Det är för vilt för den som vill utforska fritt, och det är medvetet.

Två mildare vildheter: (1) en automatisk regissör bygger scener ur data (kurerade "Visste du?"-sambandet först, annars händelser med bild eller animation inom ett öppet angivet tidsfönster), så att ett tema som Mat och grödor plötsligt visar kakaoplantering på Guldkusten 1879 bredvid slaget vid Isandlwana; (2) de 126 animationerna och 3D-figurerna, som i dag bara syns i provlägen, är nu själva produkten.

## Slaktlistan (det som försvinner från startskärmen och från appens val)

1. Lagermenyn med 22 kartlager och "Behåll mina lager".
2. De 8 förvalen.
3. De 22 temalistan som egen meny, och de cirka 30 kategoriknapparna: ett enda temaval i stället.
4. Turerna som egen toppknapp (33 turer): temats scener i ordning är turen.
5. Lektionsläget som eget läge (lärarmaterial hänvisas till tema + scenföljd; inte designat här).
6. Tidslinjen med cirka 4 000 markörer, årtalsrutan "Hoppa till år" och de sju tidsstegsknapparna (-100 … +100, 25 år/s).
7. Händelsemarkörerna, klustren och Samtidigt-bågarna på globen (globen visar bara rutornas platser).
8. Fokusläge, tidsintervall, de två tidsreglagen, Jämför två år, Gammal karta/Upptäcktsvyn och Platt vy som egna lägen.
9. Faktarutan som separat panel: ersätts av rutans egen text + ett enda källark.
10. Huvudmenyn med 19 poster som synlig startkontroll (Hjälp, Kom igång, Lärare, Om, Inställningar, Integritet, Citat, Dela, Förslag, Stöd …): borta från startskärmen. **Inte designat var de hamnar** (se Risker).
11. Provlägesbegreppet: ?prova=animationer/figurer blir standard och slutar vara gömda.
12. Sökflikarna (11 st) blir ett enda fält.
13. Globen som huvudvy och dess dra-, zoom- och vridgester.

Nytt som tillkommer (tre saker: scenregin, Sök-knappen på startskärmen, källarket) tar bort mer än två saker enligt listan ovan.

## Startvyn: 5 synliga kontroller (mobil 400x800, räknat med skript)

Tema, Sök, Spela/Paus, reglaget Scen, Källor. Skriptet räknade synliga `button, a[href], input, select, textarea, summary, [tabindex]` i första skärmen: **5** på både mobil och dator (dagens 33 på mobil). Rutorna är inga knappar. Tangentbord: Tab går exakt genom de fem, sedan ut ur sidan.

## Hur de tre uppgifterna går till

Antal tryck räknas tills uppgiften är löst och källan syns. Mätt med skript som klickar som en besökare (`_skript/uppg.js`). Dagens siffror (9, 4, 4) är tagna ur uppdraget, inte omräknade här.

1. **Hastings 1066 och dess källa: 3 tryck (dagens 9).** Sök (1), skriv "Hastings" (skrivning, inget tryck), tryck på träffen "Slaget vid Hastings" (2), Källor (3). Scenen visar appens riktiga slagsimulering med skulpterade trupper (ruta A) bredvid två händelser från samma tid: Shwezigonpagoden i Burma 1059 och Jalali-kalendern i Isfahan 1079. Källarket listar Wikipedia, Wikidata, English Heritage och William av Malmesbury med licens och kontrolldatum, samt animationens egna källor. Via tangentbord: `/`, skriv, Tab, Enter, `k`.
2. **Samtidigt med pyramiderna och mammutarna: 1 tryck för källan (0 tryck för att se det).** Startvyn är den scenen (`mammut-pyramid`, kurerad, "två källor"): ruta A mammutarna på Wrangelön (appens animation "omraden" med 3D-mammut), ruta B Cheopspyramiden (stilla figur ur FORMER som reser sig). Texten är fun factens egen. Källor (1).
3. **Tema från start till slut, Mat och grödor: 4 tryck, varav Källor är det sista (3 tills hela temat spelar).** Tema (1), Mat och grödor (2), Spela (3), Källor (4). Temat blir 21 scener i tidsordning (potatis, ris och majs i Amerika och Kina, Columbus, kaffe, te, kakao …). Scenerna avancerar av sig själva; reglaget eller piltangenterna går fram och tillbaka. Slutscen: 1867 till 1879. Siffran 4 är lika med dagens 4: här vinner inte konceptet på tryck, utan på att hela temat spelas av sig självt.

## Siffror (uppmätt = U, sett = S, gissat = G)

| Mått | Dagens sajt | Teatern | Art |
|---|---|---|---|
| Synliga kontroller vid start, mobil 400x800 | 33 | **5** | U (skript) |
| Tryck Hastings + källa | 9 | **3** | U |
| Tryck samtidighet (källa) | 4 | **1** (0 för att se) | U |
| Tryck tema + källa | 4 | **4** (3 till start av hela temat) | U |
| Andel av skärmen som huvudinnehållet (rutorna) täcker, mobil | ur uppdraget ej angivet | **69,1 %** av 400x800; själva bilderna 50,5 % | U |
| Samma på dator 1280x800 | - | rutorna 72,0 %, bilderna 60,3 % | U |
| Laddvikt första besök (Playwright, svarskroppar, okomprimerat) | cirka 11-14,5 MB enligt fas 2 | **11,5 MB mobil / 16,4 MB dator**, 97-98 filer | U |
| Sidoscroll på 400 px | - | ingen (scrollWidth 400) | U |
| Minsta text | 11-12 px | 12 px (alla synliga textnoder ≥ 12) | U |

Laddvikten: data 9,0 MB (varav sources.json 3,3 MB, handelser.json 1,5 MB, land.json 0,7 MB, moments.json 0,7 MB), js 1,7 MB, vendor (three) 0,6 MB, typsnitt 0,1 MB. Dator hämtar dessutom den fina kustlinjen (land-10m.json 4,9 MB) när en ruta zoomar in. Python-servern komprimerar inte; med gzip blir siffran lägre men det är inte mätt. Ingen besparing mot dagens: jag ändrade inte vad som hämtas.

## Golvet (400 px, tangentbord, läsbarhet)

- **400 px:** ingen sidoscroll (U). Alla knappar ≥ 44 px höga och breda, utom reglaget på mobil som är 30 px högt och 384 px brett (U): under 44 px, ett fynd mot kritikens plats 18.
- **Tangentbord (U, skript):** Tab går Tema, Sök, Spela, Scen, Källor. `/` öppnar Sök med fokus i fältet, Tab till träff och Enter väljer, `k` öppnar Källor, `t` Tema, Esc stänger och fokus går tillbaka till knappen, Pil vänster/höger byter scen, reglaget fungerar med pilar. Rutorna är grupper med aria-label (A-D, titel, år).
- **Inte löst:** fokusfälla i arken (Tab går ut bakom dem, samma fel som fynd 3), Tillbaka-knappen lämnar sidan med ett ark öppet (fynd 1), ingen skärmläsare provad, `prefers-reduced-motion` har en kodväg (stillbild med slutläge) som jag inte körde.

## Källor (källpolicyn)

- Allt som visas kommer ur `data/`: händelsens titel, år, plats och sammanfattning (`data/genererat/handelser.json` + periodfilerna), animationernas rörelse och bildtexter (`data/moments.json`, `data/animationer/`), kopplingarna ("Visste du?") ur `data/funfacts.json`. Bara poster med `review` source-checked eller two-sources visas (`isVisibleReview`). Inget ur minnet, ingen ny händelse.
- **Källor ett tryck bort:** knappen Källor (alltid på skärmen) öppnar ett ark med, per ruta: titel, år, plats, granskningsnivå, den fulla sammanfattningen och länkar till händelsens källor och animationens källor med licens och kontrolldatum. En ruta utan källa i datan skriver "Källa saknas i datan: uppgiften borde inte visas" (provades inte med en sådan händelse).
- Den enda text jag själv skriver är en uträknad rad i scener som regissören bygger: "Händelserna börjar inom N år av varandra: A till B. Urvalet är automatiskt …". Siffrorna räknas ur årtalen. Kurerade scener visar fun factens egen text.
- Märkning: varje ruta med figur eller animation säger "Illustration"; platsrutor säger "Plats". Källarket säger att bilden är en illustration, inte ett foto eller en rekonstruktion. Animationens egen "Schematisk skiss · N↑" syns i slaget.

## Figurerna och animationerna: uppriktig bedömning

Körs på riktigt: varje ruta är en `Globe`-instans ur appens `js/globe.js` som kör appens egen animationsscen (`js/animationer/*.js`: slagfalt, omraden, samtidighet, rutt, komet …) eller en stilla figur ur `FORMER` (`js/figurer.js`). Ingen kod ändrad; en liten värd i `teater.js` ersätter det som `js/animationer.js` ger scenerna (etiketter, kamera). Sett fungera: Hastings (slagfält med hundratals trupper och flaggor), mammutar på Wrangelön (animation med 3D-mammut), Cheopspyramiden, Shwezigonpagoden, astrolabium, Columbus (rutt), Isandlwana, vinkruka, potatisplanta.

Hur de ser ut (S, mitt omdöme): **fortfarande närmare modeller än människor och djur.** Mammuten är igenkännbar men släta fasetter med enhetlig päls och står stilla; pyramiden och pagoden är rena geometriska former utan människor till skala; trupperna är små figurer i klungor utan ansikten, hållning eller gångrörelse, bra som "här" men inte som "folk". Det som saknas för att de inte ska läsas som leksaker och för DasKrokodils önskan om "människolika och levande": (1) människor med proportioner, hållning och några tydliga arbetsrörelser (släpa block, så, skörda) i stället för statister, (2) små cykler (andning, gång, vind i flaggor och päls) så att inget står helt stilla, (3) mer olika material och ytor än en färg per del, (4) en skala-människa bredvid byggnaderna, (5) hand- eller gestaltgranskning av en konstnär, eftersom koden når en gräns där form ensam inte räcker. Teatern förstärker kravet: figurerna är nu huvudmotivet, så leksaksintrycket syns mer än i dag.

Svagt i prototypen: många rutor blir en "Plats"-ruta (ring på en karta) för att händelsen saknar figur och animation (till exempel te på Ceylon, kakao i Mampong). Rutan är sann men tråkig. Det kräver fler figurer eller riktiga bilder (Saknas-listan).

## Mot kritiken (fas 2-syntesen)

**Löser (jämfört med dagens sajt):**
- Plats 6 (för många sätt att välja) och H (ett tema i taget): lager, förval, kategorier, teman och turer blir ett enda val, Tema. Svar på huvudfrågan i prototypen: ja, ett tema kan vara det enda valet, förutsatt att regissören får hämta samtidiga händelser från alla teman (kritikens villkor: 69 av 106 "Visste du?" korsar teman; här ligger de i hemvyn "Samtidigt: utvalda", 70 scener).
- Plats 17 (samtidighet har ingen egen gest): samtidigheten är hela skärmen; startvyn är flaggskeppet mammut-pyramid.
- Plats 8 (Sök gömd), 5 (källor 2-3 tryck bort): Sök och Källor är två av fem startkontroller, källa ett tryck.
- Plats 12 (start: för många kontroller): 33 till 5.
- Plats 19 (126 animationer och 3D-figurer visas aldrig): de är produkten.
- Plats 15 och 16 delvis: menyn med 19 poster är borta från startskärmen; vad sidan är står i ett rubrikfält ("Samtidighetsteatern") och en rad som förklarar scenen.
- Plats 21 delvis: ingen text under 12 px, brödtext i Instrument Sans (men årtal och etiketter är fortfarande mono).

**Skapar eller ärver (bristerna jag inte löst):**
- Plats 1 och 3 (Tillbaka lämnar sidan; ark utan fokusfälla): samma fel i mina tre ark.
- Plats 18: reglaget är 30 px högt på mobil.
- Plats 22 (texter klipps): rutornas beskrivning kortas med tre rader på mobil (hela texten finns i källarket). Etiketter i animationerna kan läggas ovanpå varandra i små rutor (appens egen placeringslogik för skyltar är bara delvis ersatt).
- Plats 10 (uppspelningen går vidare medan man läser): scenerna avancerar automatiskt, 3,5 s efter animationens slut. Det är för snabbt för den som läser texten. Bör vara paus-som-standard efter första scenen, eller avancera först när besökaren trycker.
- Plats 7, 11, 23, 24 (språk): prototypens egna texter är bara svenska och rutornas texter följer appens språkval i datan, men ingenting är översatt eller granskat här.
- Plats 2 (liggande skärm och zoom): inte provad.
- Ny brist: **tema täcker bara 20,8 % av händelserna** (kritikens villkor). I teatern fyller regissören ut med händelser utanför temat, men temat "Människoarter" har 0 listade händelser och blir tomt, och teman utan bilder (Litteratur, Musik) ger nästan bara "Plats"-rutor. Inte provat per tema.
- Ny brist: den automatiska regissören kan ställa saker intill varandra som ser som ett samband utan att vara det (Isandlwana bredvid kakaoplantering). Det är sant "inom N år" men inte historiskt meningsfullt; en historiker måste granska regeln (fönstret 30 till 5 000 år efter tidsdjup, minst 1 500 km mellan rutorna) och urvalet.
- Tid som egen axel: den som vill se "vad hände 1348" har ingen väg dit annat än Sök efter en händelse från det året. Kritiken (H) säger uttryckligen att tid inte kan ersättas av tema.

**Vad jag inte tål:** att regissörens automatiska sambandsval blir osynligt. Därför står regeln i klartext i varje scen och i källarket.

## Risker

- Prestanda: varje ruta har en egen WebGL-kontext och en egen 4096x2048-kartstruktur, plus stödgloben (4 till 5 kontexter på en telefon). Mätt bara i programvaru-GL i molnet (långsamt, jag bedömer inte bildfrekvens). Riktig telefon: ej provad; Cannae gav 6 bilder/s i en tidigare mätning. En produktionsversion behöver en delad renderare med flera vyer (scissor) och lägre kartupplösning per ruta.
- Hela bygget förutsätter att provlägeskoden (126 animationer, 483 figurformer) är sakligt granskad; animationernas påståenden är inte mina att ändra.
- Menyn (Hjälp, Lärare, Inställningar, Integritet, Förslag, Om): inte designad. Måste finnas, till exempel som en enda "Mer"-sida, annars ersätter vi 33 kontroller med ett gömt problem.
- Språkväxling (Fem språk) och tilltal (du/Sie) ej gjort.
- Skapar ett nytt beroende av att varje tema har rutor med bild: Saknas-listan blir en förutsättning, inte en bonus.
- Laddvikten är densamma som dagens och 9 MB data hämtas innan första bilden.

## Vad jag inte provade

Riktig telefon och bildfrekvens; skärmläsare; andra språk än svenska; alla teman var för sig (jag körde Samtidigt-utvalda, Mat och grödor, Teknik och medicin och en sökning); Platt vy; lugn rörelse; liggande mobil och 150-200 % zoom; Tillbaka-knappen; en händelse som saknar källa i datan; delning av länkar; produktionsbygge (jag körde via en import map som slår på provlägesflaggan, `p9-samtidighetsteatern/prova-bygge.js`, och `app.html` är en kopia av appen för jämförelse).

## Vad kostar det att bygga på riktigt (grovt)

Cirka **15 till 25 arbetsdagar** för en första version som tål granskning, i den här ordningen:
- **Återanvänds oförändrat:** `js/globe.js`, `js/animationer/*` (23 scener), `js/figurer*.js`, `model.js`, `region-frame.js`, all data i `data/`, typsnitt, färgvariabler.
- **Nytt, redan skissat i `teater.js` (cirka 400 rader):** scenregissören (akter ur tema och funfacts), rutvärden, stödgloben, de tre arken. 3 till 4 dagar att göra produktionsfärdigt med riktig etikettplacering (porta `placeraLappar` ur `animationer.js`).
- **Nytt och dyrt:** delad renderare med flera vyer för mobil prestanda (3 till 5 dagar), tillgänglighet (fokusfälla, historik/Tillbaka, skärmläsare, 3 till 4 dagar), översättning till fyra språk och tilltal (2 till 3 dagar), menyn "Mer" (1 dag), tester och granskning av regissörens urval (2 till 3 dagar).
- **Tas bort:** lager-, förvals-, tur- och tidslinjekoden är inte gratis att ta bort heller (tester och data hänger ihop); räkna 3 till 5 dagar för det.
- **Utanför kod:** fler figurer och mänskligare figurer (konstnär eller flera dagar kodning per figurfamilj), samt Saknas-listan för teman utan bilder.

## Hur det passar en fysisk glob

Mycket bra och lugnare än de flesta idéer: den fysiska globen *är* stödkartan. Skärmen visar två till fyra rutor i färgerna A-D, och globen lyser upp (LED) de platserna i samma färger medan scenen spelas. Då behöver globen inte vara en skärm; den ska bara kunna peka på tre till fyra punkter åt gången, och rutorna kan vara en vanlig skärm eller projektion bredvid. Temat väljs med ett vred eller en knapp, som i prototypen. Svagheten är att en fysisk glob inte rymmer tidsaspekten, som här bärs av texten och skärmen.
