# Måttstocken: hur avgörs "viktigast"? (u1, Storstädningen fas 2, urvalet)

Skriven 2026-12-26. Ingen data är ändrad. Alla siffror är räknade ur `data/events.json`, `data/turer/`, `data/funfacts.json`, `data/empires/index.json` med skripten i `urval/skript-u1/` (`02_matt.py`, `03_ytor.py`, `04_riken.py`, `05_skriv.py`). Wikipedia-måttet är hämtat från Wikidata (se Skevheter). Inget är ur minnet. Märkning: **UPPMÄTT** = siffra ur skript/logg, **SETT** = läst i kod eller dokument, **GISSAT** = inte belagt.

## 1. Kortfattat

1. **Sajtens egen markering `major`/`top` duger inte som måttstock.** Den följer inte Wikipedias bild av vad som är stort (Spearman 0.042, UPPMÄTT på 1512 händelser), den är krigstung (15.1 % av händelserna men 33.9 % av de markerade) och den saknas nästan helt i nio kategorier (vetenskap 10, ekonomi 10, hälsa 6, upptäckter 5, natur 1, rymden 1, klimat 1, sport 0, barn 0).
2. **Sajten har redan två "viktigt"-listor som inte är samma lista:** `significance` (123 händelser, Lgr22 plus Wikipedias Vital articles) och `major`/`top` (508). Bara 41 av de 123 ligger i båda (UPPMÄTT). Medianen för antal Wikipedia-språk är 74 för `significance`, 36 för `major`/`top` och 31 för alla med mått.
3. **Förslag: en öppen, sammansatt måttstock med fyra delar** (K1 extern lista, K2 antal Wikipedia-språk inom kategorin, K3 egen markering, K4 antal kuraterade ytor), högst 14 poäng, tie-break antal Wikipedia-språk och sedan antal källor. Den är rimligt stabil (topp 25 behåller i medel 74–89 % när en del tas bort eller dubbleras) men den ger Europa-slagsida (topp 25 i vetenskap är 64 % Europa mot 32 % av kategorin), så **ett tak per världsdel och epok** behövs (variant `bal`).
4. **Krig måste räknas som krig, inte som händelser.** Ett krig är en enhet (paraplyhändelsen `kind: war` plus dess delhändelser `partOf`). Annars fyller delhändelserna (Pearl Harbor, Hiroshima, Auschwitz) listan åt ett enda krig.
5. **K1 och K3 (listan och egen markering) bär bara fyra ämnen.** Händelser med `significance`, `major` eller `top` per kategori (UPPMÄTT): krig 202, civilisationer 202, kultur 47, religion 43, människan 30, ekonomi 16, vetenskap 16, hälsa 11, katastrofer 10, upptäckter 8, klimat 2, rymden 2, natur 1, sport 0, barn 0. I de elva sista bär i praktiken bara Wikipedia-måttet och de kuraterade ytorna, och i barn inte ens Wikipedia (1 av 14 har mått).

## 2. Måttstockar som prövats, med skevhet

| Mått | Vad det mäter | Täckning här (UPPMÄTT) | Skevhet | Dom |
|---|---|---|---|---|
| Läroplanen Lgr22 (centralt innehåll i historia) | Vad svensk skola ska behandla | Används via listan 2026-11-09 (`significance`, 123 händelser, +62 reserv) och `lesson.curriculum` i 21 av 33 turer | Anger **teman, inte händelser** (SETT i `docs/granskningar/2026-11-09-oversikt-urval.md`); Sverige- och Europatyngd; åldersstyrd; Oceanien nästan frånvarande | Behåll som K1, men som stöd, inte som ensam rangordnare. Ej hämtad på nytt i den här körningen (inget nät utom Wikidata). |
| Wikipedias *Vital articles* nivå 3 och 4 (History) | Kurerad lista över vad en encyklopedi måste ha | Samma lista som ovan (VA3/VA4 står i kolumnen `stod` i `docs/granskningar/2026-11-09-oversikt-urval.csv`) | Engelskspråkig och västerländsk; Oceanien har två artiklar på nivå 4; röstad | Behåll som K1 |
| Antal Wikipedia-språkversioner (Wikidata) | Hur många språkgemenskaper som skrivit om ämnet | 1512 av 4365 händelser (35 %); bara de 1615 som har fältet `wikidata`. Hämtat för 1495 av 1 595 unika Q-nummer (resten 429 Too Many Requests) | Se avsnitt 4: median Europa 40, Asien 31, Afrika 25, Amerika 24, Oceanien 18. Gynnar personer, sport och nutid, botskrivna språk (ceb, war) blåser upp lokala ämnen | Behåll som K2, **procentil inom kategorin**, inte råtal |
| Händelsens egen markering `top`/`major` | Redaktörens bedömning (historikerns urval #1620, justerat #4310) | 508 händelser (12 %) | Krigstungt; nästan tom i 9 kategorier; delvis cirkulär (satt av samma redaktion som skapat innehållet); `top` bara på krig; inte korrelerad med Wikipedia (Spearman 0.042) | Behåll som K3 med låg vikt |
| Antal `sources` per händelse | Hur mycket redaktionen grävt | Alla: 1 källa 907, 2 källor 2142, 3+ resten | **Negativ** korrelation med Wikipedia-språk (Spearman -0.161): mer källor betyder att arbetsflödet krävde en andra källa, inte att ämnet är större | **Används inte** som mått, bara som sista tie-break |
| Plats i turer, lektioner, Visste du?, quiz, rutter, rikens milstolpar m.m. | Vad redaktionen valt att berätta | 919 händelser (21 %) finns i minst en kuraterad yta (utom teman); 176 i en tur med lektionsplan | Cirkulärt (samma redaktion), Europatungt (turer 47 % Europa, quiz 60 %, mot 32 % av datan), tur-stegen är 31 % krig men Visste du?-korten 1 % | Behåll som K4, max 3 poäng; teman räknas inte (22 teman täcker 911 händelser) |
| Sidvisningar, antal inkommande länkar, Google Trends | Publikens intresse | **Ej provat** (inget tillåtet nät utom Wikidata; skulle även mäta nutid och sport) | Nutidsskev, sportskev | Ej med |
| Utländska läroplaner (IB, Common Core, Gaokao, CAPS) | Andra länders skolbild | **Ej provat** | Skulle motverka svensk/europeisk slagsida | Rekommenderas som K1b om DasKrokodil vill ha mindre Europaskev |

## 3. Förslag: måttstocken (poäng 0–14)

| Del | Poäng | Regel | Källa (SETT/UPPMÄTT) |
|---|---|---|---|
| K1 Extern lista | 4 / 2 / 0 | 4 om `significance: 1` (Lgr22 + Vital articles, godkänd 2026-11-09); 2 om händelsen står som *reserv* i samma lista; annars 0 | `data/events.json`, `docs/granskningar/2026-11-09-oversikt-urval.csv` |
| K2 Wikipedia-språk | 0–4 | Procentil inom kategorin av antal Wikipedia-språkversioner: ≥90 → 4, ≥75 → 3, ≥50 → 2, ≥25 → 1. **Saknas mått ger 0** (inte "låg"), så bara tre andra delar kan lyfta | Wikidata `sitelinks` (bara Wikipedia, inte Commons/Wikispecies) |
| K3 Egen markering | 3 / 2 / 0 | `top` 3, `major` 2 | `data/events.json` |
| K4 Kuraterade ytor | 0–3 | Antal olika ytor (tur, rutt, moment, animation, rike, plats, resa, quiz, citat, musik, Visste du?), högst 3; teman räknas inte | `data/turer/`, `routes/`, `moments.json`, `animationer/`, `empires/`, `platser.json`, `resa.json`, `quiz.json`, `citat.json`, `musik.json`, `funfacts.json` |
| Tie-break | – | Fler Wikipedia-språk, sedan fler `sources`, sedan id | – |

Poängfördelning (UPPMÄTT, alla 4365): 0 p: 2479, 1 p: 509, 2 p: 597, 3 p: 240, 4 p: 206, 5 p: 106, 6 p: 86, 7 p: 49, 8 p: 30, 9 p: 25, 10 p: 18, 11 p: 12, 12 p: 4, 13 p: 4. 57 % får 0 poäng: för dem finns **inget mått alls** (de ligger inte i listan, saknar Wikidata, markering och yta). Måttstocken kan alltså bara välja *bland* de 1886 händelser som har något mått.

**Variant `bal` (balanserad):** samma poäng, men en händelse hoppas över när dess världsdel eller epok redan har fyllt sitt tak. Tak = det större av 30 % av N och delens andel av kategorins alla händelser (kärnan förstärker alltså aldrig en skevhet som redan finns i datan). För krig väljs enheter (krig), företrädda av paraplyhändelsen, med enhetens högsta medlemspoäng. Världsdel enligt `region()` (se avsnitt 4), epok enligt avsnitt 4.

### Hur stabil är måttstocken? (UPPMÄTT; andel av kärnan som består när en del tas bort)

| Variant | Topp 10 (medel / sämsta kategori) | Topp 25 | Topp 50 |
|---|---|---|---|
| utan_wikipedia | 67 % / 30 % | 74 % / 56 % | 81 % / 50 % |
| utan_egen_markering | 85 % / 50 % | 89 % / 72 % | 92 % / 66 % |
| utan_anvandning | 83 % / 60 % | 80 % / 64 % | 85 % / 76 % |
| utan_lista | 78 % / 40 % | 87 % / 48 % | 92 % / 52 % |
| dubbel_wikipedia | 86 % / 60 % | 89 % / 72 % | 94 % / 80 % |
| bara_externa(lista+wp) | 75 % / 30 % | 76 % / 56 % | 80 % / 50 % |

Slutsats: Wikipedia-delen flyttar mest (utan den byts var tredje i topp 10 i medel), därefter listan och kuraterade ytor; egen markering flyttar minst, eftersom den bara finns för få händelser. Wikipedia-måttet med och utan ceb/war: Spearman 0,9999 (UPPMÄTT), alltså ingen praktisk skillnad.

## 4. Siffror ur datafilerna (UPPMÄTT)

Händelser som visas: **4365** (en `draft` utesluten). Krig 661 (15.1 %). `major` 501, `top` 54, `significance` 123, `reach: local` 125. Med bild: 1609 (37 %). Med `wikidata`: 1615 (37 %); med Wikipedia-mått: 1512.

### Per kategori

| Kategori | n | % av alla | `major` | `top` | `significance` | med bild | med Wikipedia-mått | median språk | i kuraterad yta | tvåkälle-% | medel sources |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Krig och konflikter (`krig`) | 661 | 15.1 | 165 | 54 | 31 | 52 % | 446 (67 %) | 24.0 | 194 | 50 | 2.58 |
| Civilisationer och riken (`civilisationer`) | 908 | 20.8 | 179 | 0 | 46 | 30 % | 325 (36 %) | 45 | 189 | 28 | 2.14 |
| Kultur och arkitektur (`kultur`) | 772 | 17.7 | 45 | 0 | 8 | 39 % | 218 (28 %) | 39.0 | 147 | 18 | 2.11 |
| Vetenskap och uppfinningar (`vetenskap`) | 333 | 7.6 | 10 | 0 | 7 | 35 % | 80 (24 %) | 28.0 | 72 | 18 | 2.11 |
| Ekonomi och handel (`ekonomi`) | 304 | 7.0 | 10 | 0 | 6 | 27 % | 71 (23 %) | 23 | 62 | 12 | 2.07 |
| Religion (`religion`) | 298 | 6.8 | 38 | 0 | 11 | 38 % | 91 (31 %) | 26 | 60 | 18 | 1.9 |
| Människans ursprung (`manniskan`) | 167 | 3.8 | 30 | 0 | 1 | 32 % | 34 (20 %) | 13.5 | 33 | 10 | 2.22 |
| Natur och djur (`natur`) | 165 | 3.8 | 1 | 0 | 0 | 40 % | 37 (22 %) | 32 | 13 | 16 | 2.01 |
| Hälsa och epidemier (`halsa`) | 150 | 3.4 | 6 | 0 | 5 | 23 % | 17 (11 %) | 35 | 23 | 9 | 2.29 |
| Katastrofer (`katastrofer`) | 148 | 3.4 | 10 | 0 | 0 | 45 % | 59 (40 %) | 25 | 34 | 25 | 2 |
| Upptäcktsresor (`upptackter`) | 131 | 3.0 | 5 | 0 | 5 | 46 % | 47 (36 %) | 42 | 32 | 9 | 2.18 |
| Sport (`sport`) | 122 | 2.8 | 0 | 0 | 0 | 18 % | 20 (16 %) | 75.0 | 27 | 27 | 2.61 |
| Rymden (`rymden`) | 112 | 2.6 | 1 | 0 | 2 | 56 % | 46 (41 %) | 27.5 | 20 | 13 | 2.96 |
| Klimat (`klimat`) | 80 | 1.8 | 1 | 0 | 1 | 25 % | 20 (25 %) | 41.0 | 10 | 10 | 1.84 |
| Barn och familjeliv (`barn`) | 14 | 0.3 | 0 | 0 | 0 | 0 % | 1 (7 %) | 51 | 3 | 7 | 1.93 |

### Per världsdel (indelning: `region()` i `tools/tackningsrapport.py`, samma som `js/model.js`, fem världsdelar efter händelsens koordinater; Hawaii hamnar i Oceanien, Amerika är en världsdel, Mellanöstern räknas till Asien)

| Världsdel | händelser | % | markerade (`major`/`top`) | andel markerade | Wikipedia-mått täcker | median språk | krig |
|---|---:|---:|---:|---:|---:|---:|---:|
| Europa | 1410 | 32 % | 225 | 16.0 % | 36.2 % | 40 | 188 |
| Asien | 1158 | 27 % | 128 | 11.1 % | 31.3 % | 31 | 224 |
| Afrika | 685 | 16 % | 67 | 9.8 % | 36.5 % | 25 | 89 |
| Amerika | 747 | 17 % | 58 | 7.8 % | 34.3 % | 24 | 114 |
| Oceanien | 364 | 8 % | 30 | 8.2 % | 36.3 % | 18 | 46 |

### Per epok (efter startår, astronomiskt år; gränser mina egna och öppna)

| Epok | händelser | % | markerade | andel markerade | Wikipedia-mått täcker | median språk | krig |
|---|---:|---:|---:|---:|---:|---:|---:|
| Förhistoria (före 3000 f.Kr.) | 380 | 9 % | 45 | 11.8 % | 23.7 % | 15 | 0 |
| Antiken (3000 f.Kr.–499) | 586 | 13 % | 51 | 8.7 % | 32.1 % | 30 | 63 |
| Medeltid (500–1499) | 714 | 16 % | 94 | 13.2 % | 40.8 % | 33 | 83 |
| Tidigmodern tid (1500–1799) | 652 | 15 % | 68 | 10.4 % | 33.3 % | 29 | 151 |
| 1800-talet | 635 | 15 % | 71 | 11.2 % | 38.7 % | 28 | 126 |
| 1900–1945 | 494 | 11 % | 60 | 12.1 % | 38.1 % | 49 | 114 |
| Efter 1945 | 904 | 21 % | 119 | 13.2 % | 32.3 % | 33 | 124 |

Läsning: Europa har 32 % av händelserna men 44 % av de markerade; Amerika 17 % respektive 11 %. Wikipedia-medianen är 40 språk för Europa och 18 för Oceanien. Måttet **förstärker** alltså den skevhet som redan finns, vilket är skälet till taken i `bal`. Efter 1945 är den största epoken (21 %) trots att den bara är 80 år; det är avsiktligt tät täckning, men en kärna som väljs på Wikipedia-språk lutar åt nutid (median 1900–1945: 49 språk mot 15 i förhistorien).

### Kuraterade ytor mot datan (UPPMÄTT, `matt_ytor.json`)

| Yta | kategorier som är störst | Europa | krig |
|---|---|---:|---:|
| Alla händelser (4365) | civilisationer 21 %, kultur 18 %, krig 15 % | 32 % | 15 % |
| Turer (33 turer, 227 steg med händelse; 21 har lektionsplan) | krig 31 %, civilisationer 24 %, kultur 10 % | 47 % | 31 % |
| Visste du?-kort (106 kort, 196 händelser) | civilisationer 25 %, kultur 20 %, vetenskap 13 % | 31 % | 1 % |
| Quiz (38 frågor) | civilisationer 45 %, kultur 15 %, vetenskap 8 % | 60 % | 5 % |

Textmängd: 189 990 ord i svenska `summary` (median 43 ord per händelse). Att läsa alla vore cirka 16 timmar (200 ord per minut, GISSAT tempo).

## 5. Krig prövas först (UPPMÄTT)

- 661 krigshändelser: 66 paraplyhändelser (`kind: war`), 378 delhändelser (`partOf`), 217 fristående. Största kriget är Andra världskriget med 27 delhändelser, Första världskriget 15, Stora nordiska kriget och Napoleonkrigen 13 vardera.
- Krig är 15.1 % av alla händelser, 32.9 % av `major` och 33.9 % av `major`+`top`. Åtta krig har tio eller fler delhändelser: ett enda krig kan fylla en hel kärna.
- Rå topp 10 (händelser) innehåller bara 7 olika krig, rå topp 25 17 och rå topp 50 29. Därför är krig-kärnan i `bal` enhetsbaserad.
- Wikipedia-mått finns för 67.5 % av krigshändelserna; median språk per världsdel: Europa 42, Asien 20, Amerika 22, Afrika 16, Oceanien 6. Krig utanför Europa får alltså systematiskt lägre K2.
- Lärdom från körningen (SETT): med ett tak per epok och region *per delhändelse* kastades Andra världskriget ur topp 10 eftersom Pearl Harbor, Hiroshima och Första världskriget redan fyllt epoken 1900–1945. Taken måste därför läggas på krig-enheter, och **en historiker måste granska varje kärnlista** innan den används (mekaniken ser inte vad som är självklart).

Krig, `bal` topp 25 (krig som enheter, representant = paraplyhändelsen; fullständig lista i `kernlistor/krig.csv`, kolumn `bal25`):

1. Andra världskriget (1939, Europa), poäng 9, språk 244
2. Koreakriget (1950, Asien), poäng 11, språk 134
3. Första världskriget (1914, Europa), poäng 10, språk 232
4. Amerikanska inbördeskriget (1861, Amerika), poäng 10, språk 155
5. Amerikanska frihetskriget (1775, Amerika), poäng 4, språk –
6. Terrorattackerna den 11 september (2001, Amerika), poäng 9, språk 152
7. Napoleonkrigen (1803, Europa), poäng 9, språk 97
8. Folkmordet i Rwanda (1994, Afrika), poäng 9, språk 82
9. Första opiumkriget (1839, Asien), poäng 9, språk 78
10. Haitiska revolutionen (1791, Amerika), poäng 9, språk 60
11. Korstågen (1095, Europa), poäng 8, språk 155
12. Trettioåriga kriget (1618, Europa), poäng 8, språk 125
13. Perserkrigen (499 f.Kr., Asien), poäng 8, språk 78
14. Stora nordiska kriget (1700, Europa), poäng 8, språk 76
15. Ramses II:s krig mot hettiterna (1275 f.Kr., Asien), poäng 3, språk –
16. Mongolernas erövringar (1209, Asien), poäng 6, språk 42
17. Arabisk-israeliska kriget 1948 (1948, Asien), poäng 8, språk 49
18. Första slaget vid Panipat (1526, Asien), poäng 8, språk 46
19. Spanska erövringen av Aztekriket (1519, Amerika), poäng 8, språk 43
20. Folkmordet på herero och nama (1904, Afrika), poäng 8, språk 39
21. Gulfkriget (1990, Asien), poäng 7, språk 108
22. De puniska krigen (264 f.Kr., Europa), poäng 7, språk 84
23. Första italiensk-etiopiska kriget (1895, Afrika), poäng 7, språk 46
24. De spanskamerikanska självständighetskrigen (1808, Amerika), poäng 7, språk 45
25. Spanska erövringen av Inkariket (1532, Amerika), poäng 7, språk 33

Ordningen är enhetens bäst poängsatta medlem; poängen som visas är paraplyhändelsens egen (därför kan Amerikanska frihetskriget stå högt med 4 p: Wikipedia-mått saknas på paraplyn men delhändelserna har poäng).

Krig, `bal` topp 50: se CSV. Hela kärnlistan över krig-enheter: `kernlistor/krig-enheter.csv` (alla 66 paraplyhändelser).

## 6. Balans i kärnlistorna: rå mot balanserad (UPPMÄTT; procent per världsdel)

| Kategori | alla | rå 25 | bal 25 | rå 50 | bal 50 |
|---|---|---|---|---|---|
| Krig och konflikter | Eu28 As34 Af14 Am17 Oc7 | Eu36 As32 Af4 Am24 Oc4 | Eu28 As32 Af12 Am28 Oc0 | Eu38 As34 Af10 Am16 Oc2 | Eu34 As30 Af18 Am18 Oc0 |
| Civilisationer och riken | Eu39 As19 Af17 Am18 Oc7 | Eu28 As20 Af24 Am16 Oc12 | Eu28 As20 Af24 Am16 Oc12 | Eu26 As14 Af28 Am20 Oc12 | Eu26 As16 Af28 Am20 Oc10 |
| Kultur och arkitektur | Eu39 As27 Af15 Am14 Oc5 | Eu44 As32 Af8 Am8 Oc8 | Eu40 As32 Af12 Am8 Oc8 | Eu56 As24 Af6 Am10 Oc4 | Eu40 As30 Af12 Am14 Oc4 |
| Vetenskap och uppfinningar | Eu32 As30 Af17 Am15 Oc7 | Eu64 As16 Af12 Am8 Oc0 | Eu32 As28 Af20 Am16 Oc4 | Eu58 As16 Af12 Am10 Oc4 | Eu32 As26 Af20 Am16 Oc6 |
| Ekonomi och handel | Eu37 As25 Af16 Am14 Oc7 | Eu52 As20 Af16 Am12 Oc0 | Eu40 As24 Af20 Am16 Oc0 | Eu48 As14 Af20 Am14 Oc4 | Eu38 As20 Af24 Am14 Oc4 |
| Religion | Eu33 As35 Af16 Am12 Oc4 | Eu28 As56 Af16 Am0 Oc0 | Eu36 As36 Af20 Am8 Oc0 | Eu38 As42 Af14 Am4 Oc2 | Eu34 As36 Af22 Am6 Oc2 |
| Människans ursprung | Eu29 As20 Af22 Am20 Oc8 | Eu24 As32 Af16 Am24 Oc4 | Eu28 As24 Af12 Am32 Oc4 | Eu32 As24 Af16 Am24 Oc4 | Eu30 As22 Af20 Am24 Oc4 |
| Natur och djur | Eu25 As19 Af24 Am15 Oc17 | Eu16 As28 Af24 Am12 Oc20 | Eu16 As32 Af20 Am12 Oc20 | Eu14 As24 Af24 Am22 Oc16 | Eu16 As24 Af22 Am22 Oc16 |
| Hälsa och epidemier | Eu24 As25 Af19 Am23 Oc9 | Eu44 As28 Af8 Am20 Oc0 | Eu32 As32 Af12 Am20 Oc4 | Eu34 As24 Af18 Am16 Oc8 | Eu30 As24 Af22 Am16 Oc8 |
| Katastrofer | Eu24 As31 Af7 Am26 Oc12 | Eu28 As32 Af0 Am20 Oc20 | Eu28 As28 Af0 Am24 Oc20 | Eu28 As26 Af6 Am24 Oc16 | Eu26 As28 Af6 Am24 Oc16 |
| Upptäcktsresor | Eu15 As21 Af11 Am19 Oc34 | Eu24 As12 Af16 Am16 Oc32 | Eu20 As16 Af16 Am12 Oc36 | Eu22 As8 Af16 Am12 Oc42 | Eu18 As12 Af14 Am20 Oc36 |
| Sport | Eu22 As29 Af19 Am19 Oc12 | Eu28 As24 Af20 Am20 Oc8 | Eu32 As24 Af12 Am20 Oc12 | Eu22 As30 Af24 Am16 Oc8 | Eu24 As30 Af22 Am16 Oc8 |
| Rymden | Eu17 As34 Af9 Am35 Oc5 | Eu24 As44 Af4 Am16 Oc12 | Eu24 As36 Af8 Am20 Oc12 | Eu24 As30 Af12 Am26 Oc8 | Eu24 As30 Af12 Am26 Oc8 |
| Klimat | Eu20 As26 Af16 Am20 Oc16 | Eu28 As16 Af16 Am24 Oc16 | Eu24 As20 Af12 Am24 Oc20 | Eu20 As26 Af14 Am26 Oc12 | Eu20 As24 Af16 Am26 Oc12 |
| Barn och familjeliv | Eu71 As14 Af0 Am14 Oc0 | Eu71 As14 Af0 Am14 Oc0 | Eu71 As14 Af0 Am14 Oc0 | Eu71 As14 Af0 Am14 Oc0 | Eu71 As14 Af0 Am14 Oc0 |

Eu = Europa, As = Asien, Af = Afrika, Am = Amerika, Oc = Oceanien. Epokbalansen finns per kategori i `matt_siffror.json` (`balans_kernlistor`). Kategorier där tre världsdelar helt saknas i en rå kärna (till exempel religion utan Amerika/Oceanien i topp 25, katastrofer utan Afrika) visar att måttet inte hittar något "viktigt" där; det är ett hål i datan eller i måttet, inte ett bevis på att inget hänt.

## 7. Kärnlistor: topp 10 per kategori (`bal`; topp 25 och 50 i CSV)

CSV-filer: `kernlistor/<kategori>.csv` (kolumner: rang, id, ar, plats, titel, kategori, varldsdel, epok, poang, delpoäng k1–k4, n_wikipedia_sprak, ytor, i_lektion, n_sources, person, krig, och kolumnerna ra10/25/50 (1 = ingår) och bal10/25/50 (placering i den balanserade listan, 0 = ingår inte)), `kernlistor/ALLA.csv` (alla kategorier), `kernlistor/krig-enheter.csv`. `rang` är rangen i hela kategorin enligt rå poäng; en rad kan ingå i `bal` utan att ingå i `ra`.

**Krig och konflikter** (661 händelser):

1. Andra världskriget (1939, Europa), poäng 9
2. Koreakriget (1950, Asien), poäng 11
3. Första världskriget (1914, Europa), poäng 10
4. Amerikanska inbördeskriget (1861, Amerika), poäng 10
5. Amerikanska frihetskriget (1775, Amerika), poäng 4
6. Terrorattackerna den 11 september (2001, Amerika), poäng 9
7. Napoleonkrigen (1803, Europa), poäng 9
8. Folkmordet i Rwanda (1994, Afrika), poäng 9
9. Första opiumkriget (1839, Asien), poäng 9
10. Korstågen (1095, Europa), poäng 8

**Civilisationer och riken** (908 händelser):

1. Mohenjo-daro, en av Induskulturens storstäder (2500 f.Kr., Asien), poäng 12
2. Osmanska riket (1299, Europa), poäng 11
3. Kubakrisen (1962, Amerika), poäng 11
4. Konstantinopels fall (1453, Europa), poäng 11
5. Stora Zimbabwe, en stad av sten (1201, Afrika), poäng 11
6. Bastiljen stormas (1789, Europa), poäng 11
7. Waitangifördraget (1840, Oceanien), poäng 11
8. Caral, en av Amerikas äldsta städer (2600 f.Kr., Amerika), poäng 11
9. Kleopatra (69 f.Kr., Afrika), poäng 10
10. Första flottan når Sydney (1788, Oceanien), poäng 10

**Kultur och arkitektur** (772 händelser):

1. Cheopspyramiden byggs (2600 f.Kr., Afrika), poäng 12
2. Rapa Nui och moai-statyerna (1250, Oceanien), poäng 11
3. Lapitakulturen dyker upp i Bismarckarkipelagen (1600 f.Kr., Oceanien), poäng 10
4. Skriften uppstår: kilskrift i Uruk (3300 f.Kr., Asien), poäng 9
5. Machu Picchu byggs (1450, Amerika), poäng 8
6. Göbekli Tepe (9500 f.Kr., Asien), poäng 8
7. Hagia Sofia byggs (532, Europa), poäng 7
8. Harvard grundas (1636, Amerika), poäng 6
9. Rembrandt målar Nattvakten (1642, Europa), poäng 6
10. Indusskriften (2800 f.Kr., Asien), poäng 6

**Vetenskap och uppfinningar** (333 händelser):

1. Gutenbergs tryckpress (1440, Europa), poäng 12
2. Webben uppfinns (1989, Europa), poäng 10
3. Darwins Om arternas uppkomst (1859, Europa), poäng 10
4. Kopernikus: jorden kretsar kring solen (1543, Europa), poäng 9
5. Al-Qarawiyyin grundas i Fès (857, Afrika), poäng 7
6. Visdomens hus i Bagdad (754, Asien), poäng 7
7. Bröderna Wright flyger (1903, Amerika), poäng 7
8. Eratosthenes räknar ut jordens omkrets (240 f.Kr., Afrika), poäng 5
9. Bell får patent på telefonen (1876, Amerika), poäng 5
10. Syrian Protestant College öppnar i Beirut (1866, Asien), poäng 4

**Ekonomi och handel** (304 händelser):

1. Den transatlantiska slavhandeln (1519, Afrika), poäng 10
2. Zhang Qians resa öppnar Sidenvägen (138 f.Kr., Asien), poäng 9
3. Börskraschen på Wall Street (1929, Amerika), poäng 8
4. Storbritannien förbjuder slavhandeln (1807, Europa), poäng 8
5. Euron införs (1999, Europa), poäng 6
6. Panamakanalen öppnas (1914, Amerika), poäng 6
7. Ostindiska kompaniet VOC grundas (1602, Europa), poäng 6
8. Handelsstaden Kilwa bygger palats och kupolmoské (1300, Afrika), poäng 6
9. Lydierna präglar några av världens första mynt (700 f.Kr., Asien), poäng 6
10. Nintendo grundas (1889, Asien), poäng 5

**Religion** (298 händelser):

1. Angkor Wat byggs (1113, Asien), poäng 13
2. Luthers 95 teser (1517, Europa), poäng 12
3. Konfucius lever (551 f.Kr., Asien), poäng 10
4. Guru Nanak grundar sikhismen (1469, Asien), poäng 9
5. Kung Ezana gör Aksum kristet (320, Afrika), poäng 8
6. Usman dan Fodio grundar Sokotokalifatet (1804, Afrika), poäng 7
7. Harald Blåtand reser den stora Jellingestenen (965, Europa), poäng 7
8. Mansa Musa i Kairo (1324, Afrika), poäng 7
9. Asokas inskrifter (268 f.Kr., Asien), poäng 7
10. Påve Franciskus (1936, Europa), poäng 5

**Människans ursprung** (167 händelser):

1. Jordbruket börjar i Bördiga halvmånen (10000 f.Kr., Asien), poäng 13
2. Jordbruk i Nya Guineas högland (7000 f.Kr., Oceanien), poäng 7
3. Saqqaqkulturen på Grönland (2500 f.Kr., Amerika), poäng 7
4. Bönderna i Mehrgarh (5200 f.Kr., Asien), poäng 6
5. Boplatsen Monte Verde i Chile (12500 f.Kr., Amerika), poäng 5
6. Ötzi dör i Alperna (3359 f.Kr., Europa), poäng 4
7. Dorsetkulturen i Nordamerikas Arktis (500 f.Kr., Amerika), poäng 4
8. Loschbourmannen (6000 f.Kr., Europa), poäng 4
9. Stenbyn Skara Brae (3180 f.Kr., Europa), poäng 3
10. Skeletten i sjön Roopkund (800, Asien), poäng 3

**Natur och djur** (165 händelser):

1. Yellowstone blir nationalpark (1872, Amerika), poäng 5
2. Moafåglarna och moaörnen dör ut (1300, Oceanien), poäng 5
3. Aralsjön börjar krympa (1960, Asien), poäng 4
4. Wangari Maathai (1940, Afrika), poäng 4
5. De tre ravinernas damm byggs (1994, Asien), poäng 4
6. Den sista kända pungvargen dör (1936, Oceanien), poäng 3
7. Ramsarkonventionen om våtmarker (1971, Asien), poäng 3
8. Albert-nationalparken, Kongos första nationalpark, bildas (1925, Afrika), poäng 3
9. CITES: avtalet mot handel med hotade arter (1973, Amerika), poäng 3
10. De två sista säkra garfåglarna dödas (1844, Europa), poäng 2

**Hälsa och epidemier** (150 händelser):

1. Spanska sjukan (1918, Amerika), poäng 10
2. Covid-19-pandemin (2019, Asien), poäng 8
3. Röda korset grundas i Genève (1863, Europa), poäng 6
4. Smittkopporna utrotas (1977, Afrika), poäng 6
5. Digerdöden (1346, Europa), poäng 6
6. Haffkine prövar ett vaccin mot pest (1897, Asien), poäng 5
7. Penicillinet upptäcks (1928, Europa), poäng 5
8. Ebolaepidemin i Västafrika (2013, Afrika), poäng 3
9. Justinianska pesten når Egypten (541, Asien), poäng 3
10. Finlay: en mygga sprider gula febern (1881, Amerika), poäng 2

**Katastrofer** (148 händelser):

1. Tjernobylkatastrofen (1986, Europa), poäng 9
2. Tsunamin i Indiska oceanen (2004, Asien), poäng 7
3. Jordbävningen i Valdivia, den kraftigaste som har mätts (1960, Amerika), poäng 6
4. Regalskeppet Vasa sjunker (1628, Europa), poäng 6
5. Vesuvius begraver Pompeji (79, Europa), poäng 6
6. Titanic sjunker (1912, Amerika), poäng 5
7. Jordbävningen i Haiti (2010, Amerika), poäng 4
8. Jordbävningen i Shaanxi (1556, Asien), poäng 4
9. Skeppet Batavia förliser vid Houtman Abrolhos (1629, Oceanien), poäng 4
10. Jätteutbrottet i Samalas på Lombok (1257, Asien), poäng 4

**Upptäcktsresor** (131 händelser):

1. Nordbor i Amerika: L'Anse aux Meadows (1021, Amerika), poäng 11
2. Polynesier når Hawaii (940, Oceanien), poäng 9
3. Polynesier bosätter sig på Aotearoa (Nya Zeeland) (1250, Oceanien), poäng 9
4. Den första seglingen jorden runt (1519, Europa), poäng 5
5. Queirós på Espiritu Santo (1606, Oceanien), poäng 4
6. James Cook (1728, Europa), poäng 3
7. Livingstone vid Mosi-oa-Tunya (1855, Afrika), poäng 3
8. Lewis och Clarks expedition (1804, Amerika), poäng 3
9. Tutankhamons grav hittas (1922, Afrika), poäng 3
10. Lapitafolket når Samoa (1000 f.Kr., Oceanien), poäng 3

**Sport** (122 händelser):

1. Fotbolls-VM i Sydafrika (2010, Afrika), poäng 7
2. Olympiska sommarspelen i Rio de Janeiro (2016, Amerika), poäng 6
3. De första moderna olympiska spelen (1896, Europa), poäng 6
4. Det första fotbolls-VM (1930, Amerika), poäng 6
5. De antika olympiska spelen (776 f.Kr., Europa), poäng 6
6. Fotbolls-VM 2002 hålls i Sydkorea och Japan (2002, Asien), poäng 5
7. Olympiska spelen i Melbourne (1956, Oceanien), poäng 5
8. Olympiska spelen i Antwerpen (1920, Europa), poäng 4
9. Mesoamerikas äldsta kända bollplan (1400 f.Kr., Amerika), poäng 2
10. Polospelare målas i en prinsgrav (706, Asien), poäng 1

**Rymden** (112 händelser):

1. Sputnik 1, första satelliten (1957, Asien), poäng 13
2. Apollo 11 landar på månen (1969, Amerika), poäng 11
3. Jurij Gagarin blir första människan i rymden (1961, Europa), poäng 7
4. Neptunus hittas där den räknats fram (1846, Europa), poäng 4
5. Jurij Gagarin (1934, Asien), poäng 4
6. Piazzi upptäcker Ceres (1801, Europa), poäng 4
7. Tunguskaexplosionen (1908, Asien), poäng 4
8. Meteoren över Tjeljabinsk (2013, Asien), poäng 4
9. Explorer 1, USA:s första satellit (1958, Amerika), poäng 4
10. Asaph Hall upptäcker Mars två månar (1877, Amerika), poäng 3

**Klimat** (80 händelser):

1. Parisavtalet om klimatet (2015, Europa), poäng 9
2. Massblekning av koraller på Stora barriärrevet (2016, Oceanien), poäng 5
3. Kyotoprotokollet antas (1997, Asien), poäng 4
4. Tasmanien blir en ö (12000 f.Kr., Oceanien), poäng 3
5. Cahokia överges när översvämningarna är tillbaka (1350, Amerika), poäng 3
6. Tambora och året utan sommar (1815, Asien), poäng 3
7. Dust Bowl: torka och dammstormar på prärien (1930, Amerika), poäng 2
8. Doggerland dränks (8000 f.Kr., Europa), poäng 2
9. Den stora svälten i Europa (1315, Europa), poäng 2
10. Torkan i Shaanxi 1627 (1627, Asien), poäng 2

**Barn och familjeliv** (14 händelser):

1. LEGO börjar i en snickarverkstad i Billund (1932, Europa), poäng 2
2. Det allmänna barnbidraget införs (1948, Europa), poäng 2
3. Föräldraförsäkringen införs (1974, Europa), poäng 2
4. Montessori öppnar Barnens hus (1907, Europa), poäng 1
5. Sverige förbjuder barnaga (1979, Europa), poäng 0
6. Barnarbetet i fabrikerna begränsas (1833, Europa), poäng 0
7. FN antar barnkonventionen (1989, Amerika), poäng 0
8. Sverige beslutar om folkskola (1842, Europa), poäng 0
9. Fröbel öppnar sin kindergarten (1840, Europa), poäng 0
10. UNICEF grundas (1946, Amerika), poäng 0

## 8. Skevheter och fel jag hittade i måttet (rangordnade)

1. **Över hälften av händelserna saknar mått.** 57 % får 0 poäng. Måttstocken kan inte säga att dessa är oviktiga, bara att inget yttre mått pekar ut dem.
2. **Wikipedia-måttet täcker 35 % av händelserna och ojämnt per kategori:** krig 67 %, civilisationer 36 %, hälsa 11 %, barn 7 %, vetenskap 24 %, ekonomi 23 %. Att fylla på `wikidata` vore den billigaste förbättringen av måttet.
3. **Personer blandas med händelser.** 148 händelser är `kind: person`; de har fler Wikipedia-språk än händelser av samma storlek. I kultur är 21 av rå topp 50 personer, i religion 7 av topp 25, i upptäckter 6 av topp 25. Personer bör rangordnas för sig. Dessutom delar 20 Wikidata-nummer 40 händelser (till exempel `konfucius` och `person-konfucius`, `sokrates` och `person-sokrates`, `kleopatra` och `person-kleopatra-vii`), som då räknas dubbelt i en kärna (UPPMÄTT).
4. **Hawaii räknas som Oceanien** i `region()`; Pearl Harbor ger därför krig-kärnan "Oceanien 10 %" i rå topp 10. Indelningen är grov (Amerika en världsdel, Mellanöstern i Asien).
5. **Två "viktigt"-markeringar på sajten som motsäger varandra:** 82 av 123 `significance`-händelser saknar `major`/`top` (bland dem Perserkrigen, Alexanders fälttåg, Konfucius, Kleopatra, Hammurabis lagar, Demokratin i Aten), och 120 av 276 markerade med mått ligger under medianen i Wikipedia-språk.
6. **Luckor åt andra hållet:** 152 händelser ligger i översta 10 % av sin kategori i Wikipedia-språk; 68 av dem har varken `major`, `significance` eller någon kuraterad yta (bland dem Ötzi, Konfucius-, Aristoteles-, Caesar- och Platon-personhändelserna, Sjuårskriget, Londons stora brand, Slaget vid Trafalgar). Lista: `matt_siffror.json` → `validitet.p90_wp_utan_markering_eller_yta`.
6b. **Kategorigränserna ärvs.** Rangordningen sker inom kategorin, så oklara kategorier ger konstiga kärnor (SETT i topp 10): Kubakrisen och Bastiljen står i civilisationer, Harvard grundas i kultur, Nintendo i ekonomi, Konfucius och Påve Franciskus i religion, Syrian Protestant College i vetenskap. Kärnlistorna är mekaniska och visar främst var måttet och datan inte håller, inte vad som är viktigast.
7. **K4 är cirkulärt.** Händelser som redaktionen redan lyft (i turer och lektioner) får poäng för det. Det gör kärnan trögrörlig och bekräftar tidigare val. Vikten är därför max 3 av 14.
8. **Lgr22 räknades inte på nytt.** Enda belägget är den godkända listan 2026-11-09. Lgr22 anger teman, så en händelsekärna kan aldrig "avgöras" av läroplanen, bara stödjas.

## 9. Riken (742 grupper, 849 polities; UPPMÄTT, `matt_riken.json`)

Riken saknar `wikidata` på gruppnivå (0 av 742), så K2 kan inte räknas utan en ny koppling (ej provat). Det som går att mäta: varaktighet (median 134 år; 308 av 742 varade under 100 år; 77 över 500 år, 21 över 1 000), 567 har faktatext, 195 har en modern stat, 674 har bara en polity. Världsdel efter första huvudstad: Asien 312, okänd (ingen huvudstad) 132, Europa 124, Afrika 112, Amerika 47, Oceanien 15. Efter startepok: Före 500 f.Kr. 60, 500 f.Kr.–499 125, 500–1499 257, 1500–1799 77, 1800–1945 92, Efter 1945 131. Slutsats: en riksmåttstock bör vara varaktighet, antal polities, faktatext och Wikipedia-språk för kapitalet (`capitals[].wikidata` finns på 610 av 742 grupper, UPPMÄTT); förslaget prövas inte här.

## 10. Ej provat

- Wikidata för 100 av 1 595 unika Q-nummer (429 Too Many Requests efter över 20 minuters väntan; skriptet `01_hamta_wikidata.py` återupptar där det slutade).
- Händelser utan fältet `wikidata` (2 750): ingen sökning på namn gjordes (osäker träff, skulle bli GISSAT).
- Lgr22 hämtades inte på nytt; Skolverkets sida ligger utanför tillåtet nät.
- Sidvisningar (Wikimedia pageviews) och inkommande länkar: utanför tillåtet nät.
- Utländska läroplaner och IB: ej provat.
- Granskning av kärnlistorna av `historiker`, `geograf`, `antropolog`: ej gjord här (min roll är måttstocken). Listorna är mekaniska och **ska inte användas innan de granskats**.
- Webbläsare, bildväggar och globen före/efter: ingen webbläsare i min roll.
- Riken, bildlager och textmängd som ämne: bara räknade siffror, ingen rangordning.

## 11. Vad som skulle behöva tas bort om förslaget införs

Förslaget (en beräknad kärna per kategori ur K1–K4) lägger till en sak. Den ersätter: (1) de 501 handsatta `major`-markeringarna (och verktyget `tools/major_balans.py` med rapporten `docs/granskningar/2026-12-21-faktabalans/major-per-varldsdel.md`), och (2) fältet `significance` samt listan i `docs/granskningar/2026-11-09-oversikt-urval.*` (K1 läser den en gång; fältet i datan kan tas bort). Se `tar_bort_tva` i JSON.
