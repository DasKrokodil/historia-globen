# Integritet och prestanda 2026-12-20: tolv beslut

**Datum:** 2026-12-20
**Beslutat av:** DasKrokodil. Svar i tråden: "Ja, gör issues av alla enligt rekommendationerna".
**Underlag:** [integritetsrapporten](../granskningar/2026-12-20-integritet/rapport.md) och [prestandarapporten](../granskningar/2026-12-20-prestanda/rapport.md) (PR #4237, del av #4103).

## Beslut

| # | Fråga | Beslut | Issue |
|---|---|---|---|
| 1 | Typsnitt och three.js serveras från historiagloben.se. Det ersätter arkitekturbeslut 6, men three.js stannar på version 0.160.0. | Ja | #4239 |
| 2 | En integritetssida på fem språk, som görs efter #4239 | Ja | #4240 |
| 3 | En ansvarig och en kontaktväg, med en funktionsadress och inte ett namn. En jurist får avgöra om formuläret räcker. | Ja | #4241 (utanför kod) |
| 4 | Turnstile laddas först när man trycker Skicka, och formulärtexten rättas | Ja | #4242 |
| 5 | HSTS slås på, först med en kort tid, och NEL stängs av i Cloudflare | Ja | #4243 |
| 6 | En knapp för att glömma inställningarna | Ja, låg prioritet | #4244 |
| 7 | Sök och följ blir snabbare med ett filter i koden. Datamodellen ändras inte. | Ja | #4245 |
| 8 | Färre rikesfiler hämtas i förväg | Ja | #4246 |
| 9 | three.js laddas som min-fil, turerna hämtas först när menyn öppnas, och bilderna cachas | Ja | #4247 |
| 10 | Mindre jordtextur på svaga enheter, efter prov på en riktig Chromebook och iPad | Ja | #4248 |
| 11 | Versionsmappar för cachning och minifiering i `dist/` | Nej, inte nu. "Inget byggsteg" gäller. | (inget) |
| 12 | Vilken enhet och vilket nät som är målet | En skolmobil eller Chromebook på ett delat nät om 10–20 Mbit/s. Det viktigaste måttet är hur mycket som hämtas före första bilden. | (gäller alla prestandaissues) |

Arkitekturbeslut 6 ändras först när #4239 slås ihop. Texten i CLAUDE.md och docs/referens/arkitektur-beslut.md uppdateras i samma pull request.
