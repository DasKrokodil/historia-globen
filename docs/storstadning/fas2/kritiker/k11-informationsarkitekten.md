# k11 Informationsarkitekten: menyer, namn och hierarki (Storstädningen #4572, fas 2)

**Datum:** 2026-12-26. **Underlag:** ren kopia av `main` (0aeb1e00), fas 0 och fas 1. **Inget är ändrat, inget byggt, inga issues skapade.** Rörelse och bildfrekvens bedöms inte här. Jag hade ingen webbläsare; alla bilder är fas 0:s mobilbilder. Beteckningar: **UPPMÄTT** = siffra ur data, kod eller logg. **SETT** = bild eller kod. **GISSAT** = bedömning utan mätning.

## Helhetsutslag

Hittar man det man söker? Idag mest av en slump. Sidan har sex sätt att välja vad man ser (111 val, 169 ingångar) och menyn är ordnad efter funktion (Visa, Om, Dela) i stället för mål. Bara gruppen Karta känns igen av alla tre besökartyper. Huvudfrågan: ja, ett tema i taget kan ersätta 22 lager, 8 förval, 22 teman, 15 kategorier och 33 turer som val, med tre villkor. (1) Temana måste byggas på kategorierna (15 blir 8) för att täcka alla 4 366 händelser (idag 20,8 %). (2) Hemvyn Samtidigt måste finnas kvar som förstaval, eftersom 69 av 106 Visste du?-kort korsar teman och flaggskeppet mammut-pyramid ligger i två. (3) Tid och plats förblir egna axlar (Tid och Sök), och en tur får lägga ett enda underlägg. Förslag: fem toppnivåer (Teman, Tid, Sök, Lär, Hjälp och inställningar), 2 tryck till ett tema i stället för 4 till 7, medeldjup för åtta uppgifter 3,88 mot 2,5 tryck. Kostnad: Bara kartan, Behåll mina lager och fri blandning av lager försvinner, 8 teman behöver 8 former, fyra av dem har ingen tur, och Gammal karta blir svårare att hitta. Förstavalen är gissade, ingen riktig besökare har provat något.

## Huvudfrågan: kan "ett tema i taget" ersätta 22 lager, 8 förval, 22 teman och 33 turer?

**Ja som val, nej som enda axel, och bara om temana byggs om.** Ersätter gör det fyra av de sex sätt att välja som finns (Lager, Förval, Kategori, Tema) och sammanför Turer och Sök-flikar med temat. Det klarar inte tid och plats, som förblir egna axlar (Tid och Sök). Tre villkor:

1. **Temana måste täcka allt.** De 22 temana innehåller 906 av 4 366 händelser (**20,8 %**, UPPMÄTT; Krig 10 %, Hälsa 7 %, Sport 5 %, Barn 0 %). Kategorin är den enda totala indelningen (en per händelse). Åtta teman av de 15 kategorierna ger 100 %. De gamla temana blir urval inuti.
2. **Hemvyn Samtidigt måste finnas kvar som förstaval.** 69 av 106 Visste du?-kort (65 %, UPPMÄTT) har händelser från minst två av de åtta temana, och flaggskeppskortet mammut-pyramid ligger i två (natur och kultur). Utan en hemvy som blandar teman förlorar sidan sin idé. Varje tema behöver en rad "Samtidigt i andra teman".
3. **En tur får lägga ett enda underlägg.** 29 av 33 turer använder bara lager som hör till sitt eget tema (UPPMÄTT ur de 312 stegen); fyra (Första och Andra världskriget, Indiska oceanens handel, Över Stilla havet) behöver riken under. Det är undantaget som håller liv i regeln.

**Vad förloras (kostnad, ärligt):** Bara kartan (förvalet), Behåll mina lager, fri blandning av lager (till exempel religioner och krigsområden och riken samtidigt, som förvalet Makt och gränser ger i dag), möjligheten att lägga bildlager över varandra, och kameamedaljen för Personer om Personer och Kvinnors historia blir filter i Sök. Gammal karta blir svårare att hitta (3 tryck i dag, 3 efter, men flyttad). Fyra av åtta teman (Tro, Jorden, Idéer, Uppfinningar) har ingen tur. Två av åtta (Idéer, Uppfinningar) har i dag inget kartlager som form, så "temat som egen form" kräver ny gestaltning (GISSAT, ur lagerlistan).

### Mappning gammalt till nytt (fullständig tabell i `bevis/k11-mappning-gammalt-nytt.json`, kontrollerad mot data/)

| Nytt | Händelser | Lager | Förval | Kategorier | Teman | Turer |
|---|---|---|---|---|---|---|
| **Samtidigt (hemvyn, inget tema valt)** | alla | events, funfacts | samtidigt, oversikt, standard | – | – | 7 |
| **Makt och riken** | 908 | areas, borders | makt | civilisationer | politisk-historia | 12 |
| **Krig och fred** | 661 | wars | – | krig | forintelsen, krigare-och-vapen | 4 |
| **Tro och berättelser** | 298 | religions | – | religion | mytologi, seder-och-ritualer | 0 |
| **Handel, resor och upptäckter** | 435 | routes, discovery, ortelius-1570 | resor | ekonomi, upptackter | transport-kommunikation | 4 |
| **Människan: ursprung, vardag och lek** | 303 | spread | spridning | manniskan, sport, barn | mat, spel, manniskoarter | 2 |
| **Jorden och himlen** | 506 | orbits, nattljus, istidens-kust, odlad-mark, klimatzoner, skog-forr, biome6000, terrang, terrang-i-dag, skog-i-dag, skog | – | natur, klimat, katastrofer, rymden | himlen, miljo | 0 |
| **Idéer, konst och språk** | 772 | – | – | kultur | sprak-skrift, litteratur, bildkonst, byggnadsverk, utbildning, filosofi, musik, scenkonst-och-film | 0 |
| **Uppfinningar och hälsa** | 483 | – | framsteg | vetenskap, halsa | teknik | 0 |

Övrigt: Sök-flikarna (11) blir träffgrupper i en Sök-ruta. Personer och Kvinnors historia blir filter i Sök. Moments (Ögonblick) blir en knapp på händelsekortet. Glob och Platt karta blir en ikon på kartan, Jämför två tider går under Tid. Lär tar de fyra Källkritik-turerna och de 21 lektionerna. Försvinner som val: förvalet Bara kartan, Behåll mina lager.

## Informationsträd (högst fem toppnivåer)

```
Hem = hemvyn Samtidigt (alltid ett tryck bort, samma år): Visste du?-kort, listan Samtidigt, tur Mammuten och pyramiden
1 Teman   (ett i taget, 8 + hemvyn, ett rutnät 3 x 3 på mobil)
          Makt och riken | Krig och fred | Tro och berättelser | Handel, resor och upptäckter
          Människan: ursprung, vardag och lek | Jorden och himlen | Idéer, konst och språk | Uppfinningar och hälsa
          Inuti varje tema: kartan med temats form, kort (bilden först), Berättelser (turer, om det finns), Kartskikt (Jorden, Handel),
          en rad Samtidigt i andra teman, och en diskret Källor-knapp på varje kort
2 Tid     (reglaget som i dag): årtal, spela, hoppa, intervall, Jämför två tider
3 Sök     (en ruta, träffar grupperade: Händelser, Platser, Riken, Krig, Teman; filter Personer och Kvinnor)
4 Lär     (Lektioner efter årskurs, Quiz, Dagens fråga, Samtidighetsjakten, Källkritik, lärarens verktyg)
5 Hjälp och inställningar   (Kom igång, Så använder du globen, Inställningar: Rörelse och Stor text överst, Språk,
          Källor och metod, Om projektet, Om dina uppgifter, Dela, Skicka förslag, Kaffe)
```

**Hur man väljer, byter och hittar hem:** på mobil fyra knappar vid start (Teman, Sök, Lär, Hjälp och inställningar) plus tidsreglaget, alltså inte fler än i dag men med ett val i stället för sex. Teman öppnar ett rutnät med nio kort. Valt tema syns som ett chip "Tema: Krig och fred ×" där ett tryck byter tema (öppnar rutnätet) och krysset går hem, till hemvyn på samma år som man stod på. Temat flyttar inte tiden av sig själv (i dag hoppar Teknik och medicin tyst till 7051 f.Kr.); en knapp "Börja vid första händelsen" finns redan i temakortet. Alla lägen (jämför, lektion, plats) lämnas med samma kryss och Esc.

**Namnprinciper:** ett ord per sak. *Tema* ersätter Lager, Förval och Kategori. *Sök* ersätter Följ. *Tur* behålls, *Uppdrag* för spel och uppgiftsturer, så att *Resa* bara betyder linjerna i Handel. *Samtidigt* betyder bara hemvyn och listan. *Källor* är ordet på alla källdörrar. *Riken* för det som styrde då, *Platser* för dagens länder.

## Kortsortering i huvudet, tre besökartyper (GISSAT)

Ingen riktig besökare har provat; underlaget är etiketterna i `data/ui/sv.json` och menyträdet. **Alla tre typer sorterar efter mål eller ämne, ingen efter mekanism.**

- **Elev 11 till 13 år (mobil, via skolan):** *Spela och testa* (Quiz, Dagens fråga, Samtidighetsjakten, Visste du?), *Det vi läser i skolan* (Krig, Förintelsen, Vikingatiden, Religioner, Myter, Riken), *Röra sig i tiden* (Spela, Hoppa till år, Samtidigt), *Kartor* (Glob, Platt karta, Gammal karta). Orden Lager, Förval, Anpassad, Följ och Kategori hamnar i "vet inte".
- **Nyfiken vuxen eller tonåring (mobil):** *Utforska* (Teman, Turer, Visste du?, Samtidigt), *Hitta* (Sök, Hoppa till år, plats), *Hur kartan ser ut* (Glob, Platt, Gammal karta, Lager), *Om sidan* (Om projektet, Källor, Dela, Förslag, Kaffe, Integritet), *Verktyg och hjälp* (Kom igång, Hjälp, Inställningar). Sök hamnar bredvid lupp-ikonen som inte finns i toppraden, och Inställningar hamnar under Hjälp, inte under Om.
- **Lärare (dator, projektor):** *Undervisa* (För lärare, Lektioner, Quiz, Jakt, Dagens fråga, Presentation, Utskrift, Metern), *Innehåll per ämne och period* (Krig, Förintelsen, Religion, Turer, Teman), *Källor och tillförlitlighet* (Källor, Hur vet vi det här?, Källkritik-turerna, Om dina uppgifter), *Tekniskt* (Språk, Inställningar, Dela). Läraren sorterar mest likt dagens träd, eftersom För lärare är byggt för henne.

Resultat: av dagens fem menygrupper känns bara **Karta** igen av alla tre typer. Visa känns igen av ingen (den rymmer de tre sätten att välja innehåll). Hjälp, Om och Dela stämmer delvis (Kom igång, Hjälp, Källor, Dela), men Inställningar, Quiz och Sök ligger på fel ställe för två av tre typer.

### Förstaval för åtta uppgifter (22 celler)

| Uppgift | Elev | Vuxen | Lärare | Idag första väg | Förslag |
|---|---|---|---|---|---|
| 1 Se krig på kartan | ✔ / ✔ | ? / ✔ | ✔ / ✔ | Turer (toppraden) eller Meny > Visa > Lager/Sök | Teman > Krig och fred |
| 2 Se religioner | ? / ✔ | ? / ✔ | ✘ / ✔ | Meny > Visa > Lager > Fler val > Makt, tro och gränser > Religioner (6 tryck) eller Sök > flik Religioner (4) | Teman > Tro och berättelser |
| 3 Hitta quiz eller spel | ✘ / ? | ✘ / ? | ✔ / ✔ | Meny > Hjälp > För lärare > Quiz (4 tryck) | Lär > Quiz (etiketten Lär är osäker för elev och vuxen och måste provas) |
| 4 Lugn rörelse eller större text | ✘ / ? | ✘ / ✔ | ? / ✔ | Meny > Om > Inställningar (3 tryck) | Hjälp och inställningar > Inställningar |
| 5 Starta en lektion och skriva ut bladen | - / - | - / - | ✔ / ✔ | Meny > Hjälp > För lärare > Starta som lektion > Skriv ut i bandet | Lär > Lektioner > Starta > Skriv ut |
| 6 Hitta Sverige (en plats) | ? / ✔ | ? / ✔ | ? / ✔ | Meny > Visa > Sök > skriv, eller flik Länder och landskap (5 till 7 tryck) | Sök (toppnivå) > skriv |
| 7 Platt karta eller Gammal karta | ✔ / ✔ | ✔ / ? | ✔ / ✔ | Meny > Karta > Platt karta eller Gammal karta (3 tryck) | Glob/Platt som ikon på kartan; Gammal karta under Teman > Handel, resor och upptäckter (en regression för den som söker Gammal karta; Sök hittar den) |
| 8 Se var uppgiften kommer ifrån | ? / ✔ | ? / ✔ | ✔ / ✔ | Händelsekort > Källor och osäkerhet (3 tryck från start), eller Meny > Om > Källor (3) | Diskret Källor-knapp på varje kort (ett tryck) |

Idag / förslag i varje cell. ✔ troligen rätt, ? osäker, ✘ troligen fel, - gäller inte. Summa idag: ✔ 8, ? 9, ✘ 5 av 22. Förslag: ✔ 18, ? 4, ✘ 0. **GISSAT**: gjort av en läsare, ersätt med fem-sekunderstest på sex till åtta personer per typ. Etiketten Lär är den osäkraste i förslaget.

## Djup för åtta uppgifter (tryck, mobil, första besök)

| Uppgift | Idag | Förslag | Art idag |
|---|---|---|---|
| 1 Se krig | 4 | 2 | UPPMÄTT (fas 0 m3 uppgift 4, förval Makt och gränser); enskilt lager 7 (UPPMÄTT), Sök-flik Krig 4 (SETT, fas 0 a4) |
| 2 Se religioner | 4 | 2 | SETT (fas 0 a4 pan-sok-flik-religioner: mobil 4); via Lager 6 (fas 0 a2) och 7 för listan |
| 3 Hitta quiz | 4 | 2 | SETT (fas 0 a1 a1-larare-quiz: mobil 4) |
| 4 Lugn rörelse eller större text | 3 | 2 | SETT (fas 0 a1 a1-meny-installningar: mobil 3) |
| 5 Lektion och utskrift | 5 | 4 | SETT: Meny, Hjälp, För lärare, Starta som lektion, Skriv ut i bandet (fas 0 a1-larare-lektioner mobil 4 + bandets knapp); inte mätt i körning |
| 6 Hitta Sverige | 5 | 3 | SETT: Meny, Visa, Sök, skriv, träff (fas 0 m3 uppgift 1 mätte 6 till resultatet för Hastings med skrivning) |
| 7 Gammal karta | 3 | 3 | UPPMÄTT (fas 0 a1 och a2: Meny, Karta, Gammal karta) |
| 8 Källan till en händelse | 3 | 2 | SETT (fas 0 a4 pan-hk-om-uppgifterna: mobil 3) |

Medel: 3,88 tryck idag mot 2,5 i förslaget. Förslagets tryck är räknade på trädet, inte mätta i körning (GISSAT/SETT). Gammal karta vinner inget; Platt karta går från 3 tryck till 1.

## Namn som är otydliga eller dubbla

| Ord | Betyder idag | Underlag |
|---|---|---|
| Samtidigt | knapp (listan), panelens titel, turgrupp (14 turer), jakt, quiz, kortets relation | k11-mat-namn.txt |
| Händelser | knapp (markörer av/på), lager, Sök-flik, panel, klunglista, temakort, platskort (18 etiketter) | k11-mat-namn.txt |
| Resa, Resor, Upptäcktsresor | Linjer, Sök-flik, turgrupp med uppgifter, spelet Tidsresenären, teckenförklaring, lagret och kategorin Upptäcktsresor, Gammal karta (20 etiketter) | k11-mat-namn.txt |
| Lager, Förval, Kategori, Tema, Följ, Anpassad | interna ord; Förval står bara i statuschipet och texter, aldrig där man väljer | k11-lager-forval-mobil.png |
| Källor | tio namn på samma ingång (32 etiketter) | k11-mat-namn.txt |
| Rike, Stat, Stater och områden, Försvunna länder, Länder och landskap | samma färgade ytor, sex namn (22 etiketter) | k11-mat-namn.txt |
| Hoppa, Tillbaka, Lämna, Avsluta | tolv lägen, tolv utgångsetiketter (34 etiketter) | k11-utgangsord.txt |
| Mer | stillastående namn på Meny i 10 strängar i fem språk | k11-mat-mer.txt |
| Sök och Följ | samma funktion, två ord | fynd k11-005 |

## Fynd, rangordnade (1 värst, 5 smärre)

### k11-001 (allvar 1, UPPMÄTT): Sex mekanismer för "vad ska jag se": 111 val och 169 ingångar, ingen ägare

**Område:** Hela menyträdet (Lager, Förval, Kategorier, Teman, Turer, Sök)

Besökaren kan välja vad som visas på sex olika sätt: 22 kartlager, 8 förval, 15 kategorier, 22 teman, 33 turer och 11 Sök-flikar. Det är 111 val. Kategorierna finns i två paneler (Lager och Samtidigt), temana både i Meny > Visa > Teman och som träff i Sök, och 21 lektioner står både i Turer och i För lärare: 169 ingångar. Samma ämne har många ingångar med olika resultat. Resor och handel: lagret Linjer, förvalet Linjer och resor, Sök-flikarna Resor och Linjer, turgruppen Resor genom tiden, kategorin Upptäcktsresor, lagret Upptäcktsresor, knappen Gammal karta och temat Transport och kommunikation. Religion: lagret Religioner (33 rader), Sök-fliken Religioner, kategorin Religion, två teman, förvalet Makt och gränser. Valen ligger ovanpå varandra i stället för att ersätta varandra: att välja temat Teknik och medicin hoppar tyst till 7051 f.Kr., slår på lager och ger chipet "Förval ändrat" (fas 0 m3 uppgift 5). Bandet Just nu finns för att förklara det samlade läget. Ingen mekanism är den man ska börja med.

**Förslag:** Ett enda val: Tema (8 teman plus hemvyn Samtidigt) som egen yta, med Sök vid sidan. Lager, Förval, Kategori och Följ försvinner som begrepp och mappas enligt k11-mappning-gammalt-nytt.json. Varje ämne får en ingång, och ett tema ersätter det förra i stället för att läggas ovanpå.

**Tar bort:** Lager-panelen med 22 rader, Behåll mina lager och förvalen (8); Kategorifiltren i två paneler (30 knappar) och Sök-flikarna (11)

**Bevis:** `f2/bevis/k11-mat-valmekanismer.txt`, `f2/bevis/k11-lager-forval-mobil.png`, `f2/bevis/k11-tema-just-nu-mobil.png`, `f2/bevis/k11-meny-visa-mobil.png`, `f2/bevis/k11-mappning-gammalt-nytt.json`

### k11-002 (allvar 1, UPPMÄTT): Dagens teman täcker bara 20,8 % av händelserna, så de kan inte vara det enda valet

**Område:** Teman och urvalet (huvudfrågan)

De 22 temana innehåller tillsammans 906 av 4 366 händelser (20,8 %). Krig 10,1 %, Hälsa 6,7 %, Katastrofer 6,8 %, Sport 4,9 %, Barn 0 % (0 av 14). Människoarter har 0 händelser (temat visar arter). Personer och Kvinnors historia delar 53 händelser. Om "ett tema i taget" ska ersätta Lager och Förval och bygger på dagens teman, hamnar 79 % av händelserna utanför alla val. Kategorin är däremot en total indelning: varje händelse har exakt en av 15 kategorier. Åtta teman som slår ihop de 15 kategorierna täcker alla 4 366 (Makt och riken 908, Idéer konst och språk 772, Krig och fred 661, Jorden och himlen 506, Uppfinningar och hälsa 483, Handel resor och upptäckter 435, Människan 303, Tro och berättelser 298).

**Förslag:** Bygg temana på kategorierna (15 blir 8) så att varje händelse hör till ett tema. De 22 gamla temana blir urval eller kapitel inuti (Förintelsen i Krig och fred, Litteratur och Musik i Idéer, Mytologi i Tro). Personer och Kvinnors historia blir filter i Sök, eftersom de skär tvärs över ämnena (beslut för DasKrokodil: kameamedaljen för Personer förloras eller flyttas).

**Tar bort:** 22 fristående teman som egen lista (blir kapitel i 8 teman); de 15 kategorifiltren som synligt val (färg och symbol på markören kvarstår)

**Bevis:** `f2/bevis/k11-mat-tackning.txt`, `f2/bevis/k11-mappning-gammalt-nytt.json`

### k11-003 (allvar 1, UPPMÄTT): Samtidigheten, produktens idé, korsar teman: 69 av 106 Visste du?-kort skulle inte rymmas i ett tema

**Område:** Huvudfrågan: ett tema i taget mot samtidighet

69 av 106 Visste du?-kort (65 %) har händelser från minst två av förslagets åtta teman, och bara 37 ligger helt inom ett. Flaggskeppskortet mammut-pyramid (Cheopspyramiden byggs medan de sista ullhårsmammutarna lever) blandar kultur och natur. Krig har 661 händelser men rör bara 3 kort. Ett tema i taget utan en bärande hemvy skulle därför ta bort det som gör sidan unik. I dag är tvärkortet och Samtidigt-listan redan hemvyn, men heter fem olika saker: Samtidigt (knapp), Samtidigt i världen (panelens titel och en turgrupp med 14 turer), Visste du? (kort, lager och förval), Quiz och Samtidighetsjakten (båda om samtidighet).

**Förslag:** Hemvyn Samtidigt är förstaval och det enda läget där teman blandas. Varje tema får en rad "Samtidigt i andra teman" (en rad, ett tryck) så att tvärjämförelsen inte försvinner när man går in i ett tema. Turen Mammuten och pyramiden ligger först i hemvyn (i dag sist av 33).

**Tar bort:** knappen Händelser (av/på) i toppraden (markörerna är temats form); förvalen Visste du?, Översikt och Alla händelser (blir hemvyn)

**Bevis:** `f2/bevis/k11-mat-funfacts.txt`, `f2/bevis/k11-mat-ff-per-tema.txt`, `f2/bevis/k11-mat-namn.txt`

### k11-004 (allvar 2, SETT): Menyn är sorterad efter slag av funktion, inte efter vad besökaren vill göra: Karta, Visa, Hjälp, Om, Dela

**Område:** Meny och dess grupper

Meny har fem grupper (Karta, Visa, Hjälp, Om, Dela) och 18 val. Karta är tydlig för Glob och Platt karta men rymmer också Jämför två tider (en tidsfunktion) och Gammal karta (samma tillstånd som lagret Upptäcktsresor i Lager > Historiskt perspektiv, två namn). Visa är ingen sak: den rymmer Lager, Teman och Sök, alltså de tre sätten att välja innehåll. Hjälp > Hjälp och Dela > Dela har samma namn som gruppen. Om är en soplåda: Om projektet, Källor, Inställningar, Om dina uppgifter och Dagens citat. Dela rymmer också Skicka förslag och Bjud på en kaffe. Kortsorteringen i huvudet (avsnittet Kortsortering i md-filen) ger att bara gruppen Karta känns igen av alla tre besökartyper. Allt i Meny ligger tre tryck in på mobil (Meny, grupp, val).

**Förslag:** Fem toppnivåer med namn efter mål i stället för slag: Teman, Tid, Sök, Lär, Hjälp och inställningar. Gruppen Visa upphör. Dela blir en ikon bredvid Just nu-raden, Skicka förslag och kaffe ligger sist i Hjälp och inställningar. Gammal karta flyttas till temat Handel, resor och upptäckter.

**Tar bort:** menygrupperna Visa och Dela; menygruppen Karta (Glob/Platt blir en ikon på kartan, Jämför två tider går under Tid)

**Bevis:** `f2/bevis/k11-meny-visa-mobil.png`, `f2/bevis/k11-forstaval-och-djup.json`, `f0/bevis/m1-mobil-start-m-meny-om.png`

### k11-005 (allvar 2, UPPMÄTT): Sök ligger tre nivåer ner, heter Sök men läget heter Följ, och består av elva flikar

**Område:** Sök

Sök är den enda ytan som når alla typer (händelser, riken, krig, religioner, resor, linjer, teman, platser) med ett namn, men ligger i Meny > Visa > Sök: 3 tryck, och 5 tryck till ett sökresultat (fas 0 m3 uppgift 8, uppmätt). Det finns ingen lupp i toppraden. Funktionen heter Sök i menyn men Följ i läget efteråt (Följer, Lämna Följ, Följ riket, Följ kriget, Följ en berättelse i Hjälp). Sök har 11 flikar (Alla, Länder och landskap, Händelser, Krig, Stater och områden, Försvunna länder, Religioner, Resor, Teman, Linjer, Nära en plats) men "Alla" grupperar redan träffarna med rubriker, så flikarna är en andra indelning av samma sak. 13 gamla textnycklar search.* (ett äldre, separat sökfält) finns kvar i fem språk (fynd 016). Sök på Rom ger Rumänien och Tysk-romerska riket före staden Rom.

**Förslag:** Sök som egen toppnivå, en ruta med träffar grupperade (Händelser, Platser, Riken, Krig, Teman). Inga flikar. Ordet Följ försvinner som begrepp: man öppnar ett kort, ett tema eller en plats, och lämnar med samma kryss som allt annat (fynd 009).

**Tar bort:** de 11 Sök-flikarna och sorteringsraden (relevans/kronologiskt/alfabetiskt); ordet Följ (Lämna Följ, Följer, Följ riket, Följ kriget i texterna)

**Bevis:** `f2/bevis/k11-sok-rom-mobil.png`, `f2/bevis/k11-meny-visa-mobil.png`, `f2/bevis/k11-mat-namn.txt`

### k11-006 (allvar 2, SETT): Quiz, Dagens fråga och Samtidighetsjakten ligger under För lärare; eleven hittar dem inte; spelet Tidsresenären och affischen har ingen ingång alls

**Område:** För lärare, Quiz, spel

Quiz, Dagens fråga och Samtidighetsjakten har bara en ingång: Meny > Hjälp > För lärare (4 tryck). Koden säger det själv (kommentar i index.html: "har bara den ingången"). Ingången är döpt för läraren men uppgifterna är elevens. I lektionsläget döljs menyerna. Hjälp-texterna för elever nämner inte Quiz. Tidsresenären ligger på en egen sida, spel.html, som bara finns på dev, och affischen affisch-a.html har ingen knapp i index.html (fas 0). I kortsorteringen i huvudet (avsnittet Kortsortering i md-filen) hittar läraren dessa, elev och vuxen gör det inte.

**Förslag:** Toppnivån Lär: Lektioner (efter årskurs), Quiz, Dagens fråga, Samtidighetsjakten, Källkritik (de fyra turerna) och lärarens verktyg (utskrift, presentation, metern). Etiketten Lär måste provas med elever.

**Tar bort:** menyvalet För lärare som sopkorg i Hjälp-gruppen; menyvalet Dagens citat (citatet visas i hemvyn i stället)

**Bevis:** `f2/bevis/k11-for-larare-mobil.png`, `f2/bevis/k11-forstaval-och-djup.json`

### k11-007 (allvar 2, UPPMÄTT): Källor, den heliga ingången, har tio namn och 32 etiketter

**Område:** Källor och uppgifternas ursprung

Källpolicyn kräver att en uppgift har sin källa inom ett tryck. Dörrarna heter: Källor (menyn), Om källorna (dialogens titel), Källor och osäkerhet · N källor (händelsekortet), Källor och karta (månvyn), Om kartan och källor (platskortet), Om bilden och källan, Om urvalet, Hur vet vi det här? (fyra frågor), Så läser du statusen, och internt Om uppgifterna. 32 etiketter i sv.json börjar med eller är bara Källor/Om källorna/Hur vet vi (se bevis). Den som söker källan till en händelse (3 tryck) och den som söker källregistret (Meny > Om > Källor, 3 tryck) möter olika saker med nästan samma namn.

**Förslag:** Ett ord, Källor, överallt, på en diskret knapp på varje kort (ett tryck) och en post i Hjälp och inställningar. Förklaringarna (Hur vet vi det här?, Så läser du statusen) hamnar bakom samma knapp.

**Tar bort:** ingenting läggs till, så inget behöver tas bort

**Bevis:** `f2/bevis/k11-mat-namn.txt`, `f2/bevis/k11-forstaval-och-djup.json`

### k11-008 (allvar 2, SETT): Ordförrådet är interna ord: Lager, Förval, Följ, Anpassad, Kategori, Tema

**Område:** Namn och etiketter

Panelen heter Lager men rubriken överst är "Välj vad kartan ska visa" och valen är förval, som aldrig heter Förval där man väljer dem: ordet står bara i statuschipet "Förval ändrat", i Hjälp och i Börja om-texten. Lager är en teknisk term (kartlager); 14 av 22 lager ingår i inget förval och ingen tur (fynd 013). Följ används för sex olika saker. Kategori och Tema är två överlappande ämnesindelningar (15 mot 22; fynd 002). Kortsortering i huvudet för elev, vuxen och lärare ger att alla tre ordnar efter ämne eller syfte (Spela och testa, Krig och Förintelsen, Källor och tillförlitlighet) och ingen efter mekanism.

**Förslag:** Ordlista i förslaget (md): Tema (ersätter Lager, Förval, Kategori), Tur (behåll, men "Resa" reserveras för en sak), Kort (Visste du?), Sök (ersätter Följ), Samtidigt (bara hemvyn och listan), Källor (alla dörrar). Slumpa ordet fram med fem-sekunderstest.

**Tar bort:** ingenting läggs till, så inget behöver tas bort

**Bevis:** `f2/bevis/k11-lager-forval-mobil.png`, `f2/bevis/k11-forstaval-och-djup.json`, `f2/bevis/k11-mat-namn.txt`

### k11-009 (allvar 2, UPPMÄTT): Det finns tolv lägen och tolv olika sätt att lämna dem, och inget "hem"

**Område:** Byta läge och hitta hem

Följ, jämförelse, lektion, resa/tur, skolläge (Tidsresenären), jakt, presentation, tidsintervall, platsens karta, regionvyn, månvyn och hoppa-tillbaka lämnas med var sin etikett: Lämna Följ, Lämna jämförelsen, Lämna lektionen, Lämna resan, Lämna skolläget, Avsluta jakten, Avsluta presentationsläge, Tillbaka till ett år, Stäng platsens karta, Tillbaka till globen, Tillbaka till jorden, Tillbaka till {år}. Totalt 34 avslutsetiketter i sv.json (13 börjar på Tillbaka, 8 på Lämna, 4 på Avbryt, 4 på Stäng, 3 på Avsluta). Bandet Just nu har minst fem slags chip (följ, förval, kategorier, tidsfönster, tema). Det finns Börja om från början, men den återställer allt i stället för att gå ett steg tillbaka.

**Förslag:** Ett hem: temachipet "Tema: X ×" som i ett tryck leder tillbaka till hemvyn på samma år, och Esc. Alla lägen använder samma kryss. Lägen som får vara kvar: tur, lektion, jämför, plats.

**Tar bort:** åtta av de tolv egna Lämna- och Avsluta-knapparna (Följ, jämförelse, jakt, resa, skolläge, presentation, region, månvy); chipen Förval och Kategorier i bandet Just nu

**Bevis:** `f2/bevis/k11-utgangsord.txt`, `f2/bevis/k11-tema-just-nu-mobil.png`

### k11-010 (allvar 2, UPPMÄTT): Samtidigt och Händelser betyder flera saker, och Händelser står på "av" vid start

**Område:** Toppraden

Toppradens pillerknapp har två halvor: Samtidigt (öppnar listan) och Händelser (slår markörerna av och på, står på "av" vid start). Ordet Händelser är etikett i 18 sammanhang: knappen, lagret, Sök-fliken, panelens titel, klunglistan, temakortet, platskortet och fler. Samtidigt förekommer i 12 etiketter och texter, och turgruppen Samtidigt i världen har exakt samma namn som panelen Samtidigt i världen (14 turer). Besökaren läser "Händelser: av" som att det inte finns några händelser.

**Förslag:** Samtidigt reserveras för hemvyn och listan. Markörerna är alltid på i ett tema; en egen Dölj-knapp behövs inte. Turgruppen får namn efter tid, till exempel Ett år, flera platser.

**Tar bort:** knappen Händelser (av/på) i toppraden; turgruppsrubriken Samtidigt i världen

**Bevis:** `f2/bevis/k11-mat-namn.txt`, `f2/bevis/k11-start-mobil.png`

### k11-011 (allvar 2, SETT): Inställningar, med Lugn rörelse och Stor text, ligger under Om tillsammans med Om projektet och Dagens citat

**Område:** Inställningar

Meny > Om > Inställningar (3 tryck) rymmer Lugn rörelse (tillgänglighet), Stor text, Humor, sju kryssrutor för när uppspelningen ska pausa, och Glöm mina inställningar. Den som söker Lugn rörelse letar under Hjälp eller vid ett kugghjul, inte under Om. Texter som hänvisar dit pekar dessutom på ett namn som inte finns (fynd 016). I skärmbilden upptar pausreglerna mer än hälften av det som syns, och de angår bara den som spelar upp tiden. Kortsorteringen i huvudet: elev och vuxen missar (avsnittet Kortsortering i md-filen).

**Förslag:** Inställningar i toppnivån Hjälp och inställningar, med Rörelse och Stor text överst; pausreglerna bakom en rad "Uppspelning". Om-materialet (projekt, integritet, licens) bakom en egen rad.

**Tar bort:** ingenting läggs till, så inget behöver tas bort

**Bevis:** `f2/bevis/k11-installningar-mobil.png`, `f2/bevis/k11-forstaval-och-djup.json`

### k11-012 (allvar 3, UPPMÄTT): 33 turer i en lång lista; flaggskeppet sist; fem teman utan tur; 21 lektioner listade två gånger

**Område:** Turer

Turlistan är 2 052 px lång mot 686 synliga (fas 0, uppmätt). Gruppen Källkritik kommer först, Resor genom tiden sist och innehåller en enda tur: Mammuten och pyramiden, den tur som bäst bär sidans idé, och den kräver 9 tryck med 6 scrollar (fas 0). Grupperna är 14 Samtidigt i världen, 10 Hur föll det?, 4 Krig, 4 Källkritik, 1 Resor genom tiden. 21 av 33 har lektion och listas därför också under För lärare. Fördelade på de åtta temana får hemvyn 7 turer, Makt och riken 12, Krig och fred 4, Handel 4, Människan 2, och fyra teman (Tro, Jorden, Idéer, Uppfinningar) har ingen. De 312 stegen använder bara fyra lager (händelser 307, riken 136, linjer 55, krig 29). 29 av 33 turer klarar sig med lagren från sitt eget tema, 4 behöver riken som underlägg (Första och Andra världskriget, Indiska oceanens handel, Över Stilla havet).

**Förslag:** Turerna bor i sitt tema som "Berättelser" (högst sju per tema, fliken syns bara när det finns någon) och i Lär som lektioner. Mammuten och pyramiden öppnar hemvyn. Ett tema får lägga ett enda underlägg (till exempel riken under krig).

**Tar bort:** knappen Turer i toppraden; turlistan med fem grupprubriker (33 rader i en lista)

**Bevis:** `f2/bevis/k11-turer-mobil.png`, `f2/bevis/k11-mat-turer.txt`, `f2/bevis/k11-mat-turer-lager.txt`, `f2/bevis/k11-mappning-gammalt-nytt.json`

### k11-013 (allvar 3, UPPMÄTT): 14 av 22 lager ingår i inget förval och ingen tur, men ligger bakom sex tryck

**Område:** Lager

Förvalen använder åtta lager (händelser, Visste du?, riken, religioner, linjer, Människans spridning, Dagens gränser, krigsområden) och turerna fyra. 14 lager används av ingenting: Upptäcktsresor, Ögonblick, Banor runt jorden och 11 bildlager (nattljus, istidens kust, Ortelius 1570, odlad mark, klimatzoner, skog förr, vegetation för 6 000 år sedan, terräng, terräng i dag, skog i dag, skog). De nås bara via Meny, Visa, Lager, Fler val, hopfälld grupp, kryssruta (6 tryck, fas 0) och står i en grupp som heter Historiskt perspektiv (Skog i dag är inte historiskt). Inget besöksunderlag finns (ingen mätning av användning, av integritetsskäl), så hur ofta de används är okänt.

**Förslag:** Tio av de elva bildlagren blir Kartskikt i temat Jorden och himlen (ett i taget, en lista), Ortelius 1570 hör till Gammal karta under Handel, resor och upptäckter. Banor går till Jorden och himlen, Ögonblick blir en knapp på händelsekortet, Upptäcktsresor och Gammal karta blir ett namn.

**Tar bort:** de sex Lager-grupperna med hopfällning (Människor och händelser, Makt tro och gränser, Rörelser och handel, Rymden, Historiskt perspektiv, Mina lager); kryssrutorna för de 11 bildlagren som en egen lista i Lager

**Bevis:** `f2/bevis/k11-mat-valmekanismer.txt`, `f2/bevis/k11-mappning-gammalt-nytt.json`

### k11-014 (allvar 3, UPPMÄTT): "Resa" betyder sju saker och Upptäcktsresor fyra

**Område:** Namn: resa, resor, upptäcktsresor

Ordet Resa/Resor används för: Linjer (lagrets not: resor, handelsvägar), Sök-fliken Resor, resor som typ (route.kind: Resa mot Väg eller linje), turgruppen Resor genom tiden (en uppgiftstur med passmärke), spelet Tidsresenären (resa.title, resa.top), märket "resa" i tidslinjens teckenförklaring, Lämna resan i turläget, och Färden till månen. Upptäcktsresor är lagrets namn, en kategori, och samma sak som knappen Gammal karta. 20 etiketter i sv.json (se bevis).

**Förslag:** Resa reserveras för linjerna i temat Handel, resor och upptäckter. Spelet och uppgiftsturerna kallas Uppdrag. Kategorin Upptäcktsresor slås ihop med Handel; Gammal karta får ett namn.

**Tar bort:** ingenting läggs till, så inget behöver tas bort

**Bevis:** `f2/bevis/k11-mat-namn.txt`, `f2/bevis/k11-start-mobil.png`

### k11-015 (allvar 3, UPPMÄTT): Riken, stater, länder och områden: sex namn för det som ritas som färgade ytor

**Område:** Namn: riken och länder

Samma ytor på kartan heter Rike (Följ riket, Hur föll Hanriket?), Stat (kind.empire, Stat utan känd gräns), Stater och områden (lager och Sök-flik), Civilisationer och riken (kategorin), Försvunna länder (Sök-flik) och Länder och landskap (dagens platser, en annan sak). Att Hjälp behöver en egen ordruta, "Vad betyder land, stat och rike?", visar att namnen inte bär sig själva. 22 etiketter (se bevis).

**Förslag:** Ett ord, Riken, för det som styrde ett område då, och Platser för dagens länder och landskap. Förklaringsrutan blir onödig.

**Tar bort:** ingenting läggs till, så inget behöver tas bort

**Bevis:** `f2/bevis/k11-mat-namn.txt`

### k11-016 (allvar 4, UPPMÄTT): Texter pekar på namn som inte finns (Mer › Inställningar) och 13 döda sök-texter ligger kvar i fem språk

**Område:** Hänvisningar och döda nycklar

play.pausesAt ("Ändras under Mer › Inställningar") och teacher.shareText ("med Dela under Mer") finns i alla fem språk (10 strängar) men menyknappen heter Meny (Menu, Menü, Menú). Vägen är i dag Meny > Om > Inställningar. focus.religionCard skriver "Lager → Religioner", place.noneHere "Sök → Länder och landskap" och help.s3t "Meny under Visa": tre skrivsätt (under, → och ›) för vägar. Nio nycklar search.* används inte i js/ eller index.html, fyra (search.type.*) bara av ett prov, i fem språk: minst 45 översatta strängar som aldrig visas.

**Förslag:** En enda stil för vägar ("Meny > Om > Inställningar", så som knapparna heter), kontrollerad av ett prov som slår upp varje namn i texterna mot menyn. Ta bort de döda nycklarna.

**Tar bort:** ingenting läggs till, så inget behöver tas bort

**Bevis:** `f2/bevis/k11-mat-mer.txt`, `f2/bevis/k11-mat-namn.txt`

### k11-017 (allvar 4, SETT): Språkknappen och Glob-knappen har nästan samma ikon, Teman har en listikon

**Område:** Ikoner och tecken

Språkikonen (i-sprak: cirkel, ellips, två breddgrader) och Glob (i-glob: cirkel, ellips, ekvator) är båda jordglober; på mobil är Språk bara ikonen, utan språkkoden synlig (fas 0 m3). Teman har ikonen i-teman, en punktlista, som säger "lista" och inte "tema". Kodläst (symbolerna i index.html) och sett i skärmbild.

**Förslag:** Språk visas som språkkod (SV) med text, Glob/Platt som växel direkt på kartan, och temaikonen får en egen symbol per tema i väljaren.

**Tar bort:** ingenting läggs till, så inget behöver tas bort

**Bevis:** `f2/bevis/k11-start-mobil.png`, `f2/bevis/k11-meny-visa-mobil.png`

### k11-018 (allvar 4, SETT): Fem hjälpytor och två olika startår lär ut olika ord

**Område:** Hjälp och introduktion

Hjälp (Så använder du globen), Kom igång (tre steg), lappen Börja här!, "Vad är det här?"-raderna (två i index.html, fler i kod) och teckenraden under tidslinjen förklarar sidan med olika ord. Kom igång startar på 1889 (Eiffeltornet och Nintendo: "Ett år, en plats", "Samma år, en annan plats", Nu är det din tur) men sidan startar på 1325 (tre platser). Kom igång och Hjälp pekar båda på "Meny under Visa" för Teman, men Teman står inte i toppraden och nämns inte på startskärmen. Kom igång lär dock ut samtidighet bättre än något annat på sidan.

**Förslag:** Gör Kom igång till hemvyn (samma år som start, 1889 eller 1325 men ett) och låt Hjälp bara förklara tecken och tangentbord.

**Tar bort:** lappen Börja här!; teckenraden "Tecken · händelse · Visste du? · resa" under tidslinjen (dess ord ingår i dubbelbetydelserna, fynd 014)

**Bevis:** `f2/bevis/k11-start-mobil.png`, `f0/bevis/m1-mobil-start-m-kom-igang-kort.png`

## Täckning

| Yta eller funktion | Bedömt | Fynd |
|---|---|---|
| Toppraden (Språk, Samtidigt, Händelser, Turer, Meny) | namn, antal, dubbelbetydelser, hierarki | k11-010, k11-017 |
| Meny och de fem grupperna (Karta, Visa, Hjälp, Om, Dela, Börja om) | gruppering, grupp mot val, djup i tryck | k11-004 |
| Lager-panelen och förvalen (22 lager, 8 förval, 5 grupper, Fler val) | namn, antal, vilka lager som används av förval och turer, mappning | k11-001, k11-008, k11-013 |
| Kategorier (15, två paneler) | täckning, överlapp med teman | k11-001, k11-002 |
| Teman (22) och temakortet | täckning av händelser (20,8 %), överlapp, hoppar tiden | k11-002, k11-001 |
| Sök (11 flikar) och Följ | djup, namn, flikar mot grupperade träffar | k11-005 |
| Turer (33), lektioner (21) och turlistan | gruppering, ordning, fördelning på teman, vilka lager turerna använder | k11-012 |
| För lärare, Quiz, Dagens fråga, Samtidighetsjakten, Tidsresenären, affischen | ingångar och namn | k11-006 |
| Källor och alla källdörrar | namn och antal ingångar | k11-007 |
| Inställningar, Om, Hjälp, Kom igång | placering, namn, hänvisningar | k11-011, k11-016, k11-018 |
| Lägen och utgångar (Följ, jämför, lektion, jakt, presentation, intervall, plats, månvy) | avslutsetiketter, bandet Just nu | k11-009 |
| Visste du?-korten och samtidigheten | tvärteman, 69 av 106 korsar, flaggskeppskortet | k11-003 |
| Ordförrådet i data/ui/sv.json (Samtidigt, Händelser, Resa, Riken, Följ, Källor) | dubbelbetydelser | k11-008, k11-010, k11-014, k11-015 |
| Ikonerna i toppraden och menyn (språk, glob, teman, hjälp, om) | likhet | k11-017 |
| Dator (1280 och 1920 bred) och projektor | ej bedömt som egen yta; bara menyträdets uppbyggnad är densamma | – |

## Vad som provades

- Läste index.html (toppraden, Meny med fem grupper, Lager, Teman, Turer, Sök, För lärare, Inställningar) och data/ui/sv.json (2 151 nycklar).
- Räknade val i sex mekanismer ur data/ och js/layers (mat_valmekanismer.py): 22 lager, 8 förval, 15 kategorier, 22 teman, 33 turer, 11 Sök-flikar = 111; 169 ingångar; 14 lager utan förval och tur.
- Mätte hur många av 4 366 händelser temana når (906, 20,8 %) och per kategori (mat_tackning.py).
- Mätte hur många Visste du?-kort som korsar de åtta föreslagna teman (69 av 106) och hur många kort varje tema rör (mat_funfacts.py, mat_ff_per_tema.py).
- Kartlade 33 turer mot de föreslagna temana, deras steg (312) och vilka lager de använder (mat_turer.py, mat_turer_lager.py).
- Listade ord med flera betydelser i sv.json (Samtidigt, Händelser, Resa, Riken, Följ, Källor), stillastående hänvisningar i fem språk (Mer), döda nycklar och 34 avslutsetiketter (mat_namn.py, mat_mer.py).
- Byggde och kontrollerade tabellen gammalt mot nytt (bygg_mappning.py): alla gamla id finns i data/ och alla är mappade (22 lager, 8 förval, 15 kategorier, 22 teman, 33 turer, 11 sökflikar, 4 kartstilar).
- Gjorde kortsortering i huvudet för tre besökartyper och förstaval för åtta uppgifter, 22 celler (kortsortering_och_djup.py), och räknade tryckdjup idag mot förslaget (3,88 mot 2,5 tryck).
- Såg fas 0:s mobilbilder (start, Meny, Visa, Lager, Teman, Turer, Sök, För lärare, Inställningar).

## Vad som inte provades

- Riktiga besökare: kortsorteringen och förstavalen är gjorda i huvudet av en läsare (GISSAT). Inget användartest, inget fem-sekunderstest.
- Användningsdata: det finns ingen mätning av vilka lager, teman eller turer som används (av integritetsskäl), så "ingen använder X" går inte att säga, bara "inget förval eller tur använder X".
- Webbläsare: jag hade ingen och körde inget. Alla bilder är fas 0:s mobilbilder (400 × 800); dator och projektor är inte bedömda som egna ytor.
- Andra språk än svenska: bara nycklar jämfördes (hänvisningen Mer, döda nycklar). Egennamnen i en, de, es och fr är inte genomgångna för samma dubbelbetydelser.
- Jordens läge (geologisk tidsdomän) och de fem Jorden-turerna (data/turer/jordens/): inte nåbara för besökare utan adress, inte med i trädet.
- Spelet Tidsresenären (spel.html), affischen (affisch-a.html) och provlägen (25 namn, ?prova=): inte bedömda som navigation.
- Rörelse och bildfrekvens: ingen rörelse bedömd (rollen gäller namn och hierarki). Programvaru-GL i molnet kan ändå inte avgöra om rörelse flyter.
- Hur 8 nya teman ser ut och fungerar som former: ingen skiss gjord (skisser före ändring ligger hos Formgivaren och fas 3). Trädet är bara ett informationsträd.

## Skript och bevis

Skript: `f2/skript-k11-informationsarkitekten/` (mat_valmekanismer.py, mat_tackning.py, mat_funfacts.py, mat_ff_per_tema.py, mat_turer.py, mat_turer_lager.py, mat_namn.py, mat_mer.py, bygg_mappning.py, kortsortering_och_djup.py). Bevis: `f2/bevis/k11-*`.
