# Lätt fas 0, efter: omätning på ny main (06d17fe86)

Före-siffror: `docs/storstadning/fas0-kartlaggning.md` (main 0aeb1e00, 2026-12-26). Nu: main 06d17fe86 (inkl. #5088-#5092), 2026-12-27.
Metod som i fas 0 (de ursprungliga mätskripten återanvända): Playwright Chromium headless, programvaru-GL, localhost, ingen komprimering, deviceScaleFactor 1, tom profil (första besök), sv-SE. Mobil 400x800 med touch, dator 1280x800 och 1920x1080.
Allt nedan är UPPMÄTT om inget annat står. ANTAGANDE och SETT är markerade.

Byggen och servrar (egna kataloger, inget ändrat i `/home/user/historia-globen`):
- Standardvy: `scripts/build-site.sh` med `DIST_DIR` till egen katalog (port 8151). Ett annat bygge körde samtidigt i `wt/dist`, därför byggde jag inte dit.
- Ämnesvyn `?prova=amnen` finns bara i dev-bygget (`INKLUDERA_PROVLAGE=1`, port 8161). Med `?prova=` gäller bara det som står där, så de fyra andra dev-provlägena är av.
- Fas 0 serverade källträdet. Jag mätte även källträdet (port 8153): identiska siffror som dist-bygget för start, kontroller och överförd mängd.
- Skript: `/tmp/claude-0/s/497641744779/scratchpad/granskning/fas0-skript/` (`mobil-start.js`, `dator-start.js`, `tasks.js`, `res-*.json`, bilder i `bevis/`).

## 1. Synliga kontroller vid start

| Mått | Före | Nu standardvy | Nu ämnesvy |
|---|---|---|---|
| Mobil 400x800, synliga (utan globen) | 33 | 34 (nytt: Sök-knappen i toppen) | 19 |
| Mobil, under 44 px | 14 | 14 (12 klungor 18x16, Visste du?-handtag 36 px, Tecken 14 px) | 5 (handtag 36, Dölj 26, tre källänkar cirka 38) |
| Mobil, dolda kontroller i DOM | 433 | 434 | 532 |
| Dator 1280x800, synliga totalt (varav romber) | 82 (57) | 86 (57) | 14 (0) |
| Dator 1920x1080, synliga totalt (varav romber) | 102 (69) | 101 (69) | 18 (0) |

Tydligt kopplade orsaker (SETT i kontrollistan):
- Standardvy: Sök-knappen i toppen (+1 på mobil och 1280). På 1280 syns nu 7 i stället för 4 knappar i Visste du?-kortet (Källor, Nästa kort, Hoppa till ryms nu); därför 86 mot 82.
- 1920x1080: Börja här-bubblan (Kom igång, Stäng) syns inte nu men gjorde det i fas 0. Orsak inte utredd.
- Ämnesvy mobil: Händelser, Turer och Språk finns inte som toppknappar (Språk ligger i Meny, Turer i ämnesarket); stegknapparna (-100...+100), hastighet, skalval och Visste du?-klungorna är borta, kvar är Spela och tidsfältet. Ett Visste du?-kort står halvöppet vid start och ingen Börja här-bubbla. Startåret är 2600 f.Kr. (inte 1325). I de 19 ingår dev-knappen "Stäng av" (provlägets märkning; finns inte i produktion).

## 2. Fri glob (tryckprov, andel av hela skärmen som tar emot drag till globen)

| Mått | Före | Nu standardvy | Nu ämnesvy |
|---|---|---|---|
| Mobil vid start | 53 % | 52,7 % | 43,9 % |
| Mobil, Meny öppen | 29 % | 27,9 % | 13,2 % |
| Mobil, Lager öppen | 50 % | 49,2 % | finns inte |
| Mobil, Teman öppen | 50 % | 49,2 % | finns inte |
| Mobil, Samtidigt öppen | 36 % | 34,9 % | 16,1 % |
| Mobil, Visste du?-kort uppfällt | 37 % | 36,1 % | 20,2 % (kortet är halvöppet redan vid start) |
| Mobil, Sök öppen (ny mätpunkt) | - | 10,6 % | 13,2 % |
| Mobil, Turer öppen | - | 10,6 % | finns inte som panel |
| Mobil, ämnesarket öppet (ny mätpunkt) | - | - | 0 % |
| Dator 1280x800 vid start (bild/tryck) | 99,9 % | 99,9 / 99,9 % | 99,8 / 99,9 % |
| Dator 1920x1080 vid start | 100 % | 100 / 100 % | 100 / 100 % |
| Globens diameter 1280 / 1920 | 495 / 668 px | 495 / 668 px | 495 / 668 px |

Mobil: mätt på hela skärmen (globens canvas = 100 %) som i fas 0, inte på själva klotskivan. Största tryckfångare på ämnesvyn vid start: Visste du?-kortet och tidsreglagen.
Observation (SETT i skärmbild `bevis/mobil-amnen-scen-meny.png`): ämnesvyns Meny är en platt lista och täcker mer av globen (13 % fri) än standardvyns Meny (28 %).

## 3. Överförd mängd vid start (lokalt, ingen komprimering, tom cache, 7 s efter load)

Obs: fas 0 angav 10,8 MB decimalt (10 758 970 byte). Jag använder decimala MB för jämförelse.

| Mått | Före | Nu standardvy | Nu ämnesvy |
|---|---|---|---|
| Resurser | 235 | 242 | 250 |
| Överfört | 10,76 MB | 10,83 MB (+0,07) | 15,37 MB (en körning av tre: 11,92 MB) |
| Konsol vid start | 0 fel, 4 varningar (GPU-stall) | 0 fel, 4 GPU-varningar (en av tre körningar) | 0 fel, 4 GPU-varningar |

Förklaring ämnesvy (UPPMÄTT med resurslista): startåret ligger före vår tideräkning så `handelser-fkr.json` (0,69 MB) hämtas, och `sources.json` (3,45 MB) hämtas för faktakortets källänkar. Varför `sources.json` uteblev i en av tre körningar (11,92 MB) har jag inte undersökt.
Största filer i standardvyn: `data/genererat/handelser.json` 1,60 MB, `land.json` 0,75, `moments.json` 0,75, `riken.json` 0,73, `bildlager.json` 0,69.

Tid (UPPMÄTT men bruset är stort: andra processer körde på samma maskin under mätningen):
- Första GL-ritanrop mot globen: 649-733 ms (före 494-560 ms). Källträdet 682-829 ms. Ämnesvyn 639-678 ms.
- Första målning (FCP) 60-96 ms (före 44-120). Load-händelsen 234-304 ms (före 174-226).
- Tolkning (ANTAGANDE): skillnaden mot fas 0 ligger inom vad en delad maskin ger; jag drar ingen slutsats om försämring. Tid till stabil glob (cirka 2 s i fas 0) är inte mätt nu.

## 4. Tryck för åtta uppgifter på mobil, första besök

Räknat som i fas 0: varje tryck, varje skrivning i fält och varje scroll = 1. "Totalt" = summan. Alla uppgifter klarades i båda vyerna.

| Uppgift | Före | Nu standardvy | Nu ämnesvy |
|---|---|---|---|
| 1 Hastings och källan (Wikipedia) | 9 (1 scroll, 1 skriv) | 6 (5 tryck + 1 skriv, 0 scroll; ett av trycken är på sökfältet, som redan har fokus när sökrutan öppnas (uppmätt), så 5 utan det) | 6, samma väg |
| 2 Byta till 1066 | 3 | 3 | 3 |
| 3 Starta uppspelning | 1 (pausar vid Visste du?-kort) | 1 (1325 till 1351, pausar) | 1 (2600 till 2521 f.Kr., pausar) |
| 4 Tända krigslager | 4 via förval; 7 enskilt lager (9 tills det syns) | 4 via förval, Händelser blir 80 (enskilt lager inte omkört) | 2 (ämnet Krig och konflikter, `k=krig` + lagret `wars`). Vid startåret finns ingen krigshändelse: 3 tryck med "Gå till närmaste" (1505 f.Kr., 1 händelse) |
| 5 Välja förval/tema (Teknik och medicin) | 4 | 4 (året hoppar till 7051 f.Kr., som förut) | 3 tryck + 3 scroll = 6 (temat ligger under Vetenskap och hälsa, sist i arket). Året hoppar inte |
| 6 Starta tur, nära (Tre platser) | 3 | 3 (steg 1 av 3) | 3 tryck + 1 scroll = 4 |
| 6 Starta tur, Mammuten och pyramiden | 9 (6 scroll) | 3 tryck + 3 scroll = 6, därtill "Börja resan" | 3 tryck + 1 scroll = 4, därtill "Börja resan" |
| 7 Byta språk till engelska | 2 | 2 | 3 (Meny, Språk, English) |
| 8a Om källorna | 3 | 3 | 2 (Meny, Källor; Meny är platt) |
| 8b Sök "Rom" | 5 (Meny, Visa, Sök, fält, skriv) | 3 (Sök-knappen, fältet, skriv; 2 om fältet redan har fokus) | 3 |

Anmärkningar:
- Mammutturen: fas 0-siffran "9 med 6 scrollar" stoppades av skriptets tak på 6 scrollar. Listan (scrollhöjd 2052 px, 33 turer) är oförändrad och kräver 3 scrollar för att posten ska synas. Före och nu är alltså lika; skillnaden 9 mot 6 är mätmetod, inte förbättring (UPPMÄTT: scrollTop 1366 vid botten, post vid y 741).
- Hastings: källorna ligger nu en rubrik ("Källor och osäkerhet") direkt i faktarutan utan scroll; i fas 0 krävdes scroll. Ändringen syns som 9 till 6.
- Sök "Rom" (SETT i träfflistan, ej ändrad mätpunkt): Rom (stat, kartdata 750 f.Kr.-1474) står nu först under Stater och områden, före Rumänien och Tysk-romerska riket. Fas 0 hade Rumänien och Tysk-romerska riket före Rom. Staden Rom som plats syns inte i de första 420 tecknen; inte undersökt längre.
- Pausen vid Visste du?-kort och att uppspelningens ikon visar "Fortsätt" (aria-pressed=false medan pausad) är oförändrade (UPPMÄTT i standardvyn).
- I ämnesvyn flyttar temaval inte längre tiden (UPPMÄTT: året står kvar 2600 f.Kr.), i standardvyn hoppar det till 7051 f.Kr.

## Inte mätt eller inte möjligt

- Riktig telefon, riktigt nät, riktig GPU, skärmtangentbord: ej mätt (som i fas 0). Alla tider är programvaru-GL.
- Tid till stabil glob (bildserie, cirka 2 s i fas 0) och tid på riktigt nät: ej mätt.
- Enskilt lager i standardvyn (uppgift 4, väg B, 7-9 tryck) ej omkörd; samma meny och lagerrutan är oförändrad enligt tryckprovet (Lager 49,2 % mot 50 %).
- Skärmstorlek 375x667 och liggande läge: ej mätt.
- Dator: fri glob på klotskivan mättes (bild och tryck) vid start men inte med öppna menyer (fas 0 hade siffror för menyerna på dator, bl.a. Meny 16 %, Källor 0 %); inte omkört nu.
- Andra språk än sv och engelska, jordens läge, övriga provlägen: ej mätta.
- Ämnesvyn mättes bara i dev-bygget med enbart `?prova=amnen`. Den är ett prov och inte det besökare ser i produktion.
- Börja här-bubblan på 1920x1080 och att `sources.json` hämtades bara i två av tre ämnesvykörningar: observerade avvikelser utan utredd orsak.

## Sammanfattning (en rad per mått)

- Kontroller mobil standard: 33 till 34 (en ny knapp); ämnesvy 19.
- Fri glob mobil start: 53 till 52,7 % standard; ämnesvy 43,9 %. Öppen Meny: 29 till 27,9 % standard; 13,2 % ämnesvy.
- Överfört: 10,76 till 10,83 MB standard (+7 resurser); ämnesvy 15,4 MB (11,9 i en körning).
- Tryck: uppgift 1 från 9 till 6, uppgift 8b från 5 till 3; övriga lika i standardvyn. Ämnesvyn kortare för krig (2) och tur (4) men längre för tema (6) och språk (3).
