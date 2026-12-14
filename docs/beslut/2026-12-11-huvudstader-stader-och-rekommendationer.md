# Huvudstäder: städerna i faktarutorna och hur de sista rikena hanteras (#3384)

**Datum:** 2026-12-11. DasKrokodils beslut: "Ja, skapa issuet för punkt 1 som redo och ta den. Följ även de andra rekommendationerna" (del av #3074).

## Beslut

1. **Städerna i faktarutorna hämtas hemifrån.** `tools/hamta_lokalt.py --huvudstader kvar --stader` läser länkarna i faktarutans fält `capital`, `capital_exile` och `seat`, slår upp varje länkad stads Wikidata-id via engelska Wikipedia och hämtar stadens läge, namn på fem språk och engelska artikel ur Wikidata. Skriptet väljer ingen stad och inget år. Agenten jämför och skriver `capitals` enligt källpolicyn, som förut.
2. **Flera huvudstäder efter varandra utan år väntar.** Anger källorna flera städer men inte när rikets huvudstad flyttade, får riket ingen huvudstad tills en källa anger åren.
3. **Samtidiga huvudstäder visas tillsammans.** När källan själv säger att städerna var huvudstäder samtidigt (till exempel sommar- och vinterhuvudstad) får varje stad en egen post för samma tid, med en not på fem språk om stadens roll, som för Sydafrika och Sri Lanka (omgång 18).
4. **Riken utan huvudstad får ingen.** När källorna säger att riket saknade fast huvudstad (till exempel ett kringresande hov) markeras ingen. Datamodellen ändras inte. Rikets id läggs i `data/utkast/huvudstader/utan-huvudstad.txt` med skälet, så att hämtningen hoppar över det.
5. **Oense källor tas ett rike i taget**, med en not på fem språk och högst `source-checked`. Det gäller också en stad som bara var huvudstad före eller efter rikets period på kartan.
6. **Israel och Palestina får ingen huvudstadsmarkering**, eftersom Jerusalems status är omstridd internationellt. Båda står i `utan-huvudstad.txt`.
7. **Kina får en post per stat med år**, med `polity` för delarna (Republiken Kina, Kinesiska kejsardömet 1915–1916 och Folkrepubliken Kina), när källorna anger städer och år för var och en.
8. **Irland och Georgien får rätt artiklar.** Rikenas källor pekade inte på staterna. `data/utkast/huvudstader/extra-titlar.txt` lägger till "Republic of Ireland", "Georgia (country)" och för Kina "Republic of China (1912–1949)" och "China" i hämtningen.

## Varför

Efter omgång 19 saknar omkring 200 riken huvudstad. De flesta har en faktaruta som länkar till en eller flera städer, men de hämtade filerna saknade läget för städer som Wikidata inte angav som huvudstad. Utan läget kan ingen markering ritas, och molnet stoppas med 429 av Wikipedia och Wikidata. En enda hemhämtning ger läget för alla länkade städer på en gång.

Punkterna 2–7 följer källpolicyn: inget år eller ingen stad gissas, osäkerheten syns i noten, och en omstridd uppgift markeras inte som om den vore avgjord.

## Följder

- DasKrokodil kör hämtningen hemifrån (kommandot står i `docs/hamta-lokalt.md`). Därefter läggs huvudstäderna in i omgångar.
- `--huvudstader kvar` och `--huvudstader-sedan kvar` hoppar över riken i `utan-huvudstad.txt`.
- Ett rike tas bort ur `utan-huvudstad.txt` om en källa senare anger en huvudstad som inte är omstridd.
