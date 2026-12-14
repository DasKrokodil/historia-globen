# Länderkort för hela världen: alla asiatiska länder som återstod (#3335, del av #3205)

**Datum:** 2026-12-11. Del av #3205, enligt [beslutet att alla länder får kort](2026-12-11-alla-lander-far-kort.md) (DasKrokodil: "gör alla för Asien i samma PR").

## Vad som gjordes
1. **14 landskort lades till** i `data/platser.json`: Brunei, Kambodja, Indonesien, Laos, Malaysia, Mongoliet, Myanmar, Nordkorea, Filippinerna, Singapore, Sydkorea, Thailand, Östtimor och Vietnam. Det är alla länder i Asien som fortfarande saknade kort (kontrollerat mot Natural Earths id i `data/platser.json`); Asien 3 (#3335) tas därmed i en enda pull request. Varje kort har namn och `nameIn` på fem språk, `intro` och `introNotes` som övriga länder, gräns (Natural Earth, `tools/platser_gransar.py`), dagens huvudstad, flagga, vy, `history` (egna ord, `source-checked`) ur landets artikel på engelska Wikipedia, och ortnamn. Historikartiklarna öppnades inte.
2. **Huvudstäder:** Wikidatas P36 och Natural Earths `ADM0CAP` stämmer (`two-sources`) för alla utom **Malaysia**, som har `source-checked` och en öppen not: Wikidata anger Kuala Lumpur (föredragen) och även Putrajaya, Natural Earth anger Kuala Lumpur. Indonesien visar Jakarta (Wikidata anger också Nusantara, men med avfärdad rang, `deprecated`).
3. **Flaggor:** Kambodjas, Laos och Myanmars flaggor saknades och är Commons-filerna själva (utan XML-prolog, titel och fast storlek). De elva befintliga flaggfilerna jämfördes med Commons-bilderna och färger och former stämmer. Östtimors flagga fick en källpost för Commons-filsidan. Licenserna är de som filsidornas mallar anger (alla public domain), kontrollerade 2026-12-11.
4. **Vapnen lades inte till.** SVG-originalen hämtas hemifrån; listan ligger i `docs/utkast/issue-3205-asien-kvar-2/vapen-lista.txt`. Laos listade vapen är den från 2025.
5. **Omstridda frågor:** Sydkoreas kort har en not om Dokdo/Takeshima (fall 16 i [docs/omstridda-granser.md](../omstridda-granser.md)): klipporna ligger utanför konturen (punktprov 2026-12-11) och inga händelser ligger där. Östtimors kontur är Natural Earths (inklusive Oecusse). Indonesiens kontur är Natural Earths.

6. **Viktiga händelser (`major`)** behövdes för Indonesien (21 händelser, ingen markerad): `homo-erectus-ngandong`, `homo-floresiensis`, `borobudur-byggs`, `samalas-utbrottet-1257`, `batavia-1619`, `tambora-1815` och `indonesiens-sjalvstandighet`. Sydkorea (29) och Vietnam (19) hade bara krigshändelser markerade, så för att korten inte ska pausa bara vid krig lades `hangul-skapas`, `tripitaka-koreana` och `joseon-grundas` (Sydkorea) samt `vietnams-sjalvstandighetsforklaring-1945`, `kejsarstaden-i-hue-byggs` och `bronstrummor-fran-dong-son` (Vietnam) till, som för Pakistan och Afghanistan. Valet är mitt och granskas av `historiker` i batch före release. Därför ändrades filerna i `data/handelser/` och `data/events.json` och `data/genererat/` byggdes om.
7. **Verktygsfix:** `tools/ortnamn.py` gav Mongoliet två poster för ISO-numret 398 (Kazakstan och Bajkonur, som delar numret i Natural Earth), och Bajkonurs post bröt testet om ortmarginalen. Nu får bara den närmaste posten per ISO-nummer ett namn; den överflödiga posten togs bort ur `data/ortnamn/mongoliet.json` (resten av filen är oförändrad).

## Källkontroll
Öppnade: landets artikel på engelska Wikipedia för alla 14 (inledningarna ur `inkommande/lander-1`, hämtade 2026-12-11), Commons filsidor (licensmallar) för Kambodjas, Laos, Myanmars och Östtimors flaggor, Wikidatas huvudstäder (ur `lander.json`), Natural Earths `ne_10m_populated_places_simple` samt `docs/omstridda-granser.md`. Källorna är inte oense i något som skrivits.

## Följder
- `data/sources.json`: nya poster för Commons-flaggor och Wikipedia-sidor (bland annat `wp-timor-leste`).
- Regionerna ingår inte ([beslutet 2026-11-14](2026-11-14-regionniva-per-land.md)).
- Fakta granskas i batch före release av `historiker` (och `geograf` för gränser och huvudstäder).
