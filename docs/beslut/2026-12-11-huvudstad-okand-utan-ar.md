# Huvudstad okänd när källorna nämner flera städer utan år (#3429)

**Datum:** 2026-12-11. DasKrokodils beslut: "för de städer där det inte finns år så skippar vi det. Man kan skriva något kort om att det är okänt eller liknande" (i tråden om #3384, del av #3074).

## Beslut

1. **Ingen huvudstad på kartan** för ett rike där källorna (Wikipedias faktaruta och Wikidata) nämner flera huvudstäder men inte när de gällde. Ingen stad väljs.
2. **Faktarutan säger det kort.** Raden "Huvudstad" nämner städerna som källorna anger. Under den står: "Källorna nämner flera huvudstäder men inte när de gällde, så ingen visas på kartan."
3. **Nytt valfritt fält** i gruppen i `data/empires/index.json`: `capitalUnknown` med `cities` (namn på fem språk), `sources` och `review`. Det används bara när riket saknar `capitals`.
4. Riken med `capitalUnknown` räknas inte till `tools/hamta_lokalt.py --huvudstader kvar`.
5. **Får källorna senare år**, tas `capitalUnknown` bort och riket får `capitals` som vanligt.

## Varför

Källpolicyn tillåter inte att ett år eller en stad gissas. Utan år går det inte att säga vilken stad som var huvudstad ett visst år, så kartan visar ingen. Läsaren får ändå veta vilka städer källorna nämner, och varför ingen visas.

## Följder

- 54 riken från hemhämtningen `inkommande/huvudstader-stader` får fältet, bland andra Persiska riket, Partherriket, Kush, Chola, Hettiterna och Grekisk-baktriska riket.
- Beslutet gäller inte riken där källorna säger att det inte fanns någon fast huvudstad. De står i `data/utkast/huvudstader/utan-huvudstad.txt` och får ingen rad.
- Ett nytt gränssnittsord (`facts.capitalUnknown`) finns på alla fem språken.
