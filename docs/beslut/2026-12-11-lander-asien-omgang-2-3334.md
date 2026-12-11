# Länderkort för hela världen: omgång 2 för Asien, Central- och Sydasien (#3334)

**Datum:** 2026-12-11. Del av #3205, enligt [beslutet 2026-12-10](2026-12-10-alla-lander-och-jordens-historia.md) och [händelsegränsen tre](2026-12-11-handelsgrans-tre-for-lander.md) (DasKrokodil: "ta nästa omgång för Asien").

## Vad som gjordes
1. **Omgång 2 (12 länder) räknades mot kravet på tre synliga händelser.** Räkningen är `placeEvents()` i `js/place-geo.js` på `data/events.json` utan `draft`, med gränsen ur Natural Earth, och är exakt för alla tolv.

| Land | Händelser | Kort |
|---|---|---|
| Pakistan | 14 | ja |
| Afghanistan | 12 | ja |
| Bangladesh | 9 | ja |
| Uzbekistan | 9 | ja |
| Kazakstan | 7 | ja |
| Sri Lanka | 5 | ja |
| Kirgizistan | 3 | ja |
| Turkmenistan | 2 | nej, för få |
| Nepal, Tadzjikistan | 1 | nej, för få |
| Bhutan, Maldiverna | 0 | nej, för få |

De fem länder som saknar kort läggs inte till som tomma kort. De får egna händelsebatchar (ett samlat issue för Asien skapas när de tre omgångarna är gjorda) och tas om när de har tre.
2. **Sju landskort lades till** i `data/platser.json` med namn och `nameIn` på fem språk, `intro` och `introNotes` som övriga länder, gräns (Natural Earth, `tools/platser_gransar.py`), dagens huvudstad, flagga och `history` (egna ord, `source-checked`) ur engelska Wikipedias artikel om landet. Historikartiklarna öppnades inte; texten bygger på landsartikelns inledning.
3. **Huvudstäder:** Wikidatas P36 och Natural Earths `ADM0CAP` stämmer för Afghanistan, Bangladesh, Kirgizistan, Kazakstan (Natural Earth kallar staden Nur-Sultan men anger Astana i `nameascii`), Pakistan och Uzbekistan (`two-sources`). **Sri Lanka** har `source-checked` och en öppen not: Wikidata anger både Colombo och Sri Jayawardenepura Kotte, Natural Earth Colombo, och Wikipedia beskriver Colombo som verkställande och rättslig och Kotte som lagstiftande huvudstad. Tidigare huvudstäder (Almaty, Rawalpindi) lades inte till, som i övriga omgångar.
4. **Flaggorna:** Bangladesh, Kirgizistan, Kazakstan och Uzbekistan var de förenklade teckningar som redan fanns; jag jämförde dem med Commons-bilderna och färger och former stämmer. **Afghanistans, Sri Lankas och Pakistans flaggor saknades** och är Commons-filerna själva (oförändrade utom att fast storlek ersatts av `viewBox`), med nya källposter. Den befintliga filen `img/flags/pakistan-crescent-star.svg` (används av riket Pakistan i `data/empires/index.json`) visas utan halvmåne när den jämförs med Commons-bilden; det är ett separat fel som rapporteras i ett eget issue.
5. **Vapnen lades inte till** (SVG-originalen hämtas hemifrån). Listan ligger i `docs/utkast/issue-3334/vapen-lista.txt`. Afghanistans enda vapen i underlaget är talibanstyrets, och dess motiv och licens bedöms när filen hämtats.
6. **Viktiga händelser (`major`)** markerades för Afghanistan (`rabatakinskriften`, `bamiyans-buddhastatyer-huggs-ut`, `bamiyan-buddhorna-forstors`), Pakistan (`mehrgarh`, `mohenjo-daro`, `indusskriften`, `lahoreresolutionen-1940`) och Bangladesh (`forsta-kolerapandemin-1817`, `rahima-banu-sista-fallet-av-variola-major-1975`). Länderna hade redan `major` på krig (som uppspelningen begränsar till tre, #2714), så icke-krigshändelserna lades till för att korten inte ska pausa bara vid krig. Valet är mitt och granskas av `historiker` i batch före release.

## Omstridda frågor
- **Kashmir (fall 11):** Pakistans kontur är Natural Earth som den är (Muzaffarabad och Gilgit ligger innanför, Srinagar, Aksai Chin och Siachen utanför). Noten använder samma formulering som Indiens kort (#2527): kortet visar vem som kontrollerar områdena och inte vem de tillhör, och ingen svensk hållning har hittats. Inga händelser ligger på de omstridda områdena (kontrollerat mot alla händelser i Pakistans kontur). UD:s reseavrådan öppnades inte på nytt i den här körningen (kontrollerade 2026-11-06).
- **Afghanistan:** landets nuvarande styre är enligt Wikipedia inte erkänt av det internationella samfundet. Kortet visar landet och dess gräns, inte en regering, och noten säger det. Flaggan är den som talibanstyret använder (Wikidata anger den som landets flagga; filsidan säger att den infördes 1997). **Fråga till DasKrokodil:** ska kortet visa den flaggan, eller ingen flagga tills en gemensam princip finns för de facto-styren?

## Källkontroll
Öppnade: landets artikel på engelska Wikipedia för alla sju (inledningarna ur `inkommande/lander-1`, hämtade 2026-12-11), Commons filsidor och SVG-filer för Afghanistans, Sri Lankas och Pakistans flaggor, Wikidatas huvudstäder (ur `lander.json`), Natural Earths `ne_10m_populated_places_simple` samt `docs/omstridda-granser.md` (fall 11). Källorna är inte oense i något som skrivits.

## Följder
- `data/sources.json`: tre nya flaggposter.
- Regionerna ingår inte ([beslutet 2026-11-14](2026-11-14-regionniva-per-land.md)).
- Fakta granskas i batch före release av `historiker` (och `geograf` för gränser, Kashmir och huvudstäder).
