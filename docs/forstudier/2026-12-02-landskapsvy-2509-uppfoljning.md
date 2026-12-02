# Förstudie: egen inzoomad vy för landskap, uppföljning (#2509)

**Datum:** 2026-12-02. **Underlag:** den första förstudien [2026-11-29-landskapsvy-2509.md](2026-11-29-landskapsvy-2509.md), [beslutet 2026-11-29](../beslut/2026-11-29-landskap-oppnar-platsens-karta-2509.md) (alternativ A), det som byggdes i #2514 (stängt), koden på `main` (commit `6c09608`) och egna körningar i Chromium mot `python3 -m http.server 8002` (1400 × 900 och 400 × 800). Ingen kod och ingen data ändrades. Samordnad med #2556 (kartbotten), #2572 (suddig Platt karta), #1954 (kartan först) och #1420 (växlande grundkarta).

## Kort svar

1. **Huvudfrågan är besvarad och byggd.** Landskap får ingen ny vy. Platsens karta (regionvyn, #1641) är landskapsvyn, och den öppnas av sig själv när man börjar följa ett landskap (#2514). Blekinge 1680 är läsbart där (bild 2 och 4).
2. **Det som återstår är små saker.** Fyra brister syns i de nya körningarna (se Fynd), och tre punkter i beslutet väntar fortfarande: grannlandskapens konturer, Lappland och gränsen på 5 grader, och namnet "Platsens karta" överallt.
3. **Kartans utseende** (att landskapet är en platt pergamentyta) hör till #2556 och ska inte lösas en gång till här. Platsens karta är den ritväg där en ny kartbotten skulle hamna, så de två spåren delar arbetet.
4. **Rekommendation:** stäng förstudien med alternativ A nedan (småfixarna och grannkonturerna). Vänta med allt som rör kartbotten tills #2556 är beslutat.

**Beslutat 2026-12-02:** se docs/beslut/2026-12-02-landskapsvy-2509-alternativ-a.md.

## Skärmbilder av nuläget (2026-12-02)

Alla bilder är tagna av mig, i Chromium utan Googles typsnitt (de spärras i miljön, så rubriktypsnittet är ett reservtypsnitt). Bilderna ligger bredvid rapporten.

| Bild | Vad den visar |
|---|---|
| 1. [blekinge-1680-fokus-dator.webp](2509/blekinge-1680-fokus-dator.webp) | Blekinge 1680 via länken `#y=1680&f=place:blekinge`: Fokus på globen, samma röriga bild som DasKrokodil såg. Länkar öppnar inte platsens karta (beslut 2026-11-29, punkt 5 i "Genomfört"). |
| 2. [blekinge-1680-platsens-karta-dator.webp](2509/blekinge-1680-platsens-karta-dator.webp) | Samma läge efter genvägen "Platsens karta" i fokusraden: landskapet fyller kartan, fyra numrerade händelser, Ronneby, Karlskrona, Kristianopel och Kristianstad som orter. |
| 3. [blekinge-1680-fokus-mobil.webp](2509/blekinge-1680-fokus-mobil.webp) | Mobil 400 × 800, Fokus på globen: kortet täcker halva skärmen, landskapet är en markör ("2") under "Lager medan du följer". |
| 4. [blekinge-1680-platsens-karta-mobil.webp](2509/blekinge-1680-platsens-karta-mobil.webp) | Mobil, platsens karta: landskapet syns i en remsa mellan rutan och fokusraden; tre händelser ligger i en hög ("×3"). |
| 5. [oland-1680-platt-karta-mobil.webp](2509/oland-1680-platt-karta-mobil.webp) | Öland 1680 i mobil: både genvägen i fokusraden och knappen i kortet gav Platt karta i stället för platsens karta (se Fynd 3). |

## Fynd

1. **"Visar 42 år före och efter" står kvar i platsens karta** (bild 2 och 4). Raden gäller Fokus på globen. I platsens karta visas bara det som har börjat vid året (#1786), så raden säger något annat än kartan visar. Förslag: byt raden medan vyn är öppen (till exempel "visar det som har hänt till och med 1680") eller dölj tidsfönstret där. Ny text i `data/ui/` på fem språk.
2. **Raden "Följer Blekinge" ligger över rutans överkant** i dator (bild 2): rutan "Platsens karta: Blekinge" börjar några pixlar under raden, och rubriken ligger tätt under den. Litet, men syns.
3. **Öland i mobil öppnade Platt karta i stället för platsens karta** i två körningar, både från fokusraden och från kortet. Statusraden sa "Platt karta öppen med Öland i bild.", alltså samma reserv som när ytan är för liten (`MIN_FREE`, 230 × 150 px). Blekinge i samma storlek öppnade vyn. Orsaken är inte utredd: det kan vara att Öland är högt och smalt, eller att arket inte hann fällas ihop. I reserven blir kartan dessutom suddig (samma fel som #2572), och Öland syns knappt. Ska reproduceras i webbläsartestet innan något rättas.
4. **Mobilens yta är liten** (bild 4): mellan rutan och fokusraden blir det cirka 270 CSS-pixlar höjd kvar, och Blekinge blir cirka 220 px brett. Det räcker, men händelserna hamnar lätt i högar. Rutans text kan fällas ihop efter några sekunder eller efter första trycket för att ge mer karta (förslag, inte prövat).
5. **Världslager och stilar följer inte med in i platsens karta.** Med stilen Upptäcktsresor på ser platsens karta exakt likadan ut (prövat, bilden ligger i #2556). Det är avsiktligt (beslut 2026-11-14, punkt 5), men betyder att en ny kartbotten måste byggas för just den här ritvägen, vilket är #2556:s fråga.
6. **Platser strax över gränsen:** Österrike (5,14 grader på marken) och Lappland (5,18) får inte platsens karta. Polen (6,15) och nio andra länder mellan 5 och 15 grader får varken platsens karta eller globflyget (tabellen i #2556-rapporten). Det är samma fråga som Lappland, men större.

## Alternativ för det som återstår

| | Innehåll | Arbete | Risk |
|---|---|---|---|
| **A (rekommenderas)** | Rätta fynd 1–3, och lägg grannlandskapens konturer nedtonade i platsens karta (det som beslutet kallade B). Inga världslager, ingen ny kartbotten. | litet, 2–3 små pull requests | låg |
| **B** | A, och höj gränsen så att Lappland och Österrike (strax över 5 grader) får vyn, till exempel 6 grader. | litet, men måste prövas i mobil och liggande telefon | låg–medel |
| **C** | A och B, och låt platsens karta gälla alla platser upp till 15 grader (Polen, Egypten, Sverige med flera), så att varje land har en egen karta. | medel; rör ramning, ortnamn och prestanda | medel; samma kod som #2572, och bör beslutas ihop med #2556 |

Tidigare alternativ C och D i förstudien 2026-11-29 (världslager i vyn, ny separat vy) avråds fortfarande av samma skäl.

## Arbetsuppskattning i steg

1. **Rättningar (fynd 1–3):** en pull request för texten om tidsfönstret i platsens karta (fem språk), en för överlappet i dator, en bugg för Öland i mobil (först ett test som återskapar felet). Sonnet medium–high, cirka en session var.
2. **Grannkonturer:** platsens syskon (`_siblings` i `js/place-geo.js`) ritas som tunn nedtonad linje i skärmpixlar, i platsens kartas egen ritning. Kontrast mot havet och mot den egna kanten (WCAG 1.4.11, minst 3:1) prövas av `ux-tillganglighet`. En session.
3. **Gränsen på 5 grader (B):** ändra `REGION_MAX_DEG` och pröva Lappland och Österrike i dator, mobil och liggande telefon (`MIN_FREE`). En session.
4. **Alla länder upp till 15 grader (C):** först efter beslut i #2556, eftersom en ny kartbotten och skarp Platt karta (#2572) hamnar i samma kod. Två–tre sessioner, Sonnet high.

## Förslag på uppföljande issues (skapas inte här)

1. **Platsens karta: tidsfönstret "visar N år före och efter" stämmer inte med kartan** (utseende, text på fem språk).
2. **Platsens karta: raden "Följer …" ligger över rutans överkant i dator** (utseende, liten).
3. **Öland i mobil öppnar Platt karta i stället för platsens karta** (bugg; först ett webbläsartest som återskapar felet, sedan orsaken).
4. **Platsens karta: grannlandskapens konturer nedtonade** (utseende; beslutets punkt 4, väntar på ja).
5. **Platsens karta: gränsen 5 grader, Lappland och Österrike** (utseende, liten; väntar på ja).
6. **Platsens karta för länder mellan 5 och 15 grader** (utseende, rendering; beslutas ihop med #2556 och #2572).
7. **Mobil: fäll ihop rutans förklaring i platsens karta** så att landskapet får mer höjd (utseende; `ux-tillganglighet` granskar).

## Samordning

- **#2556 (kartbotten):** samma ritväg. Väljs en ny kartbotten görs den i platsens karta först, och fynd 6 (länderna 5–15 grader) avgör hur många platser som får den.
- **#2572 (suddig Platt karta):** fynd 3 visar samma suddighet i reserven. Rättas #2572 blir reserven bättre även för Öland.
- **#1954 (kartan först):** grannkonturerna (steg 2) och de prickade platskonturerna i #1954 ska ha samma linjespråk; den som bygger det senare läser det första.
- **#1420 (växlande grundkarta):** berörs bara om #2556 väljer en rasterbotten.

## Begränsningar

- Skärmbilderna är tagna i Chromium med programvarurendering, utan riktig telefon, liggande telefon eller skärmläsare.
- Öland-felet i mobil är sett två gånger men inte utrett.
- Inga experter har granskat rapporten (beslut 2026-11-23: granskning i batch före release).
