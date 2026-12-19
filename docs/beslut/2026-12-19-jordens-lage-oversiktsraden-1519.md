# Översiktsraden i jordens läge (#1519)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationen i #1519 och designbeslutet [2026-11-14-jordens-historia-design.md](2026-11-14-jordens-historia-design.md) följdes (svenskan först, översättningarna i samma pull request).

**Datum:** 2026-12-19 · **Del av:** #1519, #1516, #397 · **Ändrar inget för besökare:** `GEOLOGIC_ENABLED` är `false`; raden finns bara i förhandsvisningen `?geologi=1`.

## Beslut
1. **Raden är ett reglage** (`js/ui/jordens-oversikt.js`, en `input type=range` med namnet "Översikt: hela jordens historia" och `aria-valuetext`): linjär över hela domänen (4 600 till 0 miljoner år), med ett band per eon (Hadeikum, Arkeikum, Proterozoikum, Fanerozoikum) vars bredd följer deras längd i tid. Tummen är ett högt streck som visar tiden nu. En ram runt det som visas (en eon, era eller period) syns när nivån inte är hela jorden.
2. **Ärlig skala.** Människans historia på globen (cirka 100 000 år, räknat ur `MIN_YEAR` och `MAX_YEAR`) är cirka 0,002 % av raden och ritas inte: raden säger det i text ("… är cirka 0,002 % av raden och ryms inte i en bildpunkt. Därför är den inte utritad."). Fanerozoikums andel (cirka 12 %) står i text på samma sätt.
3. **Talen ur skalposten.** Fanerozoikums början och andelen räknas ur `data/geologi.json` (via skalposten), människans spann ur domänens gränser. Inget tal är hårdkodat i texten; språkfilerna har platshållare (`{ma}`, `{pct}`, `{years}`).
4. **Tid före fanerozoikum nås härifrån och från det stora reglaget, utan karta.** Förklaringen "Karta finns bara för fanerozoikum …" står synlig under reglaget så snart ingen karta finns (`geo.map.none`), med streckad kant.
5. **Panelens höjd:** i förhandsvisningen får tidsraden högst 56 % av höjden (46 % i smal skärm) och rullar inuti, så att globen syns. Smal skärm är därmed trång; detta ses över när jordens läge slås på för alla.
6. Text i fem språk (`geo.overview.label`, `.phan`, `.human`). Skärmläsaren får namnet, värdet i text och de två meningarna om skalan.

## Prov
`tests/jordens-oversikt.test.mjs` (avrundning av människans spann och andelen) och webbläsarkontrollen "jordens läge: översiktsraden …" (dator och 400 px): talen står i texten, ett drag till 2 300 miljoner år sedan visar förklaringen om kartan, ett drag in i fanerozoikum tar bort den, och ingen sidled scroll.

## Inte med här
- Skalan är linjär: Fanerozoikum är cirka 12 % av raden. En logaritmisk skala skulle visa människans tid men är inte ärlig för jordens historia; den väljs bort.
- Kartor för äldre tid (#51) och märkningen (#1518, klar i egen pull request).
