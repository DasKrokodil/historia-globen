# Sök förstår årtal i standardvyn (storstädning, #5099, UX-fynd 6)

**Datum:** 2026-12-28

**Beslutat:** DasKrokodil sa ja till fynd 6 i #5099 ("1066 ska ge träff; följ ämnesvyns beteende eller erbjud Hoppa till året"). Bakgrund: DasKrokodil valde k1 och mellanreleasen 2026-12-26 (#4572, kommentar 8103901669).

**Val:** Standardvyn följer ämnesvyns beteende. Skriver man bara ett årtal i Sök och följ ("1066", "1066 e.Kr.", "2550 f.Kr.") visas händelserna vars tidsspann täcker året, högst 30, de som börjar just då först och korta spann före långa. Träffen öppnas som andra händelseträffar. Skälet: en träff som öppnar något är mer användbar än en rad som bara flyttar tiden, och Hoppa till år finns redan som egen knapp.

**Kod:** `js/ar-sokning.js` (ny, ren logik), kopplad i `js/main.js` (`focusMenu.searchEvents`). Ämnesvyns egen variant (`js/amnen-hemvy.js`, provläget) är orörd. Ingen ny text, inget nytt adressfält, inga nya beroenden.

**Test:** `tests/ar-sokning.test.mjs` och webbläsarkontrollen "Sök (#5099): ett årtal ger träffar".
