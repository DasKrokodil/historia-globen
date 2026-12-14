# Länderkort för hela världen: omgång 1 för Asien, Västasien och Kaukasus (#3333)

**Datum:** 2026-12-11. Del av #3205, enligt [beslutet 2026-12-10](2026-12-10-alla-lander-och-jordens-historia.md) och [händelsegränsen tre](2026-12-11-handelsgrans-tre-for-lander.md) (DasKrokodil: "ta nästa omgång för Asien").

## Vad som gjordes
1. **Omgång 1 (18 länder) räknades mot kravet på tre synliga händelser.** Räkningen är `placeEvents()` i `js/place-geo.js` på `data/events.json` utan `draft`, med gränsen ur Natural Earth, och är exakt för alla arton.

| Land | Händelser | Kort |
|---|---|---|
| Irak | 40 | ja |
| Turkiet | 37 | ja |
| Iran | 27 | ja |
| Israel | 22 | ja |
| Saudiarabien | 13 | ja |
| Syrien | 12 | ja |
| Palestina | 11 | ja |
| Kuwait | 6 | ja |
| Armenien | 4 | ja |
| Libanon | 3 | ja |
| Jemen, Azerbajdzjan, Georgien | 2 | nej, för få |
| Förenade arabemiraten, Bahrain | 1 | nej, för få |
| Jordanien, Oman, Qatar | 0 | nej, för få |

De åtta länder som saknar kort läggs inte till som tomma kort. De får egna händelsebatchar (ett samlat issue skapas när de tre Asienomgångarna är gjorda) och tas om när de har tre.
2. **Tio landskort lades till** i `data/platser.json` med namn och `nameIn` på fem språk, `intro` och `introNotes` som övriga länder, gräns (Natural Earth, `tools/platser_gransar.py`), dagens huvudstad, flagga och `history` (egna ord, `source-checked`) ur engelska Wikipedias artikel om landet. Historikartiklarna öppnades inte; texten bygger på landsartikelns inledning.
3. **Huvudstäder:** Wikidatas P36 och Natural Earths `ADM0CAP` stämmer för Turkiet, Irak, Iran, Saudiarabien, Syrien, Kuwait, Libanon och Armenien (`two-sources`). **Israel** och **Palestina** har `source-checked` och en öppen not, se nedan.
4. **Flaggorna:** Turkiet, Irak, Israel, Palestina, Saudiarabien, Kuwait, Libanon och Armenien var de förenklade teckningar som redan fanns i `img/flags/`. **Irans och Syriens flaggor saknades** och är Commons-filerna själva (`Flag of Iran.svg`, `Flag of Syria (2025-).svg`, hämtade med `curl` och oförändrade utom att fast bredd och höjd ersatts av `viewBox`); två nya källposter lades till. Syrien visar flaggan som gäller sedan 2025 enligt filsidan.
5. **Vapnen lades inte till** (SVG-originalen hämtas hemifrån). Listan ligger i `docs/utkast/issue-3333/vapen-lista.txt`. Turkiet har ingen vapenfil i underlaget.
6. **Viktiga händelser (`major`)** markerades eftersom platser med fler än nio händelser kräver det (`tests/viktiga-platser.test.mjs`): Saudiarabien (`al-wusta`, `mustatilerna-i-arabien`, `muhammeds-forsta-uppenbarelse`, `hijra`), Syrien (`jordbrukets-borjan`, `tell-brak-vaxer-till-stad`, `palmyras-tulltaxa`), Palestina (`jerikos-torn`, `dodahavsrullarna`, `jesu-fodelse`), Israel (`misliya`, `person-jesus`, `babs-helgedom-i-haifa-fardig-1953`), Turkiet (`gobekli-tepe`, `lydiska-mynt`, `hagia-sofia-byggs-532`, `osmanska-riket`, `konstantinopels-fall`, `person-mustafa-kemal-ataturk`), Iran (`kyros-grundar-perserriket`, `persepolis-byggs`, `person-avicenna`, `safaviderna-tar-makten-1501`, `iranska-revolutionen`) och Irak (`kilskriften`). Länderna hade redan `major` på flera krig (till exempel Irak åtta, Israel sex); uppspelningen pausar vid högst tre av dem (#2714), och taket nio före kapningen gör att Irak bara rymde en markering till. Valet är mitt och granskas av `historiker` i batch före release.

## Omstridda frågor
- **Golanhöjderna (fall 4):** UD räknar Golan som ockuperat område som inte ingår i Israel inom 1967 års gränser. Natural Earths kontur för Israel omfattar Golan (Katzrin, Quneitra och Majdal Shams ligger innanför), och en ren urklippning går inte: Natural Earths omstridda område Golan täcker inte hela remsan öster om Israels kontur och ger slivrar. Kortet följer därför Natural Earth och säger det öppet i `introNotes` för Israel och Syrien. Två händelser ligger på Golan (`golanhojderna-1967`, `tararnas-dal-1973`) och räknas in i Israels kort. **Fråga till DasKrokodil:** ska Golan klippas bort ur Israels kontur med ett eget steg i `tools/platser_gransar.py` (jag föreslår att det görs i ett eget issue), eller räcker den öppna noten?
- **Västbanken, Östra Jerusalem och Gaza (fall 3):** Palestinas kort följer Natural Earth (id 275) och omfattar de tre områdena; Israels kontur gör det inte. Noten i Palestinas `introNotes` nämner att Sverige erkände Staten Palestina 30 oktober 2014 och att UD beskriver områdena som ockuperade (UD:s två sidor, kontrollerade 2026-11-06, öppnades inte på nytt i den här körningen).
- **Jerusalem:** Natural Earths punkt för Jerusalem (35,207 Ö, 31,778 N) ligger inom Palestinas kontur på kortet. Israels huvudstad står därför som `source-checked` med en öppen not (Wikipedia: regeringssäte och av Israel utropad huvudstad; Östra Jerusalem är enligt UD ockuperat område). Palestinas huvudstad är Ramallah (Wikidata P36 med rang normal; Natural Earth markerar den som regionhuvudstad), och noten säger att Staten Palestina har utropat Jerusalem. Kortet tar ingen ställning till stadens status.
- **Nagorno-Karabach (fall 12):** Armeniens kontur (Natural Earth) omfattar inte området (Stepanakert ligger utanför). Noten återger UD:s text om att Azerbajdzjan återupprättade kontrollen hösten 2023.

## Källkontroll
Öppnade: landets artikel på engelska Wikipedia för alla tio (inledningarna ur `inkommande/lander-1`, hämtade 2026-12-11), Commons filsidor och SVG-filer för Irans och Syriens flaggor, Wikidatas huvudstäder (ur `lander.json`), Natural Earths `ne_10m_populated_places_simple`, samt `docs/omstridda-granser.md` (fall 3, 4, 9, 12). Där engelska Wikipedia gör värderande tillägg om pågående konflikter (till exempel i Israels och Irans inledningar) har inget av det tagits med; texterna återger bara datum och sakförhållanden ur inledningen. Källorna är inte oense i något som skrivits.

## Följder
- `data/sources.json`: nya poster för landsartiklarna som saknades (Palestina) och två flaggor.
- Regionerna ingår inte ([beslutet 2026-11-14](2026-11-14-regionniva-per-land.md)).
- Fakta granskas i batch före release av `historiker` (och `geograf` för gränser, Golan, Palestina, Nagorno-Karabach och huvudstäder).
