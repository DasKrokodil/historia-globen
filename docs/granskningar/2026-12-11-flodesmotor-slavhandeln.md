# Flödesmotorn: räcker linjelagret? Partiklar längs slavhandelns vägar (2026-12-11)

**Del av #2604** (milstolpen #399). Rapport, ingen kod. Provet gjordes lokalt i `js/layers/lines.js` och togs bort före pull requesten; pull requesten ändrar bara `docs/`. Bygger på den första mätningen 2026-12-03 (kommentar i #2604, provgrenen `claude/issue-2604-flodesmotor-prov`, som inte ska slås ihop och inte är rörd).

## Svar: nej, inte med dagens ritväg

- **Ja för ritkoden:** att rita partiklarna i linjelagret är billigt. 10 000 partiklar kostar cirka 1,2 ms per bildruta på dator och cirka 5 ms med fyrfaldigt strypt processor (mobilprofil).
- **Nej för ritvägen:** när ett lager animerar ritas **hela lagerbilden (alla lager) om och laddas upp till globen** varje bildruta. Redan med noll partiklar faller bildfrekvensen från 60 till cirka 4 bilder/s i testmiljön, på både dator och mobil. Partiklarna är inte flaskhalsen; omritningen är det.
- **Nytt sedan 2026-12-03:** mobilen använder nu en mindre lagerbild (2048×1024, #390), men bildfrekvensen i mobilprofilen är ändå cirka 3–4 bilder/s. Det visar att det inte räcker att krympa lagerbilden; **att rita om alla lager** är den stora kostnaden.
- Därför krävs ett beslut innan något byggs: se förslaget [docs/beslut/2026-12-11-flodesmotor-ritvag.md](../beslut/2026-12-11-flodesmotor-ritvag.md).

## Vad som provades

Samma provkod som 2026-12-03 (60 rader, bara `js/layers/lines.js`), lagd lokalt på `main` `0e9a545`:

- `?flow=N` ritar N partiklar längs etapperna i vägarna vars id börjar på `slavhandel` (triangeln, Angola–Brasilien, Indiska oceanen).
- Allt ritas **på den ekvirektangulära lagerbilden** (en `ctx.fill` för alla partiklar). Inga 3D-objekt och inget utanför canvasen, så arkitekturbeslut 1 och 4 hålls.
- Lagret anmäler `animating()`, så att `js/controllers/render.js` ritar om lagerbilden varje bildruta (samma väg som rikenas övergångar).

## Metod

Playwright med Chromium utan grafikkort: WebGL körs i programvara (`ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)`). År 1750, lagren vägar, riken och händelser på, globvyn.

- **Dator:** 1400×900.
- **Mobilprofil:** 400×800, pekskärm, bildpunktstäthet 2, processorn strypt fyra gånger (CDP `Emulation.setCPUThrottlingRate`). Lagerbilden är då 2048×1024.
- Varje läge: 2,5 s uppvärmning, 8 s mätning. **Bilder/s** = antal `requestAnimationFrame` per sekund. **Partikel-ms** = tid i partikelritningen per bildruta. **p95** = den 95:e percentilen av tiden mellan två bildrutor.
- Lägen: *utan* (appen som i dag, ingen animering), *0* (animeringen på men inga partiklar: kostnaden för själva omritningen), sedan 1 000, 5 000, 10 000 och 20 000 partiklar.

## Mätvärden (2026-12-11)

| Partiklar | Dator: bilder/s | Dator: partikel-ms | Dator: p95 mellan bildrutor | Mobil 4×: bilder/s | Mobil 4×: partikel-ms | Mobil 4×: p95 |
|---|---|---|---|---|---|---|
| utan (i dag) | 60,0 | – | 16,7 ms | 60,0 | – | 16,7 ms |
| 0 (bara omritning) | 4,1 | 0 | 267 ms | 3,9 | 0 | 283 ms |
| 1 000 | 3,9 | 0,17 ms | 267 ms | 3,7 | 0,70 ms | 317 ms |
| 5 000 | 4,0 | 0,61 ms | 267 ms | 3,7 | 2,7 ms | 300 ms |
| 10 000 | 3,7 | 1,17 ms | 283 ms | 3,5 | 5,1 ms | 317 ms |
| 20 000 | 3,5 | 2,25 ms | 300 ms | 3,0 | 10,0 ms | 350 ms |

Platt vy mättes inte den här gången; mätningen 2026-12-03 visade samma mönster där (1–3 bilder/s, cirka 500 ms extra per sekund när hela lagerbilden ritas till den synliga kartan).

**Mikromätning av alternativet** (en egen, fristående flödescanvas: rensa, rita partiklarna, ladda upp som textur; ms per bildruta, samma programvaru-GL):

| Flödescanvas | 0 partiklar | 5 000 | 10 000 | Mobil 4×: 0 | Mobil 4×: 5 000 | Mobil 4×: 10 000 |
|---|---|---|---|---|---|---|
| 4096×2048 (lagerbildens storlek) | 61 ms | 61 ms | 65 ms | 191 ms | 216 ms | 243 ms |
| 2048×1024 | 5 ms | 9 ms | 14 ms | 37 ms | 61 ms | 85 ms |
| 1024×512 | 1 ms | 5 ms | 10 ms | 7 ms | 25 ms | 52 ms |

En separat flödescanvas på 1024×512 eller 2048×1024, där resten av lagerbilden står still, är alltså i den här miljön cirka 3–50 gånger billigare per bildruta än i dag (cirka 250–290 ms per bildruta i appen nu). Med 1 000–5 000 partiklar på 1024×512 ryms den inom en bildruta på 60 bilder/s även i mobilprofilen (7–25 ms; 16,7 ms är gränsen för 60 bilder/s, 33 ms för 30). Med 10 000 gör den inte det i mobilprofilen.

## Begränsningar, öppet

- **Headless Chromium ersätter inte mätning på en riktig mobil.** Miljön saknar grafikkort, så WebGL, rastrering och texturuppladdning körs i programvara och blir orealistiskt dyra. Strypningen påverkar bara huvudtråden, inte grafikprocessen, och efterliknar en telefon dåligt. Siffrorna visar **var kostnaden finns och hur den växer**, inte hur många bilder/s en riktig telefon får.
- Absoluta tal på riktig hårdvara blir troligen mycket högre (bättre), men förhållandet mellan "hela lagerbilden om" och "bara en liten flödescanvas" bör hålla. Det är inte bevisat här.
- Bruset mellan körningar är märkbart (2026-12-03 gav 2,5–3,3 bilder/s för samma lägen på dator).
- Provet saknar teckenförklaring, 3D-markörer och etiketter för flödet.

## Mät på en riktig telefon (om du vill)

Provkoden finns kvar på grenen `claude/issue-2604-flodesmotor-prov` (från 2026-12-03). På datorn, i en egen mapp med repot:

```bash
git fetch origin claude/issue-2604-flodesmotor-prov
```

```bash
git switch --detach FETCH_HEAD
```

```bash
python3 -m http.server 8000 --bind 0.0.0.0
```

Öppna sedan på telefonen (samma wifi), med datorns adress i nätverket i stället för `DATORNS-IP`, en adress i taget:

```
http://DATORNS-IP:8000/?flow=0#y=1750&l=routes,areas,events
http://DATORNS-IP:8000/?flow=1000#y=1750&l=routes,areas,events
http://DATORNS-IP:8000/?flow=5000#y=1750&l=routes,areas,events
```

Bildfrekvensen läses enklast med en Android-telefon kopplad med USB: öppna `chrome://inspect` i Chrome på datorn, välj sidan, öppna konsolen och klistra in:

```
let n=0,t0=performance.now();(function f(){n++;if(performance.now()-t0<8000)requestAnimationFrame(f);else console.log((n/((performance.now()-t0)/1000)).toFixed(1)+' bilder/s')})()
```

Vänta 8 sekunder utan att röra skärmen. Med `flow=0` bör det bli nära 60; jämför med 1 000 och 5 000. (På iPhone: Safari på en Mac, menyn Utvecklare, samma rad i konsolen.) Gå tillbaka till din vanliga gren efteråt med `git switch main`. Svaret ändrar inte rekommendationen om ritvägen, men säger hur bråttom det är.

## Slavhandeln och tonen

- Vid 5 000 partiklar flyter punkterna ihop till ett tjockt gult band längs vägarna (skärmbild från provet, inte incheckad). Det ser ut som en färgad linje, inte som människor, och riskerar att bli **dekoration**. Det får flödet aldrig vara.
- **Datan saknar omfattning per väg och tid.** `data/routes/slavhandeln.json` har vägarnas form och tid, och en siffra i sammanfattningen, men inga mängder per etapp eller period. Provet fördelar partiklarna efter vägens längd, vilket **inte betyder något historiskt**. Ett flöde som visar omfattning kräver källbelagda siffror med spann per väg och period (till exempel ur en databas över slavresor, vars licens och villkor först måste öppnas och kontrolleras; inget får tas ur minnet).
- Riktningen i provet följer bara punkternas ordning i varje etapp och är inte kontrollerad mot vad etappen föreställer.
- En partikel bör stå för ett fast, förklarat antal människor, med teckenförklaring och källa synlig samtidigt. Det avgör DasKrokodil och `historiker`, inte tekniken.

## Rekommendation

**Nej: linjelagret räcker inte med dagens ritväg.** Partikelkoden kan ligga i linjelagret, men flödet ska ritas på en egen, liten ekvirektangulär canvas som laddas upp för sig, medan resten av lagerbilden står still. Det är en arkitekturändring och kräver DasKrokodils ja: se förslaget i [docs/beslut/2026-12-11-flodesmotor-ritvag.md](../beslut/2026-12-11-flodesmotor-ritvag.md). Inget mer är byggt.
