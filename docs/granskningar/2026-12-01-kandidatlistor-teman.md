# Kandidatlistor för Idébankens teman (2026-12-01)

**Gjord av:** Claude Code (Sonnet), för #2584 · **Status:** underlag. Inget tema är byggt och ingen händelse är skriven. Listorna i `data/utkast/teman/` läses inte av appen.

Frågan: hur många poster finns det i Wikidata per period och världsdel för varje tema, och hur stor är slagsidan mot Europa? Underlag för att välja nästa tema med siffror.

## Så ska siffrorna läsas

- **En post är en kandidat, inte en händelse.** Den har Wikidata-id, år, plats och antal språkversioner, ingen text. Före allt som visas öppnar en agent källan (källpolicyn).
- **Urvalet är poster med minst ett visst antal språkversioner** (anges per tema). Språkversioner mäter hur känd posten är, och det lutar mot Europa och USA. Slagsidan nedan är alltså delvis Wikipedias egen slagsida, och just den är intressant: den visar hur svårt det blir att nå balans utan extra arbete.
- **Siffrorna är en nedre gräns.** Bara poster som har datum och rätt klass i Wikidata kommer med. Där platsen saknas används landets koordinat (kolumnen visar det i listfilen som `platsKalla: land`); poster utan någon plats står i kolumnen "Utan plats".
- **Världsdel** räknas med `region()` ur `tools/tackningsrapport.py`, samma som `js/model.js`. Perioderna är som i `tools/tackning.py` (astronomiskt år).
- **Datum med låg precision** (till exempel århundrade) ingår. Se `precision` i listfilerna (9 = år, 7 = århundrade).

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
**Poster:** 621 totalt, 616 med plats, 547 med datum på årsnivå eller bättre.
**Obs:** SAKNAS struktur (taket på 40 000 rader nåddes, eller en tidsskiva gav inte svar); siffrorna är en nedre gräns.

| Period | Europa | Asien | Afrika | Amerika | Oceanien | Utan plats | Europas andel |
|---|---:|---:|---:|---:|---:|---:|---:|
| Förhistoria (före 3000 f.Kr.) | 4 | 6 | 0 | 1 | 0 | 0 | 36 % |
| Antiken (3000 f.Kr.–500) | 14 | 14 | 5 | 7 | 0 | 1 | 35 % |
| Medeltid (501–1500) | 72 | 24 | 12 | 3 | 0 | 0 | 65 % |
| Tidigmodern tid (1501–1799) | 50 | 23 | 3 | 25 | 0 | 2 | 50 % |
| 1800-tal | 28 | 7 | 1 | 12 | 1 | 1 | 57 % |
| 1900-tal | 116 | 34 | 32 | 74 | 13 | 1 | 43 % |
| 2000-tal | 11 | 6 | 7 | 6 | 5 | 0 | 31 % |
| **Alla perioder** | **295** | **114** | **60** | **128** | **19** | **5** | **48 %** |

