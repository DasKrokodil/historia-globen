# Landskap öppnar platsens karta automatiskt (#2509)

**Datum:** 2026-11-29. **Beslut (DasKrokodil, i chatten):** alternativ A i förstudien [docs/forstudier/2026-11-29-landskapsvy-2509.md](../forstudier/2026-11-29-landskapsvy-2509.md), och rekommendationen på sista frågan.

## Beslut
1. **Ingen ny landskapsvy.** Platsens karta (regionvyn, #1641) är vyn för landskap. Inga nya lager läggs till i den.
2. **Platsens karta öppnas automatiskt** när man börjar följa ett landskap som får den (högst 5 grader på marken), och fokusraden får en genväg till den.
3. **Ingen rikesrad i rutan nu.** Frågan tas igen när punkt 2 har setts i verkligheten; då är det ett eget issue, och `historiker` granskar landskapens `periods` före bygget.
4. **Inte beslutat:** nedtonade grannkonturer (B), Lappland och gränsen på 5 grader, namnet "Platsens karta" överallt. Väntar.

## Varför
Röran i Blekinge 1680 kom av Fokus på globen med alla världslager i världsskala. Platsens karta är redan läsbar för landskapet; det som saknades var vägen dit.

## Berör
#2509, #1641, `js/focus/place.js`, `js/controllers/region.js`, `data/ui/{sv,en,de,es,fr}.json` (i uppföljande issue).

## Genomfört i #2514
- **Automatisk öppning:** `js/focus/place.js` (`start`) anropar `app.region.autoOpen` för landskap som får platsens karta (`autoOpensRegion` i `js/region-frame.js`: typen `landskap` och högst 5 grader på marken). Länder (Sverige, Danmark, Aotearoa, Grönland) och Lappland öppnar ingen vy av sig själva.
- **Fokusraden:** knappen `#focus-region` ("Platsens karta") öppnar vyn och byter, medan vyn är öppen, till "Tillbaka till globen" eller "Tillbaka till Platt karta" efter vilken vy man kom från. Den visas för varje plats som får platsens karta, alltså också Danmark och Grönland (där vyn öppnas med knappen, inte automatiskt). Escape och Lämna platsens karta fungerar som förut. På en låg liggande yta (högst 480 px hög) är genvägen dold medan vyn är öppen, eftersom rutan har Lämna platsens karta och fokusraden annars inte ryms på en rad.
- **För liten yta:** samma fall som knappen i kortet: platsen ramas in i Platt vy och statusraden säger det (`place.flatShown`).
- **Delad länk till `f=place:<id>` (punkt 5, prövat):** en länk öppnar inte platsens karta. Adressen innehåller inte vyn, och `js/controllers/address.js` sätter kameran efter att fokuset startat, så en automatisk vy skulle slåss med länkens kamera. En länk ger därför Fokus på globen som förut, med genvägen i fokusraden. Adressformatet är oförändrat. Vill DasKrokodil att länkar också ska öppna vyn är det ett nytt beslut (kräver ett värde i adressen).
- **Arket i mobil:** vyn öppnas en tick efter att kortet ritats, eftersom arket annars återställs till halvt läge och regionvyn faller tillbaka till Platt vy.
