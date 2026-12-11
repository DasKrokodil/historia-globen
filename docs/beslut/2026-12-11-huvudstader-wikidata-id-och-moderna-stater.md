# Huvudstäder för riken utan Wikidata-id och för moderna stater (#3303)

**Datum:** 2026-12-11. DasKrokodils beslut: "moderna riken, stater, länder ska också få huvudstäder. Ja till rekommendationerna i 3303" (del av #3074).

## Beslut

1. **Moderna stater får också huvudstäder.** Grupperna med `modernState` i `data/empires/index.json` får `capitals` med samma regler som andra riken: år, läge, källor och nivå, och en not när källorna skiljer sig. Landskortens huvudstäder i `data/platser.json` (beslutet om #3182) står kvar. Stämmer en stat med ett landskort, är dess källor redan kontrollerade och får användas.
2. **Hämtverktyget hittar id:t självt.** `python3 tools/hamta_lokalt.py --huvudstader kvar` slår först upp kandidater till Wikidata-id via Wikipedias API för riken utan `wd-`-källa i faktarutan. Kandidaterna kommer från rikets engelska Wikipedia-källor och från rikets och delarnas engelska namn. Sedan hämtas varje kandidats etikett, beskrivning, typ och år och, som förut, huvudstäderna (P36) och artikelns faktaruta. Verktyget väljer ingen kandidat.
3. **Agenten avgör vilken kandidat som är riket.** Det ska inte vara en flagga, ett slag eller en stad, och åren ska ungefär stämma. Riket får en `wd-`- och en `wp-`-källa i `data/sources.json`. Huvudstäderna skrivs sedan i omgångar enligt källpolicyn: `two-sources` bara när Wikipedias faktaruta och Wikidata anger samma stad och det inte behövs någon not, annars högst `source-checked`.
4. **Faktarutor ingår inte.** Riken utan faktaruta (72 med bara Cliopatria som källa) får bara `capitals`, med källorna i varje huvudstads `sources`. Faktarutor till dem blir i så fall ett eget issue.

## Varför

Efter omgång 12 (#3301) saknade 418 riken huvudstad. Av dem hade 269 ingen Wikidata-källa: 115 historiska riken och 154 moderna stater. För dem frågade hämtningen aldrig Wikidata om huvudstaden. Att slå upp id:n för hand i molnet går inte, eftersom Wikimedia svarar med 429 eller ett felmeddelande (beslut 2026-12-09). Enligt beslutet 2026-12-10 om skript för stora hämtningar ska skriptet själv hitta allt som återstår.

## Följder

- `tools/hamta_lokalt.py` får ett id-varv: filerna `wikipedia-id-*.json` och `wikidata-kandidater-*.json`, och fältet `kandidater` i `huvudstader.json`. `tools/huvudstader_lokalt.py` visar kandidaterna. Proven finns i `tests/hamta-lokalt-test.py`.
- Datan kommer i senare pull requests, i omgångar som förut.
