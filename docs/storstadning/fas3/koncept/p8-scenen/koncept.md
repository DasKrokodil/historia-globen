# Koncept 8: SCENEN (nyckel p8-scenen)

Tvång 8: figurerna och animationerna är produkten. Prototypen körs på http://localhost:8851/p8-scenen/index.html (egen server, port 8851). Direktlänkar för prov: `?e=<händelse-id>`, `&tema=<tema-id>`, `&sam=1`, `&hall=<ms>`.

## Mening (30 ord)

Varje händelse är en liten levande scen med figurer och rörelse, ett tema är en föreställning i akter, och samtidighet är två scener sida vid sida; globen krymper till en nål.

## Det vilda

**Det vilda: du kan varken snurra på globen eller dra i tiden.** Det finns ingen tidslinje och ingen karta att dra i. Globen är en 64 px stor nål i hörnet och scenens golv, och du är publik, inte upptäcktsresande. Du väljer en föreställning (ett tema) och lutar dig tillbaka; allt du kan göra är att pausa, hoppa en akt, sätta in en andra scen bredvid ("Samtidigt") eller öppna källorna. Det är avsiktligt fel mot allt som projektet heter ("Historia-globen") och mot alla kritikernas krav på en egen tidsaxel (k11).

Prototypen bygger det: globen är inte dragbar (pointer-events av), det finns inget tidsreglage, och föreställningen går av sig själv (en akt spelas, slutbilden står 4,5 s, nästa akt).

## Vad som försvinner (slaktlistan, 16 punkter)

Allt nedan finns i dagens app och finns inte i Scenen.

1. Tidslinjen och alla åtta sätten att ändra tiden: reglaget, årtalsrutan, -100/-10/-1/+1/+10/+100, Spela 25 år/s, Hoppa till år, tidsintervallet, de två tidsreglagen och Jämför två tider. Året står bara som text (rubrik och övre högra hörnet).
2. Globen som något man snurrar, zoomar och nyper i, inklusive Platt karta/Platt vy, regionvyn och "Lugn rörelse"-inställningen som nu sköts av `prefers-reduced-motion`.
3. Kartlager-panelen: 22 lagerrader, "Behåll mina lager", Gammal karta, Upptäcktsresor och de gamla kartstilarna.
4. De 8 förvalen (data/vyer.json).
5. Kategorifilter: de cirka 30 knapparna i två paneler (färg och symbol kan bli kvar som ledtråd på nålen).
6. Teman som egen lista, turer som egen toppknapp (33 turer), fokusläget för korta krig, lektionsläget och de 21 lektionerna: temat är nu den enda föreställningen (se Risker: lärarna).
7. Menyn med 19 poster i 5 grupper och menygruppen Visa; Hjälp och Inställningar som egna ytor.
8. De elva Sök-flikarna: ersatta av ETT sökfält i samma ruta som temavalet.
9. Faktarutan med 16 tidsåldersskinn, Visste du?-kortet, "Överraska mig", Dagens fråga: fun facts blir Samtidigt-par (två scener).
10. Markörer och kluster på globen, kluster-listan, händelsernas sken och puls (globen ritar ingenting utom scenen).
11. Riken-, religions- och gränslagren, "Följ"/Fokus och Samtidigt-panelen som egen lista.
12. Spel, Quiz, Gissa, Tidsresenär, affisch-a.html, jordens läge: inget av dem ryms i en föreställning.
13. De provlägen som i dag är avstängda i produktion men levereras ändå (?prova=animationer, figurer, väsen) blir produkten i stället för skräp (kritikens plats 19).
14. Sidhuvudets sex knappar och Börja här-bubblan: ersätts av fem knappar i botten och en rad under namnet som säger vad sidan är.
15. Händelsemarkörernas tre ytspråk och fem knappformer: en komponent (knapp) i fem exemplar.
16. Allt som bygger på Visa/Dölj lager för kartans innehåll: kartan visar bara scenens egna 3D-objekt och namnskyltar.

Det nya (scenvärden, tvåscenläget och valrutan med sök och teman) tar bort fler än två saker vardera: valrutan ersätter Sök (11 flikar), Teman, förvalen, kategorifiltren och menyn; tvåscenläget ersätter Samtidigt-panelen, Visste du?-korten och den jämförande tiden; scenvärden ersätter faktarutan, lagerpanelen och provlägesvalen.

## Hur de tre uppgifterna går till

Dagens tryck (givna): Hastings 9, samtidighet 4, tema 4.

**1. Hitta Slaget vid Hastings 1066 och se dess källa: 3 tryck (dagens 9).**
1. Tryck "Välj tema" (ruta med sökfält och 22 teman öppnas, fokus står i sökfältet).
2. Skriv "Hastings" (tecken räknas inte som tryck) och tryck på träffen "Slaget vid Hastings" (eller Enter): slagfältsanimationen spelas på scenen.
3. Tryck "Källor": Wikipedia, Wikidata, English Heritage och William av Malmesbury (Fordham) visas med licens och kontrolldatum, plus hela texten och appens egen bildtext ("Källorna är oense om exakt var slaget stod"). Uppmätt med skript: 3 tryck, rätt titel och fyra källänkar.
Tangentbord: `t`, skriv, Enter, `k` (uppmätt: 4 källänkar).

**2. Se vad som hände samtidigt som pyramiderna byggdes / mammutarnas sista tid: 3 tryck (dagens 4).**
1. Tryck "Välj tema", skriv "pyramid", tryck på "Cheopspyramiden byggs".
2. Tryck "Samtidigt": en andra scen öppnas bredvid (över/under på mobil) med "De sista ullhårsmammutarna" (Wrangelön), och raden mellan dem är appens egen fun fact (`mammut-pyramid`, två-källor): "Medan Cheopspyramiden byggs lever det fortfarande ullhårsmammutar på Wrangelön. De försvinner först runt 2000 f.Kr." Källorna för båda scenerna står under Källor (ett tryck till).
(Finns ingen fun fact för händelsen väljs den händelse med scen ur datan som överlappar i tid med ±25 år och ligger över 2 500 km bort, och sidan säger det: "enligt årtalen i datan".)

**3. Ta del av ett tema från start till slut: 2 tryck (dagens 4).**
1. Tryck "Välj tema".
2. Tryck "Krigare och vapen" (13 scener ur temats 44 händelser): föreställningen går av sig själv, en akt i taget, från Terrakottaarmén (-246) till Isandlwana (1879), utan fler tryck. Uppmätt: alla 13 akter visades i ordning, slutknappen byter namn till "Slut". (Med 4,5 s slutbild per akt tar föreställningen cirka 10 minuter; uppmätt tid med 0,9 s slutbild var 214 s på mobil och 188 s på dator.)

## Före och efter

| Mått | Dagens app | Scenen | Art |
|---|---:|---:|---|
| Synliga kontroller vid start, mobil 400x800 | 33 | **5** (Välj tema, Pausa, Nästa, Samtidigt, Källor) | uppmätt med skript, räknar knappar, länkar, fält, summary, tabindex |
| Tryck: Hastings + källa | 9 | 3 | uppmätt |
| Tryck: samtidighet | 4 | 3 | uppmätt |
| Tryck: ett tema | 4 | 2 | uppmätt |
| Andel av skärmen som är scen (fri för huvudinnehållet) | cirka 45-55 % (globen mellan knappar och kort; ej mätt) | **69 %** mobil, **73,4 %** dator | min: uppmätt (scenens ruta mot fönstret); dagens: sett i bild |
| Laddvikt vid start | 10,8-14,5 MB (kritikernas mätning) | 11,84 MB (94 filer, uppmätt med svarsstorlekar) | uppmätt |

Laddvikten blev alltså inte lägre: prototypen återanvänder appens `loadAll()` (händelseindex, riken, bildlager och hela källregistret 3,45 MB). En riktig byggnad bör bara hämta de 590 händelser som har scen och deras källor: uppskattat 3-4 MB (GISSAT, ej byggt).

## Golvet

Uppmätt med skript och Playwright (Chromium, programvaru-GL):
- 400 px: ingen sidoscroll (scrollWidth 400), alla fem knappar inom bild och minst 44 px höga. 320x568 och 844x390 (liggande): ingen sidoscroll, knapparna inom bild.
- Tangentbord: Tab går knapp för knapp i ordningen Välj tema, Pausa, Nästa, Samtidigt, Källor (inga fällor). Genvägar: `t` tema/sök, `k` källor, `s` samtidigt, piltangenter bakåt/framåt, Esc stänger. Valrutan är ett riktigt `<dialog>` med `showModal()`: Tab fastnar i rutan (25 Tab-tryck, 1 hamnade utanför: webbläsarens egen ram) och Esc stänger. Det löser kritikens plats 3 (dialoger som släpper fokus).
- Läsbar text: minsta teckenstorlek 13 px (uppmätt); brödtext 14 px, scenens text 16 px. Kontrast: ljus text på nästan svart; ej mätt separat.
- Minskad rörelse (`prefers-reduced-motion`): slutbilden visas direkt (uppmätt: `klar` sant vid inladdning), inga fel.
- Inga externa nätverksanrop, inga nya beroenden. three.js 0.160.0 och typsnitten från egen domän.

## Figurerna och animationerna: kvar, och körs

Prototypen kör appens egna moduler oförändrade (`js/globe.js`, `js/animationer/*.js`, `js/figurer*.js`, `js/model.js`), med en egen liten värd (`spelare.js`, cirka 190 rader) i stället för hela appen.
- Animationer (moments.json, 126 stycken, 23 scentyper): **126 av 126 körs i värden utan konsolfel.** Uppmätt med skript: varje animation laddades, startades och ställdes på sluttillståndet. Jag har bara SETT ett urval i bild (Hastings och tre andra slag, Halleys komet, mammutarna, Samtidigt-paret); resten är provade på fel, inte på utseende.
- Stilla figurer (545 händelser har fältet `figure`; 464 av dem har inte också en animation): **464 av 464 byggs och ritas i värden utan fel** (uppmätt med skript; ett fel i min egen städning av material hittades och rättades på vägen). Utseendet har jag sett för ett tiotal.
- Täckning: 590 av 4 366 händelser (13,5 %) har en scen (animation eller figur, synlig granskning, med plats). Av 22 teman har 13 minst 5 scener; 4 har 0 (Litteratur, Personer, Filosofi, Människoarter).

**Hur ser figurerna ut? Uppriktigt (SETT, tre figurer i 400x800 och två djur/byggnader):**
- Krigarna (vikingen, zulukrigaren, terrakottaarmén, samurajen, janitsaren m.fl.) är skulpterade människoformer med rimliga proportioner, kläder, rustning och föremål. De är inga leksaker, men de är manekänger: ansiktet är en slät klump, händerna är grova, hållningen är stel och symmetrisk (A-pose), och de rör sig inte. En svag gungning av hela kroppen som jag lade till (en 0,3 radianers vridning) räddar inte känslan.
- Mammuten, andra djur och byggnader (pyramiden) är förenklade lågpoly-former. Pyramiden är en tydlig symbol (och mycket större än kartan runt den; skalan är symbolisk, vilket scenen säger: "Illustration, inte skalenlig").
- Slagfältsanimationerna (24 st) har hundratals små skulpterade soldater i formation. I helbild ser det ut som miniatyrer på ett spelbord (som k1 skriver), i närbild mer som en tecknad skiss; de är inte leksaker men inte heller levande människor.
- **Vad som krävs för att de ska bli mer människolika och levande** (GISSAT, ej prövat): (1) ansikten och händer: enkla men riktiga drag (ögon, näsa, skägg, hår, fingrar), (2) tre-fyra hållningar per typ (vila, spänd, titta, hälsa) i stället för en, (3) en liten uppsättning procedurella rörelser (andning, viktförskjutning, vapen eller flagga som rör sig, tyg som svajar), (4) rätt ljus och mjuka skuggor mot marken, (5) att flera personer står i en grupp med olika höjd och blick, och (6) en gemensam stilguide, så att mammut, pyramid och människor ser ut att höra ihop. Det är konstnärligt arbete, inte bara kod.

## Källor: var syns de, inom ett tryck

- Knappen **Källor** (alltid synlig, ett tryck, eller tangenten `k`) öppnar ett ark med: hela texten, statusen ("Årtal och plats är jämförda med en andra, oberoende källa" eller "kontrollerade mot källan"), varje källa som länk med licens och kontrolldatum (ur data/sources.json), och animationens egen bildtext ur data/moments.json med dess reservationer ("Källorna är oense ..."). I Samtidigt-läget listas båda scenernas källor och fun factens granskningsstatus.
- Bara händelser med `review` source-checked eller two-sources visas. Inget påstås som inte står i data/. Texterna, årtalen och platserna är datans egna; skyltarna, steg-texterna och bildtexterna är appens. Det jag har skrivit själv är gränssnittets knappar och några reservationsrader: statusraderna (min omskrivning av vad `review` betyder enligt källpolicyn), "Illustration: figuren är en förenklad bild, ingen rekonstruktion", "Den här händelsen har ingen scen ännu" och reservvägens "enligt årtalen i datan". Inga historiska påståenden.
- Samtidigt-partner utan fun fact (reservvägen) väljs bara ur datans årtal och plats och märks som sådan.

## Mot kritiken (fas 2, `docs/storstadning/fas2/fas2-kritik.md`)

Löser (uppmätt eller sett i prototypen):
- Plats 5 (Källor: tio namn, 3-7 tryck): ett namn ("Källor"), ett tryck, alltid synlig. Uppmätt.
- Plats 8 (Sök gömd tre nivåer ned): sökfältet står i samma ruta som temavalet, ett tryck från start, fokus direkt i fältet, Enter väljer första träffen. Uppmätt.
- Plats 12 (för många kontroller, åtta sätt att ändra tid): 5 kontroller, noll tidsreglage. Uppmätt.
- Plats 9 (tom glob vid start, "Händelser: av"): start är en pågående scen, aldrig en tom glob.
- Plats 3 (dialoger fångar inte fokus): ett inbyggt `<dialog>`. Uppmätt.
- Plats 17 (samtidighet har ingen egen gest): knappen Samtidigt är hela gesten, och idén bärs av två synliga scener, inte en lista.
- Plats 19 (126 animationer och 545 figurer levereras men visas aldrig): här är de produkten. Uppmätt: de körs i värden.
- Plats 16 (sidan säger aldrig vad den är): raden "Historien som föreställning: se vad som hände, och vad som hände samtidigt." under namnet.
- Plats 4 (Gammal karta fryser sidan i 40-60 s): ytan finns inte längre.
- Plats 2 (ytor ryms inte vid 150-200 % zoom, liggande): provat vid 320x568 och 844x390, ryms. Inte provat vid 200 % zoom.
- Plats 21 (text för liten): minst 13 px, uppmätt (dagens 67 % av texten på mobil är 12 px, k1).
- Plats 10 (uppspelningen fortsätter medan man läser): slutbilden står 4,5 s och Pausa stoppar allt; men se Risker.

Skapar nya brister (erkänns):
- **Täckningen.** Bara 13,5 % av händelserna har en scen. Resten visas som en tom scen med namnskylt och en ärlig rad ("ingen scen ännu"). 9 av 22 teman har färre än 5 scener och ger en kort eller ingen föreställning.
- **Tiden är borta.** Ingen kan se var i tiden man är, hoppa till ett år eller jämföra två tider (kritikern k11: tid måste vara en egen axel). Skyddet är att året står som text och att Samtidigt visar tid två gånger.
- **Lärarna.** Lektionerna, lektionsläget, elevlänkarna och uppdragen försvinner; kritikerna k7 och k14 såg dem som en av appens starkaste delar.
- **Temaintrona och urvalsreservationerna saknas.** Varje tema har en text ("Ett handplockat urval, inte en heltäckande lista ...") som prototypen inte visar, och urvalet är ändå en liten del (20,8 % av händelserna ligger i något tema). Måste in i en riktig byggnad.
- **Tillbaka-knappen (kritikens plats 1) är inte löst.** Prototypen använder `replaceState`, så Tillbaka lämnar sidan. En riktig byggnad bör ge varje akt en egen historikpost.
- **Animationerna är långa.** Medianen är 25,5 s och 24 är över 40 s (k3); i en produkt som bygger på dem är det en risk. Nästa hoppar över, men det är en tröskel.
- **Språk:** prototypen är bara på svenska; knapparna och reservationerna är hårdkodade och skulle bli cirka 40 nya texter i fem språk.

Tål inte: allt som kräver fri utforskning (jämföra två godtyckliga år, titta efter vad som hände i Kina 1200) och allt som är statistik eller listor snarare än scener.

## Risker

1. Täckningen (13,5 %) gör att sökning ofta landar i en tom scen; produkten ser tunnare ut än dagens. Mildras om Samtidigt-listan och temaintrot byggs in och om fler figurer tillverkas för de stora temana.
2. Bildtempo och minne: varje scen är en egen `Globe` med 2048- eller 4096-texturer; Samtidigt kör två samtidigt. Bildfrekvens är inte bedömd (programvaru-GL); på en riktig telefon är det en öppen risk, särskilt med 24 slagfält med flera hundra figurer.
3. Figurernas utseende (se ovan) är den största konstnärliga risken: en produkt som går ut på figurer behöver bättre figurer än dagens.
4. Att ta bort tidslinjen och globen är en produktändring som DasKrokodil måste välja själv; den kan inte "rättas" tillbaka. En mjukare väg är att behålla en liten tidsrad under scenen (+1 kontroll).
5. Teman som handlar om idéer och personer saknar figurer (Litteratur, Personer, Filosofi, Människoarter har 0 scener, Spel 1): där blir föreställningen en rad skyltar utan bild.

## Det som inte provades

- Ingen riktig telefon, ingen riktig GPU, ingen skärmläsare, inte Safari eller Firefox (bara Chromium med programvaru-GL).
- Inget användartest. Ingen bildfrekvensmätning.
- Språken en/de/es/fr (prototypen är svensk; animationernas egna texter finns på fem språk i datan, men det är inte provat här).
- 200 % zoom och Stor text.
- Samtidigt över tre scener, eller Samtidigt kvar när man går vidare en akt i föreställningen på mobil (det fungerar i koden, men jag har inte granskat alla akter i den vyn).
- Kontrast i siffror (inte beräknad).
- Att figurerna ser bra ut i alla 545 händelser (svepet visar bara att de byggs utan fel, inte hur de ser ut).

## Vad kostar det att bygga på riktigt (grovt, GISSAT)

Återanvänds oförändrat: `js/globe.js`, hela `js/animationer/`, `js/figurer*.js` (cirka 60 filer), `js/model.js`, `data/` (händelser, källor, moments, teman, funfacts), typsnitten och three.js. Prototypen visar att scenmodulerna går att köra utan resten av appen: en värd på cirka 190 rader.

Nytt: scenvärd med paus/omspelning/stopp och tangentbord (3-4 dagar), valruta med sök och teman (2 dagar), tvåscenläge och partnerurval (2-3 dagar), källark och temaintro (2 dagar), historikposter och direktlänkar (1-2 dagar), fem språk för cirka 40 nya texter (2 dagar), tester och tillgänglighetskörning (3-4 dagar), borttagning av det som försvinner (tidslinje, lager, menyer, lektioner, spel) med tester som följer med (4-6 dagar). Totalt cirka **20-25 arbetsdagar** för koden, utan lärarläge och utan nya figurer.

Utöver det, som innehåll och konst: lyfta figurerna till mer människolika (ansikten, händer, hållningar, rörelse: 8-15 dagar för en liten uppsättning) och göra fler scener för de teman som i dag saknar dem (1-2 dagar per tema med källor, där minnet inte får användas).

## Hur det passar en fysisk glob

Det passar bra, bättre än dagens: en skärm vid globens fot (eller i sockeln) visar scenen, och globen själv blir det den är bäst på, scenväljaren. Vrid globen till en plats och scenen för den platsen spelar (nålen är redan platsangivelsen). En andra skärm eller en delad skärm tar Samtidigt. Föreställningen som går av sig själv passar ett museum eller ett klassrum där ingen står och knappar. Det som inte passar är textmängden: scenens text ska vara en rad, resten (hela texten och källorna) hör hemma på en mobil via en QR-kod.
