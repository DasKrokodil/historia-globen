# Förstudie: topografi (relief) på kartan (#4966)

**Datum:** 2026-12-25. **Status:** förslag, inget är byggt i appen. **Beställning:** DasKrokodil 2026-12-25: "En fundering som någon agent kan utreda om det är en bra idé är att lägga in topografi på kartan."

## Kort svar

**Ja, som en svag skuggad relief i människans tid. Nej till berg i 3D.** Det mesta finns redan: lagret "Terräng i dag (Natural Earth)" ligger i Lager sedan 2026-12-19 (#3020, [beslut](../beslut/2026-12-19-terrang-pa-globen-3020.md)), men det är avstängt från början, så få hittar det. Frågan är alltså inte om vi kan, utan om reliefen ska vara en del av den vanliga kartan.

**Rekommendation:** pröva reliefen som en fast del av grundkartan i människans tid, först bakom `?prova=relief` på dev. Blir provet bra slås den på för alla och raden "Terräng i dag" tas bort ur Lager: en inställning mindre, i linje med [storstädningen](2026-12-23-storstadningen.md).

## Så ser det ut

Bilderna kommer från ett kasserat prov på grenen `claude/prov-4966-topografi` (commit `2c470f0`), som inte ska slås ihop.

| Bild | Vad den visar |
|---|---|
| [Sidenvägen år 750, utan och med](https://github.com/DasKrokodil/historia-globen/blob/2c470f09e2d310df7013ad7521cfb748c966fe02/prov-4966/1-sidenvagen-750-utan-och-med.jpg) | Vägens grenar går runt en sänka mellan bergen. Utan relief ser omvägen omotiverad ut. |
| [Inkariket år 1500](https://github.com/DasKrokodil/historia-globen/blob/2c470f09e2d310df7013ad7521cfb748c966fe02/prov-4966/2-inkariket-1500-utan-och-med.jpg) | Riket och vägen följer Anderna. Det tydligaste exemplet på att reliefen förklarar något. |
| [Romarriket år 117](https://github.com/DasKrokodil/historia-globen/blob/2c470f09e2d310df7013ad7521cfb748c966fe02/prov-4966/3-romarriket-117-utan-och-med.jpg) | Många markörer, sken och gränser: reliefen syns svagt och tillför lite. Den stör inte heller. |
| [Mobil, 400 px](https://github.com/DasKrokodil/historia-globen/blob/2c470f09e2d310df7013ad7521cfb748c966fe02/prov-4966/4-mobil-400px-utan-och-med.jpg) | Fungerar med den mindre bilden (2048 × 1024). |
| [Platt karta](https://github.com/DasKrokodil/historia-globen/blob/2c470f09e2d310df7013ad7521cfb748c966fe02/prov-4966/5-platt-karta-utan-och-med.jpg) | Samma bild utan extra kod, eftersom allt ritas på samma ekvirektangulära bild. |
| [Skuggad mot 3D](https://github.com/DasKrokodil/historia-globen/blob/2c470f09e2d310df7013ad7521cfb748c966fe02/prov-4966/6-skuggad-och-3d-markorer-forsvinner.jpg) | I 3D (höger) sjunker två markörer vid Himalaya in i berget. |
| [Jordens läge, 66 miljoner år](https://github.com/DasKrokodil/historia-globen/blob/2c470f09e2d310df7013ad7521cfb748c966fe02/prov-4966/7-jordens-lage-66-miljoner-ar-fel-till-hoger.jpg) | Till höger dagens berg för 66 miljoner år sedan: **fel**, så får det inte bli. |
| [Största zoom](https://github.com/DasKrokodil/historia-globen/blob/2c470f09e2d310df7013ad7521cfb748c966fe02/prov-4966/8-storsta-zoom-mjuk-relief.jpg) | Reliefen blir mjuk (cirka 11 bildpunkter per grad), men inte störande. |

## Hur kartan ritas i dag

- `paintBase` (`js/globe.js`) ritar hav, gradnät, land och kust på `baseCanvas`. Den är 4096 × 2048 på dator och i Platt vy och 2048 × 1024 på telefoner och svaga enheter (`js/texture-size.js`). Samma funktion används av det skarpa utsnittet, Platt vy och regionvyn; affischen kopierar `baseCanvas`.
- Lagren ritas på `overlayCanvas` på en sfär strax utanför (radie 1,002). Bildlagren ligger under rikena, så dagens terränglager hamnar redan rätt.
- Grundkartan ritas om när skivan byts (`Globe.setBase`, #1420). `globe.baseIsToday` säger om det är dagens karta.
- Platsens karta (regionvyn, #1641) har egna, skarpare terrängskivor (raden `terrang`) och berörs inte.
- I jordens läge är alla lager utan `domains` avstängda. Därför visas "Terräng i dag" inte där, vilket provades. En relief som ritas i grundkartan får inte det skyddet gratis.

## Alternativen

| | (a) I grundkartan | (b) 3D-relief | (c) Växlingsbar | (d) Låt bli |
|---|---|---|---|---|
| Värde | Alla ser den, även i turer och på affischen | Störst effekt vid klotets kant, liten rakt framifrån | Bara den som letar | Inget nytt |
| Bild att hämta | 1,58 MB dator, 0,45 MB mobil (finns redan) | samma + höjdkarta 0,09 MB (1024 × 512) | samma, bara när den slås på | 0 |
| Läsbarhet | God, se mätningen | Markörer döljs | Som (a) | Som i dag |
| Kod | Liten: `paintBase`, laddning, villkor för jordens läge, prov | Stor: markörer, bågar, sken, utsnitt och klick måste följa höjden | Finns redan (#3020) | Ingen |
| Arkitektur | Ryms i beslut 4 | Bryter i praktiken mot den: höjden finns inte i den platta bilden | Oförändrad | Oförändrad |
| Omdöme | **Rekommenderas** | **Avråds** | Dagens läge, reserv | Rimligt om du tycker att kartan blir orolig |

En normalkarta eller bumpkarta i three.js 0.160.0 är en mellanväg till (b). Den provades inte: den syns bara på klotet, inte i Platt vy eller på affischen, och ger ungefär det som den färdiga skuggningen redan ger.

### Varför inte 3D

Verklig höjd syns inte: 6 000 m är en tusendel av jordradien. Provet använde 20 gångers överdrift, och då når Himalaya över både lagerbilden och markörerna. Provet krävde ungefär 1,05 miljoner hörnpunkter för de två sfärerna (i dag cirka 17 000) och 0,3–0,6 sekunder att bygga på provdatorn, och det skarpa utsnittet fick stängas av. Bilder per sekund går inte att mäta rättvist här, eftersom molnmiljön saknar grafikkort.

## Mätningar

Chromium i molnet, provets kod mot samma kod utan relief, fem laddningar per läge utan cache, nätet strypt till 9 Mbit/s och 170 ms. Mobil är emulerad (400 × 800, processorn strypt fyra gånger). Mätservern komprimerar inte, så sidan är 10,3 MB där; jämför skillnaden, inte sekunderna.

| Median | Utan relief | Med relief i grundkartan |
|---|---|---|
| Dator, tills sidan går att använda | 11,61 s | 11,60 s |
| Mobil, tills sidan går att använda | 12,84 s | 12,85 s |
| Reliefen syns | – | cirka 20 s (dator 20,0, mobil 20,4) |

- **Starten blir inte långsammare**, eftersom reliefen hämtas vid sidan om och ritas in efteråt. Priset är att bergen dyker upp några sekunder senare på ett långsamt nät och att besöket drar 1,58 eller 0,45 MB mer. Bilden sparas sedan en vecka i webbläsaren (`_headers`).
- **Minne:** bilden är 32 MiB avkodad på dator och 8 MiB på mobil (räknat, bredd × höjd × 4), så länge den hålls kvar för utsnittet. Grundkartans textur blir inte större.
- **Ritning:** 4 ms per omritning på dator och under 1 ms med den mindre bilden, på provdatorn. I grundkartan sker det bara när kartan byts. Dagens lager ritar in bilden varje gång lagerbilden ritas om, så grundkartan är den billigare platsen.
- **Kontrast mellan land och hav:** 6,6:1 utan relief, 6,1:1 i median med. De mörkaste skuggorna (en procent av reliefytan) ligger på 4,2:1 och den mörkaste tusendelen på 3,5:1. Allt är över 3:1, gränsen för grafik i WCAG 2.1 (1.4.11). Namn på riken har egen mörk kontur och markörerna egen mörk botten.
- **Rörelse:** ingen. Reliefen står still, så Lugn rörelse berörs inte.

Inte mätt: riktig telefon. DasKrokodils prov 2026-12-11 (#3021) gällde terrängen i platsens karta, inte hela globen.

## Tiden: vad är sant när?

- **Människans läge:** dagens relief är en rimlig förenkling, på samma sätt som dagens kust redan visas vid alla år. Under istiden stämmer den sämre: havet stod lägre och is täckte berg. Lagret Istidens kust (#1096) visar det och ritas ovanpå. Texten "dagens relief" ska stå i Om källorna och på affischen, inte som en ständig ruta på kartan.
- **Jordens läge:** reliefen måste vara **av**. Provet ritade den där vid 66 miljoner år, eftersom förhandsvisningen då stod på dagens kust och provet bara kontrollerar vilken karta som ritas. Bygget ska därför kontrollera **både** tidsdomänen och `globe.baseIsToday`, med ett eget test.
- **Forntida relief** finns med öppen licens (Scotese och Wright, nedan) men är en modell i 1 grads rutnät. Den är för grov för att skuggas som verklighet och skulle ge ett sken av exakthet. Den tas inte med här och blir i så fall en egen fråga under #397.

## Stil

Reliefen är redan tonad i sepia och pergament, med genomskinligt hav och genomskinlig slätt. Den ser ut som en tryckt skolkarta, inte som ett satellitfoto. Havsbotten föreslås inte: det lugna djupblå havet är en del av stilen, och gradnät, rutter och sken behöver ytan.

## Data och licenser

Sidorna öppnades 2026-12-25 om inget annat står.

| Källa | Licens enligt utgivaren | Källangivelse | Storlek | Omdöme |
|---|---|---|---|---|
| [Natural Earth Shaded Relief 1:10m](https://www.naturalearthdata.com/downloads/10m-raster-data/10m-shaded-relief/) | [Public domain](https://www.naturalearthdata.com/about/terms-of-use/) | Behövs inte, men vi anger den | 42,3 MB zip, 233 MB tif | **Används redan**, räcker |
| [GEBCO_2026](https://www.gebco.net/data-products-gridded-bathymetry-data/gebco2026-grid) | [Public domain](https://www.gebco.net/data-products/gridded-bathymetry/terms-of-use), får bearbetas och användas kommersiellt | **Krävs**; får inte antyda att GEBCO står bakom | 7,0 GB, utdrag går att hämta | Används redan för landskapen; höjddata till 3D-provet |
| [SRTM 1 Arc-Second Global (USGS)](https://doi.org/10.5066/F7PR7TFT) | [Public domain](https://data.usgs.gov/datacatalog/data/USGS:EROS5e83a3ee1af480c5) enligt USGS datakatalog | Citering föreslås | 9,7 MB för en ruta (#2701, 2026-12-02) | Onödigt fin för globen; täcker bara 56° S–60° N |
| [ETOPO 2022 (NOAA)](https://www.ncei.noaa.gov/products/etopo-global-relief-model) | [NOAA avstår från sina rättigheter](https://www.ncei.noaa.gov/access/metadata/landing-page/bin/iso?id=gov.noaa.ngdc.mgg.dem:etopo_2022) | Citering anges | 444 MB vid 60 bågsekunder (#2701) | **Används inte**, se nedan |
| [PALEOMAP PaleoDEMs (Scotese och Wright 2018)](https://zenodo.org/records/5460860) | CC BY 4.0 | **Krävs** | 9,3 MB (1°), 207 MB (6 bågminuter) | Bara om forntida relief blir en egen fråga |

- **ETOPO 2022:** issuet kallar den public domain, men landhöjderna kommer delvis från andra. I den ruta som kontrollerades (Skåne och Blekinge) var 99,5 % av landet från FABDEM, som enligt [beslutet 2026-12-11](../beslut/2026-12-11-terrang-gebco-landskap-3019.md) har den icke-kommersiella licensen CC BY-NC-SA 4.0. FABDEM:s egen licenssida svarade inte i dag heller, så den uppgiften är inte omkontrollerad. Vi behöver inte ETOPO.
- **Natural Earth:** produktsidan skriver version 3.2.0, men filen som hämtas innehåller versionsfilen 2.0.0. Källregistret anger 2.0.0, vilket stämmer med filen.
- Rekommendationen kräver **ingen ny källa, ingen ny licens och ingen ny bild**.

## Kostnad

En liten pull request: ritningen i `paintBase`, laddning efter start, villkoret för människans läge, undantag för platsens karta (som har egna skivor), `?prova=relief` och test. Säger du ja efter provet kommer en till: på för alla, bort med raden i Lager (gamla länkar med `l=terrang-i-dag` ska fortsätta att öppnas), texter på fem språk, beslutsfil och uppdaterad arkitekturtext.

## Risker

| Risk | Motåtgärd |
|---|---|
| Dagens berg i jordens läge | Dubbelt villkor och eget test |
| Kartan känns orolig med många riken och sken | Styrkan är ett tal; du bedömer den i provet |
| Reliefen läses som landskapet "då" | Texten "dagens relief" i Om källorna och på affischen |
| Bergen dyker upp sent på långsamt nät | Kort intoning; hämtas efter det viktiga |
| Minne på äldre telefoner | Mobil får alltid den mindre bilden; äldre Android är inte provad (#1421) |
| Affischen och en fysisk glob får också relief | Avsiktligt, men titta på en utskrift i provet |

## Vad som behövs av DasKrokodil

1. **Ska provet byggas bakom `?prova=relief`?** Förslag: ja.
2. **Om provet blir bra, får raden "Terräng i dag" försvinna ur Lager?** Förslag: ja, reliefen är då alltid på i människans tid. Avgörs efter provet.
3. Prova på din telefon när provet finns: syns bergen lagom, och går globen lika mjukt?
