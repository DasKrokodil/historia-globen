# Kända tunna länder märks i datan (#3424)

**Datum:** 2026-12-11. **Beslut av:** DasKrokodil (alternativ 3 i #3424).

## Bakgrund
`tests/hallbarhet-test.py` var rött på `main`: när länderkort skapas före händelserna (landsomgångarna #3330–#3335, [beslutet 2026-12-10](2026-12-10-alla-lander-och-jordens-historia.md) och [beslutet 2026-12-11 om att alla länder får kort](2026-12-11-alla-lander-far-kort.md)) bryter många länder hållbarhetsriktlinjen (#1269), och testet godkände bara en hårdkodad lista med fem länder (`kanda_tunna`). Tidigare rapporterat i #3235.

## Beslut
1. Ett land som bryter riktlinjen märks med det nya **valfria** fältet `thin: { "reason": "…" }` på landet i `data/platser.json` (bara `type` `country`). `reason` är ett kort internt skäl på svenska. Fältet läses inte av appen och visas inte för besökare.
2. `scripts/validate-site.py`: varningen förblir mjuk (bygget stoppas inte) men får etiketten `känd tunn` för ett märkt land och `omärkt` för ett omärkt; ett märkt land som håller riktlinjen ger `föråldrad märkning`. `thin` på något annat än ett land stoppar bygget.
3. `tests/hallbarhet-test.py`: den hårdkodade listan ersätts av kontrollen att varje varnat land är märkt. Ett omärkt tunt land och en föråldrad märkning gör testet rött. Kontrollen försvagas alltså inte; prov visar båda fallen.
4. Varje länderpull request märker sitt land om det varnas och tar bort märkningen när landet fylls på (docs/datamodell.md, docs/referens/datamodell-kort.md, AGENTS.md).
5. Första märkningen: de 70 länder som varnade på `main` 2026-12-11 (listan togs ur `validate-site.py`:s varningar efter `bash scripts/build-site.sh`; issuet räknade 45 innan fler länderkort slogs ihop samma dag).

## Varför
Alternativ 1 (ta bort kontrollen av verkliga länder) försvagar en kontroll. Alternativ 2 (förlänga listan i testet) kräver en teständring i varje landsomgång. Med märkningen i datan bevaras kontrollen, luckorna syns där innehållet ligger och varje landsomgång märker själv sitt land.

Berör: #3424, #3235, #1269, #3330–#3335.
