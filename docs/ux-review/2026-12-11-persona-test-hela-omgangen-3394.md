# Användartest med personaagenter: hela omgången (#3394)

Datum: 2026-12-11. Del av issue #3394. Förstudie: [docs/forstudier/2026-12-11-anvandartest-med-personaagenter.md](../forstudier/2026-12-11-anvandartest-med-personaagenter.md). Pilot: [2026-12-11-persona-test-3394](2026-12-11-pilot-persona-test-3394.md). Verktyg: [tools/anvandartest/](../../tools/anvandartest/README.md).

## Kort version

- **22 nya blinda körningar** (8 i första vågen, 14 i andra) plus de 3 pilotkörningarna: 15 personor på iPhone 13 (stående och liggande), Android, iPad, dator (1440, 1366, zoom 125 %), projektor 1920×1080 och zoom 200 %/lågsyn.
- **30 fyndkort** i [fyndkatalogen](2026-12-11-persona-test-fyndkatalog-3394.md): 19 uppmätta eller bekräftade (≥2 oberoende personor eller instrument), 11 hypoteser. Därtill ett [lärar- och familjepass](2026-12-11-persona-test-lararpass-3394.md) av `larare`-agenten (11 fynd).
- **Fem viktigaste:** (1) märket "Samtidigt 0" läses som "här finns inget" (minst 10 personor); (2) licens, avsändare och urval ligger gömda i Källor (Kalle, skeptikern); (3) Dela ger ingen synlig bekräftelse på dator och ligger under skärmkanten på liten telefon; (4) "Kom igång" hoppar till 1889, öppna kort blir kvar med fel år och skalbytestexten är obegriplig, ingen Hem/Början; (5) uppmätt: text under 12 px utanför mobil (samma som N2 i release 6.7.0) och paneler som täcker tidsreglagets knappar på iPad och dator.
- **Behåll:** turerna ("det bästa på sidan"), lektionsläget, källtransparensen, översättningsnotisen, ärlig märkning av AI-bilder. Se avsnitt G i katalogen.
- **Inget är rättat** och inga nya issues är skapade. Katalogen avsnitt C listar snabba vinster, avsnitt D tio beslut med rekommendation.

## Hur körningarna gjordes

- Varje persona kördes blint som egen `claude -p` (Sonnet) i en mapp utanför repot, med bara sitt personakort och verktygen för att styra en webbläsare (Chromium med enhetsprofil, tryck/svep via Chrome DevTools). Ingen körning läste utanför sin mapp (granskat mot transkripten: 0 av 22). Pilotens tre blinda körningar sparade inget transkript och kan inte granskas på samma sätt.
- Vågorna kördes parallellt (4 åt gången). Mätningar (döda klick, konsolfel, träffytor) kommer från instrumentet, inte från agenterna.
- **Kostnad:** cirka 11,8 USD för de 22 körningarna (0,2–1,5 USD per körning; de rastlösa dyrast). Pilotens tre körningar kördes som underagenter och är inte medräknade. Siffran är i dollar eftersom tokenmåttet inte är jämförbart med förstudiens tak (cache-läsningar räknas in).

## Observationer om mätningarna

- 15 respektive 19 konsolfel (HTTP 400) i `p11-skeptikern` och `p7-kalle` kommer från en begäran till `challenges.cloudflare.com` (Cloudflares Turnstile) när förslagsformuläret öppnas. Det är en tredjepartsbegäran som avvisas i testmiljön, inte ett fel i sidan. Att formuläret laddar ett externt skript först när det öppnas kan vara värt att nämnas under Om dina uppgifter, men det är en fråga, inte ett fynd.
- Kollisionskartan för övriga nio skärmstorlekar (168 lägen) är körd: [kollisionskarta-fler-storlekar.md](persona-omgang-2026-12-11/kollisionskarta-fler-storlekar.md). Ingen horisontell scroll, inga konsolfel, inget utanför skärmen. Den bekräftar U-08 (text under 12 px på alla datorstorlekar), U-14 (paneler täcker tidsreglaget på iPad liggande och Pro) och U-22 (iPhone liggande: ca 11 % fri glob, 2 % i Platt karta).

## Begränsningar (läs innan du litar på något)

- Agenter är inga människor: de är tålmodigare och läser mer. Allt är **hypoteser tills riktiga användare bekräftat** (valideringsplanen, docs/produkt/07).
- Chromium med enhetsprofil är inte riktig Safari eller Chrome på telefon. Den mörka plattan över globen på iPhone (U-06) och Dela-arket (U-05, mobil) måste ses på en riktig enhet. Katalogens avsnitt H har en tiominuterslista.
- Utskrift ("ingen respons") är ett testartefakt och inget fynd.
- Personorna P3–P12 skrevs av Claude från förstudiens personatabell. De bär dina antaganden bara så långt tabellen gör det.
- Fakta bedöms aldrig av personorna. Frågorna i katalogens avsnitt K går till `historiker`.

## Filer

- [Fyndkatalog](2026-12-11-persona-test-fyndkatalog-3394.md) (A–K: topp 30, snabba vinster, 10 beslut, per enhet, per persona, behåll-lista, regressionsset).
- [Lärar- och familjepass](2026-12-11-persona-test-lararpass-3394.md).
- Loggar per körning: [persona-omgang-2026-12-11/loggar/](persona-omgang-2026-12-11/loggar/), mätningar i `matning/`, 115 nedskalade skärmbilder (steg där personen blev irriterad, 3 av 3 på skalan) i `bild/` (namn: körning + stegnummer; stegen finns i loggens skärmbildskolumn). Transkript och övriga skärmbilder sparas inte (stora).
- Pilot: [pilotrapporten](2026-12-11-pilot-persona-test-3394.md) och `persona-pilot-2026-12-11/`.
