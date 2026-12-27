# Världsremsan (p3-ingen-glob)

**Tvång 3: ingen glob i mitten.** Prototyp: `http://localhost:8833/p3-ingen-glob/index.html` (egen server). Fristående sida, aldrig ihopslagen med appen. Inget i repot är ändrat.

**Mening (23 ord):** Välj ett tema; sidan blir en lodrät remsa av ögonblick där varje kort visar hela världen, en rad per världsdel, vid samma år.

**Det vilda:** Ögonblicket kan *lyssnas på*. Varje världsdel har en tonhöjd, varje händelse i kortets tidsfönster en ton, mitten är "nu", så att samtidighet blir ett ackord av världen (7 sekunder, knappen finns i källarket). Dessutom vilt: huvudvyn har ingen karta alls. Geografi är fem rader (Afrika, Europa, Asien, Amerika, Oceanien); en liten världskarta ("Var?") finns bara i källarket. Lyssnar-läget är provat så att det kör utan fel och schemalägger 52 toner (uppmätt), men jag har inte hört det (ej provat med öra) och vet inte om det är vackert eller bara obegripligt.

## Vad det är
- **Ett val:** temaväljaren, 9 poster: *Samtidigt* (de 57 "samtidigt"-sammanställningarna ur `funfacts.json`) och 8 grupper byggda på de 15 kategorierna (Krig och konflikter; Riken och civilisationer; Tro och kultur; Vetenskap och upptäckter; Människa och natur; Hälsa och katastrofer; Ekonomi och handel; Sport, lek och barn). Under dem en rad "Smalare teman (21)" med de handplockade teman ur `teman.json` (till exempel Mat och grödor). Grupperingen av kategorier är mitt förslag och kräver DasKrokodils ok (kategorierna är en fast lista); inga kategorier ändras i datan.
- **Remsan:** högst 40 (60 för Samtidigt) ögonblick, jämnt fördelade i tiden, två källor och större händelser först (mekaniskt urval, ingen kurator). Rullningen är tiden. Det finns inget tidsreglage.
- **Ögonblickskortet:** år, rubrik, plats, kort sammandrag, källraden (första källans titel + antal + granskningsnivå), eventuell "Visste du?"-mening ur funfacts, ett **samtidighetsdiagram** (fem rader, tid åt höger, streckad lodlinje = ögonblicket, rektanglar för förlopp, prickar för enstaka år) och fem textrader "Samtidigt i världen" (en per världsdel, med kategori och hur långt från ögonblicket). Fönstret är ±3 % av avståndet till nutid, minst ±15 år (Hastings ±29, pyramiderna ±139, 3,3 miljoner år sedan ±99 061). Rader utan händelse säger "Inget i vår data inom ±N år". Förlopp som är över åtta gånger längre än fönstret ritas som tunn bakgrundslinje och väljs bara om inget annat finns.
- **Skenan** (höger kant, 44 px): enda tidsstyrningen: dra eller piltangenter, ett streck per ögonblick. Visar var i temat man är.
- **Sök** (ett tryck, överst): händelse, plats eller årtal. Ett årtal ger också "Hela världen år N" (ersätter Hoppa till år-rutan). Träffen fästs in i remsan på rätt plats.
- **Källarket:** ett tryck på kortet. Alla uppgifter i kortet med sammandrag, osäkerhetsnotering (öppet om källor är oense), granskningsnivå, källornas titel, licens, kontrollerad-datum och länk, samt "Var?"-kartan och Lyssna.

## Slaktlistan (det som försvinner)
1. Globen som huvudvy (three.js 0.160.0, 4096x2048-canvas, 3D-markörer, bågar, kluster, regionvyn).
2. Dra-i-tiden-reglaget, de två tidsreglagen, tidsintervallet, uppspelningen (hastigheter, auto-paus, två Fortsätt) och Hoppa till år-rutan (431 px hög).
3. Lager-panelen (22 lager) och "Behåll mina lager".
4. De 8 förvalen.
5. De 22 teman som egen lista och de cirka 30 kategoriknapparna (två paneler): ersätts av 9 poster plus en hopfälld rad.
6. Turerna (33) som toppknapp och egen lista; turen blir ett tema, men resor som färdas över kartan försvinner.
7. Hela hamburgermenyn "Meny" med gruppen Visa, och de elva Sök-flikarna (en ruta, en lista).
8. Platt vy och affischen (remsan är den platta vyn).
9. Läget Meanwhile/Samtidigt som eget läge (blir hela sidan), fokusläget för korta krig, Jämför två tider och Gammal karta (och därmed kraschen F-01).
10. Startkortet "Start here", Kom igång-introt, Did-you-know-fliken och Dagens citat.
11. Lektionsläget, Quiz, Dagens fråga, Samtidighetsjakten, lärarruta, utskrift och QR (flyttas ut ur produkten; kräver DasKrokodils beslut, lärare förlorar mycket).
12. De 26 provlägena och animationerna/3D-figurerna (inte nåbara från remsan).
13. Rikena som områden på karta och bildlagren (ingen karta, ingen yta att rita dem på). **Det här är den dyraste förlusten** i en produkt som handlar om samtidighet på olika håll.
14. Fem språk i prototypen: bara svenska är byggt (se risker).

**Allt nytt betalas med två borttagna saker:** remsa+kort (globen, och tidsreglage+uppspelning); skenan (de två tidsreglagen, tidsintervallet); årtalssök "Hela världen år N" (Hoppa till år-rutan, ±-knapparna); Lyssna (Dagens citat, Börja här); "Var?"-kartan (Platt vy, affischen); teman i 9 poster (lagerpanelen, förvalen).

## Hur de tre uppgifterna går till
Alla tre är körda med verkliga klick (Playwright) på 400x800 och 1280x800; skärmbilder i `bevis/`.

1. **Hastings 1066 och källan** (3 tryck, dagens 9): (1) tryck på sökknappen, skriv "hastings" (fältet är redan markerat); (2) tryck på träffen "Slaget vid Hastings", kortet fästs in och visas med källraden synlig i texten ("Källor: Battle of Hastings – Wikipedia + 1 till · Två oberoende källor jämförda") efter **2 tryck**; (3) tryck på kortet: källarket med båda källornas titel, licens (CC BY-SA 4.0, CC0), kontrollerad-datum och länk. Att följa länken ut är ett fjärde tryck. Skärmbilder: `-sok-`, `-hastings-`, `-hastings-kalla-`.
2. **Samtidigt med pyramiderna/mammutarna** (2 tryck, dagens 4): (1) sök, skriv "cheops"; (2) tryck på "Cheopspyramiden byggs". Kortet visar rubriken (Afrika, Giza), funfact-meningen "Medan Cheopspyramiden byggs lever det fortfarande ullhårsmammutar på Wrangelön" (framhävd), och raden Asien: De sista ullhårsmammutarna, pågick då (3000 f.Kr.–2000 f.Kr.), med diagrammet där rektangeln korsar lodlinjen. Startkortet är inte pyramiderna utan det äldsta ögonblicket (3,3 miljoner år sedan), så jag räknar inte med någon nolltrycksväg; siffran är 2. Skärmbild: `-samtidighet-`.
3. **Ett tema från start till slut** (2 tryck för Krig, 3 för Mat och grödor; dagens 4): (1) tryck Tema, (2) tryck "Krig och konflikter" (för Mat: (2) "Smalare teman", (3) "Mat och grödor"). Sedan rullar man 40 (Mat: 30) ögonblick, från 1274 f.Kr. till 2006, ca 31 900 px på mobil (ca 40 skärmar), eller drar skenan. Sista kortet följs av "Slut på urvalet". Skärmbilder: `-temaval-`, `-tema-`, `-tema-mitt-`, `-mat-`.

## Före och efter (mätt i Chromium 400x800 om inget annat sägs)
| Mått | Dagens app | Världsremsan | Art |
|---|---:|---:|---|
| Synliga kontroller vid start, mobil | 33 (min egen körning 34) | **4** (tema, sök, skena, kortet) | uppmätt, samma skript |
| Synliga kontroller vid start, dator | 125 | 4 | uppmätt |
| Tryck Hastings / samtidighet / tema | 9 / 4 / 4 | 3 / 2 / 2 (Mat: 3) | uppmätt (mina), uppgivet (dagens) |
| Fri yta för huvudinnehållet, mobil | ca 45 % (bildläsning) | **82,8 %** (dator 89,8 %) | mitt: uppmätt (allt utom fast sidhuvud och skena); dagens: sett/gissat, appen har ingen fast layout som skriptet kunde mäta |
| Laddvikt vid start | 12,2 MB (12 s, Chromium utan språkinställning, alltså engelskt UI) | **6,15 MB** (2,5 s) | uppmätt med nätverkslogg, okomprimerad |
| Laddvikt för alla tre uppgifterna i en session | ej mätt | 6,2 MB mobil / 6,9 MB dator | uppmätt |
| Källa inom ett tryck | 2-3 tryck från öppet kort | synlig i kortet, full information 1 tryck | uppmätt |

Vad de 6,15 MB består av: `sources.json` 3,45 MB, `genererat/handelser.json` 1,6 MB (alla 4 366 händelser, enbart rubriker/platser/årtal), ett periodfält 0,3-0,7 MB, `funfacts.json` 0,13, `teman.json` 0,09, typsnitt ca 0,1. Allt är okomprimerat via Pythons testserver; på riktig värd blir det lägre (ej mätt). `sources.json` skulle behöva delas för att komma under 3 MB (gissat: lätt).

## Golvet
- **400 px:** ingen sidscroll vid 320, 267 (motsvarar 150 % zoom på 400), 400, liggande 844x390, 640x400 (200 % zoom) och 1280 (uppmätt: scrollWidth minus clientWidth = 0 i alla; en första bygg hade 52 px överskott vid 267, rättat). Minsta text 14 px i HTML och 13,5 px i diagrammets axel och radnamn (uppmätt, skriptet sökte minsta teckenstorlek). Tryckytor: temaknapp 44 px hög, sök 44x44, skena 44 px bred, resultat i listor minst 46 px, stäng 44x44.
- **Tangentbord:** Tab-ordning hoppa-länk, Tema, Sök, skenan, sedan korten (uppmätt; skenan flyttades i DOM före korten efter att jag såg att den kom sist). Skenan är `role=slider` med piltangenter, PageUp/Down, Home/End (provat, ögonblick 2 till 3 efter två nedtryck med rätt `aria-valuetext`). Alla rutor är inbyggda `<dialog>` med `showModal()`: Tab stannar inne i rutan (provat 8 Tab i Källor, ruta Teman), Escape stänger och fokus går tillbaka till kortet (provat). **Tillbaka stänger rutan i stället för att lämna sidan**; temabyte och sökträff blir egna historieposter och Tillbaka går tillbaka till föregående tema och kort (provat). Diagrammet är `role=img` med beskrivning, radtexten under är det tillgängliga alternativet.
- **Låg och zoomad skärm:** rutorna rullar och stäng-knappen syns (provat vid 844x390, 640x400, 267x533, 320x568). Bilder: `-liggande-mobil.png`, `-zoom150-mobil.png`.
- **Inte provat:** skärmläsare, riktig telefon, Safari/Firefox, mörkt/ljust läge, kontrast mätt med verktyg (färgerna är nära de i appen, men jag har inte räknat kvoter).

## Källor
- All data ur `data/` via relativa sökvägar: `genererat/handelser.json` (index), `genererat/handelser-<period>.json` (sammandrag, noter, källor), `sources.json`, `funfacts.json`, `teman.json`, `land.json` (bara "Var?"-kartan, hämtas när källarket öppnas).
- **Källpolicyn:** varje händelse som visas har en källa i `sources.json` (uppmätt: alla 4 366 händelser har minst en källa och alla ids finns; 0 saknas). Källraden är synlig i kortet; källan, licensen, kontrollerad-datum och länk finns ett tryck bort. Granskningsnivån står som två ord ("Källa kontrollerad", "Två oberoende källor jämförda"). Är källorna oense visas anmärkningen öppet i källarket ("Källorna skiljer sig", Hastings visar kalenderanmärkningen). Visa-bara-när-hämtad: om källorna inte går att hämta står "Källorna kunde inte hämtas just nu. Ingen granskningsstatus visas" (provat offline), aldrig "kontrollerad" utan att källan är läst.
- **Teman utan egen introtext.** 20 av 22 teman har noll källor (fas 1 F-05), så prototypen visar *ingen* temaintro. Den ersätts av en neutral rad utan sakpåstående. Funfact-mening visas bara tillsammans med sina händelsers källor.
- **Region** beräknas ur koordinater med enkla regler (inte ur data); mina 39 testpunkter och 3 händelser (Cheops, mammutarna, Hastings) (Karthago, Alexandria, Mecka, Konstantinopel, Wrangelön, Hawaii, Island m.fl.) landar rätt (uppmätt). Rader är ingen faktauppgift i datan; det är min tolkning.
- Ingen text kopieras: alla sammandrag är dataposternas egna.

## Mot kritiken (fas 2-syntesen och fas 1-listan, läst efter första utkastet)
Jag skrev v1 (`koncept-utkast-v1.md`, `utkast-v1/`) blint. Sedan läste jag `f2/fas2-kritik.md` och rubrikerna i fas 1:s fellista och ändrade prototypen på åtta punkter. Allt här är prövat i prototypen om inget annat sägs.

**Brister i dagens sajt som konceptet löser**
- *Fynd 6, för många sätt att välja* (85 poster i fyra menyer, 111 val): ett val, 9 poster + 1 hopfälld rad. Utkastet hade 36 i en lista; kritiken sa 8-12, så jag byggde om till 9.
- *Fynd 5, Källor har tio namn och status upprepas upp till fyra gånger; Hastings kräver 7 tryck:* ett ord ("Källor"), nivån en gång på kortet, 3 tryck (2 till synlig källa).
- *Sök gömd tre nivåer ned (6 kritiker):* sök är en toppknapp, ett tryck.
- *Fynd 1, Tillbaka lämnar sidan när en ruta är öppen:* åtgärdat och provat (se ovan).
- *Fynd 3 och F-16, dialoger fångar inte fokus:* de inbyggda `<dialog>` löser det utan egen kod (provat).
- *Fynd 2, F-02, F-18, Hoppa till år 431 px, 150 % zoom:* rutan är borta, år går via sök; liggande/zoom provat utan sidscroll.
- *Fynd 4, F-01, Gammal karta fryser sidan 40-60 s, och F-03, "Laddar globen" för evigt:* koden finns inte längre i konceptet, ingen canvas, ingen three.js.
- *F-04, faktaruta på "Laddar…" med "0 källor" men "kontrollerad":* kortet visar aldrig nivå utan läst källa, och fel visas med "Försök igen" (provat offline). *F-12, rå "Failed to fetch"* och *F-15, offline tyst:* samma åtgärd.
- *F-05, 20 av 22 teman utan källa:* ingen temaintro visas alls.
- *Text under 14 px, pekytor under 44 px:* höjt i prototypen (utkastet hade 12 px och en 36 px skena).
- *Tom glob vid start:* sidan startar med innehåll (ett kort, inte en tom bild). *Intro leder inte till innehåll:* här är introt innehållet.
- *Hemvyn Samtidigt måste finnas kvar och varje tema behöver "Samtidigt i andra teman" (69 av 106 kort korsar teman):* varje kort i varje tema har fem samtidighetsrader med kategorinamn, så korsningen mellan teman är hela poängen. Flaggskeppet mammut-pyramid är ett eget ögonblick.
- *Temana måste täcka alla händelser (22 teman täcker 20,8 %):* de 8 grupperna täcker alla kategorier (uppmätt: summan 4 364 av 4 366, de två återstående saknar koordinat eller är utkast och visas inte).

**Nya brister konceptet skapar**
1. **Lång sida.** Ett tema är ca 31 900 px på mobil (40 skärmar). "Från start till slut" är 40 svep utan översikt; skenan har bara streck. (uppmätt)
2. **Mekaniskt urval tappar kända händelser.** Hastings finns i datan men blir inte ett av 40 stopp i Krig (uppmätt: ögonblickens år innehåller inte 1066). Man hittar den bara genom sök. En historiker eller DasKrokodil måste kurera teman, annars blir "ett tema" tunnare än dagens 661 krigshändelser. 
3. **Ingen karta = ingen plats.** Platsen är en textrad och fem rader; "Var?" ligger ett tryck bort. Rikenas ytor och bildlagren försvinner. Det är i konflikt med ägarens uttalade bild av projektet (globen), och jag tål det inte utan hans uttryckliga val. Se risker.
4. **Region är en tolkning.** Egeiska öarna, Kaukasus och västra Papua hamnar fel; "pågick då" om förlopp över 1000 år kan ge falsk samtidighet (jag dämpar det med bakgrundslinjer, men raden väljer *en* händelse per världsdel, inte den viktigaste).
5. **6 MB första laddning** (okomprimerat), mest `sources.json`.
6. **Smalare teman gömda** bakom ett extra tryck: "Mat och grödor" kostar 3 tryck mot 2.
7. **Fem språk saknas.** All ny text är bara på svenska; översättningsskulden är ca 30 UI-strängar i fyra språk och att alla sammandrag redan finns översatta (filer finns, ej kopplade i prototypen).
8. **Lyssna** är oprövat i örat och kan vara en gimmick.

**Det jag inte tål** (alltså kritik jag inte kan bemöta med den här prototypen): inget användartest, ingen historiker har prövat grupperingen, ingen lärare har sagt att de klarar sig utan lektionsläget, och ingen har sagt att "globen" i namnet Historia-globen kan vara ett litet "Var?"-kort.

## Risker
- Produktens namn och idé (globen) motsägs; konceptet bör provas som *ett av två lägen* hellre än att ersätta globen (rekommendation, inte mätt).
- Urvalet av 40 ögonblick per tema måste kureras av människa; mekaniskt tappar det Hastings (uppmätt).
- Region-reglerna är grova (se ovan).
- Lärarna förlorar lektionsläge, utskrift och QR (k14, k10).
- Alla språk och alla UI-texter återstår; sammandragen finns redan på fyra språk i `data/genererat/*.<språk>.json`, men jag har inte provat dem.
- Prestanda på riktig telefon och riktig 3G: 6 MB okomprimerat, ej provat.

## Vad som inte provades
Riktig telefon, iOS-Safari och Firefox, skärmläsare, ljud i örat, användare (inga alls), engelska/tyska/spanska/franska, kontrastkvoter med verktyg, bildfrekvens (programvaru-GL, och ingen glob ritas), mörkt/ljust, tryckvänlighet med tummen, lång användning (minnesläckor), 4G/3G-nät, tillgänglighet med talstyrning. Allt som står "provat" ovan är körda skript på emulerad Chromium.

## Vad kostar det att bygga på riktigt (gissat, grovt)
Ca **12-18 arbetsdagar** för en person som känner koden: 
- **Återanvänds:** hela `data/` och `tools/dela_data.py` (inget nytt datafält behövs), `js/model.js` (kategorier, granskningsnivåer, `getJSON`, språkfiler), `js/search-index.js` (sök), typsnitten, färg- och CSS-variablerna, UI-strängsystemet i `data/ui/*.json`, källpolicyns tester. Prototypens `app.js` är 407 rader och `app.css` 105 rader (tog mig ca två timmar att bygga; det är en prototyp, inga tester, bara svenska).
- **Nytt:** remsan, ögonblickskortet, diagrammet, skenan, regionreglerna, dialoger och historikhantering (ca 5 dagar); urval och kuratering av teman (3-5 dagar med historiker); översättningar av ca 30 strängar till fyra språk (1 dag); webbläsartester och tillgänglighetskörning (3 dagar; `tests/webblasare.mjs` är 32 921 rader mest för ytor som försvinner, så mycket kan strykas); dela `sources.json` (0,5 dag).
- **Tas bort:** enligt fas 2 ca 178 av 302 JS-filer (k10, delvis bekräftat av revisorn).

## Hur det passar en fysisk glob
Bra. Telefonen blir fjärrkontrollen: remsan väljer ögonblick och globen visar *samma ögonblick* som upp till 5-7 lampor samtidigt, en färg per världsdel (samma färger som raderna), som tänds när kortet står i bild. Lysdioder på samma plats i alla världsdelar är exakt vad samtidighet är. Ögonblicksposten (år, fönster, fem platser med färg) är en liten JSON och räcker som gränssnitt. "Lyssna" kan spelas i globens högtalare. Konceptet tar bort behovet av att globen visar tid, lager och teman själv.
