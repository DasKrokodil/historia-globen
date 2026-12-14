# Länderkort för hela världen: omgång 3, Nordafrika, södra Afrika och öarna (#3332)

**Datum:** 2026-12-11. Del av #3205, enligt [beslutet 2026-12-10](2026-12-10-alla-lander-och-jordens-historia.md) och [händelsegränsen tre](2026-12-11-handelsgrans-tre-for-lander.md) (DasKrokodil: "ta nästa omgång för Afrika").

## Vad som gjordes
1. **Omgång 3 (16 länder) räknades mot kravet på tre synliga händelser.** Räkningen är `placeEvents()` i `js/place-geo.js` på `data/events.json` utan `draft`, med gränsen ur Natural Earth, och är exakt för alla sexton (de åtta som inte fick kort kontrollerades också med riktig gräns, eftersom den grova uppskattningen kan ge för lågt tal).

| Land | Händelser | Kort |
|---|---|---|
| Marocko | 16 | ja |
| Tunisien | 16 | ja |
| Algeriet | 14 | ja |
| Libyen | 5 | ja |
| Zimbabwe | 4 | ja |
| Mauritius | 4 | ja |
| Botswana | 3 | ja |
| Namibia | 3 | ja |
| Zambia | 2 | nej, för få |
| Madagaskar | 2 | nej, för få |
| Malawi, Moçambique | 1 | nej, för få |
| Lesotho, Swaziland, Seychellerna, Komorerna | 0 | nej, för få |

De åtta länder som saknar kort läggs inte till som tomma kort. De får egna händelsebatchar och tas om när de har tre.
2. **Åtta landskort lades till** i `data/platser.json` med namn och `nameIn` på fem språk, `intro` och `introNotes` som övriga länder, gräns (Natural Earth, `tools/platser_gransar.py`), dagens huvudstad (Wikidatas P36 och Natural Earths `ADM0CAP` stämmer för alla åtta: `two-sources`), flagga och `history` (egna ord, `source-checked`) ur engelska Wikipedia.
3. **Flaggorna** för Algeriet, Marocko, Tunisien, Botswana, Namibia, Zimbabwe och Mauritius är de förenklade teckningar som redan fanns i `img/flags/`; jag jämförde dem med Commons-bilderna i `inkommande/lander-1` och färger och former stämmer. **Libyens flagga saknades** och är ritad som ny `img/flags/libya.svg` efter filens färgtabell (röd #e70013, svart, grön #239e46, vit), med halvmånens och stjärnans mått uppmätta på Commons-bilden; stjärnans lutning är förenklad. Botswanas flagga saknade en källpost; filsidans licens är PD-Botswana, PD-Shape och PD-ineligible, och en post lades till.
4. **Vapnen lades inte till** (SVG-originalen hämtas hemifrån). Listan ligger i `docs/utkast/issue-3332/vapen-lista.txt`. Libyen har ingen nuvarande vapenfil i underlaget som är entydig (regeringens sigill och 1977–2011 års vapen), så den raden ska bedömas när filen hämtats.
5. **Viktiga händelser (`major`)** markerades för Algeriet (`tassili-najjer-hallkonst`, `ibn-khalduns-muqaddima`, `augustinus-skriver-bekannelser`) och Marocko (`jebel-irhoud`, `al-qarawiyyin-grundas`, `marrakech-grundas`), inga krig, eftersom platser med fler än nio händelser kräver det (`tests/viktiga-platser.test.mjs`). Tunisien har redan viktiga händelser (`slaget-vid-zama`, `karthago-forstors`). Valet är mitt och granskas av `historiker` i batch före release.

## Omstridda frågor
- **Marocko och Västsahara:** konturen följer Natural Earth och omfattar inte Västsahara, i linje med [docs/omstridda-granser.md](../omstridda-granser.md), fall 9 (Cliopatria och UD:s hållning, kontrollerad 2026-11-06). Kortets `introNotes` får noten att statusen är omstridd och att Sverige inte har uttalat vem området tillhör. UD:s sida öppnades inte på nytt i den här körningen; hållningen kontrolleras igen vid release.
- **Mauritius:** Natural Earths kontur är bara huvudön. Rodrigues och de andra öarna ritas inte, vilket står i kortets `introNotes`. Frågor om Chagosöarna och Tromelin tas inte upp på kortet; ingen källa om dem har lästs i den här körningen.

## Källkontroll
Öppnade: landets artikel på engelska Wikipedia för alla åtta, och historikartikelns inledning för Algeriet, Libyen, Marocko och Tunisien (inledningarna ur `inkommande/lander-1`, hämtade 2026-12-11), Commons filsidor för Libyens och Botswanas flaggor (`action=raw`), Wikidatas huvudstäder (ur `lander.json`) och Natural Earths `ne_10m_populated_places_simple`. För Botswana, Namibia, Zimbabwe och Mauritius lästes bara landsartikeln, så texten och källposten bygger på den. Källorna är inte oense i något som skrivits.

## Följder
- `data/sources.json`: nya poster för Marockos artikel, fyra historikartiklar och två flaggor.
- Regionerna ingår inte ([beslutet 2026-11-14](2026-11-14-regionniva-per-land.md)).
- Fakta granskas i batch före release av `historiker` (och `geograf` för gränser, Västsahara och huvudstäder).
