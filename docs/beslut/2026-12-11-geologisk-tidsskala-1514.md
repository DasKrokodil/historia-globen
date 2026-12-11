# Den geologiska tidsskalan som data (#1514)

**Datum:** 2026-12-11 (del av #397, steg G; följer beslutet [2026-11-14-jordens-historia-design.md](2026-11-14-jordens-historia-design.md) punkt 5 och 9)

## Beslut
1. **Filen `data/geologi.json`** (schema `schemas/geologi.schema.json`) har eon, era och period ur ICS-tabellen: 4 eoner, 10 eror och 22 perioder. Tiden är år före nutid som spann (`oldest`, `youngest`, i miljoner år), med källans egen felmarginal (`margin`, tabellens "±") och flaggan `approx` (tabellens "~"). Tabellversionen står i `table.version`. Formatet står i [datamodell.md](../datamodell.md).
2. **Tabellversion 2026-06, inte 2024-12.** Issuet pekade ut 2024-12, men ICS har sedan dess gett ut 2026-06 (PDF och datafil). Eon-, era- och periodgränserna är **oförändrade** mellan de två (ändringarna i 2026-06 gäller bara etager och epoker i trias och perm; datafilens egna ändringsanteckningar och en radvis jämförelse av de två PDF-tabellerna visar det). Därför gäller den nyare, och filen säger det öppet.
3. **Källor och kontroll.** Gränserna är lästa ur ICS:s egen datafil för tabellen (`chart.ttl` i i-c-stratigraphy/chart, CC BY 4.0) och kontrolleras av `tools/geologi_ics.py` mot (a) den tryckta PDF-tabellen, varje gräns med "±" och "~", och (b) Macrostrat (CC BY 4.0). Verktyget skriver ingenting om något inte stämmer. Alla 70 jämförda gränser stämde mot Macrostrat (Hadeikum finns inte där). Status `source-checked` för alla: Macrostrat och PDF är avläsningar av samma ICS-tabell och räknas därför inte som en oberoende andra källa (`two-sources`).
4. **En källa som skiljer sig, öppet.** Gränsen mellan ordovicium och silur (443,1 miljoner år): den tryckta tabellen (båda versionerna) anger ±0,9, datafilen ±1,0. Åldern är densamma. Tabellen följs, eftersom beslutet pekar ut tabellen som källa, och avvikelsen står i `note` på båda enheterna på alla fem språk.
5. **Ett stavfel i ICS-filen rättas och redovisas.** Filen har den franska formen "Protéozoïque" för proterozoikum men "Néoprotérozoïque" för dess era; filen skrivs med "Protérozoïque". Verktyget kräver att filen har just det felet och stoppar annars, så att rättelsen inte lever kvar i onödan.
6. **Svenska namn** finns inte i ICS-filen. De är kontrollerade mot svenska Wikipedias sida "Geologiska tidsskalan" (sekundärkälla, bara namnen, ingen text kopierad; SGU:s sida laddar sitt innehåll dynamiskt och gick inte att läsa; Wikimedias API svarade 429 från molnet, sidan själv gick att läsa). Svenska Wikipedias årtal används inte: de är äldre än ICS.
7. **Inga färger.** ICS egna färger finns i datafilen men kopieras inte, tills villkoren för dem är sedda (#1510). Appen får egna färger.
8. **Nivåerna under period** (epok och ålder) och Prekambrium ingår inte. Epoker kan läggas till senare utan att formatet ändras (`level` och `parent`).
9. **Appen läser inte filen än** och `build-site.sh` publicerar den inte. `scripts/validate-site.py` kontrollerar den ur repot (schema, källor och att enheterna följer på varandra utan glapp), och `tools/oversattning.py` räknar den (inga oöversatta texter).

## Varför
Jordens historia ska visa gränser som läsaren kan lita på, med källans egen osäkerhet. Att läsa ur den maskinläsbara tabellen och kontrollera mot den tryckta ger färre avskrivningsfel än att skriva av 70 gränser för hand, och verktyget gör kontrollen om varje gång tabellen ges ut på nytt. Jämförelsen avslöjade en verklig avvikelse (felmarginalen vid ordovicium–silur) som annars hade passerat.

## Berör
Issue #1514, #397, #1510 (färgerna), #1516 och #1517 (som läser skalan). Källposterna `ics-chart-2026-06`, `ics-chart-data`, `macrostrat-intervals` och `wp-sv-geologiska-tidsskalan` i `data/sources.json`.
