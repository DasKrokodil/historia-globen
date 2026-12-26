# Rummet: Historia-globen som ett föremål med ett vred (tvång 6, formgivare p6)

Prototyp: `http://localhost:8836/p6-rummet/index.html` (statisk HTML/CSS/JS, inga beroenden, bara `../data/`). Första blinda utkastet ligger kvar som `koncept-utkast-steg1.md` och `bevis/utkast-steg1/`.

Art på uppgifterna i den här filen: **UPPMÄTT** = siffra ur körning/DOM/nätverkslogg. **SETT** = jag tittade på en skärmbild. **GISSAT** = ingen mätning.

## Mening (25 ord)

Historia-globen blir ett fysiskt föremål: en glob, ett vred och två knappar. Vrid för att välja tema, tid och händelse; en sidoskärm visar alltid källan.

## Det vilda:

**Produkten är föremålet, inte sajten.** Sajten är bara föremålets skärmdubbel. Det finns ingen meny, ingen tidslinje, inget tangentbord och ingen text på själva klotet: hela produkten är ett vred med tre lägen (Tema, Tid, Händelse). Knappen **Samtidigt** släcker temat och tänder världens samma stund. Startbilden är inte en karta med knappar utan just det: pyramiden och mammutarna som lyser samtidigt. Och rummet byter ljus med tiden (blått i djup tid, via violett och rött till bärnsten i nutid).

## Hur det fungerar

- **Ratten** (en knapp med tryck): vrid = byt det som läget gäller; tryck = nästa läge (Tema, Tid, Händelse, tillbaka); håll in = **Spela** temat från första till sista händelsen (vrid för att avbryta).
- **Tema** (åtta rum plus Hem). Rummen är de 15 kategorierna ihopslagna till åtta (Makt och riken, Krig och fred, Tro och berättelser, Handel/resor/upptäckter, Människan, Jorden och himlen, Idéer/konst/språk, Uppfinningar och hälsa), efter fas 2:s k11-mappning. Rummen täcker **4 365 av 4 365** synliga händelser (UPPMÄTT; dagens 22 teman täcker 906). Dagens teman blir **kapitel** inne i sitt rum (till exempel Mat och grödor i Människan).
- **Tid**: 14 epoker (Före 10 000 f.Kr. … Efter 2000) plus kapitlen, bara de som har händelser i rummet. Ingen årtalsruta.
- **Händelse**: stegar i tidsordning. Sidoskärmen visar året, platsen, texten ur data och, hela tiden, **källraden** (titel, licens, kontrolldatum, "två källor jämförda" eller "källkontrollerad").
- **Knapp Källa**: alla källor med licens, kontrolldatum och adress i klartext, notisen ("Källorna skiljer sig", kalendernotiser) och en **QR-ruta (modell: går inte att skanna i prototypen)**.
- **Knapp Samtidigt**: händelser från alla rum som överlappar i tid, högst nio, geografiskt spridda, med sidans egna kuraterade Visste du?-kort först om det finns ett. Vrid för att stega; globen lyser upp alla.
- **Sök** finns bara på skärmdubbeln (en knapp vid sidoskärmens topp, tangenten `/`). Den fysiska globen har inget tangentbord och därmed ingen sökning.
- **Tangentbord**: piltangenter = vrid, PageUp/PageDown = snabbvridning (10 steg), Enter = tryck, mellanslag = håll in, `K` = Källa, `S` = Samtidigt, `/` = Sök, Esc = stäng. **Mushjul** vrider. **Pekskärm**: dra runt ratten (20 grader per steg), tryck på den, håll in.

## Slaktlistan: vad som försvinner (18 punkter)

1. Lager-panelen med 22 lager och Behåll mina lager. Ingen blandning av lager.
2. De 8 förvalen.
3. De 22 teman som egen lista (blir kapitel i 8 rum).
4. De 15 kategorifiltren som synligt val (cirka 30 knappar i två paneler). Färg och symbol på markören kvarstår i data, men ritas inte i prototypen.
5. De 33 turerna som egen toppknapp och lista (kapitel och Spela ersätter dem; de 4 källkritikturerna är inte med).
6. Tidsreglaget: årtalsfält, ±1/10/100-knapparna, uppspelningsfarter, Hoppa till år, tidsintervall, jämför två tider (ersätts av 14 epoker).
7. Menyn och menygrupperna Visa, Om, Dela.
8. De elva Sök-flikarna (blir en enda ruta, och bara på skärmdubbeln).
9. Lektionsläget, de 21 lektionerna, Quiz, Dagens fråga, Samtidighetsjakten och För lärare.
10. Kartlägena Platt vy, Gammal karta, regionvyn och fritt drag/zoom/pinch på globen.
11. Rikena, gränserna, religionerna och krigsområdena som egna kartlager.
12. De 12 bildlagren (terräng, skog, nattljus, istidens kust och så vidare).
13. Börja här-bubblan, Kom igång och Visste du?-romberna på tidslinjen.
14. Händelsebilderna i gränssnittet (1 609 bilder, 141 MB i dag enligt fas 2, k10; prototypen visar inga).
15. Språkväljaren i prototypen (bara svenska; de fyra översättningarna finns i data men är inte inkopplade).
16. Jordens läge, Spel, Affisch och de 26 provlägena.
17. Fokusläget för korta krig.
18. Personer och Kvinnors historia som egna teman (blir filter i Sök enligt k11, ej byggt här).

Nytt som kommer in (och vad det ersätter): **ratten** (ersätter punkt 1–8 som val), **Hem/Samtidigt** (ersätter Visste du?-romberna, Börja här och tomma starten), **Spela** (ersätter turernas stegknappar och uppspelningsfarterna), **Sök-knappen** (ersätter de elva flikarna och tre nivåer ned i menyn).

## Hur de tre uppgifterna går till

Ratten: ArrowRight/ArrowLeft = ett steg, PageUp/PageDown = tio. Räknat med skript (Playwright, tangentbord) från startbilden.

1. **Hitta Slaget vid Hastings och se dess källa.** Vrid två steg till Krig och fred, tryck, vrid till epoken 1000–1200, tryck, vrid två steg till post 3 av 19 (Slaget vid Hastings). **Källraden syns utan tryck** ("Battle of Hastings – Wikipedia (CC BY-SA 4.0), kontrollerad 2026-11-15 · 1 till · två källor jämförda"). Ett tryck på Källa visar båda källorna, adresserna och kalendernotisen. **Väg 2 (skärmdubbeln): Sök, skriv "hastings", tryck på träffen.**
2. **Samtidigt som pyramiderna / mammutarnas sista tid.** Startbilden *är* detta (Hem visar Cheopspyramiden och De sista ullhårsmammutarna med sidans eget kort och båda källorna). Allmän väg från ett annat rum: vrid till Idéer, konst och språk, tryck, vrid till 3000–1000 f.Kr., tryck, vrid till Cheopspyramiden, tryck Samtidigt, vrid ett steg till mammutarna (källraden byter till Wrangel Island – Wikipedia).
3. **Ta del av ett tema från start till slut.** Vrid fem steg till Människan, tryck, vrid till Kapitel: Mat och grödor, håll in ratten. Spela går igenom alla 30 händelser, från Potatisen tämjs i Anderna till Tetteh Quarshie planterar kakao i Mampong, och stannar med "slut på temat". Alla 30 visade med källrad (UPPMÄTT: 0 av 30 utan). Krig som tema från start till slut är inte rimligt (661 händelser): i det rummet vore Spela en timme lång; kapitlet Krigare och vapen (44) går att spela.

## Före/efter

| Mått | Dagens sajt | Rummet | Art |
|---|---|---|---|
| Synliga kontroller vid start, mobil 400×800 | 34 (uppdraget: 33) | **4** (Sök, Källa, ratt, Samtidigt); 3 på själva föremålet | UPPMÄTT (skript, synliga knappar, länkar, fält och fokuserbara element) |
| Tryck, Hastings | 9 | 3 tryck (två lägesbyten + Källa) och 3 vridtag (9 steg); via Sök 2 tryck + skriven text | UPPMÄTT |
| Tryck, samtidighet | 4 | 0 på startbilden; 3 tryck + 3 vridtag (10 steg) från ett annat rum | UPPMÄTT |
| Tryck, tema från start till slut | 4 | 2 tryck (lägesbyte, håll in) + 2 vridtag (6 steg) | UPPMÄTT |
| Fri yta för huvudinnehållet (1 minus reglagepanelen) | ej mätt | **cirka 83 %** på mobil, **cirka 90 %** på dator. Glob + sidoskärm = 66 % av skärmen på mobil. | UPPMÄTT (rutor ur DOM) |
| Laddvikt, start | 12,2 MB (minst; mätt med svarskroppar) | **6,9 MB** (okomprimerat; nätverkslogg via CDP). 7,6 MB efter Hastings, 9,5 MB efter hela temat Mat och grödor | UPPMÄTT |

Anmärkning om tryck: jag räknar *tryck* (ratt, knappar, träff) för sig och *vridtag* (en sammanhängande vridrörelse) för sig. Räknar man båda blir Hastings 6, samtidighet 6 (0 från start) och tema 4 handlingar. Det är alltså **inte** färre handlingar i alla uppgifter; vinsten är färre kontroller och ett enda sätt att välja.

Laddvikten är hög av ett enda skäl: `sources.json` (3,4 MB) hämtas hela för att källraden alltid ska synas, och `handelser.json` (1,6 MB) bär alla 4 366 händelser. Uppdelad per period och med ett smalt index skulle starten hamna under 3 MB (GISSAT; ej byggt).

## Golvet

- **400 px utan sidoscroll**: `scrollWidth − innerWidth = 0` på mobil och dator, startvyn och alla tre uppgifterna (UPPMÄTT).
- **Tangentbord**: allt går att nå och använda utan mus: ratt, Källa, Samtidigt och Sök är riktiga knappar i DOM-ordning (Sök, Källa, ratt, Samtidigt; fokus startar på ratten). Fokusring syns (SETT: `bevis/p6-rummet-fokus-tangentbord-mobil.png`). Tab-ordningen provades med skript. Inga dialoger, ingen fokusfälla. Ingen skärmläsare provad.
- **Läsbar text**: löptext 14 px eller större; minsta text 12 px och bara på tre versaletiketter (lägeslamporna och ratten) (UPPMÄTT). Kontrast (beräknat ur färgerna): löptext 13:1, källraden 6,6:1, mässing 10,6:1, samtidigt-blå 12,5:1, kontrollramar 3,9:1 (UPPMÄTT/beräknat).
- **Pekytor**: Källa 104×52, Samtidigt 115×52, ratt 112×112, Sök 64×44 px (UPPMÄTT). Dra runt ratten med touch (CDP-pekhändelser): 6 steg, ingen sidoscroll (UPPMÄTT). Riktig finger på riktig telefon är ej provad.
- Inga fel i konsolen i någon körning (UPPMÄTT). Inga anrop utanför `localhost` (UPPMÄTT: bara en värd i nätverkslogg).

## Källor (källpolicyn)

- **Varje visad uppgift har en källa utan tryck**: källraden under varje händelsetext (titel, licens, kontrolldatum, antal övriga, status). Ett tryck (Källa) ger alla källor med adress, notisen och bildkrediten.
- Texterna är händelsernas egna `summary` och `note` ur `data/genererat/handelser-*.json`; källorna ur `data/sources.json`; samtidighetsraden ur `data/funfacts.json` (med källtitlarna för båda händelserna under). Inget är skrivet ur minnet. Året formateras ur `start`/`end`/`edtf` ("cirka" när EDTF har `~`).
- **Utkastet `draft` visas inte** (1 händelse); ingen händelse saknar en källa som går att slå upp (UPPMÄTT: 0 av 4 366).
- **Temana visar inga egna påståenden**: bara namn, antal och spann räknat ur händelserna. Temaingresserna i `teman.json` visas *inte* (20 av 22 saknar `sources`, fas 1 F-05). Rumsindelningen är en klassificering, inte en uppgift, men den är inte granskad av någon historiker.
- Notiser där källorna är oense visas (till exempel "Källorna skiljer sig" för kakaoplanteringen i Mampong).
- QR-rutan är en **modell**: ett mönster räknat ur adressen som inte går att skanna. Den riktiga globen kräver en riktig QR-kod.

## Mot kritiken (fas 2-syntesen och fas 1-listan)

**Löser:**
- *För många sätt att välja vad globen visar* (8 kritiker, allvar 1): ett val (rum) och tre lägen i stället för 22 lager, 8 förval, 22 teman, 15 kategorier och 33 turer. 34 kontroller på mobil blir 4.
- *Dagens teman täcker 20,8 %* (k11-002): åtta rum byggda på kategorierna täcker 100 % (UPPMÄTT).
- *Samtidigheten korsar teman, 69 av 106 kort* (k11-003): Hem och Samtidigt-knappen går över alla rum; flaggskeppet är startbilden. Villkoret "hemvyn Samtidigt måste finnas kvar" är uppfyllt.
- *Tom glob vid start och två knappar för samma markörer*: ingen tom glob; inga markörknappar.
- *Sök gömd tre nivåer ned* (6 kritiker): på skärmdubbeln en knapp på översta nivån; Hastings på 2 tryck.
- *Källor: tio namn, sex ingångar, statusen upprepad*: en rad + en knapp, statusen en gång.
- *Pekytor under 44 px, text under 14 px*: inga pekytor under 44 px; löptext 14 px+.
- *Tangentbordsfokus fångas, många stäng-sätt*: inga dialoger; Esc stänger det som är öppet.
- *Texter täcker kartan på 400 px*: inget ligger ovanpå globen.
- *Uppspelningen: auto-paus, fel fart*: Spela stannar vid första vridningen och väntar minst 5,5 s per händelse (längre för långa texter). Egen mätning av läsbarhet ej gjord.
- *F-05, 20 av 22 teman utan källa*: temaingresserna visas inte alls.
- *Följ/Fokus, ordet och lägets namn* (4 språk): heter nu Spela; ej prövat på andra språk.

**Skapar nytt:**
- **Tiden blir grov.** Fjorton epoker, inget årtal, inget Hoppa till år, ingen jämförelse av två tider. Det är en verklig förlust för den som vet årtalet (k11: Tid är en egen axel).
- **Långa listor kräver många vridsteg**: Idéer, konst och språk har 772 händelser och 23 val i Tid. Vägen till Cheopspyramiden är 10 vridsteg. Det går i praktiken bara med snabbvridning (PageUp) eller Sök, och den fysiska globen har inte Sök.
- **Rumsindelningen** är grov: Människan blandar mat, sport, barn och ursprung (303 händelser); Idéer, konst och språk blir ett lager med 772. Ingen historiker har prövat den.
- **Lärare, lektioner och elever** får ingenting (k14; k10 flaggade samma kostnad).
- **Personer och Kvinnors historia** förlorar sin plats (filter i Sök är ej byggt).
- **Bilder, språk och ljud** finns inte i prototypen. Fem språk × cirka 76 000 textobjekt är kvar som skuld.
- **Laddvikten 6,9 MB** är fortfarande för tung för en liten enhet.
- **Allt vilar på ett vred**: den som inte hittar rotationen (barn, äldre) behöver pilar på skärmen. Ej testat med riktiga människor.

**Tål inte (gränser jag drog):** att tappa källraden; att förlora Samtidigt; att göra sidoskärmen till en andra meny; mer än fem kontroller vid start; nya beroenden.

## Risker

1. Rumsindelningen och kapitelmappningen är ogranskade (`KAT`/`KAP` i `rummet.js`, hämtade ur fas 2:s k11-mappning).
2. Ratten kan vara en sämre ingång än en lista för den som vet vad den söker (UPPMÄTT bara i tryck, inte i tid eller nöje).
3. Tiden är för grov för lärare, och det finns inget sätt att jämföra två tider.
4. Samtidigt-urvalet (högst nio, 1 500 km mellan, rankat på överlapp) är en egen heuristik, inte en historikers avgränsning. Den kuraterade raden (Visste du?) är sidans egen.
5. Fysisk hårdvara (rund skärm, vred) är utanför kod och ej prövad.
6. QR-rutan är en modell.
7. Hela temat Mat och grödor drar 9,5 MB.

## Vad som inte prövades

- Riktiga människor; riktig telefon, riktig pekskärm och riktiga fingrar (bara CDP-pekhändelser och mus).
- Skärmläsare (VoiceOver, TalkBack, NVDA); Safari och Firefox (bara Chromium).
- Bildfrekvens och batteri (programvaru-GL; ritningen är 2D-canvas med per-pixel-projektion, inte three.js, och är långsammare än GPU).
- Andra språk än svenska; långsamt nät; JS avstängt; fel när en datafil saknas.
- Fysisk glob, rund skärm, projektor, riktigt vred; riktig QR (modellen går inte att skanna).
- Historisk riktighet i texterna (de är datans egna, inte bedömda här) och rumsindelningen.
- Dagens sajts fria yta och dess laddvikt mätt med samma metod (dagens 12,2 MB är mätt med svarskroppar och kan vara lite för lågt).

## Vad kostar det att bygga på riktigt (GISSAT, grovt, i arbetsdagar)

- **Skärmdubbeln (webb)**: 12–18 dagar. Nytt: ratt-komponenten (tangentbord, mushjul, drag, långt tryck), tillståndsmaskinen med tre lägen, Hem/Samtidigt, Sök, QR (riktig), uppdelning av `sources.json`, test.
- **Återanvänds**: allt i `data/` (och `tools/dela_data.py` med dess smala index och periodfiler), `sources.json`, funfacts-logiken, land-ritningen (4096×2048-basen; i riktig drift three.js), typsnitten och CSS-variablerna, texterna i `data/ui/`.
- **Tas bort**: stora delar av dagens JS (kritiker k10 räknade 178 av 302 filer som borttagbara redan utan det här konceptet; det här tar bort mer) och lagerregistret utom punktlagret.
- **Rumsindelningen med en historiker**: 2–3 dagar.
- **Hårdvaran** (rund skärm eller projicerad sfär, encoder med tryck, två knappar, sidoskärm eller telefonlänk): utanför kod, separat projekt, minst veckor (GISSAT).
- Nödvändigt före bygge: användartest med fem till åtta personer per typ (k11 ber om det) och ett beslut om lärarna.

## Hur det passar en fysisk glob

Det är hela poängen med konceptet. Allt som behövs är ett vred med tryck, två knappar och en rund yta. Tillståndet är bara tre tal (rum, post, läge) och kan skrivas i en adress: **QR-rutan på sidoskärmen kan peka på källan, eller på samma bild i telefonen**. Samma kod ritar på rund skärm, i en projektion på en sfär och i webbläsaren. Texterna ligger på sidoskärmen, aldrig på klotet, vilket är rätt för en projektion där text blir förvriden.

**Mobil och dator**: samma gränssnitt i båda; på mobil staplat (glob, sidoskärm, reglage) och ratten dras runt med tummen, på dator glob och reglage till vänster och sidoskärmen till höger, med tangentbord och mushjul. Skärmdubbeln har dessutom Sök, eftersom den inte är bunden av att sakna tangentbord.

## Filer

`index.html`, `rummet.css`, `rummet.js` (prototyp); `koncept.json`; `bevis/` (skärmbilder mobil 400×800 och dator, namngivna `p6-rummet-<vad>-<mobil|dator>.png`, samt `dagens-app` för jämförelse och `utkast-steg1/`); `_verktyg/` (mätskript och rådata: `resultat.json`, `mat.json`).
