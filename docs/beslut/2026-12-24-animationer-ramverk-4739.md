# Animationer på globen: ramverket och månskuggan 1919 (#4739)

Beslutat: DasKrokodil 2026-12-24 ("Bygg dessa", om förslagen från designpanelen i #4732). **Datum:** 2026-12-24 · **Del av:** #4739 · Bygger vidare på [ögonblicken](2026-12-03-ogonblick-pulse.md).

Hans ja omfattar de nya fälten i `data/moments.json` som panelen föreslog. Det är alltså en godkänd ändring av datamodellen.

## Beslut
1. **En animation är ett ögonblick.** `data/moments.json` får typen `animation` bredvid `pulse` och `launch`. Den startas med samma knapp i faktarutan, **Spela ögonblick**.
2. **Nya fält, bara för typen `animation`:** `scene` (vilken scen som ritar, fast lista i schemat), `review` och `sources` (rörelsen är en faktauppgift och följer källpolicyn), `caption` (vad som är beräknat, förkortat och tillagt), `steps` (texter i tidsordning) och `track` (källans egna mätvärden, med källa). `duration` får vara högst 20 sekunder för en animation; de andra typerna har kvar 4 sekunder.
3. **Provläge.** Animationerna syns bara med `?prova=animationer` på dev. Utan provläget är knappen och kartan som förut.
4. **Inget startar av sig självt.** Besökaren trycker själv, och kan stoppa, spela om och stänga (även med Escape).
5. **Lugn rörelse** (valet i Lager eller webbläsarens inställning) visar bara slutbilden. Platt karta visar också bara slutbilden.
6. **Märkningen "Illustration, inte skalenlig"** står i rutan hela tiden, tillsammans med `caption` och en länk till källan.
7. **Månskuggan 1919** är första animationen. Vägen, tiden, bredden och solens höjd är de 198 raderna i NASA:s tabell över förmörkelsen 29 maj 1919 (`nasa-espenak-se1919-bantabell`). Alla rader jämfördes med den öppnade sidan 2026-12-24 utan avvikelse.

## Varför
Fakta och rörelse ligger i data och inte i koden, så att varje animation kan källkontrolleras för sig. Uppspelaren, märkningen och lugnet är gemensamma, så att nästa animation bara behöver en ny post och en ny scen.

## Att känna till
- `data/moments.json` laddas av alla besökare, även utan provläget. Därför ligger mätvärdena sedan 2026-12-24 i egna filer, `data/animationer/<händelse>.json`, som hämtas när animationen spelas. `track` i `moments.json` är sökvägen dit.
- Katastroferna följer varsamhetsreglerna i #4739 och granskas av `historiker` före ihopslagning.
- DasKrokodil bedömer innan något går ur provläget.
