# 3D-figurer i serierna, första halvan (#4904)

**Datum:** 2026-12-25 · **Del av:** #4904. DasKrokodil: "Så genomgången vill jag ha 3D figurer till animationerna" och "Gå igenom de andra händelserna oxå och skapa 3D figurer för dessa". Gäller bara provlägena `?prova=animationer` och `?prova=figurer`, tills han har bedömt.

## Så fungerar det
1. **En figur i taget.** Platsen som senast tändes får en stor 3D-figur av det händelsen handlar om. I slutbilden står figuren för seriens egen händelse kvar. Kameran rörs inte.
2. **Inget nytt datafält.** Figuren är händelsens fält `figure`, samma som i `?prova=figurer`. Saknar en händelse figur visas ingen: en annan händelses föremål vore fel.
3. **Inga människor och inga avritade tecken.** Skrift visas som streck och personporträtt på mynt är utelämnade. Statyerna i Bamiyan och ryttarna på två mynt finns på föremålen och visas som siluetter; ansiktena är utelämnade av oss.
4. Lugn rörelse visar bara slutbilden med figuren. I Platt karta ritas inga figurer.
5. **Inga leksaker.** DasKrokodil 2026-12-25 (förmedlat av huvudspåret): "Säg till alla agenter att jag inte vill att animationerna och figurerna ser ut som leksaker". Formerna har därför naturliga proportioner, ytor med struktur (sten, trä, metall, papper, tegel) och dova färger, och saknar mörka kantlinjer, sockel och platta. En mjuk skugga ställer figuren på marken. Ytorna ritas i kod i `js/figurer-yta.js`, inga bilder hämtas.
6. Seriens egen plats har alltid sin skylt i slutbilden, även i mobil, för där står figuren. Ett ljust streck går från punkten till figuren.

## Figurerna och vad de bygger på
Formerna är förenklade illustrationer, inte skalenliga. Källorna öppnades 2026-12-25 om inget annat sägs.

| Form | Händelse | Underlag | Osäkert eller förenklat |
|---|---|---|---|
| `lion-pillar` | Asokas inskrifter | Wikipedia om lejonkapitälet och om Asokas pelare | Kapitälet är från Sarnath, inte Girnar, där inskriften är huggen i en klippa. Det står i bildtexten. Ett hjul som en gång satt överst är inte med |
| `tower-stupa` | Kanishkas stupa | Wikipedia: korsformad stensockel, trätorn, 13 förgyllda ringar | Tornet är från 300-talet och känt ur resenärers berättelser. Källan anger inget antal våningar; fem är en förenkling. Fem ringar i stället för 13. Tornet är yngre än grundandet på 100-talet; det står i bildtexten |
| `cliff-niches` | Bamiyan | Händelsens bild och Wikipedia: två nischer, 58 och 38 meter | Som före 2001 |
| `five-storey-pagoda` | Horyu-ji | Wikipedia: fem våningar, den översta mycket liten | Pagoden är uppförd efter branden 670 |
| `cross-terrace` | Somapura | Wikipedia: korsformat avtrappat tempel på en gård med 177 celler | Överdelen är inte bevarad |
| `printed-scroll` | Diamantsutran | Händelsens bild | Bilden på rullen är bara antydd |
| `print-block` | Tripitaka Koreana | Händelsens bild och Wikipedia: block på 24 × 70 cm | |
| `lotus-spire` | Pha That Luang | Wikipedia: tre avsatser, små stupor runt om, förgylld | Förstördes 1828; dagens form är från 1900-talet. Spetsens form är förenklad |
| `stupa-wall` | Erdene Zuu | Wikipedia: mur med stupor, gröna tegeltak | Sju stupor i stället för omkring hundra. Muren är yngre än grundandet (1734–1806 enligt Wondermondo) |
| `cliff-monastery` | Taktsang | Wikipedia och Rubin Museum: hus på avsatser i en klippvägg, gyllene torn | Husens och takens färger står inte i källorna |
| `terrace-temple` | Borobudur | Wikipedia: grå sten, sex fyrkantiga och tre runda avsatser, 72 små stupor kring en stor. Händelsens bild | Relieferna är utelämnade och höjden är något överdriven. Den ursprungliga toppens form är okänd |
| `gilded-cone-stupa` | Shwezigon | Wikipedia: förgylld kon på fem fyrkantiga avsatser och en åttkantig plattform, trappor från fyra håll, små stupor i hörnen. Händelsens bild | Som i dag, inte som på 1000-talet |
| `lion-stater` | Lydiens mynt | Händelsens bild: små ojämna klumpar av elektrum med ett lejonhuvud | Lejonet är förenklat |
| `dolphin-coin` | Olbia | Händelsens bild | |
| `rider-coin` | Biatec | Wikipedia: baksidan har ofta en ryttare | |
| `grain-coin` | Aksum | Wikipedia: två sädesax, skiva och månskära | Kungens huvud är utelämnat |
| `lily-coin` | Florin | Wikipedia: stadens lilja | |
| `crown-coin` | Pragergroschen | Staatliche Museen zu Berlin: framsidan har en krona | Bara framsidans krona, utan omskrift |
| `token-coins` | Tughluq | Reserve Bank of India: mässing och koppar med skrift | |
| `large-silver-coin` | Hall 1486 | Wikipedia: riddare till häst med fana | Det lilla myntet är bara en jämförelse |
| `metal-type` | Jikji | Wikipedia: lösa gjutna metalltyper, rader som inte är raka | Typernas mått och form står inte i källan |
| `wooden-press` | Mainz, Mexico City, Safed | Wikipedia om tryckpressen: skruv med lång stång, tryckplatta, bädd som förs in under den och ram över papperet | Samma press för alla tre. Skruven är av trä; metallskruvar kom omkring 1550. Ramen över papperet är osäker för 1440. Hur pressarna i Mainz, Mexico City och Safed såg ut står inte i källorna |
| `printed-book` | Cetinje, Manila, Cambridge, Tranquebar | Cetinje: tryck i svart och rött | Samma bok för alla fyra; röda rubriker bara på Cetinje. Manila 1593 var ett oinbundet blocktryck |
| `stone-print` | Teheran | Händelsens bild | Att tidningen är stentryck kommer från seriens källa (Iranica), som svarade 403 den här gången. Stenens form är tecknad |
| `clay-tablet` | Uruk | Händelsens bild: lertavla med rutor och ristade bildtecken. Wikipedia: de tidigaste tecknen saknar kilform | Tecknen är inte avritade, bara antydda med streck |
| `inscribed-lid` | Feniciska alfabetet, Byblos | Wikipedia om Ahirams sarkofag: kalksten, inskrift på kanten och locket. Händelsens bild | Relieferna med människor och lejon är utelämnade. Dateringen är omstridd |
| `pierced-tags` | Abydos | Piquette (LibreTexts): genomborrade plattor av ben, elfenben och trä | Hålets plats varierar |
| `stamp-seal` | Harappa | Händelsens bild | |
| `prism-seal` | Kreta | Händelsens bild | |
| `inscribed-rock` | Sinai | Wikipedia: ristat i klippor vid gruvorna | |
| `oracle-bone` | Anyang | Händelsens bild och Wikipedia | |
| `sign-block` | Cascajal | Händelsens mått 36 × 21 × 13 cm | |
| `inscribed-slab` | Meroë | Wikipedia: huggen häll | |
| `threshold-slab` | San José Mogote | Wikipedia om zapotekisk skrift: relief med två tecken | Monument 3 visar en dödad fånge med två tecken mellan benen; mannen är utelämnad och tecknen är inte avritade |

De äldre formerna `electrum-coin`, `wedge-tablet`, `stupa`, `golden-stupa`, `movable-type`, `printing-press` och `letter-shard` ligger kvar i koden men används inte längre av de här serierna. Diamantsutran hade tidigare en tavelram.
