# Somalias landskort omfattar Somaliland (fall 13)

**Datum:** 2026-12-11. Följer på [länderkorten för Afrika](2026-12-11-lander-afrika-kvar.md). DasKrokodil godkände rekommendationen: "gör Somaliland-ändringen i en egen pull request".

## Beslut
Somalias kontur omfattar Somaliland i norr. Skälen:
- Landskort följer de erkända gränserna, som för Abchazien (Georgien) och Nagorno-Karabach (Azerbajdzjan) enligt [docs/omstridda-granser.md](../omstridda-granser.md).
- UD:s sida om Somalia nämner inte Somaliland som eget land (regeringen.se, kontrollerad 2026-11-06, fall 13). Cliopatria räknar också Hargeisa till Somalia.
- Utan ändringen hörde händelser i Hargeisa och Berbera inte till något landskort.

## Vad som ändrats
1. `tools/platser_gransar.py`: ny funktion `somaliland_till_somalia()` som slår ihop Somaliland och Somalia i world-atlas (båge 442 är den gemensamma gränsen) på samma sätt som `norra_cypern_till_cypern()`. Somaliland blir därmed inte heller en egen granne.
2. `data/platser.json`: gränsen och grannarna är omkörda för Somalia, Etiopien och Djibouti (de enda platser som hade Somaliland som granne). Hargeisa, Berbera och Burao ligger nu innanför Somalias gräns; Mogadishu och Garowe fortsatt.
3. Noten på Somalias kort (på fem språk) säger öppet att konturen omfattar Somaliland, att Natural Earth ritar det som eget område, och att området enligt engelska Wikipedias artikel om Somalia i praktiken styrs av det delvis erkända Republiken Somaliland. Det Wikipedia-stycket öppnades i den här körningen (sidan "Somalia", faktarutan och kartans förklaring).
4. `docs/omstridda-granser.md`, fall 13: "Gjort"-rad tillagd.

## Källkontroll
Öppnade: Natural Earth via world-atlas 2.0.2 (båge- och ringkontroll), engelska Wikipedias artikel om Somalia (inkommande/lander-1, 2026-12-11), `docs/omstridda-granser.md` fall 13. Jag fann ingen uppgift om årtalet då Somaliland började styra sig självt och skrev därför inget årtal i noten.

## Följder
- Fakta granskas i batch före release av `geograf` (gränsen) och `historiker`.
