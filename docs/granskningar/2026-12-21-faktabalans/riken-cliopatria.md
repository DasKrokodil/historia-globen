# Riken per region mot Cliopatria (#4318, G6)

Mätningen som faktabalansgranskningen bad om (G6, [geograf.md](geograf.md)) och som DasKrokodil sa ja till (beslut
[2026-12-21](../../beslut/2026-12-21-faktabalans-och-granskare-fran-folk.md), fråga 8): hur mycket av den tomma förkoloniala
kartan beror på att källan inte ritar gränser, och hur mycket på vår import?

## Svar i korthet

- **Nästan hela glappet beror på källan.** I Afrika söder om Sahara, Nordamerika och Australien och Nya Zeeland före
  1800 har Cliopatria själv ingen gräns på 74–100 % av landytan, och vår karta visar i stort sett allt som Cliopatria har
  (skillnaden är 0–1 procentenheter, vilket är kanter och förenklade gränser, se Metod).
- **Importens del är liten och ligger på andra ställen:** Mexiko och Centralamerika 1650 (7 %) och 1800 (4 %), där
  Cliopatrias post "Spanish Empire" och "Itza Mayans" inte importeras, och Östasien 1500 (4 %, "Warring States Japan").
- **Varför källan är tom:** Cliopatria tar med en stat när skrivna källor intygar att den fanns och anger läge och
  utbredning, och med få undantag bara stater på minst 5 000 km² som fanns i minst 50 år (artikeln i Scientific Data,
  2025, avsnittet Methods). Samhällen utan sådana källor, och mindre stater, får därför ingen gräns.
- **Punkterna:** sex stater visas i dag bara som romb (capitalPoint): Sultanatet Kilwa, Sultanatet Mogadishu, Kungariket
  Benin, Jolof, Dahomey och Kungariket Kaffa. Ingen av dem finns som stat i Cliopatria v0.2.1 (sökning på namnen i filen).
  Granskningen räknade sju; index.json har sex i dag.
- **Kartnoten:** rikesförklaringen (Lager → Vilket område?) har nu en rad om att tomma ytor inte betyder att det saknades
  stater eller samhällen, eftersom källan inte ritar gränser för alla (`legend.noBorders` i `data/ui/`, alla fem språk).
  Noten har inga siffror.

## Tabell: 1500 och 1800

Andel av regionens landyta. **Cliopatria** = har en gräns i källan. **Karta** = har ett område på vår karta.
**Ingen gräns i källan** = varken eller. **Bara i källan** = Cliopatria har en gräns men vår karta inget område.

| Region | År | Cliopatria | Karta | Ingen gräns i källan | Bara i källan |
|---|---:|---:|---:|---:|---:|
| Västafrika | 1500 | 26 % | 25 % | 74 % | 1 % |
| Centralafrika | 1500 | 2 % | 2 % | 98 % | 0 % |
| Östafrika | 1500 | 15 % | 14 % | 85 % | 1 % |
| Södra Afrika | 1500 | 0 % | 0 % | 100 % | 0 % |
| Nordamerika (norr om Mexiko) | 1500 | 0 % | 0 % | 100 % | 0 % |
| Mexiko och Centralamerika | 1500 | 28 % | 29 % | 71 % | 0 % |
| Sydamerika | 1500 | 11 % | 11 % | 89 % | 0 % |
| Australien och Nya Zeeland | 1500 | 0 % | 0 % | 100 % | 0 % |
| Östasien (jämförelse) | 1500 | 85 % | 81 % | 15 % | 4 % |
| Västafrika | 1800 | 8 % | 8 % | 92 % | 0 % |
| Centralafrika | 1800 | 3 % | 3 % | 97 % | 0 % |
| Östafrika | 1800 | 15 % | 15 % | 85 % | 1 % |
| Södra Afrika | 1800 | 8 % | 7 % | 92 % | 1 % |
| Nordamerika (norr om Mexiko) | 1800 | 16 % | 15 % | 84 % | 1 % |
| Mexiko och Centralamerika | 1800 | 100 % | 96 % | 0 % | 4 % |
| Sydamerika | 1800 | 88 % | 87 % | 12 % | 1 % |
| Australien och Nya Zeeland | 1800 | 0 % | 0 % | 100 % | 0 % |
| Östasien (jämförelse) | 1800 | 98 % | 96 % | 1 % | 3 % |

Hela körningen (1000, 1250, 1500, 1650, 1800 och 1900, med kolumnen Bara på kartan, punkterna och de Cliopatria-poster
som vi inte visar) står under [Hela körningen](#hela-körningen).

Siffrorna skiljer sig från granskningens (Västafrika 1500: 25 % här, 19 % i G6) eftersom regionerna och nätet är andra:
granskningen använde ett nät på 2 grader och egna regioner som inte finns i repot.

## Metod

- **Verktyg:** `python3 tools/tackning_riken.py --regioner <cliopatria.geojson> [rapport.md]` (nytt läge i det befintliga
  verktyget). Det ändrar inga datafiler. Körtid cirka 30 sekunder.
- **Källan:** Cliopatria v0.2.1, filen `cliopatria_polities_only_v021.geojson` ur `cliopatria-v0.2.1.zip` på Zenodo
  (doi:10.5281/zenodo.23128623, CC BY 4.0), samma fil som `tools/riken.py` bygger kartan av. Alla POLITY-poster som finns
  det året räknas, med årtalen omräknade till astronomiska år (`tools/cliopatria_ar.py`).
- **Vår karta:** alla perioder i `data/empires/*.json` som finns det året, det vill säga det appen ritar (både
  Cliopatria- och Natural Earth-delar). Lydriken och vasaller (inflytande, glesa prickar) och romberna räknas inte som yta.
- **Landyta:** Natural Earth 1:50m (`data/land.json`), mittpunkterna i ett nät på 1 grad som ligger på land, vägda efter
  latitudens cosinus så att de motsvarar yta.
- **Regioner:** rutor i longitud och latitud (`REGIONS` i verktyget). Västafrika 18° V–10° Ö, 4–18° N; Centralafrika
  10–31° Ö, 13° S–10° N; Östafrika 31–42° Ö, 12° S–18° N och 42–52° Ö, 12° S–12° N (utan Arabiska halvön); Södra Afrika
  10–51° Ö, 35–13° S (med Madagaskar); Nordamerika 170–55° V, 24–72° N (med norra Mexiko, utan större delen av
  Grönland); Mexiko och Centralamerika 118–77° V, 7–24° N; Sydamerika 82–34° V, 56° S–13° N; Australien och Nya Zeeland
  112–179° Ö, 48–10° S (med Nya Kaledonien och Fiji); Östasien 100–146° Ö, 18–54° N.
- **Felmarginal:** vår karta har förenklade gränser och nätet är grovt, så "Bara i källan" och "Bara på kartan" ligger
  på 0–1 % även där inget saknas. Först skillnader över cirka 2 procentenheter säger något om importen.
- **Saknade poster:** för varje Cliopatria-post som täcker land utan område på vår karta anges om namnet finns i
  `tools/riken.py` (ja: posten används, men inte det året eller inte där) eller inte (nej: posten importeras inte).
  "(Spanish Empire)" inom parentes är Cliopatrias sammanslagning av rikets delar och överlappar delarna.

## Geografisk kontroll

Ingen underagent fanns i den här körningen, så regionerna kontrollerades av den som skrev: rutorna följer ungefär
kontinenternas delar, Östafrika tar inte med Jemen (en första körning med Arabiska halvön gav Qasimiderna i Jemen 4 % av
"Östafrika" och togs bort), och Madagaskar räknas till Södra Afrika. Rutorna är grova; kustremsor och öar vid kanten kan
hamna i fel region, men det ändrar inte slutsatsen eftersom glappet är 74–100 %.

## Källor öppnade

- Cliopatria v0.2.1 på Zenodo (version, datum 2026-10-03, licens CC BY 4.0): https://zenodo.org/records/23128623
- Cliopatrias README i samma arkiv (data, årtal, POLITY och RELATION).
- Bennett m.fl., "Cliopatria – A geospatial database of world-wide political entities from 3400BCE to 2024CE",
  Scientific Data 2025 (urvalet: skrivna källor, minst 5 000 km² och 50 år): https://doi.org/10.1038/s41597-025-04516-9

## Hela körningen

Andel av regionens landyta (Natural Earth 1:50m, nät på 1 grad, vägt efter latitud). **Cliopatria** = har en gräns i källan (alla POLITY-poster det året). **Karta** = har ett område på vår karta (data/empires/). **Ingen gräns i källan** = varken eller: glappet som beror på källan. **Bara i källan** = Cliopatria har en gräns men vi visar inget område: glappet som beror på vår import. **Bara på kartan** = vi har ett område som Cliopatria inte har det året (Natural Earth eller andra årtal). **Punkt** = stater som bara visas som romb (capitalPoint) i regionen.

| Region | År | Cliopatria | Karta | Ingen gräns i källan | Bara i källan | Bara på kartan | Punkt |
|---|---:|---:|---:|---:|---:|---:|---|
| Västafrika | 1000 | 6 % | 5 % | 94 % | 1 % | 0 % | – |
| Centralafrika | 1000 | 0 % | 0 % | 100 % | 0 % | 0 % | – |
| Östafrika | 1000 | 4 % | 3 % | 96 % | 1 % | 0 % | Sultanatet Kilwa, Sultanatet Mogadishu |
| Södra Afrika | 1000 | 0 % | 0 % | 100 % | 0 % | 0 % | – |
| Nordamerika (norr om Mexiko) | 1000 | 0 % | 0 % | 100 % | 0 % | 0 % | – |
| Mexiko och Centralamerika | 1000 | 8 % | 8 % | 91 % | 1 % | 1 % | – |
| Sydamerika | 1000 | 0 % | 0 % | 100 % | 0 % | 0 % | – |
| Australien och Nya Zeeland | 1000 | 0 % | 0 % | 100 % | 0 % | 0 % | – |
| Östasien (jämförelse) | 1000 | 65 % | 64 % | 35 % | 1 % | 0 % | – |
| Västafrika | 1250 | 26 % | 26 % | 73 % | 1 % | 0 % | Kungariket Benin |
| Centralafrika | 1250 | 0 % | 0 % | 100 % | 0 % | 0 % | – |
| Östafrika | 1250 | 4 % | 3 % | 96 % | 1 % | 0 % | Sultanatet Kilwa, Sultanatet Mogadishu |
| Södra Afrika | 1250 | 0 % | 0 % | 100 % | 0 % | 0 % | – |
| Nordamerika (norr om Mexiko) | 1250 | 0 % | 0 % | 100 % | 0 % | 0 % | – |
| Mexiko och Centralamerika | 1250 | 7 % | 7 % | 92 % | 1 % | 1 % | – |
| Sydamerika | 1250 | 0 % | 0 % | 100 % | 0 % | 0 % | – |
| Australien och Nya Zeeland | 1250 | 0 % | 0 % | 100 % | 0 % | 0 % | – |
| Östasien (jämförelse) | 1250 | 95 % | 94 % | 5 % | 1 % | 0 % | – |
| Västafrika | 1500 | 26 % | 25 % | 74 % | 1 % | 1 % | Kungariket Benin, Jolof |
| Centralafrika | 1500 | 2 % | 2 % | 98 % | 0 % | 0 % | – |
| Östafrika | 1500 | 15 % | 14 % | 85 % | 1 % | 0 % | Sultanatet Kilwa, Kungariket Kaffa, Sultanatet Mogadishu |
| Södra Afrika | 1500 | 0 % | 0 % | 100 % | 0 % | 0 % | – |
| Nordamerika (norr om Mexiko) | 1500 | 0 % | 0 % | 100 % | 0 % | 0 % | – |
| Mexiko och Centralamerika | 1500 | 28 % | 29 % | 71 % | 0 % | 1 % | – |
| Sydamerika | 1500 | 11 % | 11 % | 89 % | 0 % | 0 % | – |
| Australien och Nya Zeeland | 1500 | 0 % | 0 % | 100 % | 0 % | 0 % | – |
| Östasien (jämförelse) | 1500 | 85 % | 81 % | 15 % | 4 % | 0 % | – |
| Västafrika | 1650 | 1 % | 0 % | 99 % | 0 % | 0 % | Kungariket Benin, Dahomey |
| Centralafrika | 1650 | 3 % | 3 % | 97 % | 0 % | 0 % | – |
| Östafrika | 1650 | 23 % | 22 % | 77 % | 1 % | 0 % | Kungariket Kaffa |
| Södra Afrika | 1650 | 0 % | 0 % | 100 % | 0 % | 0 % | – |
| Nordamerika (norr om Mexiko) | 1650 | 2 % | 1 % | 98 % | 1 % | 0 % | – |
| Mexiko och Centralamerika | 1650 | 92 % | 84 % | 8 % | 7 % | 0 % | – |
| Sydamerika | 1650 | 27 % | 25 % | 72 % | 2 % | 1 % | – |
| Australien och Nya Zeeland | 1650 | 0 % | 0 % | 100 % | 0 % | 0 % | – |
| Östasien (jämförelse) | 1650 | 96 % | 95 % | 4 % | 1 % | 0 % | – |
| Västafrika | 1800 | 8 % | 8 % | 92 % | 0 % | 0 % | Kungariket Benin, Dahomey |
| Centralafrika | 1800 | 3 % | 3 % | 97 % | 0 % | 0 % | – |
| Östafrika | 1800 | 15 % | 15 % | 85 % | 1 % | 0 % | Kungariket Kaffa |
| Södra Afrika | 1800 | 8 % | 7 % | 92 % | 1 % | 0 % | – |
| Nordamerika (norr om Mexiko) | 1800 | 16 % | 15 % | 84 % | 1 % | 0 % | – |
| Mexiko och Centralamerika | 1800 | 100 % | 96 % | 0 % | 4 % | 0 % | – |
| Sydamerika | 1800 | 88 % | 87 % | 12 % | 1 % | 0 % | – |
| Australien och Nya Zeeland | 1800 | 0 % | 0 % | 100 % | 0 % | 0 % | – |
| Östasien (jämförelse) | 1800 | 98 % | 96 % | 1 % | 3 % | 0 % | – |
| Västafrika | 1900 | 65 % | 66 % | 34 % | 1 % | 1 % | – |
| Centralafrika | 1900 | 95 % | 95 % | 4 % | 0 % | 0 % | – |
| Östafrika | 1900 | 95 % | 94 % | 4 % | 1 % | 1 % | – |
| Södra Afrika | 1900 | 95 % | 92 % | 5 % | 3 % | 0 % | – |
| Nordamerika (norr om Mexiko) | 1900 | 75 % | 75 % | 24 % | 1 % | 0 % | – |
| Mexiko och Centralamerika | 1900 | 100 % | 99 % | 0 % | 1 % | 0 % | – |
| Sydamerika | 1900 | 100 % | 99 % | 0 % | 1 % | 0 % | – |
| Australien och Nya Zeeland | 1900 | 99 % | 99 % | 1 % | 0 % | 0 % | – |
| Östasien (jämförelse) | 1900 | 100 % | 99 % | 0 % | 1 % | 0 % | – |

### Cliopatria-poster som vi inte visar som område

Per region och år: posterna i Cliopatria som täcker land där vår karta inte har något område (andel av regionens land). "Ja" = namnet finns i tools/riken.py (GROUPS) men inte det året eller inte där; "nej" = posten importeras inte alls. Bara poster med minst 0,5 %.

- **Västafrika 1000:** Ghana Empire 0,6 % (ja)
- **Östafrika 1000:** Zagwe dynasty 0,5 % (nej)
- **Mexiko och Centralamerika 1000:** Later Mayan City-States 0,7 % (ja)
- **Västafrika 1250:** Mali Empire 0,6 % (ja)
- **Östafrika 1250:** Zagwe dynasty 0,5 % (nej)
- **Mexiko och Centralamerika 1250:** Later Mayan City-States 0,7 % (ja)
- **Västafrika 1500:** Mali Empire 0,6 % (ja)
- **Östasien (jämförelse) 1500:** Warring States Japan 3,3 % (nej)
- **Östafrika 1650:** Funj Sultanate 0,5 % (ja)
- **Mexiko och Centralamerika 1650:** Spanish Empire 5,2 % (nej); (Spanish Empire) 5,2 % (ja); Itza Mayans 2,2 % (nej)
- **Sydamerika 1650:** Jesuit Reducciones 1,3 % (nej); Portuguese Empire 0,5 % (nej); (Portuguese Empire) 0,5 % (ja)
- **Östafrika 1800:** Funj Sultanate 0,5 % (ja)
- **Södra Afrika 1800:** Portuguese Empire 0,6 % (nej); (Portuguese Empire) 0,6 % (ja)
- **Mexiko och Centralamerika 1800:** Spanish Empire 3,7 % (nej); (Spanish Empire) 3,7 % (ja)
- **Östasien (jämförelse) 1800:** Kingdom of Luang Phrabang 1,7 % (nej)
- **Östafrika 1900:** British Africa 0,6 % (nej); (British Empire) 0,6 % (ja); German Africa 0,5 % (ja)
- **Södra Afrika 1900:** Natalia Republic 1,4 % (ja); Kingdom of Portugal 1,3 % (ja); (Portuguese Empire) 1,3 % (ja)
- **Mexiko och Centralamerika 1900:** United States of America 0,7 % (ja)
