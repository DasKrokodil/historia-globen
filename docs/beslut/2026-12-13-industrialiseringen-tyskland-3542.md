# Industrialiseringen i Tyskland som period (#3542, steg i #2392)

**Datum:** 2026-12-13 (DasKrokodil bad om en historikergranskning av spannen, "Ta 2")

## Beslut
1. `data/perioder.json`, indelningen `industrialiseringen`, får en tredje period: **Genombrottet för industrialiseringen i Tyskland, cirka 1830–1873** (`industrialiseringen-tyskland`, `source-checked`). Perioden är bara genombrottsfasen (take-off), inte hela industrialiseringen, och det står i periodens `note` och i indelningens `simplification` på fem språk.
2. Spannet följer tyska Wikipedia, "Industrielle Revolution in Deutschland" (öppnad 2026-12-13): "Generell gelten die Jahrzehnte zwischen den 1830er-Jahren und 1873 als Phase des industriellen ‚take off‘". Artikeln säger också att början är omstridd (Kiesewetter 1815, Henning 1835, flera forskare 1830-talet, Borchardt 1850-talet). Munros föreläsningsanteckning (University of Toronto, 27 februari 2013, öppnad 2026-12-13) anger genombrottet från 1850-talet och är med i `note` som motvikt. Spannet är alltså ett omstritt "cirka"-spann, inte ett facit.
3. Två nya källposter i `data/sources.json`: `dewp-industrielle-revolution-deutschland` (CC BY-SA 4.0) och `munro-german-industrialization-2013` (bara länkad, ingen text kopierad).
4. Historikern föreslog 1840–1873 (ett mittvärde). Det valdes bort: ett mittvärde är vårt eget val, och 1830–1873 är det spann en öppnad källa själv anger. Slutåret 1873 står i tyska Wikipedia; att Munro tar upp 1873 gäller bara att en finanskris började då, inte att genombrottet slutar.
5. Belgien, USA och Japan byggs inte. För Belgien anger ingen av de öppnade källorna ett slutår som håller (slutet 1865–1872 står enligt historikerns genomgång bara i en tidskriftsrecension om en region och en nyhetsartikel; de är inte öppnade av den som skrev in perioden). USA har oense starter (1790-talet mot omkring 1850) och Japan har bara en källa. Tills vidare gäller texten i `simplification`. #3542 står kvar öppet för Belgien.
6. Det tidigare kravet "utan slutår byggs inget" var ett eget krav i issuet, ur datamodellen (en period har `start` och `end`), inte ett beslut. Fas-perioder med "cirka"-spann och öppen `note` är tillåtna.

## Granskning
Historikern (underagent) gick igenom källorna för Belgien och Tyskland. Texterna är skrivna av en agent och inte granskade av språkexperterna; det sker i batch före release. Citat ur tyska Wikipedia om "um 1870" och ”Hochindustrialisierung” som slutfas har inte kontrollerats ordagrant utöver att artikeln säger att högindustrialiseringen följer under kejsardömet.

## Berör
`data/perioder.json`, `data/sources.json`, `data/licenses.json`, `tests/perioder.test.mjs`, `tests/period-range.test.mjs`, #3542, #2392.
