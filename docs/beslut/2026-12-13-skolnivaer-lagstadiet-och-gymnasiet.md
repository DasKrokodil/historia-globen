# Skolnivåer: förskoleklass–åk 3 är lärarledd, gymnasiet är en nivå (#1276 och #1275)

**Datum:** 2026-12-13 (DasKrokodil: "Gör som experterna" på expertanalyserna i #1275 och #1276 från 2026-11-14; ingen förstudie med barn, utgångspunkt är Lgr22-kontrollen)

## Beslut
1. **Förskoleklass–åk 3 är en lärarledd nivå:** en vuxen visar globen, barnet utforskar och svarar. Inget elevgränssnitt byggs för de yngsta. Det bekräftar persona J och K-SKO-02 (2026-11-08). Mål M3 ("förskoleklass till gymnasiet") ska alltså inte läsas som ett lovat elevspel för yngre barn.
2. **Gymnasiet är en nivå, inte en lektionsuppsättning.** Ett litet fält "För gymnasiet" läggs i de befintliga lärarfälten (epokindelningarnas kulturberoende, jämför indelningarna, hur vet vi det), och källkritiken (#947) får en gymnasienivå efter #938. Inga egna gymnasielektioner. Gymnasiet förblir en sekundär målgrupp.
3. **Lgr22-kontrollen** (`docs/produkt/15-lgr22-kontrollista-historia.md`) får ett avsnitt för åk 1–3 (med bedömningarna Täcks, Täcks inte och Bör inte täckas) och ett för gymnasiet (Lgy25, ämnet `HIST`, nivå 1b), båda öppnade ur Skolverkets öppna API 2026-12-13. Källorna ligger i `data/sources.json` (`skolverket-lgy25-historia`, `skolverket-gy11-historia`).
4. **Vilken gymnasieplan som gäller:** Lgy25 (`HIST`) gäller från 2025-07-01; Gy11 (`HIS`) har avvecklingsdatum 2025-07-01 och slutdatum 2030-06-30 och finns kvar för elever som började före. Att nya elever följer Lgy25 är en tolkning av datumen i API:t.
5. **Ingen ny expertroll** (lågstadielärare, gymnasielärare) nu. Lärar-agenten utvidgas först när en lärare har sett något.
6. **Byggs senare, som egna issues:** ett lärarfält "Visa globen för yngre barn" (efter 7.1, människoarter) med tre till fyra öppna samtalsfrågor och begrepp (dåtid, nutid, framtid), och fältet "För gymnasiet" i lärarfälten.

## Varför
Åk 1–3 i Lgr22 har innehåll som globen träffar (förhistoria, vandringar, Norden före skrift, tidsbegreppen), men inte årtal eller f.Kr., och dagens gränssnitt är inte byggt för barn som inte läser. Gymnasiet har ingen pilot, så vi vet inte vad en gymnasielärare vill ha, och epokindelningarna i `data/perioder.json`, som själva säger att de är förenklingar, är det som träffar Historia 1b.

## Berör
`docs/produkt/01-vision-och-mal.md` (M3), `docs/produkt/09-kravspecifikation.md` (K-SKO-01, K-SKO-02), `docs/produkt/15-lgr22-kontrollista-historia.md`, `data/sources.json`, #1275, #1276, #947, #938, #1342.
