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

## Observatorierna, fotbollen, olympiska spelen och vaccinen
Källorna öppnades 2026-12-25 och raderna är faktagranskade av historiker.

| Form | Händelse | Underlag | Osäkert eller förenklat |
|---|---|---|---|
| `meridian-sextant` | Ulugh Beg | Wikipedia: delvis nedgrävd meridianbåge, tegelbyggnad, väggar klädda med polerad marmor | Bågen visas frilagd ovan mark; i verkligheten låg den nedre delen i ett dike, och marmorn visas bara på räckena. Byggnaden runt om är utelämnad. Trappstegen mellan räckena är tecknade |
| `wall-quadrant` | Maragha | MacTutor: murkvadrant på 4 meter, av koppar | Murens utseende är tecknat |
| `gnomon-tower` | Gaocheng | Wikipedia: torn av sten och tegel, två små hus överst, vågrät stång, 31 meter lång skala | Skalan är kraftigt förkortad. Husens färg är tecknad |
| `spiral-tower` | Rundetårn | Händelsens bild och Wikipedia | Kyrkan bredvid är utelämnad. Kupolen är från 1920-talet och gallret från 1643, alltså yngre än 1642 |
| `giant-sundial` | Jaipur | Wikipedia: Samrat Yantra, 27 meter, en liten paviljong överst | Bara ett av de nitton instrumenten |
| `temple-observatory` | Kap | Wikipedia: huvudbyggnad i grekisk stil, klar 1828 | Yngre än grundandet 1820; det står i bildtexten. Ingen kupol: den äldsta kupolbyggnaden i Wikipedias lista är från 1849 |
| `time-ball-observatory` | Sydney | Wikipedia: sandsten, torn i fyra våningar med tidskula, kupol på åttkantig bas. Händelsens bild | Bara en kupol, för den andra kom på 1870-talet. Kupolen liknar dagens, som är större än den från 1858 |
| `domed-observatory` | Córdoba | Inget underlag för formen; händelsen saknar bild | Källan beskriver inte byggnaden. Formen är en allmän kupolbyggnad |
| `sun-camera` | Kodaikanal | Wikipedia: fotografisk solkikare, ombyggd 1898 | Kikarens form är tecknad |
| `mirror-telescope` | H.E.S.S. | Max Planck-institutet: 382 runda speglar, stålställning, kamera framför skålen | Färre speglar än i verkligheten |
| `tape-goal` | Glasgow 1872 | Wikipedia: ett band i stället för ribba. Händelsens bild: rund boll med sömmar | Bollens färg och stolparna är tecknade |
| `silver-trophy` | Sydamerikanska mästerskapet 1916 | Wikipedia: silverpokal, köpt 1916 (en annan sida säger tillverkad 1916–1917) | Formen är tecknad. Träsockeln är från efter 1979 och utelämnad |
| `oval-stadium` | Montevideo 1930 | Händelsens bild: ovala läktare i ringar. Wikipedia: tornet Torre de los Homenajes | Tornets balkonger är utelämnade och tornet står strax utanför läktaren |
| `bowl-trophy` | Asian Cup 1956 | Wikipedia: skål på rund fot, i bruk 1956–2015 | Källan anger inte materialet; silverfärgen är tecknad |
| `football-goal` | Khartoum 1957, Guangzhou 1991, Yokohama 2002, Johannesburg 2010, Libreville 2012 | | Pokalen i Libreville visas inte, för ingen öppnad källa visar dess form. 1957 års pokal var av silver och liknade FA-cupens; här visas mål och boll. Bollen är brun för 1957, eftersom bollar med svarta och vita fält är yngre |
| `cylinder-trophy` | Abidjan 1984 | Wikipedia: cylinder med ringar och karta, i bruk 1980–2000 | Kartan är utelämnad, färgen är tecknad. Handtagen och foten är tecknade efter foton |
| `ancient-stadium` | Olympia | Wikipedia och Foundation of the Hellenic World: bana av packad lera, startlinjer, vallar, välvd gång, domarplats i söder | Visar stadion i senare skick, inte 776 f.Kr.; det står i bildtexten. Banan är förkortad och vallarna är tecknade |
| `medal-branch` | Aten 1896 | Wikipedia: segraren fick silvermedalj och olivkvist | Medaljens motiv är utelämnat |
| `ring-flag` | Antwerpen 1920 | Händelsens egen källa: flaggan med fem ringar hissades för första gången | |
| `skis-and-poles` | Chamonix 1924 | Händelsens bild: många bär skidor. Wikipedia: skidåkning och backhoppning ingick | Skidornas, bindningarnas och stavarnas form är tecknad |
| `relay-torch` | Melbourne, Tokyo, Mexico City, Moskva, Sydney, Peking, Rio | Wikipedia: olympisk eld från 1928, fackelstafett från 1936 | Samma allmänna fackla för alla sju; varje spel hade sin egen |
| `dairy-cow` | Jenner | Wikipedia: mjölkerskan fick kokoppor av kon Blossom, vars horn är bevarade | Ras och färg står inte i de öppnade källorna; färg och fläckar är tecknade |
| `glass-syringe` | Paris 1885, Kuba, Bogotá | Rabiesvaccinet gavs under huden (PMC6082082) | Samma allmänna glasspruta för alla tre; 1885 års spruta är inte belagd |
| `vaccine-bottle` | Haffkine 1892 och 1897 | Wikipedia nämner flaskor för pestvaccinet (Mulkowal 1902) | För koleravaccinet är flaskan ett antagande. Flaskans form är tecknad |

Aten 1896 och Antwerpen 1920 hade tidigare facklan med ringarna, men den olympiska elden kom först 1928. De äldre formerna `sextant-arc`, `round-tower`, `observatory-dome`, `laced-football`, `cup-and-ball`, `trophy-cup`, `olympic-torch`, `ski-pair`, `cow` och `syringe-ampoule` ligger kvar i koden.

## Tillägg 2027-01-01: sex mynt till (#4875)
Källorna öppnades 2027-01-01. Formerna är illustrationer och inte faktagranskade av historiker än.

| Form | Händelse | Underlag | Osäkert eller förenklat |
|---|---|---|---|
| `spade-coin` | Zhouriket | Wikipedia om Kinas äldsta mynt: spadformat mynt med ihåligt skaft och raka axlar, gjutet | Mått och linjer på ytan är tecknade |
| `square-hole-coin` | Ban Liang | Wikipedia: rund, med fyrkantigt hål | Tecknen är inte avritade, bara antydda med streck |
| `punched-silver` | Stansmärkta mynt i Indien | Wikipedia: silver, oregelbunden form, stämplade symboler | Stämplarna är tecknade och föreställer inte bestämda symboler |
| `text-dinar` | Abd al-Maliks dinar | Ashmolean och Wikipedia: guld med bara inskrifter, en omskrift runt raderna | Skriften är bara streck |
| `script-copper-coin` | Kilwa | Wynne-Jones (2019) och Perkins (2015): kopparmynt med arabisk skrift och utan årtal | Skriften är bara streck |
| `column-silver-coin` | Mexico City | [Spanskspråkiga Wikipedia om myntverket](https://es.wikipedia.org/wiki/Casa_de_Moneda_de_M%C3%A9xico): den första serien i silver har två pelare | Vapensidan visas inte. Källorna skiljer sig om vilken metall som präglades först |

