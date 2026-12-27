# Språklabbet, omgång 2: två sätt att trycka fram orden (c2 och c3)

Skisser till #4697, 2026-12-24: [c2 Tänd trädet](c2-tand-tradet.html) och [c3 Följ tråden](c3-folj-traden.html). Orden, förklaringarna och källorna kommer ur `data/ord.json`, språkens indelning ur första omgångens `skiss.js` (Glottolog). Den gemensamma koden ligger i `gemensam/c-delat.js` och `gemensam/c-delat.css`.

**Förstahandsval av de två: c2, Tänd trädet.** Trädet syns lika tydligt som i A1, man förstår direkt vad man ska göra och varje tryck ger ett svar. c3 är mer av en upptäcktsfärd men kräver mer av läsaren.

## Gemensamt

- **Två slags släktskap, två slags linjer.** Språkens träd är matt och grått: tunna klamrar i c2, grenar i c3. Ordens band är ljusa, i mässing, och går från stjärna till stjärna.
- **Tre stjärnor:** fylld är samma ursprung, halv är lån, tom är annat ursprung. Sorten står också i text.
- **Lånet pekar på hela gruppen.** Den streckade linjen slutar mitt på bandet mellan hund och chien, inte vid ett av orden. Att källan talar om iranska språk står i förklaringen.
- **Förklaringen avslöjar inget i förväg.** Nämner den ord som inte är framme står det "Läs den ändå". Den som inte vill leka har "Visa alla" och "Alla ord för hund som text".
- **När alla fem ord är framme** kommer korta meningar om vad bilden visar. De räknas fram ur grupperna och språkens grenar.
- **Prickarna under ordvalet** visar hur många ord man har hittat. De ligger kvar när man byter ord.
- **Inte tid:** under bilden står att plats, avstånd och ordning inte betyder något.

## c2 Tänd trädet

**Idé:** A1:s träd på natthimmel. Orden är släckta stjärnor. Tryck på ett språk och ordet tänds. Hör det ihop med ett tänt ord dras ett rakt streck mellan dem.

**Så utforskar man:** svenska ger hund. Engelska ger dog, men inget streck, fast språken delar klammer. Franska ger chien, och strecket går förbi dog upp till hund. Raden bredvid säger vad som hände och om någon släkting ännu är släckt.

**Tangentbord och skärmläsare:** nio tabbstopp från ordvalet till och med startknappen. Ordvalet är ett stopp med pilar. Knapparna heter "Visa ordet på franska" tills ordet är tänt. Statusraden säger till exempel "chien har samma ursprung som hund. En släkting till är släckt." Trädet är en vanlig lista i listor.

**Styrkor**
- Trädet står helt still vid ordbyte, även på mobil.
- Poängen kommer i trycket: frånvaron av ett streck blir lika tydlig som strecket.
- Nära A1 och B1, som DasKrokodil redan har reagerat på.

**Svagheter**
- Startläget är glest. Fem små stjärnor lockar mindre än fem stora ord.
- Stjärnorna står i en zickzack som är vald för att strecken inte ska gå genom orden. Någon kan ändå läsa in något i platsen.
- Grupper med fyra ord binds i språkens ordning. Det kan se ut som en kedja.
- På mobil ligger förklaringen under trädet. En fast rad längst ned säger det viktigaste och har "Läs mer".

**Vid cirka 20 ord:** trädet påverkas inte. Ordvalet behöver delas i ämnen. **Fler språk:** varje språk ger en rad till (72 px på dator, 60 px på mobil). Över ungefär nio ryms trädet inte på en skärm. Två grupper med flera ord var i samma betydelse kräver ny kod för placeringen.

**Byggkostnad: medel till stor.**
- `js/sprakbord.js`: trädet, placeringen av stjärnorna, strecken och minnet av tända ord.
- `css`: två former. Datorformen är ritad för en yta på cirka 1 130 px, mobilformen används under det. Panelen är 560 px i dag.
- `data`: familj och gren per språk, med Glottolog i `data/sources.json`.
- `data/ui/`: cirka 35 korta texter på fem språk, några med böjning.

## c3 Följ tråden

**Idé:** man ser trädkronan uppifrån, ritad som en stjärnkarta. Man väljer inte ur en lista utan står i ett ord och väljer väg därifrån. Trådarna leder till ord med samma ursprung, grenarna till närbesläktade språk. Uraliska är en egen, skild skiva dit ingen väg leder.

**Så skiljer den sig:** i c1 och c2 trycker man på ett språk och får dess ord. Här vet man inte vart tråden leder förrän man har följt den. Frågan blir "vart kan jag gå från hund?" och svaret är olika för varje ord. Från dog går ingen tråd alls.

**Så utforskar man:** hund är framme och en tråd försvinner in i mörkret. "Följ tråden" leder till chien, tvärs över en annan gren. Därifrån går den streckade tråden till собака, eller grenen till perro. Det går också att trycka direkt på ett språk på kartan.

**Tangentbord och skärmläsare:** 13 tabbstopp i startläget för hund. Efter varje steg hamnar fokus på nästa väg, så att man kan gå vidare med Enter. När orden är slut hamnar det på ordets rubrik. Vägarna är knappar med förklaring i text: "Gå till engelska. Samma gren: germanska." Statusraden säger var man hamnade.

**Styrkor**
- Mest överraskande: tråden är ett löfte om något man inte vet.
- Språkens och ordens släktskap blir två olika sätt att röra sig, inte bara två linjer.
- Skivorna gör det tydligt att språkfamiljerna är skilda åt.

**Svagheter**
- Ett träd uppifrån är svårare att känna igen än klamrar eller rötter. DasKrokodil gillade att trädet var tydligt, och här förlorar vi en del av det.
- Mer att läsa: tre eller fyra vägar vid varje ord.
- På mobil visas bara halva kronan och trädets namn ligger tätt. Vägarna ligger under kartan, så man kan behöva rulla.
- Grenarnas böjar är dekor.

**Vid cirka 20 ord:** kartan påverkas inte, bara ordvalet. **Fler språk:** kartan rymmer uppskattningsvis tio på dator och åtta på mobil. Varje nytt språk behöver en egen plats runt kanten, och de som finns kan behöva flyttas.

**Byggkostnad: stor.**
- `js/sprakbord.js`: kartans geometri i två former, trådarna, vägvalen och fokus efter varje steg.
- `css` och `data` som i c2.
- `data/ui/`: cirka 45 texter på fem språk. Meningarna om vägar är svårast att översätta.

## Kontrollerat

- Chromium, 1280 och 400 px: skärmbildsskriptet är grönt för alla lägen (tryckytor, sidledsrullning, konsolfel, externa anrop, minskad rörelse).
- Alla sju orden med allt framme på båda bredderna, granskade på bild.
- Med rörelse på: orden trycktes fram ett i taget med tangentbord, och antalet linjer blev detsamma som när slutläget visas direkt. I c2 provades också ett nytt tryck mitt i en rörelse.
- Ingen sidledsrullning vid 320, 700 och 1000 px.
- Kontrasten räknad på färgvariablerna: textfärgerna har minst 5,1:1 mot den ljusaste bakgrunden (`--ocean`).

## Inte kontrollerat

- Riktig skärmläsare, riktig telefon, Safari och Firefox.
- Riktiga användare. Att c2 är lättast att förstå är vår bedömning.
- Skisserna inne i appens dialogruta, och andra språk än svenska.
- Ryska och hindi använder enhetens egna typsnitt och ser olika ut på olika enheter.
- Antalet texter och gränserna för fler språk är uppskattningar.
