# Utbildning och vetande: förslag på urval och källplan (#2648, del av #482)

**Status:** GODKÄNT 2026-12-10 enligt rekommendationerna i frågeavsnittet (beslut: [2026-12-10-teman-urval-godkanda](../../beslut/2026-12-10-teman-urval-godkanda.md)). Ursprungligen FÖRSLAG till DasKrokodil. Inget är skrivet i `data/`, och filen läses inte av appen. Gjord av Claude Code 2026-12-10.

## Kort sammanfattning

- **29 kandidater** (lärosäten, bibliotek, akademier och tryck) från **fem världsdelar**, med ett förslag på **första batchen om 20**. Åtta av kandidaterna finns redan som händelser.
- Varje ny rad bygger på **Wikidata-posten, som jag öppnade 2026-12-10** (`Special:EntityData/<Q>.json`, CC0). Befintliga händelser anges med sitt nuvarande årtal och sin granskningsnivå. Ingen andra källa är öppnad för de nya raderna, så de är underlag och inte `source-checked`.
- **Batchen är inte byggd.** Uppdraget för den här körningen var urval och källplan utan data som visas. Bygget görs när du har godkänt urvalet, med översättningar i samma pull request.
- **Där källorna skiljer sig** står det öppet. Det viktigaste exemplet är al-Qarawiyyin: Wikidata 859, vår händelse 857/877. Inget i förslaget påstår att något lärosäte är "äldst", eftersom ingen öppnad källa här säger det.

## Hur tabellen ska läsas

- **År** står som astronomiskt år (0 = 1 f.Kr.). 1 är tillagt på år före vår tideräkning vid läsningen ur Wikidata.
- **Prec.** är Wikidatas precision: 11 = dag, 10 = månad, 9 = år, 8 = årtionde, 7 = århundrade. Vid precision 7 säger värdet inte entydigt vilket sekel som avses, så källsidan måste läsas innan värdet blir ett årtal.
- **Kategori:** förslaget är `kultur` för bibliotek och lärosäten med religiös eller allmän bildning, och `vetenskap` för akademier och tryck. Det följer hur befintliga händelser är satta (till exempel `nalanda` = kultur, `al-qarawiyyin-grundas` = vetenskap). Se fråga 2.
- **Batch 1** markerar förslaget på första batchen.

## Kandidaterna (29)

| Nr | Namn | Wikidata | Grundad enligt Wikidata (P571); upphörd (P576) | Prec. | Koordinat [lon, lat] | Världsdel | Status | Batch 1 |
|---:|---|---|---|---|---|---|---|:-:|
| 1 | Biblioteket i Alexandria | Q435 | −299; upphört 400 | 7 / 7 | [29.909, 31.209] | Afrika | ny | ✓ |
| 2 | Biblioteket i Pergamon | Q856590 | −199 | 7 | [27.184, 39.133] | Asien | ny | ✓ |
| 3 | Pantainos bibliotek, Aten | Q5727966 | 100 | 9 | [23.725, 37.974] | Europa | ny | |
| 4 | Kejserliga biblioteket i Konstantinopel | Q2704902 | 350 | 8 | [28.929, 40.996] | Asien enligt kandidatlistan | ny | |
| 5 | Universitetet i Konstantinopel | Q850247 | 425; upphört 1453 | 9 | [28.976, 41.012] | Europa enligt kandidatlistan | ny | |
| 6 | Nalanda | – | händelse: 427~/1400~ | – | – | Asien | **finns** (`nalanda`, source-checked) | ✓ |
| 7 | Gundishapurakademin | Q414464 | 531; upphörd 832 | 7 / 7 | [48.517, 32.283] | Asien | ny | ✓ |
| 8 | Ez-Zitouna, Tunis | Q428136 | 737 | 9 | [10.164, 36.794] | Afrika | ny | ✓ |
| 9 | Visdomens hus, Bagdad | Q33018 | 800; upphört 1258 | 7 / 11 | [44.384, 33.342] | Asien | ny | ✓ |
| 10 | Vikramashila | Q1634624 | 800 | 9 | [87.287, 25.324] | Asien | ny | ✓ |
| 11 | Al-Qarawiyyin, Fès | Q378014 | 859 | 9 | [−4.973, 34.064] | Afrika | **finns** (`al-qarawiyyin-grundas`, 857?/877?, source-checked). **Källorna skiljer sig**: Wikidata 859 mot händelsens spann. Ska stå öppet i noten. | ✓ |
| 12 | Diamantsutran trycks | – | händelse: 868-05-11 | – | – | Asien | **finns** (`diamantsutran-trycks`) | |
| 13 | Sankore, Timbuktu | Q1265294 | 988 | 9 | [−3.006, 16.776] | Afrika | ny som grundande. Händelsen `larda-i-timbuktu-sankore` (1501~/1594) gäller storhetstiden, inte grundandet. | ✓ |
| 14 | Universitetet i Padua | Q193510 | 1222 | 10 | [11.87, 45.42] | Europa | ny | ✓ |
| 15 | Al-Mustansiriya, Bagdad | Q310842 | 1227 | 9 | [44.4, 33.367] | Asien | ny | ✓ |
| 16 | Gladzor-universitetet | Q3108460 | 1282; upphört 1338 | 9 | [45.348, 39.778] | Asien | ny | ✓ |
| 17 | Karlsuniversitetet, Prag | Q31519 | 1348 | 11 | [14.404, 50.088] | Europa | **finns** (`karlsuniversitetet-grundas`) | ✓ |
| 18 | Jikji trycks med metalltyper | – | händelse: 1377-07 | – | – | Asien | **finns** (`jikji`) | |
| 19 | Gutenbergs tryckpress | – | händelse: 1440~ | – | – | Europa | **finns** (`gutenberg`) | |
| 20 | Universitetet San Marcos, Lima | – | händelse: 1551 | – | – | Amerika | **finns** (`san-marcos-universitet-1551`) | ✓ |
| 21 | Tianyi Ge, Ningbo | Q2066117 | 1560 | 8 | [121.536, 29.874] | Asien | ny | ✓ |
| 22 | Universidad Central del Ecuador, Quito | Q1643758 | 1620 | 9 | [−78.506, −0.2] | Amerika | ny | ✓ |
| 23 | Royal Society, London | Q123885 | 1660 | 10 | [−0.132, 51.506] | Europa | ny | |
| 24 | Institut d'Égypte, Kairo | Q1232190 | 1798 | 11 | [31.236, 30.042] | Afrika | ny | ✓ |
| 25 | Läkarskolan i Abu Zaabal | – | händelse: 1827 | – | – | Afrika | **finns** (`lakarskolan-i-abu-zaabal-1827`) | |
| 26 | University of Cape Town | Q951305 | 1829 | 11 | [18.461, −33.958] | Afrika | ny | ✓ |
| 27 | Calcuttauniversitetet | Q1145306 | 1857 (två påståenden, dag och år) | 11 / 9 | [88.363, 22.575] | Asien | ny | ✓ |
| 28 | Royal Society Te Apārangi, Wellington | Q609093 | 1867 | 9 | [174.779, −41.274] | Oceanien | ny | |
| 29 | University of Canterbury, Christchurch | Q432475 | 1873 | 9 | [172.582, −43.523] | Oceanien | ny | ✓ |

**Batch 1 (20):** nr 1, 2, 6, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 20, 21, 22, 24, 26, 27 och 29. Det är 16 nya och 4 befintliga som tas med i temat.

| Världsdel | Batch 1 | Alla 29 |
|---|---:|---:|
| Afrika | 6 | 7 |
| Asien | 9 | 12 |
| Europa | 2 | 6 |
| Amerika | 2 | 2 |
| Oceanien | 1 | 2 |

Europa är medvetet lågt i batch 1. Det finns redan många europeiska universitet som händelser (Uppsala, Köpenhamn, Leuven, Wien, Kraków, Basel, Lund, Tartu, Vilnius med flera), och de kan visas i temat utan nytt arbete.

## Där källorna skiljer sig eller är svaga

- **Al-Qarawiyyin:** Wikidata 859; vår händelse 857?/877? (från engelska Wikipedia). Ska skrivas öppet i noten. Påståendet "äldst i världen" ska inte användas utan en öppnad källa, och där andra källor nämner andra lärosäten ska det skrivas att de är oense.
- **Sankore:** Wikidata 988 för grundandet, men vår befintliga händelse handlar om 1500-talet. Det är olika saker, inte en motsägelse. Grundandet behöver en andra källa.
- **Biblioteket i Alexandria och Gundishapur** har bara sekelprecision. De ska visas som spann ("cirka …").
- **Sampurnanand Sanskrit University** (Q7410267, reserv) har två grundandeår i Wikidata, 1791 och 1958. Den tas inte med förrän det är utrett.
- **Calcuttauniversitetet** har två påståenden om 1857 (ett på dagen, ett på året). De är förenliga.

## Luckor

- **Bologna** finns inte i kandidatlistan (troligen ingen direkt klass eller inget P571). Det är en tydlig lucka för temat. Posten bör öppnas i nästa steg.
- **Allmän skolplikt** i olika länder finns inte i Wikidata som händelser med datum. Det kräver en annan källa per land. Det föreslås inte i batch 1.
- **Uppslagsverk** (exempel i #482) är inte sökta i den här körningen.
- Amerika före 1500 och Oceanien före 1800 har inga kandidater i Wikidata. Det är samma slagsida som kandidatlistan visar.

## Källplan för bygget

1. Wikidata-posten (redan öppnad, Q-id i tabellen) och engelska Wikipedia som andra källa. Engelska Wikipedia går att läsa i molnet via `index.php?action=raw`, men Wikipedia räknas inte som oberoende av Wikidata när Wikidatas årtal kommer därifrån (beslut 2026-12-07, #2977). Högst `source-checked`.
2. Där en institution själv anger sitt grundande (universitetets egen historiksida) kan den öppnas som andra källa, och då står det i `sources.json`.
3. Svenska skrivs och kontrolleras först. `en`, `de`, `es` och `fr` görs i samma pull request och ändrar aldrig fakta.

## Begränsningar

- Wikidatas `wbgetentities` gav 429 hela körningen, och SPARQL begränsades till 1 anrop i minuten. De 43 posterna hämtades en och en via `Special:EntityData` i tre omgångar med paus. 29 av dem används här; resten är äldre europeiska universitet som redan täcks, eller amerikanska universitet från 1700-talet.
- Ingen andra källa är öppnad för de nya raderna.

## Frågor till DasKrokodil

1. **Godkänner du batch 1 (20 rader) som den står?** *Rekommendation:* ja. Den täcker fem världsdelar och har bara två nya europeiska poster, eftersom Europa redan är väl täckt.
2. **Kategori:** `kultur` för bibliotek och lärosäten, och `vetenskap` för akademier och tryck? *Rekommendation:* ja. Det är så de befintliga händelserna redan är satta, och temat kan visa båda.
3. **Ska Bologna läggas till i batch 1 (i stället för Gladzor) när posten är öppnad?** *Rekommendation:* nej, lägg Bologna i batch 2. Batch 1 ska inte få fler europeiska poster.
4. **Allmän skolplikt:** ska den ingå i temat? *Rekommendation:* ja, men som en egen batch med en källa per land (till exempel nationell lag eller statistikmyndighet), inte i batch 1.
