# Dimman: Historia-globen som spel (p4-allt-ar-spel)

Fas 3, tvång 4: ALLT ÄR SPEL. Fristående prototyp, slås aldrig ihop med appen. Öppnas på `http://localhost:8834/p4-allt-ar-spel/index.html` (min server är stoppad nu; starta `python3 -m http.server 8834` i `f3/`).

Skilj på tre arter: **UPPMÄTT** = siffra ur skript/körning, **SETT** = bild eller läsning, **GISSAT** = ingen mätning.

## Mening (28 ord)

Jorden ligger i dimma. Varje bana är ett tema: du gissar när det hände och hur säker du är, och poängen belönar ödmjukhet lika mycket som kunskap.

## Det vilda:

**Spelet straffar säkerhet och belönar ödmjukhet, och ritar din okunnighet som väder på jordklotet.**
Du väljer inte bara ett årtal utan också hur säker du är (Säker, Ungefär, Vet knappt). Träff ger +100/+50/+20, miss kostar −50/−10/0, så poängen kan bli negativ. På osäkra händelser (cirka-datum, spann, bara århundrade, källorna skiljer sig) är högsta poäng 20 oavsett hur du gissar, och en säker gissning som missar kostar −50 och lämnar ett rött moln över platsen. På slutskärmen ser du en kalibreringstabell (vad du sa mot vad du träffade) och jordklotet visar var dimman lättat (träff, gult sken) och var det rött moln ligger kvar (övermod). Det är för vilt eftersom det vänder på spelets vanliga logik: den som "vet" mest förlorar mest om den inte vet hur mycket den vet. Och för att poäng och rött moln på en glob av mänsklig historia kan kännas fel (se Risker).

## Slaktlistan: vad som försvinner (14 punkter)

1. Tidsreglaget, årtalet i sidhuvudet, uppspelning, hoppknappar (-100/-10/-1/+1/+10/+100/25 per sekund), "Hoppa till år", tidsintervallet och de två tidsreglagen. Tid finns bara som gissningsreglaget och som ordnad lista. **Det här är den största förlusten: "dra i tiden och se" finns inte längre.**
2. Lager-panelen (22 lager, 23 rader med "Behåll mina lager") och alla kartlager som egna val.
3. De 8 förvalen (`vyer.json`).
4. De ungefär 30 kategoriknapparna (15 kategorier i två paneler) som filter; kategorin blir en bana i stället.
5. Turer som egen toppknapp och egen lista (33 turer).
6. Teman som egen lista vid sidan av de andra vägarna (22 teman): de blir banor i samma enda lista.
7. De elva Sök-flikarna: ersätts av ett sökfält på startskärmen med träffar.
8. Hela menyn (19 poster i 5 grupper) och menygruppen Visa.
9. Platt vy, Gammal karta, Jämför två tider och Jordens läge som egna lägen (och därmed fas 1:s enda krasch, Gammal karta).
10. Quiz, Dagens fråga, Samtidighetsjakten och Gissa först som skilda spelsidor (spel.html): de blir ett enda spel, själva produkten.
11. Visste du?-romberna längs tidslinjen och kortet som stoppar uppspelningen: samtidighet ligger i stället på varje kort och som knappen "Samtidigt!".
12. Lektionerna (21) och lärarmaterialet i appen (kostnad, se Risker).
13. Event-bilderna på korten (i prototypen) och three.js på startvägen (prototypen ritar globen med 2D-canvas, ingen WebGL, 0 MB bibliotek).
14. Ordet "Följ/Fokus" och lägena med det namnet (inget motsvarande läge finns).

Det nya (poäng, gissning, dimma, kalibrering) tar bort två saker i alla fall: hela tidsaxelns kontroller (punkt 1) och alla fyra urvalsmenyerna (punkt 2-8), plus de skilda spelsidorna (punkt 10).

## Så fungerar det (vad användaren ser)

- **Startskärmen (5 kontroller):** Spela dagens bana, Välj bana, sökfält "Slå upp en händelse", Samtidigt!, Spelregler och källor. Globen ligger i dimma och visar 40 prickar från dagens bana.
- **Bana = tema.** Välj bana listar 15 "efter slag" (kategorierna, så att alla händelser ryms, 4 364 spelbara av 4 366) och 22 handplockade teman. En bana spelas med 8 kort: du ser titel och plats (globen flyger dit), reglar ett år på en olinjär tidsskala, väljer hur säker du är, trycker Gissa. Facit visar datum enligt källan, källknappar, en remsa med källornas spann, spelets marginal och din gissning, och sedan texten och "Samtidigt".
- **Osäkerhet och källor ryms i spelet** (se nedan under Källor).

## Hur de tre uppgifterna går till (steg för steg)

Alla tre är körda med skript i Chromium (400x800 och 1280x800), antal tryck räknade i skriptet. Att skriva text i sökfältet räknas inte som tryck (i dag räknades det inte heller).

1. **Hastings 1066 och dess källa: 3 tryck (i dag 9).** (1) Tryck i sökfältet, skriv "hastings". (2) Tryck på träffen "Slaget vid Hastings". Kortet visar 14 oktober 1066, "två källor" och källknapparna "Battle of Hastings – Wikipedia" och "Wikidata" utan att man rullar (SETT, mobil). (3) Tryck på en källknapp: titel, länk, licens, kontrolldatum och granskningsstatus. Källan syns alltså efter 2 tryck och öppnas fullt efter 3. Med tangentbordet: Tab, skriv, Enter, Tab, Enter (provat).
2. **Samtidigt som pyramiderna / mammutarna: 3 tryck (i dag 4).** (1) Tryck i sökfältet, skriv "cheops". (2) Tryck på "Cheopspyramiden byggs". Kortet visar fun factet ur `funfacts.json` ("Medan Cheopspyramiden byggs lever det fortfarande ullhårsmammutar på Wrangelön. De försvinner först runt 2000 f.Kr."), båda händelserna som knappar, en streckad båge mellan dem på globen och båda händelsernas källor. (3) Tryck på en källknapp. Under står "Och även just då, på andra håll": fyra andra händelser ur datan som överlappar i tid. Alternativ: knappen Samtidigt! på startskärmen slumpar fun facts (1 tryck, men man får inte just pyramiderna).
3. **Ta del av ett tema från start till slut: 3 tryck (i dag 4).** (1) Välj bana. (2) "Mat och grödor". (3) "Läs hela banan": alla 30 kort i tidsordning på en sida, var och en med text, "två källor/en källa kontrollerad/osäker"-märke och sina källor (79 källknappar). Det är hela temat framför en, inte ett enda kort i taget. Krig fungerar likadant (Välj bana, "Krig och konflikter", Läs hela banan: 3 tryck) men har 661 kort och visar 30 åt gången med knappen "Visa 30 till". **Ärlig siffra för att spela igenom en bana om 8 kort:** 3 tryck för att komma igång (Välj bana, bana, Spela banan) plus 3 per kort (säkerhetsval, Gissa, Nästa; årsreglaget räknas inte som tryck) = cirka 27. Att läsa alla 30 kort ett i taget ska man inte göra; läsvyn finns för det.

## Före/efter

| Mått | Idag | Dimman | Art |
|---|---:|---:|---|
| Synliga kontroller vid start, mobil 400x800 | 33 | **5** | UPPMÄTT (skript som räknar button, a, input, [tabindex], radio undantaget) |
| Tryck Hastings | 9 | 3 | UPPMÄTT (skript) |
| Tryck samtidighet | 4 | 3 | UPPMÄTT |
| Tryck tema | 4 | 3 | UPPMÄTT (se ovan om vad "tema" innebär) |
| Andel av skärmen fri för huvudinnehållet (globens yta) vid start, mobil | (ej mätt här) | 44,1 % | UPPMÄTT: stage-boxens yta / fönstret. Resten är textpanelen med de 5 kontrollerna. Dator 60,1 % |
| Laddvikt vid start | 12,2 MB (appen i min egen körning, summa av content-length efter 6 s) | **2,73 MB** | UPPMÄTT (nätverkslogg, okomprimerat från python http.server) |
| Laddvikt Hastings (start + uppgift) | | 6,88 MB | UPPMÄTT: +0,67 MB periodfil och +3,45 MB `sources.json` |
| Laddvikt samtidighet | | 7,21 MB | UPPMÄTT |
| Laddvikt tema (Mat, hela läsvyn) | | 8,52 MB | UPPMÄTT |
| Samma med gzip | | cirka 0,7 MB start, 1,6 MB Hastings | GISSAT/beräknat: lokal `gzip -9` av filerna (344+260+50+32 kB start; +217+679 kB), inte mätt över nät |

Tung punkt: `sources.json` (3,45 MB, 13 323 poster) hämtas hela vid första källvisning. Det går att dela per period i en verklig bygge (se kostnad).

## Golvet

- **400 px:** ingen sidoscroll vid 400x800, 320x568 och liggande 800x360 (UPPMÄTT: scrollWidth mot innerWidth, skript). Liggande: globen och panelen delar breda, globen 310 px hög.
- **Pekytor:** inga knappar, fält, radioetiketter eller källknappar under 44 px i start, gissa och facit (UPPMÄTT, `matskript/pekytor.js`). Text: 0 av 44 synliga textnoder är 12 px eller mindre; små etiketter är 13 px mono, brödtext 16 px.
- **Tangentbord:** hela vägen sök, Enter, källknapp, Enter provad; dialogen är en inbyggd `<dialog>` (fokus stannar i den, Escape stänger, UPPMÄTT/SETT: efter fyra Tab är aktivt element `body`, aldrig bakgrunden); reglaget och säkerhetsvalet är vanliga `input range` och radioknappar; pilarna roterar globen när inget fält har fokus. Fokusring 3 px vit. Webbläsarens Tillbaka tar en nivå upp i stället för att lämna sidan (provat från uppslag till start). Inte provat med skärmläsare.
- Reducerad rörelse respekteras (ingen puls och ingen automatisk rotation).

## Källor: varje visad uppgift har en källa inom ett tryck

- Varje kort (uppslag, facit, läsvy, samtidighetskort) visar sina källknappar direkt under datumet; tryck öppnar titel, länk, licens, "kontrollerad" och vilken uppgift källan stöder. Uppgifter utan källa i datan visas inte (draft utesluts; en uppgift utan `sources` skulle visa "Ingen källa i datan. Uppgiften visas inte").
- Samtidighet: båda händelsernas källor visas under fun factet. De beräknade "även just då"-raderna visar titel, årtal och plats; källan är ett tryck bort (raden öppnar kortet med källor).
- **Osäkerhet i spelet (så att poäng inte får fakta att se säkra ut):**
  - Datum visas som källan anger det ("cirka", spann, "14 oktober 1066", EDTF-råsträng och noggrannhet) och på facit-remsan syns källornas spann i grönt.
  - "Osäker"-märke och förklaring ("cirka-datum, ett spann på 1 000 år") när datan är cirka/spann/grov noggrannhet/omstridd; omstridda händelser visar sin egen "Källorna skiljer sig"-ruta.
  - Poängtak 20 på osäkra händelser och −50 för säker gissning som missar: spelet kan aldrig belöna att man "visste" ett exakt år som källorna själva inte kan.
  - "Spelets marginal" (streckad ruta) är en spelregel och är märkt som det: "den är en spelregel, inte en historisk uppgift".
  - "Två källor" flaggas som svagare när båda är Wikimedia-projekt (Wikipedia + Wikidata): tillägg efter fas 2:s fynd 25 (SETT: Hastings visar varningen).
  - Förintelsen spelas inte: bara läsning, ingen poäng. Temat Katastrofer likaså.

## Mot kritiken (fas 2-syntesen, `f2/fas2-kritik.md`, och fas 1-listan)

**Löser (och hur säkert):**
- **#12 start, för många kontroller:** 33 till 5 (UPPMÄTT).
- **#8 Sök gömd:** sök ligger på startskärmen, träff efter 3 tecken (UPPMÄTT/SETT).
- **#5 Källor inom ett tryck:** 2 tryck från öppet kort, 3 från start (UPPMÄTT); ett enda namn ("källa") och en enda dialog. Dialogen fångar fokus (inbyggd dialog, #3 löst för mina ytor, SETT).
- **#6 för många sätt att välja:** fyra menyer och nio vägar blir en lista (ändå 37 poster, se nedan).
- **#9 tom glob vid start:** dimma plus 40 prickar från dagens bana. Delvis löst (SETT).
- **#16 sidan säger aldrig vad den är:** rubriken "Vad hände samtidigt?" och en rad om spelet. Delvis: varumärket "Dimman" säger inte "historia" (SETT).
- **#17 samtidighet saknar gest:** knapp på start plus ett samtidighetsblock på varje kort, tvärs över teman (fun facts är tvärs över teman: 69 av 106 enligt k11).
- **#1 Tillbaka lämnar sidan:** webbläsarens Tillbaka går en nivå upp (SETT, provat uppslag till start; inte alla nivåer djupt).
- **#18 pekytor under 44 px, #21 liten text:** 0 under 44 px, 0 av 44 synliga textnoder på 12 px eller mindre (UPPMÄTT på facit-skärmen).
- **#4 Gammal karta fryser:** ytan finns inte.
- **#10 uppspelningen:** finns inte.
- **#19 levereras men visas aldrig (130 JS-filer, 126 animationer):** startvikt 2,7 MB mot 12,2 MB; hela prototypen är 466 rader JS, 120 rader CSS, ingen vendor.
- **#25 räknarna / "två källor" är Wikipedia + Wikidata:** prototypen visar inga totalräknare och flaggar svaga "två källor".

**Skapar nya problem:**
- **Tidens gest är borta.** Produktens ursprungliga löfte, att dra i tiden och se allt röra sig, finns inte. Samtidighet blir något man slår upp, inte något man ser. (SETT, uppenbart.)
- **Banlistan är fortfarande 37 poster** (15 kategorier + 22 teman). Kritikerna (k11, k9) pekar på 8-9. Jag lade till kategorierna för att temana bara rymmer 905 av 4 366 händelser (20,7 %, UPPMÄTT) och Hastings inte ligger i något tema; utan dem hade 80 % av världen inte kunnat spelas. Att slå ihop till 8 banor är inte gjort och kräver historikerns granskning.
- **Poäng på människors historia kan kännas fel**, särskilt krig och död. Jag spärrade Förintelsen och Katastrofer; krig, epidemier och andra mörka händelser är spelbara med poäng. Beslut för DasKrokodil.
- **Spelets regler är nya antaganden** (poängtal, de tre bredderna, marginalen runt osäkra händelser): ingen speltestad balans, ingen historiker har sett marginalerna. (GISSAT att de ger bra spel.)
- **Första källvisningen kostar 3,45 MB** (hela `sources.json`).
- **Spelläget använder slump:** 8 av en banas kort, så "tema från start till slut" gäller läsvyn, inte spelet.
- **Dimma över hela jorden kan tolkas som att jorden är okänd** och döljer inte bara okunnighet utan också kartan; kontrasten på globen är låg i dimman (SETT, startbilden är mörk).

**Tål inte:**
- Poäng på Förintelsen och katastrofer (spärrat).
- Att "rätt år" antyds för händelser som saknar ett (spärrat via tak och marginal, men prototypen kan inte garantera att ingen läser poängen som en dom över källorna).
- Att tre språk utelämnas: allt är bara svenska (se Risker), vilket bryter mot regeln att ny text översätts samtidigt.
- Att en skolklass behöver lektioner: de finns inte här.

## Risker

- Banor och temaindelning ej granskade av historiker/geograf; "Krig och konflikter" som poängbana kan väcka motstånd; skeptiker kan läsa poäng som att det finns ett rätt svar.
- Spelet motsäger ägarens bild av produkten som verktyg för samtidighet och utforskande (tiden går inte att dra i).
- Laddvikt vid första källvisning; slumpat urval gör att samma bana ser olika ut varje gång (reproducerbart bara för dagens bana).
- Ortografisk 2D-glob med per-pixel-rendering i JS: ritar om 300-460 px i varje bildruta; bildfrekvens på riktig telefon okänd (GISSAT: bör gå, men inte mätt; programvaru-GL i molnet säger inget).
- Daglig bana väljs ur datum (UTC) och byter tema vid midnatt UTC.

## Vad som inte provades

- Riktig telefon, riktig pekskärm, Safari och Firefox, skärmläsare (NVDA/VoiceOver/TalkBack), 150-200 % zoom, textstorlek i OS.
- Alla 37 banor (testat: Mat och grödor och Krig i läsvy, Mat och grödor spelad, Upptäcktsresor och Seder som dagens bana sågs på startbild); inga fel i konsolen.
- Andra språk än svenska (fyra av fem språk saknas; ny UI-text är cirka 60 strängar); du-form/Sie.
- Användartest, speltestning av poängbalansen, om slumpade kort blir för svåra (de svåraste är de med bred osäkerhet, där "Vet knappt" ger 20).
- Bilderna på korten (utelämnade medvetet), ljud, utskrift, lärarflödet, Dela, Inställningar.
- Att alla 4 366 händelser är rimliga som spelkort (t.ex. de med oklar plats); 2 av 4 366 saknar plats eller är draft och hoppas över.
- Jämförelse med riktiga konkurrenter (inga körda).

## Vad kostar det att bygga på riktigt (grovt, GISSAT)

Cirka 20 till 30 arbetsdagar för en person eller agent, i den här ordningen:
- 3-4 dagar: dela `sources.json` per period (bygget `tools/dela_data.py` finns redan för händelser) så att första källan kostar under 100 kB; fråga om dessa filer ska följa med CC BY.
- 5-8 dagar: temaindelning som täcker alla händelser i 8-9 banor, med källa per bana (20 av 22 teman saknar `sources` i dag) och granskning av historiker (batch före release enligt CLAUDE.md).
- 4-6 dagar: spelet på riktigt: poäng och regler som data (inte hårdkodade), historik/Tillbaka på alla nivåer, tillgänglighet, `node tests/webblasare.mjs`-kontrollerna omskrivna.
- 2-3 dagar: översättning av gränssnittet till fem språk (cirka 60 nya strängar), ordlistan, du-form för elever.
- 3-4 dagar: ta bort gammal kod (lager, förval, tidslinje, menyer, lektioner flyttas) och stämma av `docs/`, README, beslut.
- Återanvänds: `data/` (händelser, `funfacts.json`, teman, `sources.json`, `land.json`), `tools/dela_data.py`, översättnings- och källkedjan, typsnitten, färgvariablerna, källdialogens innehåll, `js/model.js` (kategorier). Globen kan behållas i three.js (ekvirektangulär canvas finns redan) i stället för min 2D-ritning; fogen är bara ett extra lager på den canvasen.
- Ersätts/slängs: `js/ui/` och `js/layers/` till stora delar, tidslinjen, Quiz/Dagens fråga/Samtidighetsjakten, spel.html.

## Hur det passar en fysisk glob

Bra: dimman blir en glob som är mörk och tänds punktvis (LED eller projektion) när man har svarat; den streckade bågen mellan två samtidiga händelser är en ljuslinje; säkerhetsvalet är en ratt med tre lägen och året en ratt eller skjutreglage; två spelare kan tävla i kalibrering (vem vet bäst hur mycket den vet). Dagens bana kan vara ett enkelt läge på ett museum. Sämre: källan kräver text och länk, så den måste ligga på en telefon (QR) eller en liten skärm; osäkerhetsremsan och "Därför osäker"-texten fungerar inte utan skärm; en fysisk glob visar ingen tidsskala, så gissningen måste göras på en separat enhet.

## Filer

- `index.html`, `spel.css`, `spel.js`: prototypen (statisk, relativa sökvägar, inga beroenden, inga externa anrop; kontrollerat: 0 anrop utanför localhost).
- `matskript/`: skripten som räknade kontroller, tryck, MB, sidoscroll, pekytor.
- `bevis/`: 29 skärmbilder (mobil 400x800 och dator 1280x800, högst 1000 px) av start, de tre uppgifterna, spelrunda, slutskärm, regler, 320 px, liggande.
