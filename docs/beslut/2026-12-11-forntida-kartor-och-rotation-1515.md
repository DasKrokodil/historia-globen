# Verktyg för forntida kartskivor och roterade punkter (#1515)

**Datum:** 2026-12-11 (del av #397, steg H; följer [2026-11-14-jordens-historia-design.md](2026-11-14-jordens-historia-design.md) punkt 2, 7 och 10)

## Beslut
1. **Två verktyg, båda i förväg på en dator:** `tools/forntida_kust.mjs` gör PaleoCoastlines shapefiler till skivor i samma form som `data/land.json` (en fil per tidssteg, 4096 × 2048, path), och `tools/forntida_rotation.py` flyttar en plats i dag till var den låg för ett visst antal miljoner år sedan. Webbläsaren får inget nytt och repot inget nytt beroende. Beskrivning och mätningar: [docs/forntida-kartor.md](../forntida-kartor.md).
2. **Projektionen med d3-geo (Node, `NODE_PATH`), som `tools/land_10m.mjs`.** Samma bibliotek och samma konvention som redan används för Natural Earth; shapefile-läsaren är egen (polygoner, typ 5) så att inget paket behövs. d3-geo är inget beroende i repot.
3. **Rotationen räknas i ren Python utan GPlates och utan paket:** samma regler som GPlates (sfärisk interpolering mellan rader i samma följd, sammansättning uppåt till platta 000). GPlates behövs alltså inte ens lokalt. Skälet: modellfilerna är små och reglerna få, och det ger en funktion som kan köras av vem som helst och provas utan nätverk.
4. **Samma rotationsfil som kartan:** v19o_r1c ur samma Zenodo-post. En punkt får plattan av den plattpolygon som gäller i dag och innehåller punkten; ligger den i flera väljs det lägsta plattnumret; ligger den i ingen (öppet hav), saknar plattan rotation eller åldern ligger utanför rotationerna kastas ett fel. Ingenting gissas.
5. **Ingen förfining.** Projektionen ritar varje kant rakt (`precision(0)`) och lägger inga punkter mellan källans; verktyget mäter och varnar om en skiva blir tätare än källan. Mätt: 461 964 punkter i källan, 462 330 i path (klippningen vid datumgränsen och polen).
6. **Ytor som innesluter en pol** lindas av ESRI och d3 åt samma håll och fylls rätt av d3; en ring som ändå är fel lindad vänds och räknas, och verktyget stannar om en yta täcker mer än ett halvklot. På de 81 kustskivorna vändes ingen.
7. **Fynd i #52 ska roteras med `forntida_rotation.py`, inte tas ur PBDB:s `pln`/`pla`.** PBDB använder en annan plattmodell (plattor som 302 och 485 finns inte i v19o_r1c; medianavvikelsen mot den här modellen är 9° för dinosaurier och 47° för trilobiter). Mätning: 78 % av 2 088 roterade dinosauriefynd hamnar på land i närmaste kartsteg, mot 49 % med PBDB:s koordinater och 33 % utan rotation. Se docs/forntida-kartor.md.
8. **Skivorna läggs inte in i repot här** (det är #51). Mätt storlek för alla 81 kustskivor: 6,0 MB, 10–217 kB per skiva; kontinentalsocklarna 1,6 MB.

## Det som inte avgjordes
- Om skivorna behöver förenklas ytterligare för webbläsaren (6 MB sammanlagt, men en skiva i taget laddas): #51 avgör efter att ha sett dem i kartan.
- Källans readme säger "version 7.2" medan Zenodo-posten heter 7.3. Polygonerna är oförändrade enligt readme; skivorna anges som v7.3 enligt posten.
- Starten efter #1510 (resten av licenskontrollen) hoppades över på DasKrokodils uttryckliga begäran. Licensen CC BY 4.0 är läst i Zenodo-postens metadata och readme; #1510 återstår.

## Berör
Issue #1515, #397, #51 (skivorna), #52 (fynden), #1510. Källpost `paleocoastlines-v7-3` i `data/sources.json`.
