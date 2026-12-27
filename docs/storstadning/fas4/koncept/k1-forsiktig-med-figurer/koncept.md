# k1: Dagens sajt, rensad, med scener (nyckel k1-forsiktig-med-figurer)

Storstädningen (#4572), fas 4, byggare. 2026-12-26. Prototyp: en fristående ändrad kopia av `f3/p0-forsiktig` (aldrig ihopslagen med repot, ingen fil i `data/` ändrad, repot och `f3/` orörda). Körs på `http://localhost:8871/k1-forsiktig-med-figurer/index.html` (server: `cd (arbetsmapp) storstadning/f4 && python3 -m http.server 8871`). Skript och rådata: `skript/` och `bevis/`.

Art: UPPMÄTT = mätt av mig med skript i den här kopian (Chromium, programvaru-GL, 400x800 respektive 1280x800); SETT = sett i en skärmbild jag själv tagit; GISSAT = bedömning; EJ PROVAT anges med skäl. Bildfrekvens bedöms inte.

## Mening

Samma glob, tidslinje och drag som i dag, men med ett enda första val (åtta teman i stället för lager, förval, 22 teman och kategoriknappar), en synlig Sök-knapp, en startbild som visar mammuten och pyramiden samtidigt, källan under texten och figurerna och animationerna ute ur provläget.

## Det vilda

Det vilda är att scenerna blir synliga i vanliga sajten: de 3D-figurer och animationer som i dag bara finns bakom `?prova=` står nu på globen och i faktarutan utan någon adress, och sajten börjar med samtidighet (pyramiden och mammutarna vid 2550 f.Kr.) i stället för en slumpad dag. Allt annat är avskalat: 33 kontroller blir 7.

## Slaktlista (samma 14 punkter som p0, döljs, inget raderas)

1. Händelser-växeln. 2. Lager-panelen med 22 lager. 3. De 8 förvalen. 4. De 22 temana som egen lista (blir de åtta). 5. De cirka 30 kategoriknapparna. 6. Turknappen och turlistan. 7. Menyn med 19 poster (blir 8). 8. Stegknapparna, hastighetsknappen, skalvalet, teckenraden. 9. De 12 Visste du?-romberna på tidslinjen. 10. Sök-flikarna och Ordna/Gruppera. 11. Börja här, Dagens citat, Kom igång, Bjud på en kaffe. 12. Platt karta, Gammal karta, Jämför två tider som ingångar. 13. Språknappen i toppraden (flyttad till Meny). 14. De 16 tidsåldersskinnen (ett faktakort).

Lagt till jämfört med p0: ingen slaktpunkt. Provlägena `overraska`, `gissa`, `svarar` och `medaljer` är avstängda i kopian (de låg på som standard i dev-bygget och hade lagt till kontroller); bara `animationer` och `figurer` är på (se Ändringar).

## Vad som är lånat från vilket koncept (och hur det syns)

| Idé | Från | Byggt i k1? | Hur |
|---|---|---|---|
| S1 hemvy: mammuten och pyramiden som startbild, 0 tryck | p6-rummet | Ja, enkelt (en prototyp, ingen formgiven hemvy) | Utan delad adress sätts året till 2550 f.Kr. (-2549) och globen vrids mot Egypten (`js/koncept/k1.js`); det befintliga Visste du?-kortet `mammut-pyramid` visas (dess egna `show`-spann -2650 till -2450). Bild: `bevis/start-mobil.png`, `bevis/start-dator.png`. |
| F1/F2 scenmotorn i faktarutan och samtidighetsscen | p8-scenen | Använder appens egen motor i stället för p8:s: `js/animationer.js` och `js/figurer.js`, påslagna som standard. En ruta med två scener bredvid varandra (p8 `?sam=1`) är inte byggd. | Knappen under källraden i faktarutan; den befintliga samtidighetsscenen (Mohenjo-daro: Caral och Cheopspyramiden) visas som exempel. |
| K1/K2 källraden under texten, Källorna skiljer sig öppet | p5-berattaren | Delvis | K1: en rad `Källor: …` med länkar direkt under statusraden i faktarutan, och en källrad per led på Visste du?-kortet. K2: appens egna anteckning (`note`, till exempel "Om kalendern" på Hastings) står redan öppen i faktarutan; jag har inte ändrat den och inte prövat en händelse med `disagreement`-anteckning (959 finns). |
| S6 långt tryck eller Enter öppnar Samtidigt, med synlig knapp | p2-inga-knappar | Delvis | Synlig knapp: översta raden "Samtidigt: alla teman" i temaarket. Enter/mellanslag på Visste du?-kortets handtag öppnar kortet (UPPMÄTT: `half`). Långt tryck är inte byggt. |

## De tre uppgifterna, steg för steg (400x800, UPPMÄTT med skript, `bevis/bevis-resultat-mobil.json`)

Tryck räknas som i fas 0: ett tryck, en skrivning eller en scroll = 1.

1. **Hastings med källa: 4 tryck (i dag 9).** Sök (1), skriv "Hastings" (2), träffen "Slaget vid Hastings" (3; raden "Källor och osäkerhet · 2 källor · Händelsen: två källor stämmer" och raden "Källor: Battle of Hastings – Wikipedia · Wikidata Q83224" syns i bild utan scroll, y 462 och 517 av 800), källänken (4). Länken öppnar en ny flik; extern sida laddades inte. Skillnad mot p0: 5 tryck, eftersom raden i p0 måste öppnas. Bild: `bevis/hastings-mobil.png`, dator `bevis/hastings-dator.png` (också 4).
2. **Samtidighet (pyramiderna och mammutarna): 0 tryck till texten, 2 tryck till källraderna.** Sidan startar med Visste du?-kortet "Medan Cheopspyramiden byggs lever det fortfarande ullhårsmammutar på Wrangelön …" (SETT, hemvyn). Handtaget (1) ger halvt kort, (2) fullt kort med en källrad per led: Wrangel Island – Wikipedia och Pečnerová m.fl. 2017 för mammutarna, Great Pyramid of Giza – Wikipedia och Wikidata för pyramiden (båda i bild). Efter ett tryck ligger källraderna under det halva kortets synliga del (iBild: sant i mätningen, men raderna är lika långa som ett helt kort, så läsbarheten är inte bedömd). Dagens väg (årtalet, 2550, f.Kr., Gå = 4 tryck) är inte omkörd i k1. Bild: `bevis/samtidighet-mobil.png`.
3. **Ett tema från start till slut: 2 tryck till aktivt tema (i dag 4).** "Välj ett tema" (1), "Krig och fred" (2); året sattes till 1066 med skript (räknas inte), 6 händelser i temat nära året. Temaarket har nio rader (SETT): "Samtidigt: alla teman" och de åtta teman. Bilder: `bevis/tema-mobil.png`, `bevis/tema-mobil-2-krig.png`. Tur och retur 4 (inte omkört i k1, samma kod som p0).
4. **Figur: 4 tryck** (Sök, skriv, träff, knappen). Knappen heter "Visa tid och plats" för Hastings (animation med slagfält) och "Spela ögonblick" för Mohenjo-daros samtidighetsscen; efter tryck byter knappen till "Stoppa ögonblicket" (UPPMÄTT) och Esc stoppar scenen (UPPMÄTT: knappen blir "Visa igen").

## Figurer och animationer

Hur: i kopian är `PROVLAGE = true` (`js/prova-bygge.js`) och `PA_PA_DEV = ['animationer', 'figurer']` (`js/prova.js`), så de två lägena är på utan `?prova=` och inga andra prov. Ingen ny figurkod: `js/figurer*.js`, `js/animationer/*` och `data/moments.json` är appens egna (i kopian ligger koden som filer från p0, inte symlänkar; `data/` är symlänk dit).

Vad syns (SETT i bild):
- På globen: stilla 3D-figurer vid markörerna, till exempel mammut och pyramid på startglobens ovansida och vid Egypten på datorn (`bevis/start-dator.png`); en liten figurkälla vid Överhogdalsbonaderna i `bevis/hastings-mobil.png`.
- I faktarutan: knapp under källraden (`bevis/figur-mobil-2-faktaruta.png`). Tryck startar scenen: Hastings slagfält med Harolds och Vilhelms härar, bildtext "Schematisk skiss", "Illustration, inte skalenlig", Stoppa ögonblicket (`bevis/figur-mobil.png`, 7 s efter tryck).
- Samtidighetsscen: den befintliga scenen (Mohenjo-daro) visar Caral i Peru och Cheopspyramiden på en världskarta med årtal (`bevis/figur-mobil-3-samtidighet.png`).

Inte byggt: en ruta med två scener (p8 `?sam=1`), 'Spela tema' som spelar scener, märkning 'scen finns' i träfflistan, Platt vy med slutbild. Täckning (LÄST ur Domstolens räkning, ej kontrollerad av mig): 590 av 4 365 händelser har figur eller animation, så 86,5 % av händelserna visar ingen knapp.

## Före och efter (UPPMÄTT av mig i den här kopian)

| Mått | I dag | k1 | Art |
|---|---|---|---|
| Synliga kontroller vid start, mobil 400x800 | 33 (Domstolens/advokaternas mätning, ej omkörd av mig) | 7: årtalet, Sök, Meny, Visste du?-handtaget, Välj ett tema, Spela, tidsreglaget; 0 under 44 px | UPPMÄTT (`skript/mat.js`, `bevis/mat-start-mobil.json`) |
| Synliga kontroller vid start, dator 1280x800 | 82 (fas 0, LÄST) | 13 (kortet är öppet på datorn: två bilder, Dölj, två händelseknappar och två fält utan namn); 4 under 44 px | UPPMÄTT (`bevis/mat-start-dator.json`) |
| Tryck Hastings med källa / samtidighet / tema | 9 / 4 / 4 | 4 / 0 (text), 2 (källrader) / 2 | UPPMÄTT |
| Fri yta vid start, mobil (träffprov 80 000 punkter, andel där globens canvas är överst) | 53,4 % (LÄST ur p0) | 58 % | UPPMÄTT |
| MB vid start (okomprimerat, lokal server, tom cache) | 10,77 MB i 236 resurser (p0, LÄST ur p0:s mätning; adv 10,88) | 13,26 MB i 300 resurser | UPPMÄTT (`skript/vikt3.js`, med resursbufferten höjd till 2000; Chromiums standard 250 klipper annars räkningen) |
| varav scener (figurkod, moments.json, prov-moduler) | provläge, laddas inte | 61 filer, 2,29 MB | UPPMÄTT (filer vars namn innehåller figurer, animation, moments, prova, vasen) |
| MB efter Hastings och tryck på scenknappen | ca 19,5 MB efter Hastings för p0 (adv-p0, LÄST) | 28,07 MB i 422 resurser | UPPMÄTT (`skript/vikt2.js`); vad som laddas (figurtexturer, animationsdata, händelsefiler, källregistret) har jag inte delat upp |
| Menyposter | 19 | 8 | LÄST ur p0 |

Anmärkning om MB: mina första tal (15,5 MB och 12,12 MB, 250 resurser) var fel: Chromiums resurslogg rymmer bara 250 poster och klippte räkningen. Jag höjde bufferten och mätte om; siffrorna ovan gäller. Mellan dem ändrade jag också så att källraderna bara fylls när kortet inte är stängt (annars laddades källregistret, 3,45 MB, redan vid start). Ingen kod eller data är raderad, så vikten sjunker inte. Scenerna som standard kostar alltså +2,5 MB vid start (13,26 mot 10,77) och mycket mer när en scen spelas.

## Golvet (UPPMÄTT, `bevis/golv-resultat.json`)

- 400 px: ingen sidoscroll vid start, med öppet temaark, efter Hastings och med scen igång; även 320x568 vid start. 0 kontroller under 44 px vid start på mobil.
- Tangentbord: Tab går globen, årtal, Sök, Meny, Visste du?, tema, Spela, tidsreglage och sedan ut ur sidan (14 Tab). Enter på handtaget öppnar kortet. Temaarket: Enter öppnar, Tab stannar i arket (12 Tab, alla inne), Esc stänger och fokus hamnar på temaknappen. Tillbaka stänger arket och sidan står kvar. Esc stoppar en spelande scen.
- Konsolfel: 0 i alla körningar (`fel` tom).
- Ej provat: skärmläsare, riktig telefon, kontrast mätt för de nya källraderna, reducerad rörelse, liggande telefon i k1, 200 % zoom.

## Källor (källpolicyn)

Inget nytt påstående är skrivet. Hemvyn visar ett befintligt Visste du?-kort (`mammut-pyramid`, review two-sources) vid dess eget spann. Källraderna hämtar titel, länk, licens och kontrolldatum ur `data/sources.json` via händelsernas `sources` (SETT: Wrangel Island – Wikipedia, Pečnerová m.fl. 2017, Great Pyramid of Giza – Wikipedia, Wikidata, Battle of Hastings – Wikipedia). Scenerna har sina egna källor och sin bildtext i data (`Om bilden och källan`). Temat är ett filter över kategorierna. Inga bilder eller data tillagda, ingen licens berörd.

## Risker

- Scenerna som standard kostar +2,5 MB vid start (13,26 MB) och 28 MB efter en spelad scen (UPPMÄTT); 3D på riktig telefon är inte provad (programvaru-GL). Det är den största risken i konceptet (laddvikt före första glob), och Domstolens scenindex (4-6 dagar) behövs om scenerna ska bli standard.
- Källregistret (3,45 MB) laddas första gången kortet öppnas på mobil, och direkt på datorn där kortet är öppet.
- Hemvyn är en förenkling: den ändrar bara start-året och kameran. "Samtidigt: alla teman" tar inte tillbaka till hemvyn. Besökare med delad länk får sin länk (hemvyn är då inte på). Kameran mot Egypten döljer Wrangelön, så bara pyramiden syns på globen vid start.
- Alla fyra lånade idéer är bara delvis byggda; ingen av dem är granskad av historikern eller ux-tillgänglighet.
- Ny UI-text är bara på svenska: "Källor:" i faktarutan, "Källorna laddas …". Resten av ny text ärvs från p0 (se `andringar.md`).
- 86,5 % av händelserna har ingen scen, så knappen saknas oftast; besökaren kan tro att den är bruten.
- Provläget `animationer` och `figurer` som standard är DasKrokodils beslut och kräver historikerbatch (Domstolen) innan något av detta byggs på riktigt.
- Alla risker och ej lösta fynd i `f3/p0-forsiktig/koncept.md` gäller fortfarande (laddvikt, lärarverktyg dolda, rymdbanornas not, översättning).

## Vad som inte provades / vad jag inte hann

- Dagens väg till samtidighet (årtalet, 2550, f.Kr., Gå) i k1 och Tur och retur för tema i k1: inte omkörda.
- Disagreement-anteckningar öppna på kortet (K2): bara Hastings ("Om kalendern") sedd.
- Långt tryck (S6), ruta med två scener (F2), märkning av träfflistan, 'Spela tema', Platt vy med slutbild.
- Andra språk än svenska, riktig mobil, skärmläsare, 200 % zoom, mörkt/ljust, kontrast, bildfrekvens.
- Fas 0:s mått för dagens sajt (33 kontroller, 9/4/4) är lästa ur Domstolens underlag, inte omkörda mot en ren kopia.

## Not om körningen

Jag körde i ett läge med fel: mitt första `pkill -f chrome-headless-shell` stängde alla webbläsare på maskinen, även sådana som andra byggare kan ha haft igång. Det påverkar inte mina mätningar men kan ha avbrutit någon annans körning.
