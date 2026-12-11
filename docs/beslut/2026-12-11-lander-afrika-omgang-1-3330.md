# Länderkort för hela världen: omgång 1, Västafrika och Sahel (#3330)

**Uppdatering 2026-12-11:** gränsen sänktes samma dag från fem till tre händelser ([beslutet](2026-12-11-handelsgrans-tre-for-lander.md)); Burkina Faso och Liberia fick därför kort i en andra pull request. Tabellen nedan visar läget med fem.

**Datum:** 2026-12-11. Del av #3205, enligt [beslutet 2026-12-10](2026-12-10-alla-lander-och-jordens-historia.md) (DasKrokodil: "ja till rekommendationerna … kör dessa två nu"; 2026-12-11: "skapa först upp alla issues och börja sen med omgång 1 för Afrika").

## Vad som gjordes
1. **Nio omgångar skapades som issues** för alla 142 länder som saknas: Afrika #3330–#3332, Asien #3333–#3335, Amerika #3336–#3337 och Oceanien med Europas småstater och Ryssland #3338. Indelningen är bara till för att dela upp arbetet. Afrika och Asien har `redo`; de andra får det när de två är klara.
2. **Omgång 1 (16 länder) räknades mot kravet på fem synliga händelser** ([beslutet punkt 4](2026-12-10-alla-lander-och-jordens-historia.md)). Räkningen är `placeEvents()` i `js/place-geo.js` på `data/events.json` utan `draft`:

| Land | Händelser | Kort |
|---|---|---|
| Ghana | 10 | ja |
| Niger | 7 | ja |
| Mauretanien | 6 | ja |
| Senegal | 6 | ja |
| Kamerun | 5 | ja |
| Tchad | 5 | ja |
| Burkina Faso | 3 | nej, för få |
| Liberia | 3 | nej, för få |
| Sierra Leone | 2 | nej, för få |
| Benin, Kap Verde, Gambia, Guinea | 1 | nej, för få |
| Elfenbenskusten, Guinea-Bissau, Togo | 0 | nej, för få |

De tio länder som saknar kort läggs inte till som tomma kort. De får egna händelsebatchar (eget urval och källor, som temana) och tas om när de har fem.
3. **Sex landskort lades till** i `data/platser.json` med namn och `nameIn` på fem språk, `intro` och `introNotes` som övriga länder, gräns (Natural Earth, `tools/platser_gransar.py`), dagens huvudstad (Wikidatas P36 och Natural Earths `ADM0CAP` stämmer för alla sex: `two-sources`), flagga, och `history` (egna ord, `source-checked`) ur engelska Wikipedias landsartikel och historikartikel.
4. **Flaggorna** är de förenklade teckningar som redan fanns i `img/flags/` (Ghana `ghana-black-star`, Niger, Mauretanien, Senegal, Kamerun, Tchad). De jämfördes med Commons-filerna (bilderna i `inkommande/lander-1`) och stämmer i färger och former; proportionerna är inte filens egna (Niger är 6:7 på Commons). Licensen lästes per fil på Commons filsida (`action=raw`): public domain (PD-Ghana, PD-shape, PD-Mauritania, PD-Chad, PD-Cameroon, PD-ineligible). **Kameruns fil har dessutom CC BY-SA 4.0 på SVG-koden**, vilket står öppet i källposten.
5. **Vapnen lades inte till.** `emblems` kräver en SVG i `img/flags/`, och underlaget hemifrån hämtade bara PNG-förhandsbilder (960 px) för vapnen; SVG-originalet gav 429 i molnet (`upload.wikimedia.org`). Listan med filnamnen ligger i `docs/utkast/issue-3330/vapen-lista.txt`. Mauretanien har bara ett *National Seal* på Commons, ingen vapenfil.

## Källkontroll
Öppnade: landets artikel och historikartikeln på engelska Wikipedia (inledningarna ur `inkommande/lander-1`, hämtade 2026-12-11; för Senegal lästes dessutom avsnitten om tiden före kolonin, handelsstationerna och självständigheten i hela historikartikeln via `action=raw`; för Ghana, Niger, Mauretanien, Kamerun och Tchad bygger texten på inledningen i landsartikeln och historikartikeln), Commons filsidor (`action=raw`), Wikidatas huvudstäder (ur `lander.json`) och Natural Earths `ne_10m_populated_places_simple` (v5.1.2). Källorna är inte oense i något som skrivits. Två avvägningar: Senegals självständighet står som att Mali-federationen blev självständig 1960 och upplöstes 20 augusti (artikeln anger 4 april 1960 som självständighetsdag, men den dagen skrivs inte ut); Mauretaniens "200-talet e.Kr." följer artikeln ("omkring 3:e århundradet").

## Följder
- `data/sources.json`: 18 nya poster (`wp-*`, `wp-history-of-*`, `commons-flagga-*`).
- Regionerna ingår inte (egen uppföljning när de har fem händelser, [beslutet 2026-11-14](2026-11-14-regionniva-per-land.md)).
- Flyttar för huvudstäder med årtal (steg 2 i [beslutet 2026-12-10](2026-12-10-huvudstader-lander-3182.md)) är inte gjorda för dessa länder.
- Fakta granskas i batch före release av `historiker`.
