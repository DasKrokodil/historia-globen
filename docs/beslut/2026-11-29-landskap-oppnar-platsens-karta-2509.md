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
