# Slavhandelns flöde slås på för besökare (#399)

**Datum:** 2026-12-24
**Status:** gäller när DasKrokodil har sett flödet och slagit ihop pull requesten.

## Beslut
Prickarna längs slavhandelns vägar visas för alla när lagret Linjer är på. De syns bara på etapper och årtionden med källbelagda siffror.

## Varför
DasKrokodil skrev i #399 den 24 december 2026: "399 gör klart denna". Det ersätter hans ja tidigare samma dag till att flödet förblir avstängt tills fler fria källor finns.

| Villkor | Hur det är uppfyllt |
|---|---|
| Mätning på en riktig telefon (beslut 2026-12-11) | DasKrokodil, iPhone 14 Pro, 2026-12-19, med provdatan: flöt bra i båda vyerna, telefonen blev lite varm. |
| Teckenförklaring med källa och länk så länge flödet syns (#3750) | Enheten och källan syns även när förklaringen är hopfälld. |
| Källbelagda siffror med spann, en etapp per källväg (beslut 2026-12-15) | Tio vägar ur Manning och Liu, [rapporten](../granskningar/2026-12-24-flodet-tio-vagar-399.md). |
| Granskning | `geograf`, `historiker` och `ux-tillganglighet` samt ett översättningspass 2026-12-24. Blockerande fynd är åtgärdade. |
| Stilla vid paus och minskad rörelse (beslut 2026-12-11) | Provat i webbläsarkontrollen. |

Flödet döljs i jämförelsen av två tider, i regionvyn och på nedtonade linjer.

## Berör
`js/controllers/flow.js`, `js/controllers/render.js`, `js/layers/lines.js`, #399, #3750. `?prova=flode` är borttaget.
