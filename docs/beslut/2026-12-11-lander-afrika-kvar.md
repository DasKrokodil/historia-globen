# Länderkort för hela världen: de 25 afrikanska länder som återstod (del av #3205)

**Datum:** 2026-12-11. Del av #3205, enligt [beslutet att alla länder får kort](2026-12-11-alla-lander-far-kort.md) (DasKrokodil: "ta nästa omgång för Afrika"). Reglerna om tre händelser (som hoppade över 25 afrikanska länder) gäller inte längre för länder.

## Vad som gjordes
1. **25 landskort lades till** i `data/platser.json`: Burundi, Benin, Centralafrikanska republiken, Kongo-Brazzaville, Elfenbenskusten, Kap Verde, Djibouti, Gabon, Gambia, Guinea, Ekvatorialguinea, Guinea-Bissau, Komorerna, Lesotho, Madagaskar, Malawi, Moçambique, Seychellerna, Sierra Leone, Somalia, Sydsudan, São Tomé och Príncipe, Swaziland, Togo och Zambia. Varje kort har namn och `nameIn` på fem språk, `intro` och `introNotes` som övriga länder, gräns (Natural Earth, `tools/platser_gransar.py`), dagens huvudstad, flagga, vy och `history` (egna ord, `source-checked`) ur landets artikel på engelska Wikipedia. Historikartiklarna öppnades inte.
2. **Huvudstäder:** Wikidatas P36 och Natural Earths `ADM0CAP` stämmer (`two-sources`) för alla utom fem som har `source-checked` och en öppen not:
   - **Burundi:** Wikidata anger Gitega sedan 16 januari 2019, Natural Earth anger fortfarande Bujumbura. Kortet visar Gitega.
   - **Benin:** Wikidata (föredragen) och Wikipedia anger Porto-Novo, Natural Earth anger Cotonou. Kortet visar Porto-Novo.
   - **Ekvatorialguinea:** Wikidata anger Ciudad de la Paz sedan 3 januari 2026, Natural Earth anger fortfarande Malabo. Kortet visar Ciudad de la Paz.
   - **Sydsudan:** Natural Earth markerar ingen huvudstad; Juba enligt Wikidata och Wikipedia.
   - **Swaziland:** Mbabane stämmer i båda, men Wikidata anger också Lobamba; noten säger det.
   Elfenbenskusten har Yamoussoukro (Natural Earth listar både Yamoussoukro och Abidjan; Wikidata anger Yamoussoukro som föredragen sedan 1983).
3. **Flaggor:** nio nya filer lades till i `img/flags/` (Burundi, Kongo-Brazzaville, Kap Verde, Komorerna, Lesotho, Malawi, Moçambique, Seychellerna, Ekvatorialguinea). De är Commons-filerna själva, bara utan XML-prolog, titel och fast storlek. De sexton befintliga flaggfilerna jämfördes med Commons-bilderna och färger och former stämmer. Sju av dem (Benin, Gabon, Guinea, Elfenbenskusten, Madagaskar, Sierra Leone, Togo) saknade en källpost för Commons-filsidan och fick en. Licenserna är de som filsidornas mallar anger (alla public domain), kontrollerade 2026-12-11.
4. **Vapnen lades inte till.** SVG-originalen hämtas hemifrån; listan ligger i `docs/utkast/issue-3205-afrika-kvar/vapen-lista.txt`.
5. **Händelsegräns:** inga av länderna har fler än två händelser, så ingen `major` behövdes.

## Omstridda frågor
- **Somalia och Somaliland (fall 13):** Natural Earths kontur för Somalia utesluter Somaliland (som ritas som eget område). Hargeisa och Berbera ligger alltså utanför Somalias kort. UD:s landsida nämner inte Somaliland som eget land, och de flesta kartor räknar det som en del av Somalia. Noten i kortet säger öppet vad konturen gör. **Fråga till DasKrokodil:** ska Somalias kontur i stället omfatta Somaliland (då behövs en egen gränsfil), eller är noten tillräcklig?
- **Komorerna och Mayotte:** konturen följer Natural Earth och omfattar inte Mayotte. Enligt Wikipedia gör Komorerna anspråk på ön med stöd av AU och FN, medan Frankrike förvaltar den. Noten säger det.

## Källkontroll
Öppnade: landets artikel på engelska Wikipedia för alla 25 (inledningarna ur `inkommande/lander-1`, hämtade 2026-12-11), Commons filsidor (licensmallar) och SVG-filer för flaggorna, Wikidatas huvudstäder (ur `lander.json`), Natural Earths `ne_10m_populated_places_simple` samt `docs/omstridda-granser.md`. Källorna är inte oense i något som skrivits utöver det som står i noterna ovan.

## Följder
- `data/sources.json`: nya poster för Commons-flaggor och Wikipedia-sidor (bland annat `wp-comoros`, `wp-sao-tome-and-principe`).
- Regionerna ingår inte ([beslutet 2026-11-14](2026-11-14-regionniva-per-land.md)).
- Fakta granskas i batch före release av `historiker` (och `geograf` för gränser, Somaliland och huvudstäder).
