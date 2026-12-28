# 2026-12-28: klotet högre upp och några procent större på mobil, vanlig startvy (C1, del av #4572)

**DasKrokodil valde k1 och mellanreleasen 2026-12-26** (ordagrant i #4572, kommentar 8103901669).

**DasKrokodil (#4572, 2026-12-28), ordagrant:** "Ja till alla fyra" på granskningens C1–C4 ([ny-sida-2026-12-28.md](../storstadning/fas5/granskning/ny-sida-2026-12-28.md), avsnitt C), med rapportens rekommendationer. C1 var: "ja på mobil, flytta klotet upp och gör det några procent större; lämna datorn", och att pröva en vanlig vy (Medelhavet–Asien) i stället för polarvyn, med mammutmedaljen kvar.

## Vad som ändrats (bara nya sidan, bara mobil 400 px; datorn och `?vy=dagens` oförändrade)

- `js/globe.js`: två nya fält, `smalK` (klotets marginal i smal, stående skärm, förut fast 1,1) och `smalCamY` (kamerans y, förut `CAM_Y` = -0,06), med `setSmalView(k, camY)`. Utan anrop är beteendet exakt som förut.
- `js/amnen-ark.js`: nya sidan anropar `setSmalView(1.06, -0.3)`: klotet cirka 4 procent större och cirka 45 px högre.
- `js/medaljer.js`: när kortets platser ligger långt norrut (mitten mellan Giza och Wrangelön) begränsas kamerans bredd till 42° på mobil, så att kameran inte hamnar över polen. Det är en kameraändring: inga årtal, platser eller data är ändrade, och båda medaljerna ligger kvar.

## Min tolkning (byggsessionens, inte hans ord)

- "Några procent större" tolkade jag som 4 procent (marginal 1,06 i stället för 1,1). Större hade kolliderat med sidhuvudet.
- Polarvyn kom delvis av att Visste du?-kortet täckte södra halvan av klotet; efter C2 och lyftet syns Medelhavet, och med breddgräns 42° ligger Giza och Wrangelön båda i bild utan att Giza hamnar bakom knappen.

Mått och bilder: [startbild-k1.md](../storstadning/fas5/startbild-k1.md), avsnittet "C1".
