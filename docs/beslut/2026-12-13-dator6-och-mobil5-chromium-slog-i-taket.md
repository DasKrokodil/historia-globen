# Chromium får två jobb till (`dator6`, `mobil5`) och flaggprovet går på en sidladdning

**Datum:** 2026-12-13

## Beslut

1. **Flaggprovet** "platskortets flagga och vapen laddas med bildtext (#1160, #1619)" laddar sidan en gång och byter plats med adressen, i stället för en sidladdning per plats. Kravet är oförändrat: varje plats med emblem visar sina emblem som bilder som laddats, med rätt fil, bildtext som alt-text, kredit och licens, inom kortet och utan horisontell scroll. Provet väntar nu in att kortet visar just den platsens bildfiler, så att ett kort som ligger kvar från förra platsen inte kan godkännas.
2. **Två nya jobb** i `tests/jobb.json`: `dator6` ("dator, övrigt (del 3)", 16 kontroller flyttade från `dator`) och `mobil5` ("mobil, övrigt (del 4)", 18 kontroller flyttade från `mobil`). Chromium körs i arton jobb i stället för sexton. Bara `utan` i `dator` och `mobil` och de två nya posterna ändras; inga kontroller, kontrollnamn eller tidsgränser (25 minuter i Chromium, 45 i Firefox och WebKit) ändras. `node scripts/kontrolltackning.mjs` ger OK för 388 kontrollnamn och 3 avsnitt, varje i exakt ett jobb per bredd.

## Varför

Fyra Chromium-jobb avbröts av tidsgränsen på 25 minuter i alla 14 pull request-körningar jag mätte den 2026-12-12 och 2026-12-13 och i båda körningarna på `main`: `dator` (övrigt), `mobil2` (kort, turer och regionvy) och `dator5` (platser och förhistoriens reglage, del 2) varje gång, och `mobil` i elva av dem (i tre föll det efter 21–24 minuter i stället). Ingen kontroll fallerade i de avbrutna jobben; de hann inte klart, så `main` kunde aldrig bli grönt.

- **`dator5` och `mobil2`:** flaggprovet gick igenom alla 222 platser med emblem och laddade hela sidan för varje (816–940 s i `mobil2`, och i `dator5` aldrig klart inom 25 minuter; lokalt över 900 s). Efter ändringen tar provet 294–314 s lokalt. `dator5` mäts lokalt till cirka 11 minuter för alla tio kontroller.
- **`dator`:** summan av de kontroller som hann loggas var 25,8 minuter (median, två körningar), plus sex kontroller som aldrig kom igång. Flyttar 14,0 minuter.
- **`mobil`:** 19,8 minuter (median, tre körningar). Flyttar 6,7 minuter. Målet är cirka 15 minuter per jobb, se [beslutet 2026-11-25](2026-11-25-ci-jobben-fordelas-2168.md).

## Flyttade kontroller

Till `dator6`: Återställ vyn i Mer och i Just nu (88 s), Rikets yta öppnar kort (77), platskortets händelselista (73), Sök och följ: varje flik har ett eget namn (71), landskap öppnar platsens karta (68), platsens karta: tidsraden följer kartans år (55), stängregeln del 3 (54), röstuppläsning (52), Just nu-raden (52), Nytt på sidan (45), länder mellan 5 och 15 grader (44), skuggbandet 1919 (34), platsens karta i stående mobil (34), Sök och följ i 400 × 800 (31), startvyn (30) och slutkortet (30).

Till `mobil5`: stängregeln del 3 (51 s), Återställ vyn (42), platsens karta i stående mobil (30), skalbytet (26), Sök och följ hittar händelser (24), Just nu-raden (23), stegknapparna (22), Fokus-menyn religionerna (20), Sök och följ i 400 × 800 (20), språkbyte (20), Fokus pausar vid en resas stopp (19), Fokus öppnas och följer ett rike (17), faktarutan missuppfattning (16), vändpunkt (16), landskap på låg liggande yta (14), slutkortet (14), krigets slutkort (13) och rikets faktaruta (13).

Tiderna är medianer ur Actions-loggarna (körning 49070365939 och 49021299367 för dator, tre `mobil`-körningar för mobil). De är beräknade riktvärden för efteråt; första körningen efter ihopslagningen avgör.

## Berör

`tests/webblasare.mjs` (flaggprovet), `tests/jobb.json`, [publiceringsdokumentet](../DEPLOYMENT.md). Firefox och WebKit får också arton jobb per motor på release-PR:en och på söndagarna.

## Tillägg samma dag: `mobil6`

Webbläsartest på #3560 avbröts i jobbet `mobil` efter 25 minuter utan ett enda rött prov (192 kontroller klara, 1401 s i proven). Jobbet är en samlingsplats för allt som inte har ett eget jobb, och nya prov från andra pull requests (till exempel klungprovet, 86 s) gör det längre. Jag flyttar de fjorton tyngsta kontrollerna (cirka sex minuter) till ett nytt jobb, `mobil6` ("mobil, övrigt (del 5)"), och lägger samma namn i `utan` för `mobil`. Inget prov tas bort eller lättas; `node scripts/kontrolltackning.mjs` bevisar att varje kontroll fortfarande körs i exakt ett jobb per bredd. Jobben är nu nitton.

## Tillägg samma dag: `dator7`

Den schemalagda körningen på `main` (49153819835, commit 4849e535f) avbröts i jobbet `dator` ("dator, övrigt") efter 25 minuter utan ett enda rött prov: 86 kontroller klara. Jobbet är samlingsplatsen för allt som inte har ett eget jobb, och nya prov från andra pull requests gör det längre. Jag flyttar de tretton tyngsta kontrollerna (14 med avsnitt, cirka tolv minuter: klungprovet 102 s, gles plats 91 s, skalbytet i vardagsord 77 s, linjen 58 s, språkbyte 58 s, jämför två tider 39 och 32 s, Ortelius 37 s med flera) till ett nytt jobb, `dator7` ("dator, övrigt (del 4)"), och lägger samma urval i `utan` för `dator`. `scripts/kontrolltackning.mjs` bekräftar att varje kontroll ligger i exakt ett jobb per bredd (405 namn). Inget krav ändras. Firefox och WebKit får ett jobb till per motor på release-PR:en och på söndagarna.

## Tillägg 2026-12-14: `mobil7`

Den manuellt startade körningen på `main` (49220670970, commit 667f5a459) avbröts i jobbet `mobil` efter 25 minuter utan ett enda rött prov (189 kontroller klara). Jämförelse med förra schemalagda körningen (49153819835): jobbet gick då på 19 minuter. De 187 kontroller som finns i båda loggarna tog nu 1 349 s mot 1 058 s (cirka 28 procent långsammare körare), och två nya prov från #3589 (följarket i liggande telefon, 65 och 17 s) lade till cirka 82 s. De fem tyngsta proven i jobbet är följar- och platskartaproven (#3562, #3564, 30–62 s vardera). Jag flyttade dem och de två nya proven (åtta kontroller tillsammans) till nytt jobb `mobil7` ("mobil, övrigt (del 6)"): namnmönstren `följarket`, `följ-raden i liggande 852`, `platsens karta: hjälptexten fälls ihop` och `platsens karta: etiketten vid vald markör`, tillagda i `mobil`s `utan` och som `endast` i `mobil7`. Inget prov är borttaget eller ändrat; `node scripts/kontrolltackning.mjs` bevisar "407 kontrollnamn och 3 avsnitt, varje i exakt ett jobb per bredd". Samma upplägg som `dator7`.
