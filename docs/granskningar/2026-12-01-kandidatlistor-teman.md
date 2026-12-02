# Kandidatlistor för Idébankens teman (2026-12-01)

**Gjord av:** Claude Code (Sonnet), för #2584 · **Status:** underlag. Inget tema är byggt och ingen händelse är skriven. Listorna i `data/utkast/teman/` läses inte av appen.

Frågan: hur många poster finns det i Wikidata per period och världsdel för varje tema, och hur stor är slagsidan mot Europa? Underlag för att välja nästa tema med siffror.

## Så ska siffrorna läsas

- **En post är en kandidat, inte en händelse.** Den har Wikidata-id, år, plats och antal språkversioner, ingen text. Före allt som visas öppnar en agent källan (källpolicyn).
- **Urvalet är poster med minst ett visst antal språkversioner** (anges per tema). Språkversioner mäter hur känd posten är, och det lutar mot Europa och USA. Slagsidan nedan är alltså delvis Wikipedias egen slagsida, och just den är intressant: den visar hur svårt det blir att nå balans utan extra arbete.
- **Siffrorna är en nedre gräns.** Bara poster som har datum och rätt klass i Wikidata kommer med. Där platsen saknas används landets koordinat (kolumnen visar det i listfilen som `platsKalla: land`); poster utan någon plats står i kolumnen "Utan plats".
- **Världsdel** räknas med `region()` ur `tools/tackningsrapport.py`, samma som `js/model.js`. Perioderna är som i `tools/tackning.py` (astronomiskt år).
- **Datum med låg precision** (till exempel århundrade) ingår. Se `precision` i listfilerna (9 = år, 7 = århundrade).

## Slutsatser (skrivna för hand efter körningen)

| Tema | Poster | Europas andel | Duger som underlag? |
|---|---:|---:|---|
| Personer (#161) | 11 288 (kvinnor 2 016, män 9 255) | 54 % | **Ja.** Störst slagsida i tidigmodern tid (88 % Europa) och medeltid (76 %). Afrika har 5 poster före 1500, Oceanien 0 före 1800-talet. Kvot per världsdel och kön måste vara en regel, inte ett resultat. |
| Universitet, bibliotek, akademier (#482) | 2 160 | 35 % | **Ja.** Minst slagsida av alla. Före 1500 finns bara 37 poster, så temat blir i praktiken 1800- och 1900-tal med några få äldre. |
| Politisk historia (#461) | 1 390 (465 utan plats) | 47 % | **Delvis.** Var tredje post saknar plats och måste placeras av en agent. Före 1800 är det 80–83 % Europa, och Afrika har 0 poster före 1800. |
| Byggnadsverk (#162) | 748 (bara världsarv och byggnader före 1900) | 53 % | **Delvis.** Frågorna för byggnader från 1901 och framåt gav timeout, så siffrorna är en nedre gräns. Världsarvslistan ger en jämn fördelning (Asien och Amerika väl företrädda). |
| Medicin (#85) | 16 | – | **Nej.** Wikidata har ingen användbar klass för medicinska framsteg med datum. Kandidater måste tas ur öppna referensverk, inte Wikidata. |
| Teknik (#1111) | 19 | – | **Nej.** Samma sak för uppfinningar. |

**Vad det betyder för valet av tema**
- **Personer** och **universitet och bibliotek** har bäst underlag i Wikidata. Personerna kräver kvoter för att nå balans; utbildning ger redan en jämn fördelning.
- **Medicin och teknik** går inte att räkna fram ur Wikidata. Där behövs en agent som tar fram kandidater ur öppna referensverk, med källa per uppgift. Det är mer arbete per händelse än för de andra.
- **Afrika och Oceanien är nästan tomma före 1800** i alla teman. Det är ett resultat om Wikidata (och Wikipedia), inte om historien. Balans i de perioderna kräver andra källor.

**Begränsningar i körningen**
- Bara direkta instanser av varje klass räknas. Frågor med subklasser tog över Wikidatas 60 sekunder och gav trasig JSON. Siffrorna är därför en nedre gräns.
- Språkversioner är ett mått på hur känd en post är. Gränserna är satta per tema (personer 50, byggnader 30, utbildning 8, politik 5), och de lutar mot Europa.
- Byggnadsverk saknar skivorna 1901–1950 och 1951– (timeout och 429). Kör om med `python3 tools/temakandidater.py --tema byggnadsverk` när Wikidata är återställd, eller i Actions (`temakandidater.yml`).
- Kön kommer från P21 (kvinnor 18 % av personerna). Det är Wikidatas egen slagsida.

## Universitet, bibliotek och akademier (#482)

**Urval:** utbildning: university, library, academy of sciences, minst 8 språkversioner, datum P571. 
**Poster:** 2160 totalt, 1986 med plats, 2147 med datum på årsnivå eller bättre.

| Period | Europa | Asien | Afrika | Amerika | Oceanien | Utan plats | Europas andel |
|---|---:|---:|---:|---:|---:|---:|---:|
| Förhistoria (före 3000 f.Kr.) | 0 | 0 | 0 | 0 | 0 | 0 | – |
| Antiken (3000 f.Kr.–500) | 2 | 2 | 1 | 0 | 0 | 1 | 40 % |
| Medeltid (501–1500) | 27 | 5 | 3 | 0 | 0 | 5 | 77 % |
| Tidigmodern tid (1501–1799) | 72 | 2 | 1 | 11 | 0 | 12 | 84 % |
| 1800-tal | 137 | 31 | 4 | 172 | 2 | 17 | 40 % |
| 1900-tal | 388 | 515 | 127 | 246 | 14 | 113 | 30 % |
| 2000-tal | 75 | 73 | 57 | 15 | 4 | 26 | 33 % |
| **Alla perioder** | **701** | **628** | **193** | **444** | **20** | **174** | **35 %** |

## Politisk historia (#461)

**Urval:** politik: constitution, treaty, revolution, coup d'état, declaration of independence, minst 5 språkversioner, datum P571/P585/P580. 
**Poster:** 1390 totalt, 925 med plats, 1384 med datum på årsnivå eller bättre.

| Period | Europa | Asien | Afrika | Amerika | Oceanien | Utan plats | Europas andel |
|---|---:|---:|---:|---:|---:|---:|---:|
| Förhistoria (före 3000 f.Kr.) | 0 | 0 | 0 | 0 | 0 | 1 | – |
| Antiken (3000 f.Kr.–500) | 4 | 1 | 0 | 0 | 0 | 15 | 80 % |
| Medeltid (501–1500) | 49 | 11 | 0 | 0 | 0 | 63 | 82 % |
| Tidigmodern tid (1501–1799) | 86 | 11 | 0 | 7 | 0 | 82 | 83 % |
| 1800-tal | 90 | 35 | 6 | 50 | 2 | 97 | 49 % |
| 1900-tal | 186 | 137 | 76 | 77 | 5 | 165 | 39 % |
| 2000-tal | 23 | 28 | 27 | 11 | 3 | 42 | 25 % |
| **Alla perioder** | **438** | **223** | **109** | **145** | **10** | **465** | **47 %** |

## Medicinska framsteg (#85)

**Urval:** medicin: vaccine, medication, medical procedure, medical device, minst 2 språkversioner, datum P575/P571. 
**Poster:** 16 totalt, 6 med plats, 15 med datum på årsnivå eller bättre.

| Period | Europa | Asien | Afrika | Amerika | Oceanien | Utan plats | Europas andel |
|---|---:|---:|---:|---:|---:|---:|---:|
| Förhistoria (före 3000 f.Kr.) | 0 | 0 | 0 | 0 | 0 | 0 | – |
| Antiken (3000 f.Kr.–500) | 0 | 0 | 0 | 0 | 0 | 1 | – |
| Medeltid (501–1500) | 0 | 0 | 0 | 0 | 0 | 0 | – |
| Tidigmodern tid (1501–1799) | 1 | 0 | 0 | 0 | 0 | 0 | 100 % |
| 1800-tal | 0 | 0 | 0 | 0 | 0 | 1 | – |
| 1900-tal | 0 | 2 | 0 | 3 | 0 | 6 | 0 % |
| 2000-tal | 0 | 0 | 0 | 0 | 0 | 2 | – |
| **Alla perioder** | **1** | **2** | **0** | **3** | **0** | **10** | **17 %** |

## Personer och kända människor (#161)

**Urval:** personer: human, minst 50 språkversioner, datum P569. 
**Poster:** 11288 totalt, 11116 med plats, 11149 med datum på årsnivå eller bättre.
**Kön (P21):** kvinnor 2016, män 9255, annat eller saknas 17. Underlag för kvoten i #481.

| Period | Europa | Asien | Afrika | Amerika | Oceanien | Utan plats | Europas andel |
|---|---:|---:|---:|---:|---:|---:|---:|
| Förhistoria (före 3000 f.Kr.) | 1 | 0 | 0 | 0 | 0 | 7 | 100 % |
| Antiken (3000 f.Kr.–500) | 279 | 154 | 48 | 0 | 0 | 78 | 58 % |
| Medeltid (501–1500) | 578 | 179 | 5 | 2 | 0 | 51 | 76 % |
| Tidigmodern tid (1501–1799) | 816 | 44 | 4 | 63 | 0 | 3 | 88 % |
| 1800-tal | 1435 | 152 | 29 | 348 | 11 | 13 | 73 % |
| 1900-tal | 2827 | 1080 | 307 | 2555 | 116 | 20 | 41 % |
| 2000-tal | 46 | 8 | 5 | 23 | 1 | 0 | 55 % |
| **Alla perioder** | **5982** | **1617** | **398** | **2991** | **128** | **172** | **54 %** |

## Teknikhistoria (#1111)

**Urval:** teknik: scientific instrument, machine, physical tool, minst 2 språkversioner, datum P575/P571. 
**Poster:** 19 totalt, 4 med plats, 19 med datum på årsnivå eller bättre.

| Period | Europa | Asien | Afrika | Amerika | Oceanien | Utan plats | Europas andel |
|---|---:|---:|---:|---:|---:|---:|---:|
| Förhistoria (före 3000 f.Kr.) | 0 | 0 | 0 | 0 | 0 | 0 | – |
| Antiken (3000 f.Kr.–500) | 0 | 0 | 0 | 0 | 0 | 0 | – |
| Medeltid (501–1500) | 0 | 0 | 0 | 0 | 0 | 0 | – |
| Tidigmodern tid (1501–1799) | 1 | 0 | 0 | 0 | 0 | 3 | 100 % |
| 1800-tal | 0 | 0 | 0 | 0 | 0 | 9 | – |
| 1900-tal | 2 | 0 | 0 | 0 | 0 | 2 | 100 % |
| 2000-tal | 0 | 0 | 1 | 0 | 0 | 1 | 0 % |
| **Alla perioder** | **3** | **0** | **1** | **0** | **0** | **15** | **75 %** |

## Arkitektur och byggnadsverk (#162)

**Urval:** struktur: built structure, building, church building, monument, lighthouse, monastery, stadium, minst 30 språkversioner, datum P571; varldsarv: World Heritage Site, minst 1 språkversioner, datum P571. 
**Poster:** 748 totalt, 743 med plats, 637 med datum på årsnivå eller bättre.
**Obs:** SAKNAS struktur (1901, 1951), SAKNAS struktur (1951, None) (taket på 40 000 rader nåddes, eller en tidsskiva gav inte svar); siffrorna är en nedre gräns.

| Period | Europa | Asien | Afrika | Amerika | Oceanien | Utan plats | Europas andel |
|---|---:|---:|---:|---:|---:|---:|---:|
| Förhistoria (före 3000 f.Kr.) | 4 | 6 | 0 | 1 | 0 | 0 | 36 % |
| Antiken (3000 f.Kr.–500) | 21 | 19 | 6 | 7 | 0 | 1 | 40 % |
| Medeltid (501–1500) | 128 | 37 | 13 | 3 | 0 | 0 | 71 % |
| Tidigmodern tid (1501–1799) | 70 | 25 | 4 | 26 | 0 | 2 | 56 % |
| 1800-tal | 46 | 7 | 1 | 13 | 2 | 1 | 67 % |
| 1900-tal | 116 | 34 | 32 | 74 | 13 | 1 | 43 % |
| 2000-tal | 11 | 6 | 7 | 6 | 5 | 0 | 31 % |
| **Alla perioder** | **396** | **134** | **63** | **130** | **20** | **5** | **53 %** |

