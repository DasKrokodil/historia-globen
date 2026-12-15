# Skog förr ur pollen (#3667) och klimatzoner med fyra perioder (#55)

**Datum:** 2026-12-15. DasKrokodil skrev "gör som rekommenderat" i chatten efter förstudierna i pull request [#3795](https://github.com/DasKrokodil/historia-globen/pull/3795).

**Underlag:** [förstudien om skogens historia](../forstudier/2026-12-15-skogens-historia-3667.md) och [förstudien om klimatzoner](../forstudier/2026-12-15-klimatzoner-55.md), båda med öppna frågor i avsnitt 6.

## Beslut

**Skogens historia (#3667)**

1. **Ja till "Skog förr (pollen, uppskattning)" för Europa**, ur LandClimII (PANGAEA 937075, CC BY 4.0), som ett bildlager (`kind: "lager"`) med en skiva per tidsfönster, märkt "Uppskattning ur pollen, inte en karta från tiden". Nordamerika (REVEALS, Dryad, CC0) läggs till när filen har hämtats.
2. **Osäkra rutor visas randiga:** rutor med bara en liten sjö eller en myr (kvalitet 2) och rutor där medelfelet är minst lika stort som värdet. Rutor utan pollen har ingen färg.
3. **Alla 25 tidsfönster** (9751 f.Kr.–1949). Varje skiva gäller exakt sitt fönster; den yngsta slutar 1949 och därefter gäller "Skog i dag (2021)" (#3666).
4. **Ingen global modellbild nu:** inte KK10 eller HYDE (har ingen skog) och inte LUH2 (oklar licens, 5,8 GB, modellkategori, skulle kräva ett nytt beroende i verktyget).

**Klimatzoner (#55)**

5. **#55 tas upp igen** (var parkerat sedan 2026-12-02) som ett bildlager på globen med **fyra perioder 1901–1930, 1931–1960, 1961–1990 och 1991–2020** ur Beck m.fl. 2023, i fem huvudgrupper, avslaget från början. Före 1901 ritas ingenting. Inte i platsens karta och inte som kartbotten. Expertvillkoren från 2026-12-02 gäller.
6. **Licensen:** arkivposten (DataCite) och artikeln säger CC BY 4.0, och det räcker. Att projektets webbsida länkar till CC BY-NC 4.0 skrivs öppet i källposten ("Källorna skiljer sig"), på samma sätt som för HYDE:s två licenser.
7. **Ihop med riken och religion:** en text i teckenförklaringen, ingen spärr i Lager.
8. **BIOME 6000 (vegetation för 6 000 år sedan):** inget byggs; först en kort förstudie om hur punkter som inte är händelser ska visas.

## Följer av

- Underissues: #3796 (läs in skogsunderlaget och källposter), #3797 (verktyg), #3798 (lagret, `beslut-krävs` tills DasKrokodil sett skärmbilden), #3799 (Nordamerika); #3800 (läs in klimatfilerna och källposten), #3801 (verktyg), #3802 (lagret, `beslut-krävs` tills skärmbilden), #3803 (BIOME 6000, `beslut-krävs`).
- Inget av detta kräver en ny lagertyp eller ändrad arkitektur: skivorna är vanliga bildlagerskivor (Europa med `bounds`). Färgrutor, märken och texter på fem språk läggs till i byggena.
- Underlaget hämtas hemifrån med `python3 tools/hamta_lokalt.py --namn naturdata-1 --naturdata --push` (grenen `inkommande/naturdata-1`). #3796 och #3800 påbörjas först när grenen finns.
- Klimatissuena ligger i milstolpen "Senare: innehåll, paket och teknik", där #55 ligger, eftersom "Version 9: Atlas och jämförelse" är stängd. Vilken release de hamnar i avgör DasKrokodil.
