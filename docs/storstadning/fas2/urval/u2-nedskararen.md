# Nedskäraren (u2): urvalet per ämne, Storstädningen fas 2

Skriven 2026-12-26. Roll: argumentera för en kort kärna (10, 25 eller 50) per ämne och visa exakt vad som faller bort. Ingen data är ändrad eller raderad; allt är räknat ur datafilerna med skripten i `f2/skript-u2-nedskaraan/` (kopior i `f2/urval/skript-u2/`) och måttstockens (u1) definitioner (`matt.md`). **UPPMÄTT** = siffra ur skript, **SETT** = läst i kod eller dokument, **GISSAT** = inte belagt. Ingen webbläsare i rollen: inga bilder av globen före och efter, ingen bildfrekvens.

## 1. Utslag i korthet

1. **Nedskärning per kategori är fel hävstång.** I dag visas 3893 markörer på globen (av 4365 händelser; 472 är redan dolda: 148 personer och 324 delhändelser). Trängseln sitter i tid, inte i kategori: kring ett år finns i median 2 markörer inom ±10 år i antiken, 12 på medeltiden, 105 på 1800-talet, 188 under 1900–1945 och 224 efter 1945 (UPPMÄTT; fönstret ±10 år är GISSAT, appens fönster är 0 vid start). En kärna om 25 per kategori lämnar 80 % av antikens fönster tomma. **Bättre: högst T markörer per tidsfönster, rangordnat av måttstocken** (T=10 ger 1492 markörer, −61,7 %, antiken orörd, 114 av 119 Lgr22/Vital-händelser kvar). Se fynd 001.
2. **Kategorierna får utslag A, B eller C så här:** B (kärna 50 + fäst) i krig, civilisationer, kultur, vetenskap, ekonomi, religion; A i människan, natur, hälsa, katastrofer, upptäckter, sport, rymden, klimat, barn; **C i inget ämne**. Blandningen ger 1538 markörer på globen (−60,5 %), tidstaket plus fäst 1604 (−58,8 %): lika stor minskning, men taket håller tätheten lika i alla epoker.
3. **C (radera) går inte att försvara med måttstocken.** 57 % av händelserna får 0 poäng, kärnlistorna är inte granskade av historiker, och vid N=25 faller 29 av 123 Lgr22/Vital-händelser (65 vid N=10, 10 vid N=50). Raderingen tar också 105 MB bilder med kontrollerad licens (74 % av bildbytena, 1 210 av 1 609 filer). Se fynd 002.
4. **Kärnan blir större än N.** 25 per kategori är 548 händelser, men 773 när det som lektioner, turer, Visste du?-kort och listan pekar på fästs; på globen 596. Vid N=25 är bara 15 av 38 turfiler, 38 av 106 Visste du?-kort och 13 av 38 quizfrågor hela. Se fynd 003.
5. **Världsdelar försvinner ur små kärnor** trots taket (Oceanien 0 i krig vid alla N, Afrika 0 i katastrofer vid N=10 och N=25). Taket hindrar överrepresentation men inte frånvaro; ett golv behövs. Se fynd 005.

## 2. Utslag per ämne

Kärna = N ledande per kategori (krig: N krig) enligt måttstockens balanserade variant `bal`. "Kärna + fäst" = kärnan plus allt som listan (`significance`), en lektionstur, en tur, ett Visste du?-kort eller quiz pekar på. "Globen efter" räknas med globens eget filter (inga personer, inga delhändelser utom `top`). Exakt lista över varje händelse och vad som händer den i varje förslag: `urval/u2_faller.csv` (4 365 rader).

| Ämne | n (på globen) | med mått | Utslag | Kärna N | Faller (händelser) | varav major/top, i yta, Lgr22/Vital | Globen i dag → efter | Världsdelar före → efter (%, Eu As Af Am Oc) | Saknas |
|---|---:|---:|:---:|---:|---:|---|---|---|---|
| Krig och konflikter | 661 (336) | 156 | **B** | 50 | 328 (49,6 %) | 62, 61, 3 | 336 → 101 | 28 / 34 / 13 / 17 / 7 → 34 / 30 / 18 / 18 / 0 | Oceanien |
| Civilisationer och riken | 908 (845) | 456 | **B** | 50 | 858 (94,5 %) | 147, 149, 7 | 845 → 117 | 39 / 19 / 17 / 18 / 7 → 26 / 16 / 28 / 20 / 10 | – |
| Kultur och arkitektur | 772 (720) | 280 | **B** | 50 | 722 (93,5 %) | 29, 112, 0 | 720 → 65 | 39 / 27 / 15 / 14 / 5 → 40 / 30 / 12 / 14 / 4 | – |
| Vetenskap och uppfinningar | 333 (319) | 118 | **B** | 50 | 283 (85,0 %) | 3, 39, 0 | 319 → 61 | 32 / 30 / 17 / 15 / 7 → 32 / 26 / 20 / 16 / 6 | – |
| Ekonomi och handel | 304 (304) | 101 | **B** | 50 | 254 (83,6 %) | 3, 35, 0 | 304 → 61 | 37 / 25 / 16 / 14 / 7 → 38 / 20 / 24 / 14 / 4 | – |
| Religion | 298 (289) | 125 | **B** | 50 | 248 (83,2 %) | 21, 31, 0 | 289 → 53 | 33 / 35 / 16 / 12 / 4 → 34 / 36 / 22 / 6 / 2 | – |
| Människans ursprung | 167 (167) | 69 | **A** | (25) | 142 (85,0 %) | 17, 21, 0 | 167 → 36 | 29 / 20 / 22 / 20 / 8 → 28 / 24 / 12 / 32 / 4 | – |
| Natur och djur | 165 (164) | 39 | **A** | (25) | 140 (84,8 %) | 0, 10, 0 | 164 → 28 | 25 / 19 / 24 / 15 / 17 → 16 / 32 / 20 / 12 / 20 | – |
| Hälsa och epidemier | 150 (150) | 34 | **A** | (25) | 125 (83,3 %) | 1, 8, 0 | 150 → 26 | 24 / 25 / 19 / 23 / 9 → 32 / 32 / 12 / 20 / 4 | – |
| Katastrofer | 148 (148) | 65 | **A** | (25) | 123 (83,1 %) | 5, 17, 0 | 148 → 26 | 24 / 31 / 7 / 26 / 11 → 28 / 28 / 0 / 24 / 20 | Afrika |
| Upptäcktsresor | 131 (124) | 55 | **A** | (25) | 106 (80,9 %) | 2, 16, 0 | 124 → 32 | 15 / 21 / 11 / 19 / 34 → 20 / 16 / 16 / 12 / 36 | – |
| Sport | 122 (122) | 32 | **A** | (25) | 97 (79,5 %) | 0, 7, 0 | 122 → 25 | 22 / 29 / 19 / 19 / 11 → 32 / 24 / 12 / 20 / 12 | – |
| Rymden | 112 (111) | 46 | **A** | (25) | 87 (77,7 %) | 0, 10, 0 | 111 → 24 | 17 / 34 / 9 / 35 / 5 → 24 / 36 / 8 / 20 / 12 | – |
| Klimat | 80 (80) | 21 | **A** | (25) | 55 (68,8 %) | 0, 2, 0 | 80 → 25 | 20 / 26 / 16 / 20 / 16 → 24 / 20 / 12 / 24 / 20 | – |
| Barn och familjeliv | 14 (14) | 4 | **A** | (25) | 0 (0,0 %) | 0, 0, 0 | 14 → 14 | 71 / 14 / 0 / 14 / 0 → 71 / 14 / 0 / 14 / 0 | Afrika, Oceanien |

Kärna N inom parentes = vad kärnan skulle ha varit om ämnet fick kärna; där utslaget är A visar kolumnerna vad som *skulle* falla vid N=25 och är skälet till A. Kategorin krig räknas i krig: 283 enheter, kärnan är 50 krig; "faller" är de 328 händelser (62 major/top) som hör till övriga 233 krig.

### Skäl per ämne

- **Krig och konflikter: B.** Krig prövas som enheter (283 krig: 66 paraplyer, 217 fristående); delhändelserna följer sitt krig. 127 av 283 saknar mått.
- **Civilisationer och riken: B.** Största ämnet (845 markörer). Lgr22/Vital-händelser (46) fästs, så kärnan blir 117 på globen.
- **Kultur och arkitektur: B.** 720 markörer; måttet bär (280 av 772 har mått, N=50 är 18 % av dem). Förhistoriska konstverk (Lascaux, Willendorf) faller redan vid N=25 och måste fästas.
- **Vetenskap och uppfinningar: B.** N=50 är 42 % av de 118 med mått: gräns för vad måttet bär. Oceanien 0 vid N=10.
- **Ekonomi och handel: B.** N=50 är 50 % av de 101 med mått: gränsfall. Oceanien 0 vid N=10 och N=25; fungerar först vid N=50.
- **Religion: B.** N=50 är 40 % av de 125 med mått. Amerika och Oceanien 0 vid N=10, Oceanien 0 vid N=25.
- **Människans ursprung: A.** 101 av 167 händelser är förhistoria; kärnan skulle tömma just det som är ämnets poäng. Afrika (22 % av kategorin) saknas vid N=10; 29 utanför N=25 har samma poäng som den sista inne.
- **Natur och djur: A.** Bara 39 av 165 har mått; N=25 är 64 % av dem och kärnan innehåller poäng 1. Måttet väljer inte, det slumpar.
- **Hälsa och epidemier: A.** Bara 34 av 150 har mått (Wikipedia-mått för 11 %). N=25 är 74 % av dem.
- **Katastrofer: A.** Afrika 0 vid N=10 och N=25 (7 % av kategorin). 83 av 148 saknar mått.
- **Upptäcktsresor: A.** Oceanien är 34 % av kategorin; Asien 0 vid N=10. N=25 är 45 % av de 55 med mått.
- **Sport: A.** Bara 32 av 122 har mått. N=25 är 78 % av dem; 70 utanför N=50 har poäng 0.
- **Rymden: A.** N=25 är 54 % av de 46 med mått. Afrika och Oceanien 0 vid N=10.
- **Klimat: A.** Bara 21 av 80 har mått: kärnan N=25 (25 händelser) är större än mängden som har något mått.
- **Barn och familjeliv: A.** 14 händelser, 4 med mått. N=25 och N=50 är hela kategorin. Alla 14 faller bort om man tillämpar tak per tidsfönster, så kategorin måste undantas.

### Vad som faller bort: exempel (de bäst poängsatta som hamnar utanför kärnan, vid kärna N enligt tabellen; UPPMÄTT ur `u2_siffror.json`)

- **Krig och konflikter (N=50):** Taipingupproret (1850, Asien); Bangladeshs befrielsekrig (1971, Asien); Talibanerna intar Kabul (2021, Asien); Imjinkriget (1592, Asien); Tetoffensiven (1968, Asien); Saigons fall (1975, Asien). Lgr22/Vital-händelser som faller: Qins enandekrig; Liu Bang blir kejsare och Handynastin grundas; Vietnamkriget.
- **Civilisationer och riken (N=50):** Papua Nya Guinea blir självständigt (1975, Oceanien); Samoa blir självständigt (1962, Oceanien); Samuel de Champlain grundar Québec (1608, Amerika); Kubanska revolutionen (1953, Amerika); FN-stadgan skrivs under och FN grundas (1945, Amerika); Berlinkonferensen om Afrika (1884, Europa). Lgr22/Vital-händelser som faller: FN-stadgan skrivs under och FN grundas; Berlinkonferensen om Afrika; Kleisthenes och demokratin i Aten; Japan stänger sig (sakoku); Al-Bakri beskriver Ghanarikets huvudstad.
- **Kultur och arkitektur (N=50):** Johann Wolfgang von Goethe (1749, Europa); Lev Tolstoj (1828, Europa); Victor Hugo (1802, Europa); Fjodor Dostojevskij (1821, Europa); H.C. Andersen (1805, Europa); Vergilius (70 f.Kr., Europa). Lgr22/Vital-händelser som faller: inga.
- **Vetenskap och uppfinningar (N=50):** Rubiks kub (1974, Europa); Wiens universitet grundas (1365, Europa); Det astronomiska uret i Prag (1410, Europa); Fibonaccis Liber Abaci för de arabiska siffrorna till Europa (1202, Europa); Galileo riktar teleskopet mot himlen (1610, Europa); Universitetet i Kraków grundas (1364, Europa). Lgr22/Vital-händelser som faller: inga.
- **Ekonomi och handel (N=50):** Handelsplatsen Dorestad (700, Europa); Flintgruvorna i Krzemionki (3900 f.Kr., Europa); Diolkos, fartygsbanan över Korinthiska näset (600 f.Kr., Europa); Kopparriket Alashiya skriver till farao (1350 f.Kr., Europa); Guldengroschen, det stora silvermyntet, präglas i Tyrolen (1486, Europa); Kol- och stålgemenskapen börjar arbeta i Luxemburg (1952, Europa). Lgr22/Vital-händelser som faller: inga.
- **Religion (N=50):** Soltemplet i Konark byggs (1250, Asien); Påvarna flyttar till Avignon (1309, Europa); Urnes stavkyrka byggs (1130, Europa); Vita hästens tempel, Kinas första buddhistiska tempel enligt traditionen (68, Asien); Mieszko I döps (966, Europa); Vadstena kloster grundas (1346, Europa). Lgr22/Vital-händelser som faller: inga.

Ur de små kategorierna (N=25, där utslaget är A) faller bland annat: Natur och djur: Karibadammen dämmer Zambezi, Kampanjen mot de fyra skadedjuren, Tåkern blir naturreservat; Hälsa och epidemier: Pasteur vaccinerar Joseph Meister mot rabies, Den offentliga sjukvården NHS startar, Haffkine provar kolerarvaccin på sig själv; Katastrofer: Jordbävningen och tsunamin i Tōhoku, Deepwater Horizon: oljeutsläppet i Mexikanska golfen, De 33 gruvarbetarna i Chile räddas; Sport: Olympiska sommarspelen i Peking, Det första asiatiska mästerskapet i fotboll spelas i Hongkong, Första afrikanska mästerskapet i fotboll; Rymden: Ohsumi, Japans första satellit, Järnmeteoriter regnar över Sichote-Alin, Satellitbolaget SES grundas; Klimat: Kaliforniens torka 2011–2017, Torkan och vattenkrisen i Kapstaden, Konventionen om långväga luftföroreningar.

## 3. Övriga ämnen

| Ämne | Siffror (UPPMÄTT) | Utslag | Skäl |
|---|---|:---:|---|
| Riken (742 grupper, 849 polities) | 92 av 742 nämns i händelse, tur, quiz eller kort; 278 varade minst 200 år; regelkärnan "minst 200 år eller nämnd" är 327 och tar bort 415 (274 under 100 år); filer 7,9 MB, varav 1,4 MB faller | **A** | Ingen yttre mått (0 av 742 har `wikidata`). Varaktighetsregeln tar Bolivia (1825–2024, 199 år) och 13 av 15 oceaniska grupper (moderna stater): Oceanien 15 → 2, Afrika 112 → 29, start efter 1945: 131 → 23. Lagret är av vid start och filerna laddas först när de behövs (SETT i `data/empires/index.json`), så vinsten vore 1,4 MB som ändå inte hämtas. |
| Lager (22 kartlager) | Förval slår på 8; turstegen använder 4 (händelser 307, områden 136, linjer 55, krig 29); 0 hänvisningar från turer, teman, förval eller ögonblick till de 9 bildlagren, `orbits`, `discovery`, `moments` och `places` | **A** (redan B) | Enskilda lager ligger redan bakom "Fler val" (fas 0, a2-lager). Kandidater för C är lager utan en enda hänvisning, men om de är bra går inte att bedöma utan bild: ej provat. |
| Bildlager (12, 619 skivor) | 167 MB; de två grundkartorna `terrang` (84,9 MB) och `skog` (69,7 MB) är 243 platsbilder var (`images/karta/`) = 93 %; de 9 perspektivlagren 6,7 MB tillsammans | **A** | Grundkartorna hör till regionvyn per plats och hämtas per plats, inte vid start (GISSAT; filerna ligger per plats). Skogsgrunden (69,7 MB) är kandidat för C om grafikkritikern inte ser vad den tillför utöver terrängen. |
| Turer (33 i index, 38 turfiler) | 21 med lektionsplan; 312 steg; krig 34 % av turens händelser i medel, Europa 39 %; 14 rör bara en världsdel (efter händelse-id); 6 turer har högst 1 händelse-id ("-fall"-turerna bygger mest på områdeslagret (riken) och platskort, inte på händelser) | **B** | Måttet är tunt för turer. Mekanisk startrad: lektionsturerna som rör minst 4 världsdelar (9 stycken, se `u2_ovrigt.json`), övriga bakom "Fler turer". Turlistan är 2 052 px mot 686 synliga (fas 0). Radera ingen: varje tur är handskriven, 30–100 kB. |
| Visste du?-kort (106) | täcker 196 händelser (4,5 %); hela i kärna N=25: 38, N=50: 57; 14 har alla händelser i en världsdel, 92 i minst två, 5 i minst tre; civilisationer 46 kort, kultur 35, barn 0, klimat 2, krig 3 | **A** | Korten är sajtens idé (samtidighet) och startvyn. De *bestämmer* kärnan (fästs), inte tvärtom: 68 av 106 vilar på händelser utanför N=25. Luckor snarare än överskott. |
| Textmängd | Sammanfattningar 189 990 ord (median 43, p90 58, max 103); källnoter 87 224 ord i 2037 händelser; berättelser 17 558 ord i 53; alla sammanfattningar = 15,8 timmar (200 ord/min, GISSAT tempo), kärna N=25 = 2,0 timmar | **A** | Varje text är kort (en över 100 ord). Mängden är ett problem av antal händelser, inte textlängd; förkortade texter sparar lite (första meningen = 71 586 ord, 38 %) och ändrar fakta. Källnoterna ("Källorna skiljer sig") krävs av källpolicyn. Om noterna visas uppfällda eller hopfällda är ej provat. |

## 4. Rangordnade fynd (de värsta först)

### u2-nedskaraan-001 (allvar 1, uppmätt): Fel hävstång: kärna per kategori tömmer gamla tider medan det är trångt i nya; tak per tidsfönster är bättre

Globens markörer (3893) per ±10 år (median, GISSAT fönster): antiken 2, medeltid 12, tidigmodern tid 39, 1800-talet 105, 1900–1945 188, efter 1945 224. Kärna N=25 per kategori (372 på globen) ger 0, 1, 2, 12, 20, 22: 80 % av antikens fönster och 31 % av medeltidens blir tomma. Av 51 hundraårsrutor 3000 f.Kr.–2025 är 0 tomma i dag, 21 tomma vid N=10, 9 vid N=25, 4 vid N=50; rutor med minst tre världsdelar: 49 i dag, 10/17/25. Blandningen (B50 i sex ämnen, A i nio): antikens tomma fönster 30 % → 44 %, median efter 1945 224 → 97. Tak per fönster, T=10 (behåll en händelse om färre än 10 andra inom ±10 år har bättre måttstocksplats): 1492 markörer (−61,7 %), tätheten ≈10 i varje epok från medeltiden, antiken orörd (median 2, 30 % tomma som i dag), världsdelar Eu32 As29 Af15 Am16 Oc8 mot 32/26/16/17/9 i dag, 114 av 119 Lgr22/Vital-händelser kvar. Haken: 705 av de 1492 kvarvarande saknar mått, så i tidsfönster utan mått avgör bara tie-break (Wikipedia-språk, källor, id).

- **Förslag:** Byt "N per kategori" mot "högst T per tidsfönster" (T=10–20, rangordnat av måttstocken) plus fäst, med kategoriundantag för de nio små ämnena. Behåll A/B-utslagen i avsnitt 2 som reserv om tak per fönster inte duger. Pröva fönsterbredden i webbläsare innan T väljs (ej provat här).
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-taethet.json`; `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-blandning.json`; `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-tidstak.json`; `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-rest.json`; `(arbetsmapp, ej incheckad) skript-u2-nedskaraan/40_taethet.py`; `(arbetsmapp, ej incheckad) skript-u2-nedskaraan/80_tidstak.py`
- **Tar bort (två eller fler):** De handsatta `major`/`top`-markeringarna (501 + 54 händelser) och `tools/major_balans.py` med rapporten `docs/granskningar/2026-12-21-faktabalans/major-per-varldsdel.md`; Fältet `significance` och listan `docs/granskningar/2026-11-09-oversikt-urval.*` (måttstockens K1 läser den en gång); Prioriteringen `priority()` i `js/date-events.js` och intervallgränsen `markersToHide`/`DEFAULT_RANGE_MARKER_LIMIT` (300) i `js/layers/events.js`, som ersätts av samma rangordning

### u2-nedskaraan-002 (allvar 1, uppmätt): C (radera) går inte att försvara i något ämne

Måttstocken ger 0 poäng åt 2 479 av 4 365 händelser (57 %): för dem finns inget mått, så "faller" betyder "ingen mätte", inte "oviktig". Kärnlistorna är mekaniska och ogranskade (u1 matt.md avsnitt 10). Vid N=25 faller 29 av 123 Lgr22/Vital-händelser (65 vid N=10, 10 vid N=50), 371 av 508 major/top-märkta faller, 621 ligger i kuraterade ytor. Bildfilerna för de händelser som faller är 105 MB av 141 MB (1 210 av 1 609 filer), alla med kontrollerad licens. Ingen kategori uppfyller samtidigt: måttet bär, kärnan är balanserad, och det som faller saknar fästen.

- **Förslag:** Radera inget i den här omgången. Användbar form är B (kärna först, resten kvar bakom "visa mer", länkar till enskilda händelser ska fortsatt öppnas). Tas något bort ska det bero på att det är fel eller saknar källa, inte på att det är mindre viktigt.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json`; `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-barighet.json`; `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json`; `(arbetsmapp, ej incheckad) skript-u2-nedskaraan/10_kernor.py`

### u2-nedskaraan-003 (allvar 2, uppmätt): Kärnan är större än N: det som lektioner, turer och Visste du? pekar på måste vara kvar

N=25 per kategori är 548 händelser men 773 när fästen räknas med (596 på globen); N=50: 997 → 1162 (872). Fästen utanför kärnan vid N=25: 621 händelser i kuraterade ytor (tur 120, ögonblick 188, animation 139, plats 105, Visste du? 96, quiz 38, riken 75); 99 i lektionsturer. Hela vid N=25: 15 av 38 turfiler (11 av 26 med lektion), 38 av 106 Visste du?-kort, 13 av 38 quizfrågor. Civilisationer: nominellt 25, med fästen 112.

- **Förslag:** Definiera kärnan som N plus fäst och rapportera den verkliga storleken. Rita inte om turer, kort och lektioner efter kärnan; låt dem bestämma den.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json`; `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json`; `(arbetsmapp, ej incheckad) skript-u2-nedskaraan/50_fasta.py`

### u2-nedskaraan-004 (allvar 2, uppmätt): Måttstocken bär inte i de nio små kategorierna: kärnan blir slump och vinsten liten

Andel av de händelser som alls har mått som N=25 upptar: människan 36 %, katastrofer 38 %, upptäckter 45 %, rymden 54 %, natur 64 %, hälsa 74 %, sport 78 %, klimat 119 %, barn 350 %. Vid N=25 är lägsta poäng i kärnan (rå rangordning, utan tak) 1 (natur, hälsa, sport) eller 0 (klimat, barn): kärnan innehåller alltså händelser utan stöd av mått. Samma sak vid N=50: natur 115, hälsa 100, sport 70 och rymden 62 utanför kärnan har poäng 0 och väljs av tie-break. De nio små ämnena står för 25,6 % av minskningen på globen vid N=25 (de sex stora 74,4 %), så vinsten är liten och godtyckligheten stor.

- **Förslag:** Utslag A för människan, natur, hälsa, katastrofer, upptäckter, sport, rymden, klimat och barn. Förbättra måttet (fyll på `wikidata`) före varje kärna här.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-barighet.json`; `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-rest.json`; `(arbetsmapp, ej incheckad) skript-u2-nedskaraan/30_bärighet.py`; `(arbetsmapp, ej incheckad) skript-u2-nedskaraan/60_rest.py`

### u2-nedskaraan-005 (allvar 2, uppmätt): Världsdelar försvinner ur små kärnor trots taket per världsdel

Taket i `bal` hindrar att en världsdel tar över men inte att en saknas. Saknas: krig Oceanien vid N=10, 25 och 50 (14 oceaniska krig finns, bästa poäng 4, Hawaii-attacken Pearl Harbor räknas i Oceanien men Andra världskriget i Europa); ekonomi Oceanien vid N=10 och 25; religion Amerika+Oceanien vid N=10 och Oceanien vid N=25; katastrofer Afrika vid N=10 och 25; människan Afrika vid N=10 (Jebel Irhoud, de äldsta Homo sapiens, faller vid N=25); rymden Afrika+Oceanien vid N=10; upptäckter Asien vid N=10; klimat Afrika vid N=10. Vid N=50 saknas bara Oceanien i krig (och Afrika, Oceanien i barn, där de inte har några händelser). Krig utan världsdelstak: Vietnamkriget (rang 46) hamnar utanför N=50 på grund av Asien-taket.

- **Förslag:** Lägg till golv: minst 1 (vid N≥25 minst 2) per världsdel som har händelser i kategorin, vald ur den världsdelens egen rangordning.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json`; `(arbetsmapp, ej incheckad) skript-u2-nedskaraan/10_kernor.py`
- **Tar bort (två eller fler):** De handsatta `major`/`top`-markeringarna (501 + 54 händelser) och `tools/major_balans.py` med rapporten `docs/granskningar/2026-12-21-faktabalans/major-per-varldsdel.md`; Fältet `significance` och listan `docs/granskningar/2026-11-09-oversikt-urval.*` (måttstockens K1 läser den en gång)

### u2-nedskaraan-006 (allvar 2, uppmätt): Krig: B med 50 krig; stort i antal men bara 8 % av vinsten

283 krig (66 paraplyer, 217 fristående, delhändelserna följer sitt krig); 127 saknar mått. Kärna 25 krig: faller 452 händelser (68,4 %), kärna 50: 328 (49,6 %; 62 major/top, 61 i ytor, 12 i lektioner). Lgr22/Vital-krig som faller vid N=25: 6 händelser (Alexanders fälttåg, Qins enandekrig, Liu Bang/Handynastin, Vietnamkriget, arabiska erövringarna, Lindisfarne); vid N=50: Qin, Han, Vietnam. Globens krigsmarkörer 336 → 101 (N=50 med fäst, −70 %) eller 70 (N=25, −79 %). Krig är dock bara 7,8 % av vinsten; civilisationer + kultur ger 46 %.

- **Förslag:** B med 50 krig, fäst Lgr22/Vital, golv Oceanien (Emukriget, Kamehamehas krig eller Nya Zeelandkrigen). Prioritera civilisationer och kultur före krig om det är trängseln som ska minska.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json`; `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-rest.json`; `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json`
- **Tar bort (två eller fler):** De handsatta `major`/`top`-markeringarna (501 + 54 händelser) och `tools/major_balans.py` med rapporten `docs/granskningar/2026-12-21-faktabalans/major-per-varldsdel.md`; Fältet `significance` och listan `docs/granskningar/2026-11-09-oversikt-urval.*` (måttstockens K1 läser den en gång)

### u2-nedskaraan-007 (allvar 3, sett): Utgångsläget är 3 893 markörer, inte 4 365: B finns redan delvis

`js/layers/events.js:437` och `:468` filtrerar bort personer (148) och delhändelser utan `top` (324 i krig); 472 av 4 365 är alltså dolda som standard. Därtill begränsar `DEFAULT_RANGE_MARKER_LIMIT` (300, `js/date-events.js:84`) intervallvyn med prioritet top, major; 22 teman är handplockade delmängder (911 händelser, 21 %). Kärnor som räknas på alla 4 365 överdriver vinsten.

- **Förslag:** Mät alla förslag mot globens 3 893 (som här). En ny kärna ska ersätta intervallgränsen, inte läggas ovanpå den.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json`; `(arbetsmapp, ej incheckad) skript-u2-nedskaraan/50_fasta.py`; `arbetskopia av main 0aeb1e00/js/layers/events.js`

### u2-nedskaraan-008 (allvar 3, uppmätt): Personhändelser räknas i kärnorna men visas inte på globen

4 personhändelser i kärnan N=10, 13 vid N=25, 43 vid N=50 (av 148). I "bäst som faller" finns Einstein, Darwin, Galilei, Aristoteles, Goethe, Tolstoj. Personer får fler Wikipedia-språk än händelser av samma vikt (u1 matt.md avsnitt 8) och tränger ut händelser som faktiskt syns.

- **Förslag:** Rangordna personer för sig eller utelämna dem ur kärnan (de visas ändå bara via sök och tema).
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-rest.json`; `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json`

### u2-nedskaraan-009 (allvar 3, uppmätt): Riken: ingen kärna går att räkna, och varaktighet slår fel

Regeln "minst 200 år eller nämnd i händelse/tur/quiz/kort" behåller 327 av 742 och tar 415: bland dem Bolivia (1825–2024), Jolof, Ashantiriket, Akkadiska riket, Minoiska kulturen. 274 av dem varade under 100 år, men 13 av 15 oceaniska grupper är moderna stater (start efter 1945): Oceanien 15 → 2, Afrika 112 → 29, Amerika 47 → 20. Bara 92 nämns i någon yta. Aktiva grupper per år (var 25:e år): median 31, p90 78, max 191 (år 2000). Filerna laddas när de behövs (SETT).

- **Förslag:** A. Koppla huvudstädernas `wikidata` (610 av 742 har) och prova ett mått före varje beslut. Måttet för riken är en annan uppgift än händelsemåttet.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-ovrigt.json`; `(arbetsmapp, ej incheckad) skript-u2-nedskaraan/20_ovrigt.py`

### u2-nedskaraan-010 (allvar 3, uppmätt): Turer: lång platt lista; B med en startrad, ingen raderas

33 turer i index (38 turfiler; 21 resp. 26 med lektionsplan), 312 steg, 1,6 MB. Medel 34 % krigshändelser och 39 % Europa; 14 turer rör bara en världsdel och 14 minst tre (efter händelse-id). 6 turer har högst 1 händelse-id: "-fall"-turerna bygger mest på områdeslagret (riken) och platskort, inte på händelser, så måttet är tunt. Fas 0: turlistan är 2 052 px mot 686 synliga, varje tur måste fällas ut. Mekanisk startrad (lektionsplan och minst 4 världsdelar): andra världskriget, första världskriget, vikingatiden och världen, kungar, tro och riken, Stockholm, hansan och världen, kolonierna, människans vandring, tåg, kanaler och emigranter, Vasa och världen.

- **Förslag:** Sortera om turlistan (startrad, resten efter "Fler turer") med befintlig gruppering; ingen ny funktion. Låt historiker granska startraden.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-ovrigt.json`; `(arbetsmapp, ej incheckad) skript-u2-nedskaraan/20_ovrigt.py`

### u2-nedskaraan-011 (allvar 3, uppmätt): Visste du?-korten är kärnan och har luckor, inte överskott

106 kort, 196 händelser. Kort per kategori: civilisationer 46, kultur 35, vetenskap 24, religion 15, upptäckter 15, ekonomi 10, sport 8, natur 7, människan 6, rymden 5, hälsa 4, krig 3, katastrofer 3, klimat 2, barn 0. 38 av 106 vilar bara på händelser i kärna N=25. 14 kort har alla händelser i en världsdel; 92 spänner över minst två och 5 över minst tre. 24 är `two-sources`, 82 `source-checked`.

- **Förslag:** A. Korten fästs i kärnan; krig, katastrofer, klimat och barn har få eller inga.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-ovrigt.json`

### u2-nedskaraan-012 (allvar 4, uppmätt): Laddningen är inget skäl för C

`data/genererat/handelser.json` är 1,6 MB (varje språkfil ≈0,7–0,8 MB) av 10,8 MB som fas 0 mätte vid start; en kärnfil kunde spara högst cirka 1,3–1,4 MB (GISSAT, 85 % av 1,6 MB, cirka 12 % av starten). Bilderna (141 MB för 1 609 händelser) hämtas när en händelse öppnas (GISSAT; delningen av de 10,8 MB är inte gjord). Vad resten av 10,8 MB består av är ej provat.

- **Förslag:** Motivera inget urval med laddtid före en mätning av vad de 10,8 MB består av.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json`; `/home/user/historia-globen/docs/storstadning/fas0-kartlaggning.md`

### u2-nedskaraan-013 (allvar 4, sett): Lager och bildlager: inget överskott som urval kan visa; kandidater för C kräver bild

22 kartlager; förval slår på 8, turstegen använder fyra. De 9 perspektivlagren (Nattljus, Istidens kust, Ortelius 1570, Odlad mark, Klimatzoner, Skog förr, BIOME 6000, Terräng i dag, Skog i dag) och `orbits`, `discovery`, `moments`, `places` har 0 hänvisningar i turer, teman, förval och ögonblick (grep). Bildlagren väger 167 MB, 155 MB (93 %) är de två grundkartorna (243 platsbilder var). Enskilda lager ligger redan bakom "Fler val".

- **Förslag:** A. Be grafikkritikern och lagerkritikern avgöra om de 13 lagren utan hänvisning tillför något; skogsgrunden (69,7 MB) är första kandidat.
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-ovrigt.json`

### u2-nedskaraan-014 (allvar 4, uppmätt): Textmängden är ett antalsproblem, inte ett längdproblem

Sammanfattningarna: median 43 ord, p90 58, max 103; 368 över 60 ord, 1 över 100. Totalt 189 990 ord = 15,8 timmar (GISSAT tempo); kärna N=25 24 487 ord = 2,0 timmar. Därutöver 87 224 ord i källnoter (2 037 händelser) och 17 558 ord i berättelser (53).

- **Förslag:** A. Korta inte texterna; minska antalet visade händelser. Ta reda på om källnoterna är hopfällda (ej provat).
- **Bevis:** `(arbetsmapp, ej incheckad) bevis/u2-nedskaraan-ovrigt.json`; `(arbetsmapp, ej incheckad) skript-u2-nedskaraan/20_ovrigt.py`

## 5. Täckning

- **Kategorin Krig och konflikter:** n 661, utslag B, vid N=50 faller 328, globen 336 → 101 (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-faller.csv)
- **Kategorin Civilisationer och riken:** n 908, utslag B, vid N=50 faller 858, globen 845 → 117 (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-faller.csv)
- **Kategorin Kultur och arkitektur:** n 772, utslag B, vid N=50 faller 722, globen 720 → 65 (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-faller.csv)
- **Kategorin Vetenskap och uppfinningar:** n 333, utslag B, vid N=50 faller 283, globen 319 → 61 (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-faller.csv)
- **Kategorin Ekonomi och handel:** n 304, utslag B, vid N=50 faller 254, globen 304 → 61 (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-faller.csv)
- **Kategorin Religion:** n 298, utslag B, vid N=50 faller 248, globen 289 → 53 (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-faller.csv)
- **Kategorin Människans ursprung:** n 167, utslag A, vid N=25 faller 142, globen 167 → 36 (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-faller.csv)
- **Kategorin Natur och djur:** n 165, utslag A, vid N=25 faller 140, globen 164 → 28 (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-faller.csv)
- **Kategorin Hälsa och epidemier:** n 150, utslag A, vid N=25 faller 125, globen 150 → 26 (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-faller.csv)
- **Kategorin Katastrofer:** n 148, utslag A, vid N=25 faller 123, globen 148 → 26 (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-faller.csv)
- **Kategorin Upptäcktsresor:** n 131, utslag A, vid N=25 faller 106, globen 124 → 32 (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-faller.csv)
- **Kategorin Sport:** n 122, utslag A, vid N=25 faller 97, globen 122 → 25 (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-faller.csv)
- **Kategorin Rymden:** n 112, utslag A, vid N=25 faller 87, globen 111 → 24 (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-faller.csv)
- **Kategorin Klimat:** n 80, utslag A, vid N=25 faller 55, globen 80 → 25 (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-faller.csv)
- **Kategorin Barn och familjeliv:** n 14, utslag A, vid N=25 faller 0, globen 14 → 14 (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-fasta.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-faller.csv)
- **Riken:** varaktighets- och hänvisningsregel prövad, utslag A (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-ovrigt.json)
- **Lager:** hänvisningar från turer, teman, förval, ögonblick räknade, utslag A (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-ovrigt.json)
- **Bildlager:** storlek och skivor per lager, utslag A (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-ovrigt.json)
- **Turer:** steg, lektion, världsdelar, krigsandel per tur, utslag B (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-ovrigt.json)
- **Visste du?-kort:** relation, världsdelar, kategorier, beroende av kärnan, utslag A (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-ovrigt.json)
- **Textmängd:** ordantal per fält, utslag A (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-ovrigt.json)
- **Täthet i tid (alla ämnen):** markörer per ±10/25/50 år per epok, i dag, kärna, blandning och tidstak (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-taethet.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-blandning.json, (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-tidstak.json)
- **Laddning:** filstorlekar händelser, bilder; start 10,8 MB ur fas 0 (bevis: (arbetsmapp, ej incheckad) bevis/u2-nedskaraan-siffror.json)

## 6. Vad som prövades och vad som inte gjordes

- Alla 15 kategorier: kärna 10, 25, 50 enligt måttstockens `bal` (krig som enheter), vad som faller (antal, major/top, yta, lektion, Lgr22/Vital, bild, personer, exempel) och balans per världsdel och epok före/efter
- Bärighet: hur många händelser per kategori som har något mått, lägsta poäng i kärnan, utanför med samma poäng
- Beroenden: turer, Visste du?-kort, quizfrågor, lektioner och 11 kuraterade ytor mot kärnan (fästa händelser)
- Täthet: markörer per ±10, ±25, ±50 år per epok i dag, med kärnor, blandning och tidstak T=10/20/40; 100-årsrutor 3000 f.Kr.–2025 med 0, 3 och 5 världsdelar
- Riken: varaktighets- och hänvisningsregel; turer: poäng, världsdelar och krigsandel per tur; Visste du?-kort per kategori och världsdel; textmängd per fält; bildlager och bildvikt
- Alla skript körda om från början: `skript-u2/10_kernor.py` … `95_skriv.py`; måttstockens siffror återgav (Europa 28 %, Asien 20 % o.s.v. för civilisationer N=25 stämde med matt.md)

Ej provat:
- Bild av globen före och efter, och riktig täthet på skärmen: ingen webbläsare i rollen, appens fönster är 0 vid start och växer med spann (`js/state.js:31`); fönstren ±10/25/50 är GISSAT
- Rörelse och bildfrekvens: kan inte bedömas i programvaru-GL i molnet
- Historikers, geografs, antropologs och förhistorikers granskning av kärnlistorna (måttstockens roll säger att listorna inte ska användas före granskning)
- Wikidata för 100 av 1 595 Q-nummer (429 hos u1), för 2 750 händelser utan `wikidata`, och för riken: kärnor kan ändras när måttet fylls på
- Lgr22 hämtades inte på nytt; utländska läroplaner (IB, Common Core, Gaokao) ej provat
- Vad de 10,8 MB vid start består av, och hur mycket en kärnfil verkligen sparar på riktigt nät
- Om källnoterna (87 000 ord) och berättelserna är hopfällda i gränssnittet; hur lager och bildlager ser ut (bedöms av grafikkritikern)
- Kategorigränser ärvs: kärnan i civilisationer rymmer Kubakrisen och Bastiljen, kultur Harvard (u1 avsnitt 8, 6b). Omkategorisering prövades inte
- Ingenting är rättat, raderat eller byggt; inga issues eller kommentarer skapade

## 7. Slutsats i en mening

Kärna per kategori är fel verktyg: den tömmer gamla tider (80 % av antikens fönster blir tomma vid 25 per kategori) medan 1900-talet förblir trångt, och måttstocken bär bara i sex stora ämnen; förslaget är B (kärna först, resten bakom "visa mer") i krig, civilisationer, kultur, vetenskap, ekonomi och religion, A i de nio små ämnena, riken, lager, bildlager, Visste du?-kort och textmängd, B för turlistans ordning, och C i inget ämne; bättre än alla kategorikärnor är ett tak per tidsfönster (T=10: 1 492 markörer, −62 %, antiken orörd).

