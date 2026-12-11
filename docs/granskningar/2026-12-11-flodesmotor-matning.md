# Flödesmotorn byggd: mätning med egen flödesbild (2026-12-11)

**Del av #399** (bygget enligt [beslutet om flödesmotorn](../beslut/2026-12-11-flodesmotor-ritvag.md)). Jämförs med mätningen före bygget, [2026-12-11-flodesmotor-slavhandeln.md](2026-12-11-flodesmotor-slavhandeln.md). Hur flödet ritas: [docs/flodesmotor.md](../flodesmotor.md).

## Svar i korthet

- **Platt vy, dator: flödet rör sig i 60 bilder/s även med 5 000 prickar** (median 16,7 ms mellan bildrutorna). Att rita flödet kostar 1,7 ms (1 000) och 7,1 ms (5 000) per bildruta. Före bygget gav samma läge 1–3 bilder/s.
- **Globen:** flödet i sig kostar 0,4–1,4 ms per bildruta på dator och 1,8–6,4 ms i mobilprofilen. Men i den här miljön (grafik i programvara) tar det cirka 150–270 ms att rita själva klotet en gång, så **flödet på globen får samma bildfrekvens som när man bara snurrar globen utan flöde** (5 bilder/s på dator, 4 i mobilprofilen). Det är grafikkortets arbete, som en riktig dator och telefon gör på några millisekunder; det går inte att mäta här.
- **Mobilprofil, Platt vy:** 1 000 prickar ger median 33 ms (cirka 30 bilder/s), 5 000 ger 50 ms. Ritningen av flödet tar 9–31 ms per bildruta med fyrfaldigt strypt processor och programvarugrafik.
- **Lagerbilden (4096 × 2048) ritas inte om för flödets skull**, och utan provparametern finns varken flödesbilden eller dess sfär: appen är som förut för besökare (raderna "utan" och "0").
- **Mätning på en riktig telefon återstår** (villkor 1 i beslutet). Siffrorna här visar var kostnaden ligger, inte vad en telefon klarar.

## Metod

`tests/flodesmatning.mjs` (Playwright, Chromium utan grafikkort: `ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)`). År 1750, lagren vägar, riken och händelser, provläget `?flodesprov=1` med provdata som skapas i mätskriptet (N prickar jämnt fördelade på provfilens fyra etapper; syntetiska värden). Flödesbilden 1024 × 512.

- **Dator:** 1400 × 900. **Mobilprofil:** 400 × 800, pekskärm, bildpunktstäthet 2, processorn strypt fyra gånger (CDP `Emulation.setCPUThrottlingRate`); globens lagerbild är då 2048 × 1024.
- **Uppspelning 1 år/s** från 1750: flödet rör sig bara under uppspelning (villkor 3), och en besökare som spelar upp får en omritning av lagerbilden per nytt år. Med 1 år/s ritas lagerbilden om en gång per sekund, och bildrutorna däremellan visar vad flödet kostar. Pauserna vid Visste du? är avslagna under mätningen.
- 2,5 s uppvärmning, 8 s mätning per läge. **Bilder/s** = `requestAnimationFrame` per sekund (inklusive omritningen varje sekund). **Median** och **p95** = tiden mellan två bildrutor. **Flöde ms** = tid i flödets ritning per bildruta (lagren på flödesbilden och, i Platt vy, flödesbilden till skärmen; uppladdningen till grafikkortet sker när klotet ritas och ingår inte).
- Lägen: *utan* = appen utan provparameter, *snurr* = utan flöde men med globen i rörelse varje bildruta (piltangenten), *0* = provläget utan prickar, sedan 1 000 och 5 000 prickar.

## Mätvärden (2026-12-11)

| Profil | Vy | Läge | Bilder/s | Median | p95 | Flöde ms per bildruta |
|---|---|---|---|---|---|---|
| Dator | Glob | utan | 25,7 | 16,7 ms | 267 ms | – |
| Dator | Glob | snurr (utan flöde) | 5,2 | 150 ms | 333 ms | – |
| Dator | Glob | 0 | 25,7 | 16,7 ms | 267 ms | – |
| Dator | Glob | 1 000 | 5,0 | 167 ms | 317 ms | 0,4 |
| Dator | Glob | 5 000 | 5,1 | 167 ms | 300 ms | 1,4 |
| Dator | Platt | utan | 24,7 | 16,7 ms | 300 ms | – |
| Dator | Platt | 0 | 26,1 | 16,7 ms | 300 ms | – |
| Dator | Platt | 1 000 | 24,7 | 16,7 ms | 333 ms | 1,7 |
| Dator | Platt | 5 000 | 21,7 | 16,7 ms | 367 ms | 7,1 |
| Mobil 4× | Glob | utan | 15,5 | 16,7 ms | 350 ms | – |
| Mobil 4× | Glob | snurr (utan flöde) | 4,2 | 250 ms | 400 ms | – |
| Mobil 4× | Glob | 0 | 18,4 | 16,7 ms | 300 ms | – |
| Mobil 4× | Glob | 1 000 | 4,0 | 217 ms | 383 ms | 1,8 |
| Mobil 4× | Glob | 5 000 | 3,6 | 283 ms | 417 ms | 6,4 |
| Mobil 4× | Platt | utan | 12,5 | 16,7 ms | 750 ms | – |
| Mobil 4× | Platt | 0 | 12,4 | 16,7 ms | 717 ms | – |
| Mobil 4× | Platt | 1 000 | 6,6 | 33 ms | 917 ms | 9,2 |
| Mobil 4× | Platt | 5 000 | 4,7 | 50 ms | 867 ms | 31,2 |

Bilder/s under 60 även utan flöde kommer av omritningen av lagerbilden en gång per sekund (p95-kolumnen, 270–750 ms), som är som i dag när en besökare spelar upp. Medianen visar bildrutorna däremellan.

**Jämfört med före bygget** (samma miljö, [rapporten](2026-12-11-flodesmotor-slavhandeln.md) och mätningen 2026-12-03 i #2604): när flödet ritades på lagerbilden blev det 3,5–4,1 bilder/s på globen och 1–3 bilder/s i Platt vy *även med 0 prickar*, eftersom hela lagerbilden ritades om och laddades upp varje bildruta. Nu ritas den inte om, och i Platt vy rör sig flödet i full fart.

## Två rättelser under bygget

- **Klotet ritades om bakom Platt vy.** Först ritades globen om varje bildruta också medan Platt vy var öppen, och flödet i Platt vy fick 5 bilder/s. Nu ritar `Globe.commitFlow` inte om klotet medan Platt vy är öppen (bilden laddas upp nästa gång klotet ritas): 25 bilder/s, samma som utan flöde.
- **Flödets canvas i Platt vy har en bildpunkt per CSS-pixel**, inte skärmens upplösning: flödesbilden är bara 1024 bred, så fler bildpunkter blir inte skarpare. I mobilprofilen (täthet 2) gick 1 000 prickar då från 4,0 till 6,6 bilder/s (median 67 → 33 ms) och 5 000 från 3,6 till 4,7.

## Begränsningar, öppet

- **Programvarugrafik utan grafikkort.** Att rita klotet (tre sfärer med kantutjämning) tar här 150–270 ms per bildruta, så globvyn kan inte visa vad flödet kostar på riktig hårdvara: läget *snurr* utan flöde är lika långsamt. Strypningen påverkar bara huvudtråden, inte grafikprocessen, och liknar en telefon dåligt. Absoluta tal på en riktig dator och telefon blir mycket bättre, men det är inte bevisat här.
- Bruset mellan körningar är några bilder/s (två körningar samma dag gav 24,1 och 21,7 bilder/s för dator, Platt, 5 000).
- Målet "60 bilder/s med några tusen prickar" nås här i Platt vy på dator; på globen och i mobilprofilen avgör grafikkortet, som bara en riktig enhet kan visa. **Villkor 1 i beslutet (mätning på en riktig telefon) står kvar.**

## Mät på en riktig telefon

På datorn, i repot på grenen `claude/issue-399-flodesmotor`:

```
python3 -m http.server 8000 --bind 0.0.0.0
```

På telefonen (samma wifi, datorns adress i stället för `DATORNS-IP`), tryck sedan på Spela:

```
http://DATORNS-IP:8000/?flodesprov=1#y=1750&l=routes,areas,events
```

Med Android och `chrome://inspect` (eller Safari på en Mac för iPhone) ger samma rad i konsolen som i [förra rapporten](2026-12-11-flodesmotor-slavhandeln.md#mät-på-en-riktig-telefon) bilder per sekund. Jämför med samma adress utan `?flodesprov=1` och med uppspelningen igång.
