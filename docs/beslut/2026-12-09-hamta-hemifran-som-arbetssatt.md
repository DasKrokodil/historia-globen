# Hämta hemifrån är standard för stora eller stoppade nedladdningar

**Datum:** 2026-12-09

## Beslut
DasKrokodil skrev 2026-12-09: "det här sättet att använda skript för att hämta bilderna var så effektivt så vill jag att vi gör i fortsättningen." Därför gäller:

1. Behöver ett issue många filer (fler än ungefär 10), originalfiler, SVG eller stora bilder, eller svarar Wikimedia med 429 i molnet, hämtas filerna hemifrån med `tools/hamta_lokalt.py`. Små hämtningar som fungerar i molnet (miniatyr via `Special:FilePath?width=960`, `commons.wikimedia.org`-sidor) görs som förut.
2. Agenten förbereder en lista eller ett färdigt kommando och ger det till DasKrokodil som kodblock, ett kommando per block, med `--push` (gren `inkommande/<namn>`). Andreas kan köra samma verktyg för sina agenters issues.
3. Agenten hämtar grenen och kör `tools/bild_hamta.py … --lokal-mapp inkommande/<namn>`. Metadata och licens hämtas och kontrolleras strikt som vanligt; avvisad licens avvisas även om filen finns.
4. Verktyget kontrollerar aldrig licens eller motiv. Det gör agenten per fil mot Commons beskrivningssida; källpolicyn och [bilder.md](../referens/bilder.md) gäller oförändrade.
5. `inkommande/<namn>/` tas bort i agentens pull request och kommer aldrig in på `main`. Färdiga och dubblerade `inkommande/*`-grenar raderas av DasKrokodil.
6. Inga upprepade försök mot en stoppad adress: efter tre nekade anrop skrivs "ej hämtad" och agenten går vidare, utan att vänta på `Retry-After`.

## Varför
Molnsessionernas gemensamma adress strypas av Wikimedia (429, `Retry-After: 600`), mest på `upload.wikimedia.org` och på originalfiler. Från DasKrokodils dator gick 22 landskapsvapen och 73 kandidatbilder på några minuter, utan väntan eller upprepade anrop. Ingen ny källa, inget nytt beroende (bara Pythons standardbibliotek) och inga ändrade tak.

## Berör
[docs/hamta-lokalt.md](../hamta-lokalt.md), `tools/hamta_lokalt.py`, `tools/bild_hamta.py` (`--lokal-mapp`), [bilder-riktiga.md](../bilder-riktiga.md) punkt 5b, [arbetssatt.md](../referens/arbetssatt.md), CLAUDE.md, AGENTS.md. Bygger på [landskapsvapenbeslutet 2026-12-09](2026-12-09-landskapsvapen-omgang-2-2553.md).
