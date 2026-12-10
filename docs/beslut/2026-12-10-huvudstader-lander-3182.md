# Dagens huvudstad på landskorten (#3182)

Datum: 2026-12-10. Beslut av DasKrokodil ("Gör som rekommenderat" i #3182, del av #3074).

## Beslut

1. Länderna får sin huvudstad i två steg: först **dagens huvudstad** på korten för de 55 länderna och Grönland (landskap har ingen), sedan flyttar med årtal där källorna ger åren.
2. Uppgiften ligger i platsens egen post i `data/platser.json` som `capitals`, i samma form som rikenas `capitals` i `data/empires/index.json` men utan `polity`.
3. Visningen återanvänder rikenas: fyrkanten i pergament på kartan när platsen följs i Fokus, och en rad i kortet ("Huvudstad i dag"). Inga nya beroenden.
4. Datan hämtas och källkontrolleras som vanligt: Wikidatas egenskap huvudstad (P36) jämförd med Natural Earths orter (`ADM0CAP`), båda öppna (CC0 och public domain). Stämmer de blir nivån `two-sources`; har posten en not blir den `source-checked`.

## Varför

Korten sa ingenting om var landet styrs ifrån, fast rikenas faktarutor nu gör det (#3076). Dagens huvudstad är säker och lätt att kontrollera i två oberoende källor; flyttarna genom historien kräver årtal som källorna inte alltid ger, och tas därför för sig.

## Följder

- `schemas/platser.schema.json` och `scripts/validate-site.py` känner fältet.
- Nya texter `place.capital` och `place.capitals` på fem språk.
- Källor: `wikidata-huvudstad-lander` och `natural-earth-huvudstader` i `data/sources.json`.

## Steg 2 (samma dag)

Flyttarna med årtal, där två källor ger åren: Wikidatas P36 med start- och slutår och Wikipedias *List of former national capitals* (läst i sin helhet). Bara städer inom dagens gräns. Skiljer källorna sig används Wikidatas år och Wikipedias står öppet i noten. Kortet visar dagens huvudstad först och de tidigare i tidsordning; kartan visar den huvudstad som gällde året. Se `docs/datamodell.md`.
