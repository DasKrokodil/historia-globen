# Animationer på globen: så bygger du en till (#4739)

Beslut: [2026-12-24](beslut/2026-12-24-animationer-ramverk-4739.md). Prova: öppna `?prova=animationer#y=1919` och tryck på den gula knappen **Spela animationen: 1919** under årtalet. Knappen går till året, slår på lagren Händelser och Ögonblick, öppnar händelsen och spelar (#4772). Den visar alltid animationen som ligger närmast året på tidslinjen. **Spela ögonblick** finns också på händelsens kort, och på korten för de händelser som är steg i animationen (`event` i `steps`), till exempel Sobral. Direktlänken `&visa=<händelsens id>` går till året och öppnar händelsens kort, utan att spela; skriv den i pull requesten.

## Knappens text vid katastrofer
En animation över en händelse där människor dog i stort antal får `"tragedy": true` i sin post i `data/moments.json` ([beslut 2026-12-24](beslut/2026-12-24-knapptext-vid-katastrofer.md)). Då heter knappen **Visa tid och plats** i stället för **Spela ögonblick**, på kortet (även efter visningen), på rutans knapp för att visa igen och på knappen under årtalet (**Visa tid och plats: 1945**). Vilka händelser det gäller står i provet "Katastroferna har tragedy" i `tests/animationer.test.mjs`, en rad per händelse. Knappen som stoppar heter som förut.

## Delarna

| Del | Ansvar |
|---|---|
| `data/moments.json` | Vad som visas: händelse, tider, texter och källor. Laddas av alla besökare, så håll den liten. Fälten står i [datamodell.md](datamodell.md) |
| `data/animationer/<händelse>.json` | Källans mätvärden (`track`), en fil per animation. Hämtas först när den spelas |
| `js/animationer.js` | Uppspelaren: rutan, knapparna, klockan, stegtexterna, etiketterna, lugn rörelse, Escape. Samma för alla animationer |
| `js/animationer/<scen>.js` | Scenen: ritar just den här rörelsen. Hämtas först när den spelas |
| `js/animationer/bana.js` | Rena hjälpfunktioner: mjuk övergång, läget på en bana vid en viss minut, vilket steg som gäller |
| `js/animationer/luftexplosion.js` | Varianten av `meteor` för en explosion som ingen mätte (`burst` i track): beräknad bana, en kil för hållen som källorna ger, en cirkel lika stor som den fällda skogen och avstånd i stället för klockslag (Tunguska 1908) |
| `js/animationer/kropp.js` | Motorn för en kropp i bana: mjuk kurva genom källans punkter, spåret bakom och kroppen med svans (`manfard.js`). `komet.js`, `meteor.js` och `luftexplosion.js` använder kurvan och spåret och hämtar kroppen i `js/figurer-himmel.js` |
| `js/animationer/skiss.js` | En förstorad skiss i en mörk ruta på kartan: botten, linjer, skyltar och kamera. Används av `raket.js`, `uppfart.js`, `flygningar.js` och `manfard.js` |
| `js/animationer/slagfalt.js` | Scenen för slagen i tidsålderns stil; `tidsstil.js` äger stilarna och `js/figurer-trupper.js` trupperna och skeppen |
| `js/animationer/narbild.js` | Ställer upp en 3D-figur på klotet och räknar kamerans läge nära den (`luta`, `naraKamera`); scenen sätter `narbild: true` och `kortRuta: true` |
| `js/animationer/sjoslag.js` | Slaget vid Midway i 3D: en egen scen per steg på öppet hav |
| `js/figurer-rymd-och-teknik.js` | 3D-figurerna i `raket`, `uppfart`, `satellit`, `signal`, `manfard` och `spridning`, se nedan |
| `js/layers/moments.js` | Vet vilken händelse som har ett ögonblick och om det spelas, och ritar slutbilden i Platt karta |

## Lägga till en animation
1. **Händelsen** ska redan finnas i `data/handelser/` med tid och plats.
2. **Öppna källan till rörelsen** (väg, fart, tider) och lägg den i `data/sources.json`. Finns ingen källa till rörelsen byggs animationen inte.
3. **Ny post i `data/moments.json`** med `type: "animation"`. Källans värden läggs i `data/animationer/<händelsens id>.json` (`schema`, `notes`, `source`, `columns`, `rows`), och `track` är sökvägen dit. Aldrig i koden. Scenen får innehållet som `post.track`. Uträknade värden förklaras i `caption`.
4. **Ny scen** i `js/animationer/<scen>.js`. Lägg namnet i `SCENER` i `js/animationer.js` och i `scene` i `schemas/moments.schema.json`.
5. **Prov** i `tests/` för det som går att räkna, till exempel att figuren är på rätt plats vid källans klockslag. Webbläsarprovet i `tests/webblasare.mjs` finns redan för uppspelaren.

En ny animation av en sort som redan finns behöver ofta bara en post och en befintlig scen.

## Rörelsetyper
En scen är en rörelsetyp, inte en händelse. Döp den efter rörelsen och låt allt som skiljer händelserna åt ligga i posten (`track`, `steps`, `caption`). Då blir nästa händelse av samma sort bara en ny post med samma `scene`. Skriv därför aldrig årtal, platsnamn eller mätvärden i scenens kod.

`manskugga`, `rutt`, `vag`, `komet`, `meteor`, `raket`, `uppfart`, `flygningar`, `manfard`, `askmoln`, `balte`, `serie` och `samtidighet` är byggda. Tabellen är ett förslag för de övriga; den som bygger den första av en sort bestämmer kolumnerna och skriver in dem här.

`slagfalt` (ett slag i tidsålderns stil) är också byggd, se avsnittet längre ned.

| Rörelsetyp | Förslag på `scene` | En rad i `track` | Källan måste ge | Händelser i #4739 |
|---|---|---|---|---|
| Skugga längs en bana (byggd) | `manskugga` | minut, latitud, longitud, solens höjd och riktning, bredd | en bantabell | Månskuggan 1919, Sobral 1919 |
| Våg eller ringar från en punkt | `vag` | minut, latitud, longitud för varje plats vågen når | ankomsttider på namngivna platser | Tsunamin 1960, Indiska oceanen 2004, Tōhoku 2011, Lissabon 1755, Hunga Tonga 2022, Krakatau 1883, Kaskadiazonen 1700 |
| Askmoln eller utbrott (byggd) | `askmoln` | sort, från, till, räckvidd, riktning, räckvidd bakåt | tider, räckvidd och riktning, med spann | Vesuvius 79 |
| Bana i rymden | `komet` | tid och läge på banan | lägen per datum | Halleys komet 1066 |
| Satelliter i bana runt jorden (byggd) | `satellit` | datum, startplats, lägsta och högsta höjd, lutning, minuter per varv | banans mått och omloppstiden | Sputnik 1, Explorer 1 och Early Bird |
| Rutt med figur (byggd) | `rutt` | figur, timme, latitud, longitud och valfri signal ([datamodell.md](datamodell.md)) | belagda platser med tid eller datum | Lindbergh 1927, Southern Cross 1928, Zhang Qian 138 f.Kr., Hōkūleʻa 1976, Atlantkabeln 1858, Ibn Battuta 1325–1354, Zheng He 1431–1433, Columbus 1492, Vasco da Gama 1498, Magellan–Elcano 1519–1522, Tåget över Bält 1658 |
| Nedfall över en karta (byggd) | `nedfall` | latitud, longitud, första och sista dag | dagen då ämnet först mättes på varje plats | Tjernobyl 1986, Tambora 1815, Thera, Campi Flegrei |
| Moln som driver runt jorden (byggd) | `balte` | dag, molnets främre och bakre ände (longitud), södra och norra kant (latitud) | molnets läge dag för dag, till exempel ur satellitdata | Pinatubo 1991 |
| Uppskjutning som slutar i en olycka (byggd) | `uppfart` | sekund, höjd (meter) | tid och höjd för starten och slutet | Challenger 1986 |
| Bara tid och plats, ingen rörelse (byggd) | `minne` | latitud, longitud, år, månad, dag, valfri minut | datum, gärna klockslag, på platsen | Hiroshima och Nagasaki 1945, den 11 september 2001, smittkopporna 1977–1980 |
| Långsam spridning utan känd väg (byggd) | `omraden` | latitud, longitud, radie i km, från och till vilket år området nås | ungefärliga områden och årtal, helst med spann | Bantuexpansionen |
| En arts utbredning (byggd) | `omraden` med `tone` | som ovan, och från och till vilket år arten försvinner ur området | daterade fynd, och helst ett daterat slut | Neandertalare, Homo sapiens, ullhårsmammut, jättehjort, grottbjörn |
| Kort raketflykt från sidan (byggd) | `raket` | sekund, höjd, avstånd, väglängd, raketens längd (meter) | flykttid, höjd och avstånd | Goddards raket 1926 |
| Korta flygningar i samma skala (byggd) | `flygningar` | klockslag, sekunder, längd, största höjd (meter) | tid och längd för varje flygning | Bröderna Wright 1903 |
| Skuggan av en pinne på två platser (byggd) | `skugga` | latitud, longitud, del av varvet, avstånd | vinkeln eller delen av varvet, och avståndet | Eratosthenes cirka 240 f.Kr. |
| Från jorden till månen (byggd) | `manfard` | timme, avstånd från jorden i km, latitud, longitud | banan runt jorden, avstånd vid klockslag, landningsplats | Apollo 11 |
| Slag i tidsålderns bildstil (byggd) | `slagfalt` | trupp, vad den gör, från, till, läge och riktning i skissen | uppställningen, ordningen i slaget, utfallet och hur trupperna såg ut | Cannae 216 f.Kr., Salamis 480 f.Kr., Hattin 1187, Crécy 1346, Panipat 1526, Nagashino 1575, Cusco 1536, Hansan 1592, Poltava 1709, Gettysburg 1863, Riachuelo 1865, Isandlwana 1879, Yalu 1894, Adwa 1896, Pearl Harbor 1941, El Alamein 1942, Inchon 1950, Hastings 1066, Lützen 1632, Somme 1916, D-dagen 1944, Kadesh 1274 f.Kr., Konstantinopel 1453, Jylland 1916 |
| Platser i årsordning, utan vägar (byggd) | `serie` | ingen, se nedan | händelser som redan har källor | Kvinnlig rösträtt 1869–2015 |
| Samma tid på flera håll (byggd) | `samtidighet` | ingen, se nedan | händelser som redan har källor | 1000–1300, 2700–2300 f.Kr., musik 1916–1917 |
| Spridning från plats till plats (byggd) | `spridning` | månad, latitud, longitud, från vilken rad, precision, föreslaget ursprung | platser med år eller månad, och varifrån smittan kom när det är känt | Digerdöden, Spanska sjukan, Justinianska pesten, papperets väg, de första webbservrarna |
| Meddelande mellan två platser (byggd) | `signal` | avsändarens och mottagarens latitud och longitud | båda platserna och dagen | Marconis signal över Atlanten 1901, Morse 1844, Chappes optiska telegraf 1794 |

**Mellan två belagda punkter** får scenen dra en rak eller mjuk linje, men då ska `caption` säga att vägen mellan punkterna är förenklad. En våg får ritas som en cirkel bara om `caption` säger det; verkliga tsunamivågor bromsas av havsbottnen och böjer runt land. Finns bara en ungefärlig uppgift visas ett spann, inte ett exakt läge.

### Så lägger du till en rörelsetyp
1. Skriv `js/animationer/<scene>.js` med gränssnittet nedan. `manskugga.js` är förlagan.
2. Lägg raden i `SCENER` i `js/animationer.js` och namnet i `scene` i `schemas/moments.schema.json`.
3. Beskriv kolumnerna i `track` här och i [datamodell.md](datamodell.md).
4. Lägg beräkningar som fler scener kan ha nytta av i `bana.js`, som rena funktioner med prov.

### Bra att veta
- `radVid(rader, i, vinklar)` ger läget mellan två rader. Skicka med longitudens kolumn i `vinklar` om banan passerar datumlinjen, annars går den åt fel håll runt jorden. `vinkel` ger avståndet mellan två platser längs jordytan, `narmast` raden närmast en plats.
- **Datumlinjen i Platt karta:** en linje från 179 till −179 grader dras tvärs över hela kartan om den inte delas. `manskugga` delar den inte. Gäller tsunamin 1960 och Hōkūleʻa.
- **Klockan** visar det `rita` returnerar. `klockslag` passar för en rörelse inom ett dygn; för dagar, månader eller år behövs text som fungerar på alla fem språken.
- **`manskugga` har två lägen:** utan `frame` visas hela banan, med kameran satt för förmörkelsen 1919. Med `frame` (väst, syd, öst, nord) i `track` visas ett litet område stilla, bandet ritas som en svag yta och skylten visar när skuggan når och lämnar platsen, räknat med `skuggtid` i `bana.js`. `play` är millisekunderna för första och sista raden. Sobral 1919 är förlagan. Tabellen måste ha en rad per minut.

## En 3D-figur i animationen (#4904)
En händelse vars `figure` finns i `RORLIGA` (`js/figurer-vulkan-och-vag.js`) får figuren i animationen, ovanpå vilken scen som helst med en vanlig kamera. `js/animationer/figur.js` går nära först och glider ut före `play[0]` i `track`: ge den minst cirka 4 800 ms. Formen ställer in `fig.userData.rorelse(utbrott, efter, ms)`, en ren funktion. Platsen är händelsens, eller nedfallets rad 0. Scener med `frame` zoomas inte. Skriv i `caption` vad figuren visar, och källorna i en beslutsfil ([vulkanerna](beslut/2026-12-25-figurer-vulkaner-4904.md)).

## Kameran efter animationen (#4901)
Besökaren kan alltid vrida och zooma klotet, och uppspelaren sköter resten för alla scener:
- **Stäng och Escape** ger tillbaka zoomen och vridningen från före animationen, också när besökaren har rört klotet. Byter man år eller händelse ges bara zoomen tillbaka.
- **Spela om** minns vyn från före den första spelningen.
- **Kamerans höjd** är den vanliga så länge en animation visas, också på nya sidan i mobil som annars har kameran lägre (`globe.setVanligKamY`, #5497). Scenerna räknar med den när de lägger platsen mitt i bilden (`axel: true`), och uppspelaren lyfter den sedan ovanför rutan.
- **I mobil** står klotet kvar ovanför rutan när man rör det (`app.liftAnimation` går före faktarutans lyft i `js/main.js`).
- **Besökarens zoom** börjar där animationen ställde kameran, även om det är utanför de vanliga gränserna.

## Scenens gränssnitt

```js
export function skapa({ globe, grupp, post, data, farg, etikett, smal }) {
  // grupp: THREE.Group ovanpå klotet, städas av uppspelaren. post: raden i moments.json.
  // farg: färger ur :root. etikett(at, namn, tid, {dx, dy}) ger { tand(bool) }. smal(): sant i mobilbredd.
  return {
    rita(ms) { return '12:01'; },            // ställer in bilden för tiden ms, ger klocktexten
    kamera(ms) { return { lat, lon, zoom }; },
    platt(ctx, W, H, u) {},                  // slutbilden på den ekvirektangulära lagerbilden
  };
}
```

`etikett` tar `mitt: true` för en skylt mitt över eller under punkten och `ungefar: false` när tiden ska stå utan "ca". `kamera` får ha `max` (större zoom än den vanliga, minsta avstånd från jordens mitt är cirka 1,16 klotradier) och `utanMarkorer` (händelsernas märken döljs när kameran är nära). En tid räknad från själva händelsen skrivs med ui-nyckeln `animation.after` ("+1:57 efter skenet").

**Allt ska vara en ren funktion av `ms`.** Inget tillstånd mellan bildrutor: då blir slutbilden vid lugn rörelse exakt samma som sista bildrutan, och omspelning fungerar av sig själv. Rita rörelsen som 3D-objekt; lagerbilden ritas inte om medan animationen spelas, för prestandans skull.

## Regler
- **Källa för rörelsen**, högst `source-checked`. Är källorna oense står det i `caption` eller i stegets text.
- **Märkningen "Illustration, inte skalenlig"** läggs dit av uppspelaren. Ta inte bort den. Skriv i `caption` vad som är beräknat, hur mycket tiden är förkortad och vad som är tillagt.
- **Inget startar av sig självt**, inget blinkar och inget ljud spelas. Kameran rör sig mjukt.
- **Texterna** finns på alla fem språken. En stegtext ska hinna läsas: räkna med högst cirka 20 tecken per sekund på alla språk, och minst två sekunder. En animation är högst 20 sekunder; en stilla scen eller en katastrof får ta upp till 30, med minst 4,5 sekunder per steg, så att inget känns hetsigt.
- **Startvyn är provet.** Lagret Händelser är av när sidan öppnas utan `l=` i adressen. Prova därför alltid från bara `?prova=animationer`, inte bara från en länk med lagren på.
- **Slutbilden ska visa något tydligt** på egen hand: den som har lugn rörelse på ser bara den. Webbläsarprovet mäter skärmbilden.
- **Etiketterna** får inte hamna bakom faktarutan. Kontrollera 1280 och 400 px.
- **Katastrofer** (Tjernobyl, Hiroshima, Nagasaki med flera): inga människor som skadas, ingen explosion som effekt, dämpade färger (undantag: Tjernobyl, DasKrokodils önskemål 2026-12-25, #4904) och en text som säger att det var en tragedi. Antal offer bara ur öppnade källor och som spann. Granskas av `historiker` före ihopslagning. Alla regler står i #4739.

## Testa
```
node --test tests/animationer.test.mjs
bash scripts/build-site.sh
ENDAST="Animationer" BREDD=dator node tests/webblasare.mjs 8000
ENDAST="Animationer" BREDD=mobil node tests/webblasare.mjs 8000
```
`build-site.sh` bygger `dist/` och kör valideringen på den. Kör inte `python3 scripts/validate-site.py` ensam: den granskar den `dist/` som råkar ligga kvar och kan ge falska fel.

Titta själv på globen, i Platt karta och med lugn rörelse.

## Kometen: `komet`
Kometen visas över den plats som hade den rakt ovanför sig. Halley 1066 (varje kväll) och Tebbutt 1861 (utvalda dagar, tätare när kometen rör sig fort) är förlagorna.

- `camera` (valfri) låter kameran följa med: radens nummer, latitud, longitud, zoom. Använd den när kometen far över en stor del av himlen.
- `close` (valfri): fyra tider i millisekunder då kameran börjar gå nära kometen, är framme, går tillbaka och är tillbaka (#4904). Lägg den där kometen är som närmast jorden, och låt den ta slut före sista steget.
- `long`: kärnan ritas avlång. Bara när en öppnad källa ger måtten.
- Kometen, eldklotet i `meteor` och skogen vid Tunguska är 3D-figurer i `js/figurer-himmel.js`.
- Kameran får inte gå närmare än 1,11 klotradier från jordens mitt: då försvinner klotets yta ur bild.

## Meteorskuren: `stjarnfall` (byggd)
Meteorerna faller som parallella streck över den del av jorden där det är natt. Leoniderna 1833 är förlagan.

- `rows`: minut i världstid, punkten under radianten (latitud, longitud) och punkten under solen (latitud, longitud). `peak` är första, tätaste och sista minuten: strecken blir fler fram till den tätaste och färre efteråt.
- Riktningen och natten är räknade. Var strecken faller, hur långa de är och hur många som syns är tecknat, och det ska stå i `caption`.
- Några meteorer ritas som eldklot i 3D (`stjarna3d` i `js/figurer-himmel.js`). De finns också i slutbilden.

## Vågen: `vag`
En våg från händelsens plats, för havet (`"medium": "sea"`) eller luften (`"air"`). En ny våg behöver bara en post och en fil i `data/animationer/`; tsunamin 1960, Indiska oceanen 2004, Tōhoku 2011, Hunga Tonga 2022 och Krakatau 1883 är förlagor.

- `columns`: `["lat", "lon", "minutes"]`, en rad per uppmätt plats. `minutes` räknas från `start` (UTC).
- `hours` är hur många timmar som visas och `play` mellan vilka millisekunder. En plats som nås efter *h* timmar tänds vid `play[0] + (play[1] − play[0]) · h / hours`; använd samma tal i `steps`.
- `camera`: rader med timme, latitud, longitud och zoom. `places`: platserna med namn (högst fyra eller fem); utan `row` är det startplatsen, `point` är en plats vars tid inte räknas in i farten (motpunkten, eller explosionen vid Krakatau, som kom 36 minuter före den del av vågen som mättes), `wide` visas bara på bred skärm, `side` (`west`) sätter namnet till vänster och `dy` flyttar det i höjdled.
- `clock` (valfri): en text på fem språk med `{time}`. Då visar rutan hela timmar efter starten i stället för världstid. `time` på en plats är skyltens egen tidstext. Använd dem när starten inte har ett säkert klockslag. Saknas `start` helt visar `clock` timmar och minuter, faktarutans sken döljs och mobilen visar bara platsernas namn: Storeggaskredet är förlagan. Kaskadiazonen 1700 är förlagan: där är raderna avlästa ur timlinjerna i en publicerad simulering, och det står i `caption`.
- Farten åt varje håll vägs ihop ur platsernas tider (`fartRunt`), så fronten är utjämnad. Provet i `tests/animationer.test.mjs` kräver att den når varje plats inom en timme från den uppmätta tiden, och de namngivna platserna, som väger tyngre, inom en halvtimme. Utelämna mätare inne i vikar och skriv i `notes` vilka som är borta och varför.
- Valfritt: utan `start` visar rutan och skyltarna tiden efter skalvet, avrundad till tio minuter, i stället för världstid (Lissabon 1755, där tiderna kommer från vittnen). `origin` är platsen där vågen börjar (latitud, longitud), om händelsens markör ligger på en annan plats, som vid Tōhoku 2011. `iso` är timmar mellan de svaga linjerna (5 om den saknas). `stop` är håll där vågen inte ska ritas förbi ett smalt land, till exempel Malackahalvön: `[från, till, km]`, riktningar i grader från norr medsols och km från startplatsen. `quiet: true` är för katastrofer: faktarutan med sin bild och händelsernas färgade sken döljs medan animationen visas.
- En havsvåg ritas inte på land och stannar vid land som är bredare än cirka 40 mil. En luftvåg går runt klotet och kommer tillbaka från motpunkten.

## Rutten vid en katastrof: `rutt`
Titanic 1912 är förlagan. `quiet: true` döljer faktarutan, händelsernas märken och deras sken. `gone` är timmen då figuren stilla tonas bort; punkten och skylten står kvar. Rita inget annat vid platsen. `liner` är figuren för en stor ångare. `collision` (ms) visar kollisionen med isberget på nära håll (`js/animationer/kollision.js`): kameran går in, fartyget och isberget har samma skala, och kameran går ut igen innan nästa steg läses.

## En 3D-figur i rutten: `rutt`
Zheng Hes resor är förlagan (`junk`, #4904). Står figurens namn i `FIGURER_3D` i `js/animationer/rutt.js` ritas en 3D-figur i stället för den runda brickan med siluett; data ändras inte.

- Figuren byggs i kod med delarna i `js/figurer-delar.js` och delas med provläget 3D-figurer. +y är upp, fören ligger åt +x, basen i y = 0 och längden är 1.
- `mark: true` är för figurer som går på land (`walker`, vandraren i Ibn Battutas resa, #4901): px är då höjden, figuren får skugga och lutar lite med marken (`js/figurer-mark.js`). Saltmarschen har kvar brickan. `winter-army` är en här på väg, satt ihop av figurerna i `js/figurer-trupper.js` (#4925). Med `frame` kan `ice` rita schematisk is på vattnet, så många km åt var sida om vägen.
- Den är lika lång på skärmen i alla zoomlägen (`px`: bred och smal skärm), står rakt upp i bilden och vänds högst en dryg tredjedel in i eller ut ur bilden, så att siluetten går att läsa på 400 px. Den byter sida först när kursen har hållit i sig i 1,5 sekunder, så att en kort krök inte får den att snurra. `mest` låter den vändas mer, för en väg nästan rakt norrut eller söderut.
- En figur ur `js/figurer-farder.js` läggs till med `fard(namn)`, som krymper den till längden 1. Ett plan får `uppifran: true`: det ses snett uppifrån med nosen längs kursen. Två figurer som startar ihop eller möts ritas en dryg halv figur från platsen.
- Den förstorade figuren täcker mycket av kartan. Skylten för platsen den står på ställs under eller intill figuren (`bredvid` i `rutor()`) och väljs före grannarnas. Händelsernas märken döljs, och en ortsskylt viker medan figuren är framför den.
- Vad figuren bygger på och vad som är osäkert skrivs i en beslutsfil, och det besökaren behöver veta i `caption`.

## Utbrottet: `askmoln`
Ett vulkanutbrott rakt uppifrån: askmolnet driver, och strömmarna av het gas och aska går ut längs marken. Askan ligger kvar där strömmarna har gått fram, med en linje längst ut. Vesuvius 79 är förlagan.

- `columns`: `["kind", "from", "to", "reach", "bearing", "back"]`. `kind` 0 är molnet, 1 en ström. `from` och `to` är timmar från midnatt dag 1 (lokal tid, 24 och uppåt är dag 2). `reach` är längsta räckvidden i km, `bearing` hållet i grader från norr och `back` räckvidden åt motsatt håll (0 ger en smal tunga). Formen däremellan är en förenkling, och det ska stå i `caption`.
- `hours` och `play` som för vågen; timme 0 är första radens `from`.
- `places`: alla har `point` med latitud, longitud och minuter från midnatt dag 1. Den första är vulkanen.
- `frame`: området som visas, `[väst, syd, öst, nord]`.

**Ett litet område.** Den vanliga kameran kommer inte närmare än att 25 km blir ett trettiotal pixlar. Ger scenens `kamera` i stället `{ ram, ruta }` (en GeoJSON-polygon och dess gränser) flyger globen dit med regionvyns smala synfält (`Globe.setRegion`) och lägger området i den fria ytan. Händelsernas märken och rikenas ytor döljs så länge. Det går att använda i andra scener.

## Nedfallet: `nedfall`
Ett utsläpp som vinden för med sig, som en stilla grå slöja över kartan. Tjernobyl 1986 är förlagan.

- `columns`: `["lat", "lon", "from", "to"]`. `from` och `to` är dagar efter `start` (0 = samma dag); två olika tal är ett spann i källan. Hela tal är dygn; ger källan klockslag skrivs decimaltal (Tambora 1815: `start` är den 10 april kl. 12 och 1,17 är kl. 16 nästa dag). Rad 0 är platsen där det började. `hours`, `play`, `camera` och `places` betyder samma sak som i `vag`, men varje plats har `row`.
- Säger ingen källa när ämnet kom fram används `distance` (km) i stället för `hours` och `start`. Då är `from` och `to` avståndet från rad 0 i km, kameran räknas i km, och rutan visar avståndet i stället för datum. `caption` ska säga att ordningen är avståndet, inte tiden. När avståndet når sitt slut skriver rutan hur långt bort fynden finns. Askan från Campi Flegrei är förlagan, och Thera gör likadant. Den har knappen **Visa tid och plats** av försiktighet: ingen öppnad källa anger dödsoffer.
- Mellan platserna är dagen utjämnad (`dagVid` i `bana.js`), och slöjan tar slut 60 mil från närmaste plats (eller enligt `reach`). Den visar när och var, aldrig hur mycket som föll; det ska stå i `caption`.
- **Kraftverket (`plant`, bara Tjernobyl, #4904, [beslut 2026-12-25](beslut/2026-12-25-tjernobyl-3d-4904.md)).** Först visas 3D-figuren (`js/figurer-kraftverk.js`) på nära håll och de två explosionerna (`js/animationer/kraftverk.js`), sedan backar kameran och slöjan sprider sig i `--toxic`. Den växer sammanhängande från kraftverket mot raderna i `toward`. Den mörka kantlinjen gör att formen syns utan färgen, och små hål där mätplatser saknas får ingen linje. `play` börjar när kameran är nästan framme, och faktarutan är dold (`utanKort`).
- **Okända dagar.** Med `when` visar rutan när händelsen troligen var ("Troligen maj–oktober 1257") i stället för ett datum. `from` och `to` är då bara ordningen, `places[].time` är skyltens uppgift (för Samalas askans tjocklek) och `caption` säger att takten är ritad. `frame` visar ett litet område, som i `askmoln`.
- `utanSken: true` i en scen släcker händelsernas färgade sken på kartan, och händelsernas markörer i Platt karta, så länge animationen visas. Använd det för katastrofer.
- `friKarta({ wide, high })` i `skapa` ger den del av Platt karta som inget täcker, som andelar av kartbilden, och hur stor en skärmpixel är där (`px`, `py`). Den räknas en gång per visning. `strid` ritar sin skiss där, med en linje till platsen; på smal skärm kan platsens märke ligga ovanpå skissen.

## Spridningen: `spridning`
En sjukdom eller en uppfinning som når plats efter plats. Digerdöden är förlagan (`data/animationer/digerdoden.json`), och justinianska pesten 541 (`justinianska-pesten-541.json`) använder samma scen.

- `columns`: `["month", "lat", "lon", "from", "precision", "proposed"]`. `month` är månader efter `start`. `from` är numret på raden smittan kom ifrån, **bara när källan säger det**, annars −1: då tänds platsen utan båge. `precision` är 9 när källan bara anger år och 10 när den anger månad (samma skala som i händelserna), och styr vad skylten visar. `proposed` 1 är ett föreslaget eller omstritt ursprung: en tom ring utan datum och utan båge.
- `steps` har `month` i stället för `hour`. Mellan två steg med `month` går tiden jämnt, så varje steg kan få sin egen fart. Varar berättelsen längre än tre år visar klockan bara året.
- Skenet är lika stort överallt och har ingen kant. Bågen är streckad och går i luften. Skriv i `caption` att skenet inte visar hur långt smittan nådde och att bågen inte är vägen.
- `camera` har månad, latitud, longitud och zoom. `places` med `wide` får bara en prick på smal skärm, och där visar skyltarna bara året (kort månad om berättelsen ryms inom tre år).
- Inga dödstal i rutan eller på kartan. De står i händelsens kort, med källa.
- **Uppfinningar** (#4964, [beslut](beslut/2026-12-25-animationer-uppfinningar-4964.md)): papperet (`cai-lun-papper`) och webben (`www`) är förlagorna. Platser vars tid är ett spann, ett sekel eller osäker får `time` i `places`: skylten visar den texten i stället för månaden eller året, och `month` styr bara ordningen. Utan `tragedy` är bildtexten hopfälld i mobil. En figur ur `js/figurer-verk.js` läggs till i `FLER` i scenen.
- **Pesten i Rom 1656** (`pesten-i-rom-1656`, [beslut](beslut/2026-12-25-pestdoktorn-rom-1656.md)): läkaren med näbbmask (`js/figurer-pestdoktorn.js`) kommer i steget om gravyren, och nästa steg säger att forskare är oense om masken. Använd figuren bara där en källa från platsen visar den: inte i London 1665 eller Marseille 1720.

## Signalen: `signal`
Tre ljuspunkter, bokstaven S i morse, går gång på gång från avsändaren till mottagaren. Marconis radiosignal över Atlanten 1901 (`marconis-radiosignal-over-atlanten-1901`) är förlagan.

- `columns`: `["lat", "lon"]`, med två rader: först avsändaren, sedan mottagaren. `places` ger båda en skylt. `start` är dagen i rutans klocka och `camera` ett läge (den första siffran används inte).
- `play` är millisekunderna då den första signalen går och den sista senast är framme. Hur många som hinner gå räknar scenen ut (`signalVid` i `bana.js`).
- Vägen är alltid streckad: den visar bara varifrån och vart, och hos Marconi är mottagningen dessutom omstridd. Skriv det i `caption`, och att farten är saktad: på riktigt tar det en hundradels sekund över Atlanten.
- Är det omstritt om signalen togs emot, skriv det i stegen också, inte bara i `caption`.
- **Andra meddelanden** (#4964): Morse 1844 och Chappe 1794 är förlagorna. `received` när källorna är eniga om att meddelandet kom fram: då är linjen hel och mottagarens skylt tänds. `pulses: 1` är en punkt för hela meddelandet. `reply` är svaret åt andra hållet. `receiver` är mottagarens 3D-figur; avsändarens är händelsens `figure`. `frame` visar ett litet område, som i `rutt`.

## Bältet: `balte`
Ett moln som driver runt jorden och blir ett bälte, som en jämn grå slöja. Pinatubo 1991 är förlagan.

- `columns`: `["day", "front", "tail", "south", "north"]`. `day` är dagar efter `start`. `front` och `tail` är molnets västra och östra ände. Longituderna räknas västerut utan hopp vid datumlinjen: −240 är samma plats som 120. Därför kan `front` gå ett helt varv. Bara rörelse västerut är byggd.
- `hours`, `play` och `camera` som för vågen; kamerans longituder räknas som i raderna. `places`: alla har `point` (latitud, longitud, minuter från `start`), och den första är platsen där det började. En skylt syns bara medan platsen är mitt i bild (`FRITT` i scenen), så att inget kort täcker den: lägg kameran så att varje plats passerar mitten efter sin dag.
- Slöjan är lika tät överallt: den visar när och var, inte hur mycket. Det ska stå i `caption`.

## Stillheten: `minne`
För det som inte ska bli en rörelse. En punkt med namn, datum och klockslag tänds när texten kommer dit, och kameran står stilla. Hiroshima och Nagasaki 1945 är förlagan.

- Har alla rader samma dag står bara klockslaget på skyltarna, och datumet i rubriken. Den 11 september 2001 är förlagan; två klockslag på samma plats är två rader och två poster i `places` med samma namn, och skylten visar då båda.
- En rad i `rows` per plats, med platsens egen tid. Steget med samma nummer som raden berättar om platsen, och de sista stegen är fria.
- `utanKort: true` i en scen döljer faktarutan, och därmed dess bild, så länge animationen visas. Rutans knappar styr då allt.
- `stilla: true` i en scen betyder att inget rör sig: Spela om visas inte, Platt karta hänvisar inte till en rörelse på jordgloben, och rutan har samma höjd hela tiden så att kartan står still även på mobil.
- Under sluttexten står bara året i rubriken, eller åren i `period` (första och sista året), så att dödstalen inte läses som om alla dog vid klockslaget eller den dagen.
- **Stilla minnen med knappen Visa tid och plats:** Auschwitz 1945, Rwanda 1994, det armeniska folkmordet 1915–1916, herero och nama 1904–1908, Holodomor 1932–1933, Kambodja 1975–1979, den atlantiska slavhandeln, Babyn Jar 1941.
- Utan kolumnen `minute` visas bara datumet. Auschwitz 1945 är förlagan för en enda plats.
- Vid lugn rörelse och i Platt karta visas alla stegens text på en gång, eftersom inget förlopp visas. På en låg mobil (under 720 px), och på mobil i ett minne med en figur och fler än två steg, visas bara den sista, så att platsen syns. Resten står då under Mer fakta och källor.
- Lägg inte till ringar, sken, skakningar eller moln här.
- **En stilla byggnad** ([beslut 2026-12-25](beslut/2026-12-25-stilla-byggnad-i-minnet-4904.md)): har händelsen fältet `figure` med en form ur `js/figurer-minnen.js` står byggnaden vid platsen från första bilden, med punkten framför och skylten under. Den rör sig aldrig. Bara byggnader med öppnad källa, aldrig människor, och bara när DasKrokodil har sagt ja till just det minnet (#4904). Texten om vad figuren är ligger i `animation.figure.<form>` i `data/ui/`. Auschwitz 1945 är förlagan.
- **En figur i `spridning` och `omraden`** (samma beslut): spårets `figure` ställer en stilla figur på `at` (latitud, longitud) från månaden eller året `from`. Den rör sig inte över kartan, men vänds mot kameran när den glider.
- **En figur per plats** ([beslut 2026-12-25](beslut/2026-12-25-figurer-stilla-minnen-4904.md)): `figure` på en plats i spårets `places` ställer figuren där i stället för vid den första raden. Behövs när minnet har flera platser, eller när det har `frame`. `figureDx` flyttar figuren åt sidan när den annars skulle täcka en annan plats eller en linje.

Med `frame` i `track` visas ett litet område nära i scenen `minne` i stället för en del av världen, och då kan `line` rita en stilla linje (`js/animationer/linje.js`) och `areas` skriva namn på områden. Berlinmurens fall 1989 är förlagan. `approx` skriver klockslagen med cirka.

## Serien: `serie`
Platser som tänds i årsordning och förblir tända, medan rutan räknar åren. Kvinnlig rösträtt (`kvinnlig-rostratt-nya-zeeland`) är förlagan. Skillnaden mot `spridning` är att ordningen är känd men inte vägen: här ritas aldrig linjer mellan platserna.

- `events` i posten är händelsernas id i årsordning. **Skriv inga fakta i serien:** plats, år, osäkerhet och källor kommer ur händelserna. Saknas en händelse i serien, lägg den som ett issue och inte som en rad här.
- **Samma definition för alla** händelser i serien, och skriv den i `caption`. Skriv aldrig vem som var först.
- `track` har `view`, `years`, `labels` och för jordgloben `camera`:
  - `view: "world"` är en platt världskarta framför jordgloben, för en serie i flera världsdelar. `view: "globe"` är jordgloben, för en serie som ryms på ena halvan. Med `frame` (`[väst, syd, öst, nord]`) visar `world` bara en del av världen; en karta över datumgränsen har ett östvärde över 180.
  - `years` är `[millisekund, år]`. Ge täta år mer tid och tomma årtionden mindre, och skriv i `caption` att åren går olika fort.
  - `labels`: korta namn. Två skyltar visas samtidigt; sätt `side` (`west`) och `dy` så att grannar inte krockar. `keep` (`all` eller `wide`) står kvar i slutbilden: välj få, långt från varandra.
- En händelse med ett ungefärligt spann (`~` eller `?` i `edtf`) tonas in under hela spannet, och skylten visar spannet med "cirka". På smal skärm visar skylten då bara namnet.
- Alla händelser i serien får knappen på sitt kort, om de inte har ett eget ögonblick.
- Ge varje plats minst cirka 1,1 sekund i `years`: på smal skärm visas en skylt i taget, och den ska hinna läsas. Kontrollera slutbilden i 400 px, där skyltar med `keep` lätt täcker varandra eller andra punkter.

**3D-figurerna (#4904).** Platsen som senast tändes får figuren i händelsens fält `figure`, en i taget, och i slutbilden står figuren för seriens egen händelse kvar (`js/animationer/seriefigur.js`). Saknar en händelse figur visas ingen. I `samtidighet` står på bred skärm varje händelse med figur vid sin plats samtidigt, i mindre storlek; på smal skärm en i taget, som i serien. Skyltens läge räknas i `js/animationer/skyltlage.js`: skulle den täcka sin egen punkt byter den sida eller ställs ovanför, och figuren väljer sitt läge efter den. Strecket slutar vid figurens närmaste kant. En ny form läggs i en `js/figurer-*.js`, i `figure` i `schemas/event.schema.json` och i [beslutet](beslut/2026-12-25-figurer-i-serierna-4904.md).

**Så gör du en ny serie, steg för steg:**
1. Välj händelser som redan finns i `data/events.json` och bestäm en definition som gäller alla (till exempel "när rätten beslutades"). Minst 3, högst 30. Saknade händelser blir ett issue, inte en rad i serien.
2. Öppna källan till varje årtal. Wikipedia och Wikidata räcker inte ensamma. Svarar en sida 403: välj en annan källa, eller lämna ur händelsen.
3. Skriv banfilen `data/animationer/<id>.json` och posten i `data/moments.json`. Posten ligger på den händelse som bäst representerar serien. Lägg den bredvid de andra serierna och inte sist i filen, så krockar inte öppna pull requests.
4. `events` och `labels` ska ha samma ordning, efter händelsernas `start`. Har två händelser samma startår tänds de samtidigt.
5. Ligger platserna i en del av världen: sätt `frame`, så blir kartan större. Välj högst fem skyltar med `keep`, för franska och tyska är längre än svenska.
6. Skriv i `caption`: att det är ett urval, vad året betyder, var källorna är oense och att åren går olika fort. Stegtexterna ska gå att läsa i högst cirka 20 tecken per sekund på alla fem språk.
7. Titta på bilder mitt i spelningen och i slutbilden, i 1280 och 400 px, på svenska och franska. Leta efter skyltar som täcker varandra, en punkt eller sidhuvudet.
8. Kör `python3 tools/license_manifests.py`, `python3 tools/oversattning.py` och proven i [testa.md](referens/testa.md). Scenen finns redan i `synliga`, så en ny serie behöver ingen egen rad där.

## Samtidigheten: `samtidighet`
Ett kort tidsfönster där kameran står still och händelser lyser upp på flera håll i världen. Åren 1000–1300 (`angkor-wat`) är förlagan. Den delar kod med `serie`, och posten har samma fält. Skillnaderna:

- `years` har exakt två hållpunkter, fönstrets början och slut, så att tiden går lika fort hela vägen. Annars är det inte samtidigt.
- En punkt lyser under den tid händelsen har i `data/events.json`, och står sedan kvar svagare. I slutbilden lyser alla. Skriv i `caption` att punkterna är ett urval och att spannet ibland är byggtiden och ibland osäkerheten.
- En händelse som började före fönstret lyser från början. Alla händelser ska pågå någon gång i fönstret (`scripts/validate-site.py`).
- Skylten visar händelsens tid på dator och bara namnet på smal skärm.
- Välj minst tre händelser, helst från flera världsdelar. Ställ dem bredvid varandra utan rangordning: aldrig störst, först eller mest utvecklad.

## Prov att den syns

Varje ny scen läggs till i listan `synliga` i webbläsarprovet "animationen syns på den del av globen som inget täcker" (`tests/webblasare.mjs`), med samma länk som står i pull requesten. Provet trycker på knappen på kortet och räknar bildpunkter i färgen `--lamp` på den fria delen av klotet, så slutbilden behöver något i den färgen.

## Två som möts: `rutt`
Järnvägen över USA 1863–1869 är förlagan (`data/animationer/transkontinentala-jarnvagen-1869.json`), och Stillahavskabeln 1902 är gjord på samma sätt med två fartyg. Har två figurer samma slutpunkt gäller det här utan någon inställning:

- Kameran visar hela sträckan från början och står still, och händelsernas märken döljs.
- Figurerna ritas intill varandra där de möts. En av dem som väntar syns först strax innan den ger sig av.
- Figuren `train` är ett ånglok. Är källans datum glesa får klockan bara visa månaden (`dates: "month"`).

## En kanal på nära håll: `rutt`
Suezkanalen 1869 är förlagan (`data/animationer/suezkanalen-oppnas.json`), och Panamakanalen 1914 är gjord på samma sätt. `frame` visar kanalen stilla, linjen är kanalens i Natural Earth 1:10m och `pace` låter ett dygns uppehåll gå fort. Ge bara klockslag i `rows` som källan har, och skriv i `notes` och `caption` vilka tider som är antagna.

## Rutten ur en skeppsdagbok
En skeppsdagbok från 1400- eller 1500-talet ger ofta kurs och distans per dygn men inga lägen. Då läggs dygnens sträckor efter varandra från den sista kända hamnen, och hela vägen skalas och vrids så att den slutar vid nästa kända plats (Columbus 1492 är förlagan). Skriv skalan och vridningen i `notes`, räkna om dem i ett prov och säg i `caption` att vägen är beräknad och anpassad.

**Kameran** räknas ur startplatsen och figuren. Det räcker för en rutt som går ungefär rakt. Svänger den långt ut åt sidan, som runt Afrika, ges lägena i `camera`.

## Uppskjutningen som slutar i en olycka: `uppfart`
En punkt stiger längs en höjdskala och stannar där färden tog slut (Challenger 1986). Farkosten är en 3D-figur (#4904) som står hel vid starten, följer med den första biten och har tonats bort innan texten berättar om felet. Inget annat ritas: ingen eld eller rök, inget som bryts sönder och inga människor. Datumet står stilla i rutan och ingen klocka räknar sekunderna; tiden visas först på skylten vid slutet, och den tonas ner när namnen på de omkomna står i rutan. Lägg inte till något av det här, och ingen bild av besättningen.

## 3D-figurer i scenerna: rymd och teknik (#4904)
`figur(namn)` i `js/figurer-rymd-och-teknik.js` ger en 3D-figur med `tona(0–1)`, och `stall` ställer den på klotet sedd från sidan. Filen kan hämtas av en scen utan att hela provläget 3D-figurer följer med. `uppfart`, `satellit`, `signal` och `spridning` tar namnet ur händelsens fält `figure` och ritar som förut när figuren saknas; `manfard` ritar alltid Apollos farkoster, `raket` Goddards raket och ställning, och `signal` alltid draken hos mottagaren. En ny figur: lägg formen i `FRIA`, och i `rymdOchTeknik` och `schemas/event.schema.json` om den också ska synas i `?prova=figurer`. Skriv i filens `notes` vilken källa formen följer.

## Skissen: `raket`
En flykt som är för liten för att synas på en jordglob ritas som en förstorad skiss från sidan, på en egen mörk botten vid händelsens plats. `rows` har två rader: starten och hela flykten (`seconds`, `height`, `distance`, `path`, `rocketLength`, i sekunder och meter). `bage` i `bana.js` räknar fram en båge som har exakt källans höjd, avstånd och längd. Flykten går i verklig tid. Skriv i `caption` att skissen är förstorad och att bågens form och riktning är förenklade.

## Korta flygningar i samma skala: `flygningar`
Några korta flygningar samma dag, i en förstorad skiss från sidan (bröderna Wright 1903, [beslut 2026-12-25](beslut/2026-12-25-scenen-flygningar.md)). `rows` har en rad per flygning: `minute` (klockslag i minuter efter midnatt), `seconds`, `distance` och `height` (meter, 0 = källan anger ingen höjd). `places[]` har ett namn per flygning. Varje flygning får en egen bana, och alla banor har samma skala och samma fart (`FORT` gånger verkligheten), så att både längd och tid går att jämföra. Alla längder utom den längsta skrivs med ≈. Tiderna då de börjar är `START` i scenen, så stegens `at` ska passa dem.

## Skuggan av en pinne: `skugga`
Ett snitt genom jorden med två platser: solen rakt över den ena, en skugga vid den andra. `rows` har två rader: platsen med solen rakt över, och den andra med `part` (hur stor del av varvet vinkeln är, 50 = en femtiondel) och `stadia` (avståndet i källans mått). `places[0]` och `places[1]` är platsernas namn, `places[2]` solstrålarnas. `exaggerate` är hur många gånger större vinkeln ritas först; den krymper till rätt storlek innan sträckorna läggs runt jorden. Säg det i steget och i `caption`. Tiderna för strålar, skugga, vinkel och varv är `TIDER` i scenen, så stegens `at` ska vara desamma. Räkna inte om gamla mått till kilometer när källorna inte vet hur långt måttet var.

## Resan till månen: `manfard`
Tre delar: varven runt jorden på klotet, resan i en skiss där jorden, månen och avståndet har samma skala, och månen förstorad med månkartan ur `data/rymd.json`. `rows` har `hour`, `km` (från jorden), `lat` och `lon`. De tre första raderna är uppskjutningen, punkten där banan runt jorden börjar och punkten där farkosten lämnar den; de övriga har bara avstånd (`lat` och `lon` är 0). `start` är uppskjutningen, `hours` landningen och `places[0].point` landningsplatsen på månen. Banans lutning och omloppstid för Apollo 11 står i scenen. En annan månfärd (Apollo 12-17) behöver få dem ur `track`.

## Satelliterna: `satellit`
Satelliter i bana, en i taget, med banor i samma skala som jorden. Sputnik 1 är förlagan (`data/animationer/sputnik.json`).

- `columns`: `["year", "month", "day", "lat", "lon", "lowest", "highest", "inclination", "minutes"]`, en rad per satellit. `lowest` och `highest` är höjder i km och `minutes` minuter per varv. `lat` och `lon` är platsen banan börjar över. Är `day` 0 visar klockan bara året.
- Den första satelliten börjar vid det första steget som har `event`, den andra vid det andra, och så vidare. Antalet sådana steg måste vara lika många som raderna.
- `places` har en post per rad. `dy` under 0 sätter skylten ovanför banan, annars under.
- Banan ligger stilla i rymden och jorden vrider sig under den. Banor med kortare varv än tio timmar har samma tidsskala (`FART`). En bana som tar ett dygn ska vara sist: då backar kameran, och varvet tar den tid som är kvar.
- Källorna anger sällan banans läge i rymden. Scenen låter den gå mot nordost från startplatsen med lägsta punkten där; skriv i `caption` att det är antaget.
- En scen kan be om en mindre zoom än den vanliga med `min` i `kamera`, och `rymd: true` i `etikett` ger en skylt vid en punkt ovanför klotet, som flyttas med `flytta(punkt)`.

## Slaget i tidsålderns stil: `slagfalt`
Ett slag på ett stycke mark som tonar ut i jordgloben, med härar och skepp i 3D, i tidsålderns färger och bildteknik (#4925, [beslut 2026-12-25](beslut/2026-12-25-slag-stil-efter-tidsalder-4925.md)). Filen i `data/animationer/` har:

- `style`: `mural` (väggmålning, antiken), `manuscript` (handskrift, medeltiden), `engraving` (kopparstick, tidigmodern tid), `lithograph` (litografi, 1800-talet), `photo` (svartvitt foto, världskrigen) och `film` (blekt färgfilm, efter 1945). En stil per tidsålder i hela världen; `js/animationer/tidsstil.js` äger färger, linjer och markens mönster.
- `ground`: `grass`, `sand`, `earth`, `snow` eller `sea`. På `sea` blir en `area` med eget `ground` land.
- `figure` för varje trupp: figuren i `js/figurer-trupper.js`. Där står också om den skjuter pilar, kastar spjut eller ger rök. En ny figur läggs till där och i `figure` i `schemas/animation-track.schema.json`.
- `frame`: skissens kanter `[väst, syd, öst, nord]` i egna enheter, med händelsens plats i nollpunkten. Norr är alltid uppåt. Håll den cirka 100 × 64, annars ryms den inte på en mobil.
- `sides`: två sidor med namn och platsen för namnet. Sidorna väger lika.
- `terrain`: `river`, `line`, `area` och `place`, och det som står nedan. `wide` visas bara på bred skärm.
- `units`: `side`, `figure`, `at`, `facing` (grader från norr) och `size` (figurer i bredd och djup, inte ett antal soldater). `show` gör att truppen bara syns mellan två tider.
- `rows`: `unit` (numret i `units`), `action` (0 går, 1 skjuter mot `x`, `y`, 2 viker, 3 slås ut på platsen), `from` och `to` i **animationens millisekunder**, `x`, `y` och `facing`. Raderna för en trupp står i tidsordning. Den som viker eller slås ut glesnar och bleknar.
- `times`: texten i rutans klocka. Skriv klockslag bara när källan har dem, annars dygnets del. Byt den samtidigt som ett steg, så att klockan och texten hör ihop.
- **Fanorna:** varje trupp har en fana, trekantig för den första sidan och fyrkantig för den andra, så att sidorna skiljs åt utan färg. Samma tecken står i skylten med sidans namn och i Platt karta. Lägg skyltarna (`at` i `sides`) strax norr om skissen, så att de aldrig täcker en trupp.
- `night`: från och till vilken millisekund det är natt i bilden.
- `name` och `named` på en trupp: ett fartygs eget namn och när det visas, när texten handlar om just det. Aldrig en person.
- `scale`: mindre figurer när de annars går in i varandra.
- `dug: true` på en trupp: den står nere i en skyttegrav (`trench` i `terrain`) tills den går därifrån.
- Flygplan (`flyger` i figuren) går på höjd med skuggan på marken, saknar fana och ritas inte i Platt karta. Fallskärmen (`faller`) sjunker under tiden i `show`, som den måste ha.
- Föremålen (`prop`) har också `house`, `windmill` och `hedgehog` (stridsvagnshinder), `walled-town` (stad på en kulle), `outer-wall` och `inner-wall` (stadsmurar, utsidan i vridningens riktning), `shield-row` (vall av sköldar) `boom` (kedja på flytande stockar), `redoubt` (jordskans), `thatched-house` (stenhus med halmtak) och `zigzag-fortress` (fästning med sicksackmurar).
- Stridsvagnar med hästar (`vagn` i figuren): hjulen rullar så långt som vagnen kör. Ett skepp i rörelse får kölvatten, och ett skepp som dras över en `area` med land ger damm i stället.
- **Levande trupper** ([beslut 2026-12-25](beslut/2026-12-25-levande-trupper-och-fler-slag-4925.md)): ben, armar, lutning, eftersläpning, damm och hugg i luften räknas ut ur tiden för alla slag. Inget av det skrivs i datan. Trupperna ritas många fler än `size` säger.
- **Härar och mark** ([beslut 2026-12-25](beslut/2026-12-25-slag-som-harar-och-helskarm-pa-mobil-4925.md)): marken tonar ut i jordgloben, och en `area`, `river` eller `line` som når `frame` fortsätter ut i toningen.
- **Slagvyn på mobil** (samma beslut): scenen har `helskarm: true`, spelaren sätter klassen `slagvy` på `#app` och gömmer sidhuvudet och tidslinjen. Kameran följer de trupper som går, skjuter eller viker i steget (`utsnitt` i `slagfalt.js`), och visar hela fältet i det första och det sista steget.
- `terrain` har också `hill` (`size` är radien i två led, `height` höjden), `prop` (`tree`, `bush`, `tent`, `palisade`; varje punkt är x, y, vridning och storlek) och `smoke` (rök ur gräs under `show`).

En trupp som börjar eller slutar utanför `frame` syns inte där: så kommer och går skepp. Trupperna är människor utan ansikten. Ingen skadas i bild: den som viker bleknar och försvinner, och den som slås ut blir en blek, grå gestalt. Texterna följer måttet för en rutt (minst en sekund plus en per 17 tecken) och slaget får ta högst 45 sekunder, och `caption` säger att bilden är ritad som tidens bilder men att ingen verklig bild är förlaga.

**Källorna bär ordningen, inte lägena.** Skriv i `notes` vad som är ur källorna (uppställning, ordning, väderstreck, utfall) och vad som är förenklat (avstånd, vägar, takt), och i `caption` att skissen är schematisk och var källorna är oense.

**Tonen (#436).** Neutrala namn på sidorna, inga hjältar och inga värderingar. Inget blod, ingen eld och inga explosioner. Inga dödstal i bilden. Sista steget säger hur det gick och vilka som drabbades. Posten har `tragedy: true`, så att knappen heter **Visa tid och plats**. Folkmord och förintelse görs inte som animation. Granskas av `historiker` och `ux-tillganglighet`.

## Midway i 3D: `sjoslag`
`?prova=animationer&visa=slaget-vid-midway`. Började som ett försök ([beslut](beslut/2026-12-25-midway-3d-forsok-4904.md)) och ersatte skissen av samma slag ([beslut](beslut/2026-12-25-midway-3d-ersatter-4925.md)). Varje steg i `data/moments.json` är en egen scen på samma öppna hav, och dis drar förbi vid bytet. Fyra steg och sluttexten krävs. Spåret har bara `source`, `places` (skylten i början) och `times` (rutans klockslag), inga rader. Andra slag byggs i `slagfalt`, i tidsålderns bildstil.

## Tempot i en rutt: `rutt`
Måtten är desamma för alla resor ([beslut 2026-12-25](beslut/2026-12-25-resornas-tempo.md)), och provet "rutterna går att följa" i `tests/animationer.test.mjs` faller om en ny rutt bryter mot dem:

- **Texten:** minst en sekund plus en sekund per 17 tecken för varje steg, på språket med längst text.
- **Farten:** högst cirka 1 800 km i sekunden på kartan.
- **Stopp:** 1,5 sekunder vid varje plats i `places` för en ensam resenär. Lägg två punkter med samma timme i `pace`. Flög eller seglade någon förbi utan att stanna läggs händelsen som undantag i provet.
- **Längden:** högst 65 sekunder (`duration`).

Skyltarna läggs aldrig på varandra: uppspelaren provar en annan sida eller höjd, och får skylten ändå ingen plats står bara pricken kvar (`glesa` i scenen). I mobil visas bara namnet på platsen som senast nåddes medan resan går, och bildtexten ligger under "Om bilden och källan" (`kortRuta`).

## Rörelser i gränssnittet (CSS, #5664)
Det här är sidans egna rörelser, skilda från animationerna på globen ovan. Alla står i `css/style.css`.

**Två stoppar alltid.** `@media (prefers-reduced-motion: reduce)` och klassen `html.calm` (Lugn rörelse i Inställningar) sätter alla `animation-duration` och `transition-duration` till 0,001 ms. Nya rörelser ska dessutom ligga inom `@media (prefers-reduced-motion: no-preference)` och börja med `html:not(.calm)`, så att ingen animation ens registreras. Bara `opacity`, `transform`, `translate` och `scale`, och aldrig något som flyttar layouten.

**JavaScript-rullning** (`scrollIntoView`, `scrollTo`) med `behavior: 'smooth'` går förbi CSS-reglerna. Kontrollera därför både `prefers-reduced-motion` och `html.calm`.

| `@keyframes` | Används av | Villkor utöver de två stopparna |
|---|---|---|
| `ff-in` 0,22 s | `.kort-in` (Samtidigt, Meny, Sök, ämnesarket, turkortet) och händelsekortet | bara utan reducerad och lugn rörelse |
| `ff-in` 0,35 s | Visste du?-kortet och Hjälp-familjen | inget |
| `tour-puls` 1,4 s, en gång | ringen runt Nästa i besökarens första tur | bara utan reducerad och lugn rörelse |
| `intro-in` | introduktionen och quizet | av vid reducerad rörelse |
| `tour-bild-in` | bilden i turkortet vid stegbyte | bara utan reducerad och lugn rörelse |
| `scale-swap` | tidslinjens skalbyte (sätts av `js/timeline.js`) | av vid reducerad rörelse |
| `moon-fade`, `moon-pulse` | månvyn, QR-rutan, släktträdet och månmarkören | av vid reducerad rörelse |
| `prova-fyll`, `prova-trad`, `prova-svav` | gissningsraden, trådarna och medaljerna | av vid reducerad rörelse |
| `ff-hint-in` | tipset om att dra Visste du? | inget |
| `borja-in`, `borja-nick` | startlappen ”Börja här” (nicken tre gånger) | av vid reducerad rörelse |
| `resa-*` | spelen i resorna | av vid reducerad och lugn rörelse |

**Övergångar (`transition`)**, korta och utan egen rörelse i väntan: pilar i dragspel och fällrubriker (0,15–0,16 s), ”nu”-strecket i Visste du? (0,25 s), pennan vid årtalet (0,15 s), etiketterna i mobilens ämnesläge (0,3 s), resemarkören på tidslinjen (0,7 s), himlen i ett provläge (1,2 s) och tryckresponsen på knappar och chips (`scale: .97`, 80 ms, bara utan reducerad och lugn rörelse).

**Inte gjort:** uttoning när ett kort stängs.

