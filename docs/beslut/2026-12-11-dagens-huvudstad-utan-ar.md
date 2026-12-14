# Dagens huvudstad för hela perioden när källorna inte anger år (#3381)

**Datum:** 2026-12-11. DasKrokodils beslut: "Ja till 3381, sätt redo och ta den" (alternativ 1 i #3381, del av #3074).

## Beslut

1. **Dagens huvudstad får gälla hela perioden** för en modern stat (`modernState`) när Wikipedias faktaruta och Wikidata anger samma stad som huvudstad i dag, men ingen av de öppnade källorna anger sedan när eller nämner någon annan huvudstad under statens period på kartan. Posten i `capitals` får då inget `from` eller `to`.
2. **Osäkerheten står öppet i en not** på fem språk: källorna anger staden som huvudstad i dag men inte sedan när, och ingen av dem nämner någon annan huvudstad under perioden.
3. **Nivån blir högst `source-checked`**, aldrig `two-sources`, eftersom noten behövs.
4. **Stadsstater** (Monaco) får statens eget namn, och Wikipedias förklaring står i noten.
5. **Ny uppgift rättar posten.** Anger en källa senare en annan huvudstad eller ett år, får posten det året och den tidigare staden läggs till.

## Varför

Hemhämtningen till #3359 (`tools/hamta_lokalt.py --huvudstader-sedan`) gav år för åtta stater (omgång 17, #3376) men inget år och ingen tidigare huvudstad för Nepal, Nicaragua, Liberia, Andorra, Liechtenstein, San Marino och Monaco. Källpolicyn kräver att osäkerhet visas öppet ("cirka", spann, not) i stället för falsk exakthet. En not gör det utan att något hittas på, och nivån höjs inte.

## Följder

- De sju staterna får huvudstad i samma pull request som det här beslutet.
- Beslutet gäller bara moderna stater. Historiska riken med flera huvudstäder utan år väntar som förut.
