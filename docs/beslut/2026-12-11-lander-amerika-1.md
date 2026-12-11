# Länderkort för hela världen: Amerika, omgång 1 (32 länder, del av #3205)

**Datum:** 2026-12-11. Del av #3205, enligt [beslutet att alla länder får kort](2026-12-11-alla-lander-far-kort.md). DasKrokodil: "två PR:ar, börja med Amerika". Omgångarna #3336 (Karibien och Centralamerika, 20 länder) och #3337 (Sydamerika och Kanada, 12 länder) tas därför i en pull request. Oceanien, Europas småstater och Ryssland (#3338) kommer i en egen.

## Vad som gjordes
1. **32 landskort lades till** i `data/platser.json`.
   - Karibien: Antigua och Barbuda, Barbados, Bahamas, Kuba, Dominica, Dominikanska republiken, Grenada, Haiti, Jamaica, Saint Kitts och Nevis, Saint Lucia, Trinidad och Tobago, Saint Vincent och Grenadinerna.
   - Centralamerika: Belize, Costa Rica, Guatemala, Honduras, Nicaragua, Panama, El Salvador.
   - Sydamerika: Argentina, Bolivia, Brasilien, Chile, Colombia, Ecuador, Guyana, Paraguay, Surinam, Uruguay, Venezuela.
   - Nordamerika: Kanada.
   Det är alla länder i Amerika som saknade kort (kontrollerat mot Natural Earths id i `data/platser.json`).
   Varje kort har namn och `nameIn` på fem språk, `intro` och `introNotes` som övriga länder, gräns (Natural Earth, `tools/platser_gransar.py`), dagens huvudstad, flagga, vy, `history` (egna ord, `source-checked`) ur landets artikel och dess historikartikel på engelska Wikipedia, och ortnamn.
2. **Huvudstäder:** Wikidatas P36 och Natural Earths `ADM0CAP` stämmer (`two-sources`) för alla utom **Bolivia**, som har två: La Paz (regeringens säte) och Sucre (författningsenlig huvudstad). Båda står i Wikidata och Natural Earth; de har `source-checked` och en öppen not om rollerna (Wikipedia, `wp-bolivia`). Brasilien visar Brasília; Rio de Janeiro har slutdatum 1960 i Wikidata och tas inte med. Antiguas huvudstad heter i Wikidata "Saint John's, Antigua och Barbuda" på svenska och saknar tyskt namn; kortet visar "Saint John’s" på alla språk (egen skrivning av samma namn).
3. **Flaggor.** De äldre flaggfilerna i `img/flags/` med landsnamn (till exempel `barbados.svg`, `bolivia-tricolour.svg`) är tonade teckningar för rikeslagret, med andra färger än landets flagga, och används inte på landskorten. Därför lades **24 nya filer** till (`<land>-flag.svg`): 18 är Commons-filerna själva, bara utan XML-prolog, titel och fast storlek; Ecuadors, El Salvadors och Haitis visar bara flaggans fält, eftersom filerna med statsvapnet är mycket stora (0,2–0,3 MB; vapnet kan läggas till senare). Åtta länder (Brasilien, Kuba, Dominikanska republiken, Guyana, Paraguay, Surinam, Saint Vincent och Grenadinerna, Belize) hade redan trogna filer och källposter. Alla licenser är de som Commons filsidors mallar anger (alla public domain), kontrollerade 2026-12-11; en källpost per filsida i `data/sources.json`. Bolivias flagga är den trefärgade utan vapen, som Wikidata anger.
4. **Vapnen lades inte till.** SVG-originalen hämtas hemifrån; listan ligger i `docs/utkast/issue-3205-amerika-1/vapen-lista.txt`.
5. **Viktiga händelser (`major`):** Brasilien (16 synliga händelser), Chile (20) och Kanada (17) hade ingen markerad, och testet kräver minst en när en plats har fler än nio. Jag markerade `palmares-quilombo`, `brasiliens-sjalvstandighet`, `lei-aurea-1888`, `brasilia-invigs` (Brasilien), `monte-verde`, `moai-rapa-nui`, `slaget-vid-maipu`, `jordbavningen-i-valdivia-1960`, `militarkuppen-i-chile-1973` (Chile) och `lanse-aux-meadows`, `dorsetkulturen`, `quebec-grundas-1608`, `insulin-forsta-patienten` (Kanada). Valet är mitt och granskas av `historiker` i batch före release. Övriga länder har högst nio händelser (Ecuador nio) och behöver ingen markering; 19 av de 32 korten har högst två händelser, nio av dem inga.

## Omstridda frågor
- **Guayana Esequiba (fall 22 i [docs/omstridda-granser.md](../omstridda-granser.md)):** Natural Earths kontur räknar området väster om Essequibofloden till Guyana, som förvaltar det. Både Guyanas och Venezuelas kort har en not om att Venezuela gör anspråk på en del av området utan att styra det. UD:s sidor har inte öppnats, så ingen svensk hållning anges. Väntar på DasKrokodils ok.
- **Belize och Guatemala:** gränsen följer Natural Earth; ingen särskild not lades till, eftersom Wikipedias underlag inte tar upp tvisten i de inledningar som lästes.
- Övriga konturer är Natural Earths (1:50m).

## Källkontroll
Öppnade: landets artikel och historikartikel på engelska Wikipedia för alla 32 (inledningarna ur `inkommande/lander-1`, hämtade 2026-12-11), Commons filsidor (licensmallar) och SVG-filer för 24 flaggor, Wikidatas huvudstäder (ur `lander.json`), Natural Earths `ne_10m_populated_places_simple` och `docs/omstridda-granser.md`. Där källorna ger olika uppgifter skrevs inte det som skiljer sig (till exempel mayakulturens slutskede i Belize, där landsartikeln och historikartikeln anger olika slutår, nämns inte med år; Bahamas första bestående bosättning 1648 eller 1649 anges inte).

## Följder
- `data/sources.json`: nya poster för Commons-flaggor och Wikipedia-sidor.
- Regionerna ingår inte ([beslutet 2026-11-14](2026-11-14-regionniva-per-land.md)).
- Fakta granskas i batch före release av `historiker` (och `geograf` för gränser och huvudstäder).
