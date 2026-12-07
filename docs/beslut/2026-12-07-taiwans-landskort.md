# Taiwans landskort (#2713)

**Datum:** 2026-12-07. **Beslut (DasKrokodil, 2026-12-05, kommentar i #2713):** Taiwan byggs som landskort, typ `country`, med konturen ur Natural Earth admin 0 som egen post, enligt arbetsgången i #1807 och med öppen not om statusfrågan enligt [omstridda-granser.md](../omstridda-granser.md), fall 10 (följer fall 21 för Kinas kort).

## Det som gjordes
1. **Plats:** `taiwan` i `data/platser.json`. Konturen är Natural Earths Taiwan (ISO 158, 1:50m via world-atlas, `python3 tools/platser_gransar.py --plats=taiwan`): huvudön och Kinmen. Penghu och Matsu ligger inte i konturen; det står i noten.
2. **Statusfrågan:** noten i `boundary.note` följer fall 10 ordagrant i sak: Sverige har inga diplomatiska förbindelser men omfattande band och ett handelskontor i Taipei, regeringen använder namnet Taiwan, ingen uttalad hållning om statusen hittad (UD, kontrollerad 2026-11-06). Kortet visar den linje kartdatan visar (vem som kontrollerar området), inte vem det tillhör. Inget eget ställningstagande.
3. **Händelser:** 16 nya, alla `source-checked` (Wikidata och engelska Wikipedia, öppnade 2026-12-07), inga fanns förut inom konturen (mätt före: 0). Fördelning: 2 förhistoria (Baxian-grottorna, Dapenkeng-kulturen, den senare kopplad till ursprungsfolkens förhistoria), 4 på 1600-talet, 10 efter 1800; krig 2 av 16 (12,5 %). Sju bär `scope: "place"` med `locationPrecision: "country"` där händelsen gäller hela Taiwan (markör vid Taipei); sju är `major` (högst nio krävs).
4. **Rikesperioder** (ur Cliopatria v0.2.1, punkt i Taipei, Tainan före 1642): Nederländska republiken 1642–1661, Södra Ming 1662–1682, Qingdynastin 1683–1876, Japanska imperiet 1895–1945, Republiken Kina 1946–1949, Taiwan (Republiken Kina) 1950–2024. Qingdynastin står i Cliopatria till 1899 och överlappar Japans period från 1895; listan visar den därför bara till 1876 (en periodgräns, krav i validatorn), och 1877–1894 blir en synlig lucka. Cliopatria visar Södra Ming för åren då Wikipedia beskriver Tungningriket; båda sakerna står öppet i `introNotes`.
5. **Hongkong:** Hongkongs tre händelser ligger utanför Kinas kontur och hör inte till Taiwan. De berörs inte här; förslag i issuet.
6. **Språk:** alla nya texter på sv, en, de, es och fr; antalet oöversatta texter ökar inte.

## Det som inte gjordes
- Inga händelser om Penghu eller Matsu (utanför konturen).
- Ingen two-sources: Wikidata (importerad delvis från Wikipedia) och Wikipedia räknas inte som oberoende. Kvar för en tredje, oberoende källa (till exempel forskningsartiklar eller Taiwans myndigheter) om någon vill höja nivån.
- Ursprungsfolkens egen historia efter förhistorien (till exempel Taiwans erkännande av ursprungsfolken, ursäkten 2016) saknas: ingen källa öppnades för den i den här omgången. Föreslås som nästa omgång.

## Berör
#2713, #1807, #2528, `data/platser.json`, `data/ortnamn/taiwan.json`, `data/handelser/`, `data/sources.json`, `tests/landskortet-riken.test.mjs`, `tests/rikeskortet-lander.test.mjs`, `tests/date-events.test.mjs`.
