# Denisovanernas fynd från 2026: kontroll mot hela artiklarna (#4984)

Datum: 2027-01-01. Underlag: DasKrokodils ja 2026-12-28 till rekommendationen i #4984 (fynden som punkter, ytan ses över men växer inte mer än fynden ger stöd för).

## Vad som redan fanns

Punkterna och ytans nya text kom in med #5310. Då gick bara studiernas sammanfattningar att öppna. Nu har båda artiklarna i Nature lästs i sin helhet (utom metodbilagorna utanför artikelsidan). Licensen är CC BY-NC-ND, så de är bara länkade och ingen text eller data är kopierad.

## Fynden

| Fynd | Tid (år sedan) | Plats | Proteiner | Källa |
|---|---|---|---|---|
| Xujiayao | cirka 199 000–138 000 | Nihewanbäckenet, norra Kina (koordinat ur Wikipedia) | 18 proteiner och varianten COL1A2 R996K i en hjässbensbit och en underkäke | [Xing m.fl. 2026](https://doi.org/10.1038/s41586-026-11132-z) |
| Bianfugrottan | cirka 167 000–134 000 | Heqing, västra Yunnan: 26° 27′ 43,65″ N, 100° 09′ 55,45″ E | COL1A2 R996K i tre ben och två tänder | [Rao m.fl. 2026](https://doi.org/10.1038/s41586-026-10976-9) |

Båda är `source-checked`, inte `two-sources`.

## Vad som rättades

| Vad | Före | Efter |
|---|---|---|
| Bianfugrottans markör `[lon, lat]` | `[102.70889, 25.04944]` (Wikipedia om Yunnan), `locationPrecision: region` | `[100.1654, 26.46213]` (studiens koordinat), cirka 300 km därifrån, utan `locationPrecision` |
| Bianfugrottans anteckning | Sade att ingen källa anger koordinat | Lagrens datering och att benens egna uranseriedateringar gav lägre värden |
| Xujiayaos anteckning | `sources`: bara sammanfattningen öppnad | `disagreement`: [Ao m.fl. 2017](https://doi.org/10.1016/j.jhevol.2017.01.014) får cirka 370 000–260 000 år (bara sammanfattningen läst) |
| `data/sources.json` | | `wp-yunnan` borttagen (användes bara för den gamla markören), kontrolldatum och titlar uppdaterade |

Xujiayao-punkten visas nu med märket *osäkert*, eftersom källorna skiljer sig om åldern.

## Ytan "Denisovanernas område"

Ytan är en tolkning och ritas inte om. Före (innan #5310) och efter är `parts`, radie och tider desamma:

- delar: Denisovagrottan `[84.6762, 51.3976]` till Baishiya `[102.571, 35.448]`, och Baishiya till Sydostasiens öar `[114, -1]`
- radie 600 km, tid -99999 till -29999

Det som ändrades i #5310 var texten (`summary`, fem språk) och två källor. Skäl: båda fynden är äldre än ytans början (cirka 100 000 år sedan), så de ger inget stöd för ytan under den tid den visas. I denna ändring rörs ytan inte.

Avstånd från ytans mittlinjer, om frågan om geometrin tas upp: Bianfugrottan ligger cirka 550 km från delen Baishiya–öarna (inom radien), Xujiayao cirka 1 100 km från båda delarna (utanför).

## Öppna frågor till förhistorikern

- Är Xujiayaos yngre ålder rätt att visa, när en studie från 2017 får 370 000–260 000 år?
- Ska ytan börja tidigare än för 100 000 år sedan, nu när flera fynd är äldre? Det vore en ny tolkning och kräver DasKrokodils ja.

## Inte gjort

- Ytan har inte vuxit och ingen ny yta har ritats.
- `data/animationer/denisovaner.json` är oförändrad. Den har redan samma koordinat för Bianfugrottan.
- `data/sources.json` har två poster för var och en av de två artiklarna (en från animationen #4965, en från #5310). De är inte sammanslagna.
