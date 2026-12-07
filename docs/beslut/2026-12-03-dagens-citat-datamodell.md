# Dagens citat: datamodellen `data/citat.json` (2026-12-03)

**Datum:** 2026-12-03. **Issue:** #2616, del av #566. **Bakgrund:** DasKrokodil sa ja till Dagens citat 2026-11-03 (#566) och ska godkänna datamodellen innan rutan byggs (#2617) och de första citaten skrivs (#2618). Det här är förslaget. **Det gäller när pull requesten är ihopslagen.**

## Beslut
1. **En egen fil, `data/citat.json`** (schema `historia-globen/citat@1`, `schemas/citat.schema.json`), inte fält på händelserna. Ett citat kan höra till en händelse (`event`) men behöver inte göra det. Filen skapas först i #2617 eller #2618. Fälten står i [datamodell.md](../datamodell.md#citatjson-dagens-citat-566-2616).
2. **Originalet visas alltid** (`original.text` med språkkoden i `original.lang`), exakt som i källan. **Översättningar** (`translation`) är Historia-globens egna, märks alltid som översättning och skrivs aldrig av från en skyddad översättning. Originalets språk står inte bland översättningarna.
3. **Varje citat har en öppnad källa med exakt plats** (`sources[].id` och `sources[].locator`: sida, vers, rad, tidpunkt i inspelningen). "Känd" betyder inte belagd. Källpolicyn gäller som för händelser: `draft` tills källan är öppnad, sedan `source-checked`.
4. **Tillskrivna citat** tas helst inte med. Tas ett med, ska `attributed.reason` säga varför det inte kan beläggas, och det visas öppet som "tillskrivs". Ett tillskrivet citat får aldrig `two-sources`.
5. **Upphovsrätt** (`rights`): bara `public-domain` (fritt verk) eller `short-quote` (kort citat med källhänvisning enligt citaträtten). Ett kort citat är högst 300 tecken på originalspråket. Längre stycken ur skyddade verk tas inte med.
6. **Osäker ordalydelse eller datum** skrivs öppet i `note`, och datumet i `edtf`. Ett citat från en omstridd person får en kort kontextrad (`context`).
7. **Person eller verk krävs** (`person`, `work` eller båda), och året i astronomisk årsräkning som händelserna.
8. **Kontroll:** `scripts/validate-site.py` prövar schemat och det som schemat inte kan uttrycka (person eller verk, att källor och händelser finns, längden på korta citat, översättningens språk och tillskrivna citat). Testerna ligger i `tests/validate-schema-test.py` med ett påhittat exempel, inte med riktiga citat.

## Inte beslutat här
- **Var rutan ligger och hur dagens citat väljs** (datumstyrt, inte samma två dagar i rad, spritt över världsdelar och perioder): #2617. Världsdelen kan tas från händelsen när `event` finns. Ett citat utan händelse kan behöva en egen plats, och det tas upp i #2617 om det behövs.
- **Vilka citat** som skrivs in: #2618, med källa och plats per citat.
- Ljud eller inspelningar till citaten.

## Varför
Citat felciteras ofta, så modellen tvingar fram det som källreglerna i #566 kräver: exakt plats i källan, synligt original, märkt översättning, öppet "tillskrivs" och en tydlig rättighetsgrund. Det mesta är samma fält som händelserna redan har (`year`, `edtf`, `sources`, `review`, text per språk), så rutan i #2617 kan återanvända befintlig kod.

## Berör
`schemas/citat.schema.json`, `scripts/validate-site.py`, `tests/validate-schema-test.py`, `docs/datamodell.md`, README och `docs/referens/filstruktur.md` (raden om `schemas/`).
