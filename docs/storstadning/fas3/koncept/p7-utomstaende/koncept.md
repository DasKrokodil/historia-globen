# Historielinjen (p7-utomstaende)

**Fält jag valde: (c) tunnelbanekartor.** Prototyp: http://localhost:8837/p7-utomstaende/index.html (statisk, kräver bara att mappen f3 serveras). Fristående, slås aldrig ihop med appen. Skrivet 2026-12-26.

## Mening (22 ord)

Varje tema är en färgad tunnelbanelinje, händelser är stationer, samtidigt på andra linjer är byten, och du åker en linje i taget.

## Det vilda:

**Tiden är avskaffad som axel.** Ingen glob, ingen tidslinje, inget årtalsreglage, inga menyer för tid. Stationerna ligger med jämna avstånd, ett stopp per händelse (Becks princip från Londonkartan), så 1066 till 1095 är lika långt som 3000 f.Kr. till 2600 f.Kr. Det enda som talar om hur lång tid det gått är en liten restid mellan stationerna ("+29 år") och zonerna (rena årtalsgränser, som biljettzoner). Och tåget har redan börjat rulla när sidan öppnas: appen startar på **Dagens linje** (ett tema, samma för alla ett visst dygn) och åker av sig själv, i läshastighet, tills man rör något. Besökaren väljer ingenting för att få något att titta på. Jag tror att många historiker och de flesta som byggt globen får ont i magen av det: tiden är hela poängen med produkten, och jag har lagt den på en räknare i hörnet.

## Det som försvinner (slaktlistan)

Allt detta tas bort i förhållande till dagens app (listan är min, ur appens menyer och filer, inte ur kritiken):

1. **Jordgloben** (three.js-klotet) och alla kartvyer: Platt vy, regionvyn, Gammal karta, Jämför två tider, affischen. All geografi som bild försvinner; platsen blir en rad text.
2. **Tidslinjen och alla tidsreglage**: årtalsfältet, Hoppa till år, de sju stegknapparna (-100 … +100), fartvalet 25 år/s, tidsintervallet, de två tidsreglagen, fokusläget för korta krig, tidsdomänbytet mellan människans och jordens tid.
3. **De 22 kartlagren** och Lager-panelen, **de 8 förvalen** (vyer.json) och Behåll mina lager.
4. **Cirka 30 kategoriknappar** i två paneler (de 15 kategorierna finns kvar som 15 linjer i en lista, inte som filter).
5. **Turer-knappen och de 33 guidade turerna** (de ersätts av att man åker en linje; inget turmanus, inga karthopp).
6. **Menyn med grupper** (Visa, Lär …), Kom igång, Börja här-kortet, Hjälp och onboarding.
7. **De elva Sök-flikarna** (blir en ruta med träffar) och lägesnamnen Följ och Fokus.
8. **Visste du?-romberna på tidslinjen**, knappen Samtidigt och knappen Händelser av/på (blir en knapp, Samtidigt, på kortet).
9. **Rikena, religionerna, färderna/rutterna och animationerna** som kartlager och de 80-tal filerna figurer-*.js (stridsfigurer, skepp, byggnader som ritas på kartan).
10. **Lär-delen: lektionerna, Quiz, Dagens fråga, Samtidighetsjakten och lärarverktygen.** Detta drabbar lärare öppet; jag har inte ersatt dem.
11. **Det mörka observatorietemat och mässingen**, IM Fell English (typsnitt) och det stora årtalet i sidhuvudet. Ersätts av ljust tunnelkartspapper, Instrument Sans och IBM Plex Mono (två typsnitt i stället för tre).
12. **Uppspelningens auto-paus vid Visste du?-kort** och de sju pausvalen i Inställningar.

Nytt som tillkommer och vad det tar bort (regeln "nytt tar bort två"): *Linjer och sök-knappen* tar bort Lager+Förval+Teman+Turer+kategoriknappar+Sök-flikar. *Åk med/Stanna* tar bort uppspelningen, fartvalet och Hoppa till år. *Spåret (reglaget)* tar bort tidsreglagen och intervallet. *Samtidigt-knappen* tar bort Samtidigt-knappen, Händelser-knappen och Visste du?-romberna. *LED-utropet* tar bort Börja här-kortet och hjälptexterna om vad som kommer härnäst.

## Så här ser det ut och fungerar

Fyra delar på skärmen: **toppen** (en knapp: aktuell linje, med förstoringsglas och "byt eller sök"), **LED-utropet** (en mörk remsa i amber: "NÄSTA STATION · 1095 · Korstågen · BYTE: …"), **linjen** (en lodrät färgad linje med stationer; den aktuella stationen är ett vitt kort med årtal, titel, plats, sammanfattning, källa och två knappar; förra stationen är nedtonad ovanför, nästa under; vid zonbyte knäcker linjen 45° som på en riktig tunnelbanekarta), och **botten** (Åk med/Stanna och spåret, ett reglage där linjen syns i miniatyr).

Byten: en station där andra linjer hade något på gång inom ±2 % av avståndet till nutid (minst 25 år) får en större ring och små färgade prickar ("samtidigt · 9"). Kortets knapp "Samtidigt (9)" öppnar listan per linje; ett tryck på en händelse där byter linje dit (samma tid, annat tema).

Linjer är **22 teman** (handplockade listor ur data/teman.json) och **15 kategorier** (alla händelser i kategorin). Kategorierna täcker alla 4 365 visade händelser; temana täcker 906 av 4 366 (20,8 %).

## Hur de tre uppgifterna går till

Mätt med skript i Chromium, 400x800 (och 1280x800 med samma resultat). Ett tryck är ett klick; skrivning räknas som tecken, inte tryck.

**1. Hitta Slaget vid Hastings 1066 och se dess källa: 2 tryck + 8 tecken** (dagens: 9).
1. Tryck på toppknappen (linje + förstoringsglas). Sökrutan öppnas med fokus och tangentbord.
2. Skriv "hastings" (8 tecken). Enda träffen visas direkt.
3. Tryck på träffen. Kortet visar 1066, Battle nära Hastings, sammanfattning och **källan i klartext på kortet** ("Två källor · Källa: Battle of Hastings – Wikipedia (CC BY-SA 4.0) + 1 till"). Ett tryck på Källor (tredje, frivilligt) visar länkarna och granskningsnivån. Tangentbord: `/`, skriv, Enter = 2 tangenttryck + 8 tecken, uppmätt.
Bild: bevis/p7-utomstaende-hastings-mobil.png (+ -sok-, -kallor-).

**2. Samtidighet, pyramiderna och mammutarna: 2 tryck + 6 tecken, 3 tryck för hela listan** (dagens: 4).
1. Tryck på toppknappen, skriv "cheops" (6 tecken), tryck på "Cheopspyramiden byggs".
2. Kortet visar **direkt** datans fun fact: "Medan Cheopspyramiden byggs lever det fortfarande ullhårsmammutar på Wrangelön. De försvinner först runt 2000 f.Kr." med källor till båda händelserna (Great Pyramid of Giza och Wrangel Island, Wikipedia). 3. Tryck på "Samtidigt (9)": 10 grupper (9 andra linjer och den egna) som hade något inom ±93 år, med källa under varje; "De sista ullhårsmammutarna, 3 000–2 000 f.Kr." ligger under Natur och djur.
Bild: -samtidighet-mobil.png och -samtidighet-byten-mobil.png.

**3. Ta del av ett tema från start till slut: 2 tryck, sedan åker tåget själv** (dagens: 4). Provat med Mat och grödor (30 stationer).
1. Tryck på toppknappen. 2. Tryck på "Mat och grödor". Linjen startar vid första stationen (Potatisen tämjs i Anderna) och **Åk med går redan**: nästa station efter 5 s + 55 ms per tecken sammanfattning (tak 22 s), vilket gav nästa station efter 22 s i första kortet (uppmätt: station 2 vid 22 s, 3 vid 42 s). Hela linjen tar alltså ungefär 10 minuter. Stanna eller dra i spåret när som helst; End/Home och piltangenter fungerar. Slutstationen (30 av 30) är provad: "SLUTSTATION · ALLA GÅR AV HÄR".
Bild: -tema-start- och -tema-slut-.
Krig-linjen (kategori) har **661 stationer** (Hastings är nr 89), så "från start till slut" är där en resa på timmar; det är en svaghet, se risker.

## Före och efter (uppmätt om inget annat anges)

| Mått | Dagens app | Historielinjen |
|---|---:|---:|
| Synliga kontroller vid start, mobil 400x800 | 34 (samma skript; planen säger 33) | **5** (Linjer/sök, Åk med, Samtidigt, Källor, spåret) |
| Tryck: Hastings med källa | 9 | **2** (+8 tecken) |
| Tryck: samtidighet pyramid/mammut | 4 | **2** (3 för full lista) |
| Tryck: ett tema | 4 | **2** (+ tåget går själv) |
| Fri yta för huvudinnehållet, mobil | ej mätt av mig | **80,1 %** (toppen, LED-remsan och botten tar 19,9 % av skärmen); dator 91,3 % |
| Laddvikt vid start | 10,8 MB, 236 anrop (9 s, nätverkslogg) | **6,07 MB**, 12 anrop, okomprimerat från Pythons server; **ungefär 1,4 MB** med gzip (min uppskattning, inte uppmätt över nätverk) |

Mina 5 kontroller räknades med samma skript som dagens 34: synliga knappar, länkar, fält, reglage och tabbstopp. Stationsraderna är inte tryckbara (de visas bara). Laddvikten domineras av sources.json (3,45 MB) och händelseindexet (1,6 MB); att fylla på en liten käll-index per händelse är första åtgärden vid bygge.

## Golvet

- **400 px**: ingen sidoscroll (scrollWidth 400 mot 400, uppmätt; även 320 px: 320 mot 320). Alla knappar och reglaget är minst 44 x 44 px, uppmätt på 400 och 320 px (0 för små). Minsta teckenstorlek 12 px (zonetiketter, små gemena etiketter); brödtext 14-22 px. **Alltså inte under 14 px överallt**, kritikens mönster "text under 14 px" är inte helt löst.
- **Tangentbord**: allt går: `/` öppnar sök, Enter väljer första träffen, piltangenter/PageUp/PageDown/Home/End byter station, Tab når fem kontroller, Esc stänger rutor. Fokus fastnar i dialogerna: 30 Tab-tryck, 0 utanför (uppmätt i båda rutorna). Fokus går tillbaka till knappen som öppnade. Reglaget har role=slider med aria-valuetext ("Station 56 av 772: Cheopspyramiden byggs, 2 600 f.Kr.").
- **Kontrast** (uträknad): brödtext 15,3:1, grå text 7,6:1, LED-text 10,4:1. Ljust tema.
- **Tillbaka**: varje ruta lägger en historikpost; Tillbaka stänger rutan och Tillbaka efter byte av linje går till förra linjen (uppmätt).
- **Rörelse**: autoplay stannar vid ruta, tabbyte, vid minsta handling och startar inte alls med prefers-reduced-motion (inbyggt, ej provat med emulering).

## Källor (källpolicyn är helig)

Varje visad uppgift har en källa **på kortet, 0 tryck**: statusrutan ("Två källor" eller "En källa, kontrollerad") och första källans titel och licens står under sammanfattningen; Källor-knappen (1 tryck) fäller ut alla källor med länk, licens och kontrolldatum. Varje rad i Samtidigt-listan visar sin första källa under titeln. Fun facten visar källor för båda händelserna. Om sources.json inte kan slå upp en källa visas inte händelsen utan en rad om att källa saknas (inbyggt, aldrig utlöst). "Källorna skiljer sig" (note) visas öppet i en röd ruta (syns på Mat-linjens första kort). Utkast (`draft`, en händelse) visas aldrig. Inget i koden är en historisk uppgift: all text, alla årtal och platser läses ur data/genererat/handelser*.json, teman.json, funfacts.json och sources.json. Det som kommer från mig är etiketter (zoner som rena årtalsgränser, kategorinamn och färger, knapptexter).

## Mot kritiken (fas 2-syntesen och fas 1)

**Löser (uppmätt om inget annat sägs):**
- *Nr 1 Tillbaka lämnar sidan*: löst i prototypen (historikposter per ruta och linjebyte; provat).
- *Nr 3 Dialogerna fångar inte fokus*: 0 av 30 Tab utanför i båda rutorna.
- *Nr 5 Källa tio namn, sju tryck*: en ingång (Källor + texten på kortet), 0 tryck till källa, status visas som en bricka och en rad i den utfällda listan.
- *Nr 6 För många sätt att välja*: ett val (Linjer) plus sökrutan i samma ruta; 85 poster i fyra menyer blir en lista med 37 linjer.
- *Nr 8 Sök gömd tre nivåer ned*: sök är första trycket, finns som förstoringsglas på knappen och med `/`.
- *Nr 9 Tom glob vid start / två knappar för samma markörer*: ingen glob, innehåll från första sekunden, en Samtidigt-knapp.
- *Nr 10 Uppspelningen*: stannar när en ruta öppnas, ingen auto-paus, ett läge (Åk med/Stanna, alltid synligt), tid per station efter textlängd. Men fartvalet är borta, så den som vill åka snabbare kan bara dra i spåret.
- *Nr 4 Gammal karta fryser sidan 40-60 s*: borttagen med kartlagren (inte omkörd; försvinner med ytan).
- *Nr 7 Följ/Fokus*: orden finns inte längre. *Nr 2 (Hoppa till år, zoom)*: ytan finns inte; en enda scrollad kolumn. **Inte provat** liggande eller vid 150-200 % zoom.
- *Fas 1 F-05 (20 av 22 teman utan källa)* och *villkoret att teman ska täcka allt*: jag visar aldrig temats inledningstext (den som saknar källa), bara händelser som var och en har en källa; de 15 kategorilinjerna täcker 100 % av händelserna, temana 20,8 %.
- *Hemvyn Samtidigt* (69 av 106 fun facts korsar teman): fun facten står på kortet och Samtidigt-listan är en knapp bort.

**Löser inte / skapar nytt:**
- **Platsen är borta som bild.** Produktens löfte är "vad hände samtidigt på olika håll i världen". Här är "håll" bara en textrad. Samtidigheten i *tid* syns bättre, samtidigheten i *rum* syns inte alls. Det här är min största risk.
- **Tiden flyttas tyst** (kritikens villkor): att välja en ny linje i listan hoppar till linjens första station utan besked om hur många år det är. Byte via Samtidigt behåller däremot tiden. Inte åtgärdat.
- **Nya ord** (Linje, Samtidigt, Åk med, Zon, Byte i LED-utropet) kan bli nya Följ/Fokus. Inte testat med någon.
- **Text under 14 px** (12 px) och mycket mono (årtal, meta) är kvar i mindre grad. **Översättningar**: prototypen är bara svensk; fem språk är en kostnad i bygget, inte löst (nr 7, 11 och de fyra språkkritikerna rörs inte).
- **Långa linjer**: Krig 661, Kultur 772 stationer. Spåret visar ordning, inte år (bara siffran bredvid) och Hoppa till år finns inte, så ett särskilt årtal på en lång linje nås bara genom sök eller drag.
- **Lärarna** förlorar Lär helt (punkt 10 i slaktlistan).
- **Byten bygger på en regel jag valde** (±2 % av avståndet till nutid, minst 25 år; epoker över 3 000 år räknas inte), som en historiker inte har granskat. Visas som siffra ("±93 år") i listan.
- Kategorilinjerna blandar allt i sin kategori utan indelning. "Krig" är inte ett tema som en berättelse, bara en lång lista.

## Risker

1. Tiden som axel är borta: den som vill förstå *hur långt* mellan saker får det bara i siffror. Djuptiden (miljoner år) och historisk tid får samma stopp.
2. Rummet är borta; en fysisk glob får ingen del av detta (se nedan).
3. Lean-back-start kan kännas som film, inte som verktyg; ingen har testat. 22 s per kort är min gissning om läshastighet.
4. Laddvikt 6 MB okomprimerat (1,4 MB gzip, uppskattning); sources.json är hälften.
5. Dagens linje väljer ur de 22 teman utom Förintelsen (så att det aldrig startar av sig själv); en redaktör bör avgöra fler undantag.
6. Skillnaden mellan linje (tema) och kategori är otydlig för besökaren: en lista med 37 linjer är fortfarande en lång lista.

## Vad som inte provades (gissat eller utelämnat)

Riktig telefon och touch-svep (svep är inbyggt men bara klick och tangentbord är provade); Safari och Firefox (bara Chromium); skärmläsare (bara roller, namn och Tab-ordning); liggande skärm och 150-200 % zoom; någon annan språkversion än svenska; användartest (ingen); att en historiker granskar Byten-regeln; Dagens linje över flera dagar; mycket långa händelsetitlar i alla linjer (stickprov, inte full genomgång); hur linjen känns med 772 stationer i handen.

## Vad kostar det att bygga på riktigt (grovt, agentdagar)

Cirka **20-30 dagar**, ungefär hälften av dem nedmontering och tester.
- **Återanvänds oförändrat**: all data (data/genererat/handelser*.json, events.json via dela_data.py, sources.json, funfacts.json, teman.json), källpolicyn, tools/ för data och tester av data, `model.js` (kategorier, språkuppslag), delar av sökrankningen och källpanelens uppslag.
- **Skrivs nytt**: skalet (topp, LED-utrop, linje, spår, två rutor), cirka 600 rader i prototypen och uppskattningsvis 1 500-2 500 rader med fem språk, 4 språk * cirka 60 strängar och riktig tillgänglighetstestning; en liten källindex per händelse (2 dagar) för att få bort 3,45 MB; en redaktionell genomgång av linjer, byten och dagens linje (3 dagar, med historiker).
- **Tas bort**: three.js och klotet, lagren (js/layers), tidslinjen, paneler, turer, figurer-*.js, animationer; cirka 46 000 rader js, och de tester som hör till dem (nedmontering 5-8 dagar inklusive att hålla kvar källpolicy- och datatester).
- Dagens tester som hänger på klotet (tests/webblasare.mjs) skrivs om.

## Hur det passar en fysisk glob

**Dåligt, men med en utväg.** Konceptet kastar bort geografin, så en glob får nästan ingenting av själva idén. Det som kan lånas: (1) stationen som *plats* (händelsernas koordinater finns i datan, bara inte använda här): globen lyser på platsen för aktuell station; (2) ett vred eller en ring på sockeln som är spåret (vrid = nästa station); (3) de 37 linjerna som kort eller brickor man lägger på sockeln (som spelpjäser; byta kort = byta linje); (4) LED-utropet som en liten textremsa i sockeln, och Samtidigt som en andra lampa som tänds på flera platser samtidigt (det där blir i själva verket konceptets starkaste del på en glob). Tåget som går av sig självt passar bra för en glob i ett rum eller på en utställning.

## Ärlig skillnad mellan uppmätt, sett och gissat

- **Uppmätt**: 5 kontroller, 34 för dagens app (samma skript), tryckantal för mina tre uppgifter, sidoscroll 0, alla ytor minst 44 px, Tab-fällan, Tillbaka, laddvikt (6,07 MB mot 10,8 MB), fri yta (80,1 %), autoplaytider (22 s), stationsantal (661, 772, 30).
- **Sett** (skärmbilder): utseende, att kortet ryms, att källan syns utan scroll på Hastings och Cheops, att Samtidigt-listan har källa på varje rad.
- **Gissat**: att lean-back-start funkar, att orden fungerar, att 22 s räcker att läsa, gzip-vikten (1,4 MB), byggkostnaden och hela avsnittet om fysisk glob.

## Filer

index.html, stil.css, app.js (prototypen), koncept.json, bevis/ (19 skärmbilder, högst 1000 px breda; start/hastings/samtidighet/tema i mobil 400x800 och dator 1280x800 nedskalad till 1000 px; start-320 och utkastets bilder i utkast-steg1/), mat.js, t2.js, t3.js (mätskript), mat.json (rådata).
