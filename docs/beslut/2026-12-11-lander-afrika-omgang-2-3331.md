# Länderkort för hela världen: omgång 2, Centralafrika, Stora sjöarna och Afrikas horn (#3331)

**Datum:** 2026-12-11. Del av #3205, enligt [beslutet 2026-12-10](2026-12-10-alla-lander-och-jordens-historia.md) och [händelsegränsen tre](2026-12-11-handelsgrans-tre-for-lander.md) (DasKrokodil: "ta nästa omgång för Afrika").

## Vad som gjordes
1. **Omgång 2 (16 länder) räknades mot kravet på tre synliga händelser.** Räkningen är `placeEvents()` i `js/place-geo.js` på `data/events.json` utan `draft`, med gränsen ur Natural Earth. För de sju länder som fick kort är räkningen exakt. För de andra är det den grova uppskattningen med 0,15° buffert, som kan ge något för höga tal, så de ligger i verkligheten på samma tal eller lägre.

| Land | Händelser | Kort |
|---|---|---|
| Sudan | 13 | ja |
| Kongo-Kinshasa | 12 | ja |
| Tanzania | 12 | ja |
| Angola | 5 | ja |
| Eritrea | 4 | ja |
| Rwanda | 3 | ja |
| Uganda | 3 | ja |
| Kongo-Brazzaville | 1 | nej, för få |
| São Tomé och Príncipe | högst 2 | nej, för få |
| Somalia, Sydsudan | högst 1 | nej, för få |
| Centralafrikanska republiken, Gabon, Ekvatorialguinea, Burundi, Djibouti | 0 | nej, för få |

De nio länder som saknar kort läggs inte till som tomma kort. De får egna händelsebatchar och tas om när de har tre.
2. **Sju landskort lades till** i `data/platser.json` med namn och `nameIn` på fem språk, `intro` och `introNotes` som övriga länder, gräns (Natural Earth, `tools/platser_gransar.py`), dagens huvudstad, flagga och `history` (egna ord, `source-checked`) ur engelska Wikipedias landsartikel och historikartikel.
3. **Flaggorna** för Angola, Rwanda, Uganda, Eritrea, Sudan och Tanzania är de förenklade teckningar som redan fanns i `img/flags/`. Jag jämförde dem med Commons-bilderna i `inkommande/lander-1`, och färger och former stämmer. **Kongo-Kinshasas flagga saknades** och är ritad som ny `img/flags/dr-congo.svg` efter filens färgtabell (#007fff, #ce1021, #f7d618) och beskrivning, med bandets bredd och stjärnans storlek uppmätta på Commons-bilden. Jämförelsen sida vid sida stämmer. Filsidans licens: PD-Democratic Republic of the Congo och PD-ineligible.
4. **Vapnen lades inte till** (SVG-originalet kräver hämtning hemifrån). Listan med filnamn ligger i `docs/utkast/issue-3331/vapen-lista.txt`.
5. **Viktiga händelser (`major`)** behövs för platser med fler än nio synliga händelser (`tests/viktiga-platser.test.mjs`). Jag markerade tre per land, inga krigshändelser: Kongo-Kinshasa `ishangobenet`, `kongofristaten` och `kimbangu-predikar-1921`; Sudan `jebel-sahaba`, `kermariket` och `muhammad-ahmad-utropar-sig-till-mahdi`; Tanzania `kilwa-pa-sin-hojd`, `said-bin-sultan-flyttar-till-zanzibar` och `zinjanthropus-hittas-i-olduvai-1959`. Valet är mitt och granskas av `historiker` i batch före release.

## Källkontroll
Öppnade: landets artikel och, utom för Sudan, historikartikeln på engelska Wikipedia (inledningarna ur `inkommande/lander-1`, hämtade 2026-12-11), Commons filsida för Kongo-Kinshasas flagga (`action=raw`), Wikidatas huvudstäder (ur `lander.json`) och Natural Earths `ne_10m_populated_places_simple`. Huvudstädernas läge: Wikidata och Natural Earth stämmer för alla utom Tanzania (`two-sources`).

Där källorna skiljer sig:
- **Tanzania:** Wikidata anger Dodoma som huvudstad (från 1996) och Wikipedias landsartikel säger att den federala huvudstaden ligger i Dodoma, men Natural Earth har Dar es-Salaam som `ADM0CAP`. Kortet visar Dodoma på nivån `source-checked` med en öppen `note`; koordinaten är Natural Earths ort Dodoma.
- **Sudan:** underlaget gav fel historikartikel (*Turco-Egyptian Sudan*). Historiktexten bygger därför bara på landsartikeln, och källan är bara `wp-sudan`.
- **Angola:** namnet saknades i underlaget. Wikidatas sidlänkar ger titeln "Angola" på sv, en, de, es och fr.

## Följder
- `data/sources.json`: 9 nya poster (`wp-*`, `wp-history-of-*`, `commons-flagga-kongo-kinshasa`); flaggornas övriga källposter fanns.
- Regionerna ingår inte ([beslutet 2026-11-14](2026-11-14-regionniva-per-land.md)).
- Fakta granskas i batch före release av `historiker` (och `geograf` för gränser och huvudstäder).
