# Publicering: development och production

Historia-globen ska publiceras i två miljöer. Det här dokumentet beskriver grenarna, vad som publiceras, kontrollerna och hur en release och en rollback går till.

> **Läget i dag (2026-10-30):** grenen `production` finns (skapad från `main` på commit `e2774dd`), och båda grenarna är skyddade med rulesets (se [Inställningar i GitHub](#inställningar-i-github)). Webbplatsen publiceras med Cloudflare Pages: historiagloben.se visar `production`, och `main` är den enda grenen som får förhandsversioner (se [Cloudflare Pages](#cloudflare-pages)). Förhandsversionerna på pages.dev är skyddade med Cloudflare Access. GitHub Pages är avpublicerad, men källan står kvar på `main` och bör sättas till None (se [GitHub Pages](#github-pages-stängs-av)).

## Miljöer och grenar

| Miljö | Gren | Adress (senare) | Innehåll |
|---|---|---|---|
| Development | `main` | dev.historiagloben.se, skyddad med Cloudflare Access (Cloudflare-adress: main.historia-globen.pages.dev) | Allt som har slagits ihop. Här testas nästa release. |
| Production | `production` | historiagloben.se | Bara färdiga releaser. |

Regler:
- **`main` = development.** Pull requests från arbetsgrenar slås ihop till `main` som i dag.
- **`production` = publik release.** Den uppdateras **bara** med en pull request från `main`. Ingen pushar direkt till `production`, och inga andra grenar slås ihop dit.
- Rättningar (hotfixar) går också via `main`: rätta på en arbetsgren, slå ihop till `main` och gör en ny release.

## Vad som publiceras

Webbplatsen har inget byggsteg i arkitekturens mening (CLAUDE.md, punkt 1): sidan körs som den är, och `python3 -m http.server` i repots rot fungerar som förut. `scripts/build-site.sh` ändrar ingen kod. Det **kopierar** bara de filer som sidan läser när den körs till `dist/`, så att interna filer aldrig hamnar på webben.

Listan bygger på referenserna i koden:

| I `dist/` | Varför | Var referensen finns |
|---|---|---|
| `index.html` | startsidan | – |
| `robots.txt`, `sitemap.xml` | indexeringsregler och sitemap för startsidan | sökmotorer; `index.html` hänvisar inte till dem |
| `css/style.css` | stilmallen (inga `url()` till lokala filer) | `index.html` |
| `_headers` | Cloudflare Pages cache-regler: `Cache-Control: no-cache` för sidan, `js/`, `css/` och `data/`, så att webbläsaren alltid kontrollerar om en fil har ändrats. `images/`, `img/` och `audio/` får `Cache-Control: public, max-age=604800` (en vecka, #4247): de är stora och byter sällan innehåll, så de hämtas inte om vid varje besök. Byts en bild ut under samma filnamn kan den gamla visas i upp till en vecka; ge hellre den nya bilden ett nytt filnamn. Utan den kunde en ny `index.html` blandas med gamla JS-moduler efter release v4.1.0 ("Globen kunde inte starta"). Har zonen i Cloudflare en egen Browser Cache TTL ska den stå på "Respect Existing Headers". | Cloudflare Pages läser den ur `dist/` |
| `js/**/*.js` (20 moduler) | ES-modulerna | `index.html` → `js/main.js` → `import` |
| `img/favicon.svg`, `img/favicon-32.png`, `img/apple-touch-icon.png` | sidans ikoner | `index.html` |
| `img/icons/*.svg` | markörernas och korten symboler, hämtas med `fetch` efter namn | `icon` i `data/events.json`, `symbol` i `data/religions.json` (#271), `CAT_ICON` och standardikonen `star` i `js/ui/funfact.js`, `index.html` |
| `data/land-10m.json` | laddas första gången det skarpa utsnittet vid inzoomning används | `js/globe-detail.js` |
| `data/events.json`, `funfacts.json`, `sources.json`, `land.json`, `borders.json`, `styles.json`, `empires/index.json` | laddas vid start | `loadAll()` i `js/model.js` |
| `data/licenses.json` | maskinläsbar sammanställning av källregistrets licensuppgifter | `tools/license_manifests.py`, genererad från `data/sources.json` (#393) |
| `data/version.json` | aktuell versionsetikett, releasedatum och länk till releaserna | versionsraden i Om källorna (#552) |
| `data/religions.json`, `data/religions-polities.json` | laddas när religionslagret slås på eller vid klick | `loadReligions()`, `loadReligionPolities()` i `js/model.js` |
| `data/empires/<rike>.json` | laddas när riket behövs | fältet `file` i `data/empires/index.json` |
| `images/events/*.webp` | händelsernas bilder | `image.file` i `data/events.json` |
| `images/licenses.json` | licens, kredit och eventuell källpost för händelsebilder | `tools/license_manifests.py`, genererad från `data/events.json` och `data/sources.json` (#393) |
| `LICENSE`, `data/LICENSE` | licenserna för kod (GPL-3.0) och data (CC BY 4.0) | Inte läst av sidan; följer med eftersom licenserna gäller de publicerade filerna. |

Alla ikoner i `img/icons/` publiceras, eftersom namnen kommer ur data och JS. I dag används alla 38. Bilderna i `images/events/` publiceras bara om en händelse pekar på dem.

**Publiceras aldrig via `dist/`:** `.claude/`, `.orchestra/`, `.github/`, `docs/`, `tools/`, `scripts/`, `functions/`, `tests/`, `data/utkast/`, `images/incoming/`, `CLAUDE.md`, `README.md`, Python- och skalskript, Markdown-filer och cachefiler. (`functions/` publiceras i stället av Cloudflare Pages direkt från repots rot, se [Besökarnas förslag](#besökarnas-förslag-pages-function).)

**Externa resurser:** inga vid start (#4239, [beslut 2026-12-20](beslut/2026-12-20-egen-doman-typsnitt-three-4239.md)). three.js 0.160.0 (`vendor/three/0.160.0/three.module.min.js`) och typsnitten (`fonts/`) ligger i `dist/` och hämtas från sidans egen domän. Det enda undantaget är Cloudflare Turnstile (`challenges.cloudflare.com`) i förslagsformuläret, som står i Content-Security-Policy i `_headers`. Webbläsartestet räknar anropen till andra domäner (kontrollen "inga anrop till andra domäner").

### Säkerhetsheaders

`_headers` skickar en skarp **Content-Security-Policy** för alla sidor (#707, [beslut 2026-11-06](beslut/2026-11-06-ingen-tredjepartsstatistik-skarp-csp.md); Report-Only från #392 till v5.0.0). Den begränsar resurser till den egna webbplatsen och Cloudflare Turnstile när förslagsformuläret används (three.js och typsnitten ligger på egen domän sedan #4239; jsDelivr och Google Fonts togs bort ur CSP:n då). `frame-ancestors 'none'` hindrar att sidan bäddas in i andra webbplatser, och `Permissions-Policy` stänger av kamera, mikrofon, plats och betalningar som sidan inte använder. `Strict-Transport-Security: max-age=604800` (en vecka, utan `includeSubDomains` och utan `preload`, #4243) gör att webbläsaren bara använder HTTPS mot domänen. HSTS är svårt att ångra, så tiden är kort till en början; höj `max-age` till ett år (`31536000`) när allt fungerat en tid. `Referrer-Policy: same-origin` skickar ingen hänvisare till andra webbplatser.

**Network Error Logging (NEL), görs av DasKrokodil i Cloudflare (#4243):** stäng av funktionen i domänens inställningar. Gör så här:

```
1. Logga in på Cloudflare och välj zonen historiagloben.se
2. Gå till Speed > Optimization (kan heta Network > Network Error Logging)
3. Sätt Network Error Logging till Off
4. Kontrollera efteråt att svaret saknar rubrikerna NEL och Report-To
```


Regeln är skarp: webbläsaren blockerar allt som inte står i den och skriver felet i konsolen. Det gäller också skript som Cloudflare lägger in i sidan, till exempel Cloudflare Web Analytics (`static.cloudflareinsights.com`). Den ska vara avstängd i Cloudflares inställningar, eftersom sidan inte har något statistikskript (beslutet ovan, #466). Inställningen finns på domännivå, inte i Pages-projektets Settings: välj domänen `historiagloben.se` → Analytics & Logs → Web Analytics och stäng av eller ta bort sajten. Står den på igen (2026-11-09 föll rökprovet efter release på `static.cloudflareinsights.com/beacon.min.js` i kontrollen "inga fel i konsolen") är det samma ställe. Kontrollera konsolen på development efter varje ändring som lägger till en resurs eller ändrar formuläret, och på produktionen efter varje release. Ett CSP-fel betyder att något blockeras för besökaren. En ny extern källa kräver ett beslut (CLAUDE.md, arkitektur punkt 6) och läggs till i regeln i samma pull request. Turnstile (`challenges.cloudflare.com`) är tillåtet för förslagsformuläret.

## Bygga och kontrollera lokalt

```bash
scripts/build-site.sh
```

Licensmanifesten uppdateras vid behov med `python3 tools/license_manifests.py`. Ändra inte manifestfilerna för hand.

Skriptet gör så här:
- Tar bort gamla `dist/` och skapar en ny.
- Kopierar filerna enligt listan ovan.
- Avbryter med fel om en obligatorisk fil saknas.
- Kör sedan `scripts/validate-site.py`, som kontrollerar följande:
  1. `dist/index.html` finns.
  2. Inga interna filer eller mappar finns i `dist/`.
  3. All JSON i `dist/` går att läsa.
  4. Alla lokala `src` och `href` i `index.html` finns.
  5. Alla relativa importer i JS finns, och varje JS-fil nås från `js/main.js`.
  6. Alla filer som laddas med `getJSON('…')` finns.
  7. Filer som data pekar på finns: rikesfiler (`file`), bilder (`image.file`) och ikoner (`icon` och `CAT_ICON`).
  8. Varje `sources`-id i händelserna finns i `sources.json`, och varje händelse som en fun fact pekar på finns i `events.json`.
  9. Varje rike som ett krig anger i `empires` (#76) finns i `data/empires/index.json`, och bara krig har fältet.
  10. Filerna i `data/genererat/` stämmer med källfilerna.
  11. `data/licenses.json` och `images/licenses.json` stämmer med källregistret och händelsernas bilduppgifter.
  12. `data/version.json` finns och versionsnumret följer `X.Y.Z` eller `X.Y.Z-dev`.

Provkör den byggda sidan:

```bash
python3 -m http.server 8000 --directory dist
```

`dist/` committas inte (`.gitignore`).

### Webbläsartestet lokalt (#339)

Samma test som GitHub kör (se [Webbläsartest](#webbläsartest-339)) går att köra mot en egen server. Det behöver Node 22 och Playwright 1.63.0 med Chromium, installerat utanför repot:

```bash
npm install --prefix /tmp/pw --no-save playwright@1.63.0
/tmp/pw/node_modules/.bin/playwright install chromium
bash scripts/build-site.sh
python3 -m http.server 8000 --directory dist &
NODE_PATH=/tmp/pw/node_modules node tests/webblasare.mjs 8000
```

- Argumentet är porten (standard 8000). Orkesterns arbetare använder sin egen port (8001–8003).
- `SKARMBILDER=<mapp>` väljer var skärmbilderna sparas (standard: en mapp i systemets tillfälliga katalog). Skriptet skriver ut var de hamnade.
- `THREE_LOCAL=<sökväg till three.module.js>` behövs inte längre (#4239): three.js och typsnitten ligger på sidans egen domän, så testet når dem också i molnmiljön. Anges den ändå ersätter den `vendor/three/0.160.0/three.module.min.js` med en annan kopia av `three@0.160.0`.
- Skriptet avslutas med kod 1 om någon kontroll misslyckas, och tar då en skärmbild som börjar på `FEL-`.

## Cloudflare Pages

Läget enligt Rikard 2026-10-30. Inställningarna görs i Cloudflares kontrollpanel, inte i repot, och har inte kunnat kontrolleras härifrån.

| Inställning | Värde |
|---|---|
| Projekt | `historia-globen` |
| Produktionsgren | `production` |
| Egen domän för produktionen | historiagloben.se, kopplad och aktiv med SSL |
| Förhandsversioner (preview) | bara grenen `main` |
| Andra grenar | automatiska förhandsversioner avstängda för framtida pushar |

- En sammanslagning till `production` publicerar historiagloben.se. En sammanslagning till `main` ger en ny förhandsversion av `main`.
- Arbetsgrenar (`claude/...` m.fl.) får inga egna förhandsversioner längre. Förhandsversioner som redan har skapats ligger kvar i Cloudflare tills de tas bort där.
- Rekommenderat byggkommando är `bash scripts/build-site.sh` och utdatakatalog `dist` (se [Bygga och kontrollera lokalt](#bygga-och-kontrollera-lokalt)). Vilka värden projektet faktiskt har står inte i repot.
- **Provdata för flödet (#3868):** bygget för `main` (Cloudflare sätter `CF_PAGES_BRANCH=main`) tar med `data/prov/flodesprov.json`, så att `?flodesprov=1` fungerar på dev; produktionsbygget (`CF_PAGES_BRANCH=production`) tar aldrig med den, och `scripts/validate-site.py` underkänner ett sådant bygge. Inga inställningar i Cloudflare behöver ändras. Lokalt och i CI: `INKLUDERA_FLODESPROV=1 bash scripts/build-site.sh`.
- **Provläget `?prova=<namn>` (#4458):** nya idéer ligger på `main` bakom parametern (flera: `?prova=a,b`). Bygget för `main` sätter `PROVLAGE = true` i `dist/js/prova-bygge.js` (`scripts/provlage.py`); produktionsbygget gör det aldrig, så parametern ignoreras där, och `scripts/validate-site.py` underkänner ett produktionsbygge där den är på. Inga inställningar i Cloudflare behöver ändras. Lokalt och i CI: `INKLUDERA_PROVLAGE=1 bash scripts/build-site.sh`. Prova på `https://dev.historiagloben.se/?prova=<namn>`; slå av med knappen "Stäng av" eller genom att ta bort parametern.
- Ännu inte dokumenterat: om dev.historiagloben.se är kopplad till förhandsversionen av `main`, och om Cloudflare Access skyddar den (se [Öppna frågor](#öppna-frågor)).

**Det som går att se från GitHub** (Cloudflares egen kontroll "Cloudflare Pages" på varje commit, kontrollerat 2026-10-30):
- `production` (`e2774dd`) byggdes som produktion: kontrollen har bara en unik adress (`cccd8713.historia-globen.pages.dev`) och ingen grenadress.
- `main` byggs som förhandsversion: varje bygge får en unik adress (till exempel `3102776a.historia-globen.pages.dev`) och grenadressen **main.historia-globen.pages.dev**. En sammanslagning till `main` ändrar alltså inte produktionen.
- Arbetsgrenar får ingen Cloudflare-kontroll längre (till exempel #285 och #286), så automatiska förhandsversioner för andra grenar är avstängda. En gren som byggdes innan dess (#282, 12:15) fick ett misslyckat bygge.

**Förhandsadresserna på pages.dev är skyddade med Cloudflare Access** (Rikard slog på det 2026-10-30: Workers & Pages → historia-globen → Settings → General → Preview access, "Restrict previews"). Cloudflare visar nu "Preview deployments are restricted by a Cloudflare Access policy". Det gäller grenadressen `main.historia-globen.pages.dev` och de unika adresserna `<id>.historia-globen.pages.dev`. Produktionens pages.dev-adress och de egna domänerna hanteras separat i Zero Trust, så historiagloben.se förblir publik. Vem som får logga in ställs in under Manage (Zero Trust).

### Besökarnas förslag (Pages Function)

Formulärets serverfunktion `functions/api/feedback.js` (beslut 2026-10-30, [feedback.md](feedback.md)) publiceras av Cloudflare Pages **från mappen `functions/` i repots rot**, inte via `dist/`. Cloudflare letar efter `functions/` i projektets rotkatalog (Root directory i bygginställningarna, som ska vara repots rot) och packar ihop funktionen och de filer i `js/` som den importerar. `scripts/build-site.sh` kopierar den inte, och `scripts/validate-site.py` underkänner bygget om `functions/` eller `tests/` hamnar i `dist/`.

- Funktionen svarar bara på `/api/feedback`. Alla andra adresser serveras som förut från `dist/`.
- **Hemligheter och inställningar per miljö** (Settings → Variables and secrets): `GITHUB_TOKEN` och `TURNSTILE_SECRET` som Secret, `GITHUB_REPO` och `FEEDBACK_ENABLED` som Text. Preview (`main`, dev) och Production (`production`, historiagloben.se) har var sin uppsättning, så funktionen kan vara påslagen på dev och avstängd i produktionen. Utan dem svarar funktionen 503 och skapar inget.
- I dag finns inga variabler, så funktionen är avstängd i båda miljöerna. Checklistan för att slå på den står i [feedback.md](feedback.md#slå-på-formuläret-checklista).
- Riktiga hemligheter läggs aldrig i repot.

## Automatiska kontroller (GitHub Actions)

`.github/workflows/validate-site.yml` kör bygget och valideringen:
- vid varje **push till `main`**
- vid varje **pull request mot `main`**
- vid varje **pull request mot `production`**
- **varje natt** kl. 01:37 UTC på `main`, och **på begäran** (Actions → Validera webbplatsen → Run workflow)

En ny push till samma pull request avbryter en äldre körning som inte är klar (`concurrency`, #2211), så att kön inte fylls av ersatta commits. En körning på `main` avbryts inte (#4652).

Jobbet **"Bygg och validera dist/"** är grenskyddets obligatoriska kontroll och körs alltid. Det har två sorters steg ([beslut](beslut/2027-01-01-farre-ci-minuter-5704.md), #5704):

- **Körs alltid:** bygget och `validate-site.py`, kontrollerna som läser den riktiga datan och sidan (till exempel översättningarna, täckningsrapporten, längdspärren, rikenas gränser och namn, märkningen av tunna länder), alla node-tester (`node --test 'tests/*.test.mjs'`, Node 22, inga beroenden) och starten av formulärets funktion.
- **Verktygens självtester** (prov som visar att skripten och spärrarna stoppar medvetna fel): på en pull request mot `main` bara när den ändrar `tools/`, `schemas/`, `scripts/`, `functions/`, `tests/` eller `.github/`. Vid push till `main`, på natten, på begäran och på release-PR körs de alltid. Steget "Avgör om verktygens självtester ska köras" skriver i loggen vad det kom fram till.

Följd: en ändring i bara `data/`, `js/` eller `docs/` kan få ett självtest att falla först på `main` (självtesterna använder riktiga poster som underlag). Titta då på körningen på `main`.

Skriver du ett nytt steg: läser testet den riktiga datan ska det köras alltid; provar det bara ett verktyg får det raden `if: steps.andringar.outputs.kor_sjalvtester != 'false'`.

**Formulärets funktion (#663).** Steget **"Starta formulärets Pages Function som Cloudflare"** kör `scripts/pages-function-check.sh` på den `dist/` som jobbet redan byggt. Skriptet startar `functions/api/feedback.js` med `wrangler pages dev dist` (Cloudflares egen körmiljö, workerd) och skickar ett anrop till `/api/feedback`. Utan nycklar ska svaret vara 503 `disabled`; startar funktionen inte är kontrollen röd. Skälet: Cloudflare stoppar **hela** publiceringen om funktionen inte startar, och koden som funktionen importerar (`js/model.js`, `js/i18n.js`) körs annars bara i node och i webbläsaren. Efter #634 misslyckades publiceringen av `main` 21 gånger i rad medan alla andra kontroller var gröna (#662). wrangler installeras i en tillfällig mapp med exakt version, som Playwright, och används bara här. Går npm inte att nå blir den obligatoriska kontrollen röd; kör då om jobbet. Lokalt: `bash scripts/pages-function-check.sh` (kräver Node och nätet för npm första gången).

Kontrollen **"Cloudflare Pages"** kommer från Cloudflare, inte från Actions. Är den röd på `main` publiceras dev inte, även om allt annat är grönt; titta då på den först.

Bara pull requests mot `production` får dessutom kontrollen **"Release kommer från main"**. Den underkänner pull requesten om
- den inte kommer från grenen `main` i samma repo, eller
- `production` har ändringar som saknas i `main`, till exempel efter ett nödläge (se [Rollback](#rollback-till-en-tidigare-release)). Merge-commitarna som varje release ger i `production` är tillåtna, så länge de bara för in det som finns i `main` (`scripts/production-i-main.sh`). Kontrollen skriver också ut vilka ändringar som släpps.

`.github/workflows/release.yml`, **Skapa release**, körs för hand från grenen `production` (Actions → Skapa release → Run workflow, "Use workflow from: production", versionsnummer `vX.Y.Z`). Den bygger och validerar `production`, kontrollerar att numret har rätt form och inte redan finns, kontrollerar med `scripts/production-i-main.sh` att `production` bara innehåller det som finns i `main`, och skapar sedan taggen och en GitHub Release med automatiska anteckningar. Den ändrar inget innehåll i `production` och publicerar inget; publiceringen har redan skett när release-PR:en slogs ihop.

Besökarnas ändringslogg under Om källorna skrivs i release-PR:en: lägg 3–6 punkter på alla fem språk i `data/nytt.json`, bara om det som faktiskt ingår. Se [Nytt på sidan](nytt-pa-sidan.md) för format och kontroller (#553).

### Kontroll efter publicering (#400)

`.github/workflows/production-check.yml`, **Kontrollera produktionen**, anropas automatiskt när **Skapa release** är klar och kan även köras för hand under Actions. Jobbet läser bara `https://historiagloben.se` och ändrar ingenting. Det

1. väntar i högst fem minuter på att `js/main.js` på webbplatsen är exakt samma fil som på grenen `production`
2. kontrollerar att HTML, CSS, JavaScript och JSON svarar med `Cache-Control: no-cache` (bilder och ljud har `max-age=604800` enligt `_headers`, och kontrolleras inte här; `tests/headers.test.mjs` läser reglerna i `_headers`)
3. kör ett rökprov ur `tests/webblasare.mjs` mot den skarpa adressen, i datorbredd (`BREDD=dator` och `ENDAST` med listan `ROKPROV` i arbetsflödet: sidan och globen, tidslinje, Samtidigt, Lager, Fokus på rike och krig, Platt vy, Källor och delad länk). Hela sviten tog över 20 minuter och stoppades av tidsgränsen vid v5.0.0, v6.0.0 och v6.1.0; den körs i stället för varje PR. Gränsen är 10 minuter
4. sparar skärmbilderna som artefakten `skarmbilder-produktion` i 14 dagar.

Webbläsartestet väljer den publicerade sidan med `BASE_URL=https://historiagloben.se/`; utan den variabeln fungerar det som förut mot en lokal port. Om cachekontrollen misslyckas trots `_headers` ska Cloudflares **Browser Cache TTL** stå på **Respect Existing Headers**.

### Webbläsartest (#339)

**Från 2026-12-26 ([beslut](beslut/2026-12-26-rokprov-vid-release.md), #5053) kör en release-PR mot `production` bara ett rökprov** (26 kontroller, Chromium, dator och mobil, en egen körning med `ENDAST` ur `ROKPROV` i arbetsflödet, högst 10 minuter); hela sviten nedan körs nattligt, söndagar, på begäran och med etiketten `alla-webbläsare` som varning. Ingen kontroll är raderad. `.github/workflows/browser-test.yml`, **Webbläsartest**, körs inte längre vid pull requests mot `main` ([beslut 2026-12-24](beslut/2026-12-24-webblasartest-inte-pa-varje-pr.md)) utan vid release-PR mot `production` (utom ändringar som bara rör `docs/`, `*.md`, `.claude/` och `.orchestra/`), varje natt på `main` och på begäran (beslut 2026-11-23: ingen körning vid varje push till `main`, eftersom ändringen redan testats som pull request). Firefox och WebKit körs inte längre automatiskt på release-PR:en utan på söndagar, på begäran (indata `alla-webblasare`) eller med etiketten `alla-webbläsare`. Chromium körs i **tjugoett parallella jobb** (sexton till 2026-12-13, då `dator6` och `mobil5` tillkom, [beslutet](beslut/2026-12-13-dator6-och-mobil5-chromium-slog-i-taket.md); `mobil6` och `dator7` tillkom samma dag, `mobil7` 2026-12-14, se samma beslut): `tung` (lektion och utskrift, utom två kontroller som ligger i `dator3`), `dator` (övrigt), `dator4` (övrigt, del 2: senare hälften av det som låg i `dator`, 2026-12-03, #2726), `dator6` (övrigt, del 3, 2026-12-13), `dator7` (övrigt, del 4, 2026-12-13), `dator2` (kort och turer), `dator3` (lektionsläget och övrigt, del 2), `lang` (länkar och intervall), `sprak` (fem språk och regionvy), `plats` (platser och förhistoriens reglage), `dator5` (platser och förhistoriens reglage, del 2, 2026-12-06, [beslutet](beslut/2026-12-06-dator5-chromium-dator-platser-slog-i-taket.md)), `fokus` (fokus och kort), `mobil`, `mobil2` (kort, turer och regionvy), `mobil3` (övrigt och platser, del 2), `mobil4` (övrigt och platser, del 3, 2026-12-06, [beslutet](beslut/2026-12-06-mobil4-chromium-mobil-slog-i-taket.md)), `mobil5` (övrigt, del 4, 2026-12-13), `mobil6` (övrigt, del 5, 2026-12-13), `mobil7` (övrigt, del 6, 2026-12-14), `mobilplats` (platser, fokus och länkar) och `matris` (kombinationsmatris, båda bredderna). Uppdelningen började med tre jobb (#864), utökades genom #1184, #1649 och #1665 och fick elva jobb i #1973; #2166 fördelade om fyra kontroller mellan befintliga datorjobb, och #2168 fördelade om 28 kontroller (14 per bredd) och lade till `dator3` och `mobil3` (se [mätningen 2026-11-25](#mätning-och-omfördelning-2026-11-25-2168)). Jobben och deras urval står i `tests/jobb.json`, och ett första jobb, **"Planera webbläsartestets jobb"**, kör `scripts/kontrolltackning.mjs` som stoppar körningen om någon kontroll skulle ligga i noll eller flera jobb. En release-PR mot `production` kör dessutom **Firefox och WebKit** (#401) i samma jobb som Chromium (tretton sedan #2168, fjorton sedan #2726, sexton sedan 2026-12-06; 45 minuter per jobb, beslutet 2026-11-22, #2171; före det ett jobb vardera med hela sviten, och WebKits dator-omgång ensam tog över 60 minuter), så att även Firefox och Safaris webbläsarmotor provas före release. En pull request mot `main` med etiketten **`alla-webbläsare`** kör också alla tre från nästa push (#702), så att en rättning för Firefox eller WebKit kan provas utan en release-PR. Actions saknar grafikkort, och Firefox hittar ingen GL-drivrutin i huvudlöst läge, så Firefox körs med fönster i en virtuell skärm (Xvfb) och ritar WebGL med Mesas mjukvarudrivrutin. Varje jobb:

1. bygger `dist/` med `scripts/build-site.sh`
2. installerar Playwright 1.63.0 (exakt version) och den aktuella webbläsarmotorn i en tillfällig mapp utanför repot, så att repot inte får någon `package.json` och `dist/` inte påverkas
3. startar `python3 -m http.server` i `dist/`
4. kör `tests/webblasare.mjs`, som öppnar sidan i datorbredd (1400 × 900) och mobilbredd (400 × 800). I Chromium-jobben styr `BREDD`, `ENDAST` och `UTAN` (se nedan) vilka kontroller jobbet kör; Firefox och WebKit kör allt

Kontrollerna, i båda bredderna:
- inga fel i konsolen och inga filer som inte går att ladda
- inga anrop till andra domäner, varken vid start eller i flödena som testet kör (#4239; bara Cloudflare Turnstile i formuläret är tillåtet)
- three.js laddas från egen domän (`vendor/three/0.160.0/`, version 0.160.0) och globen startar: rutan "Laddar globen…" försvinner
- tidslinjen går att flytta: ett klick på tidslinjen ändrar årtalet
- Lager, Fokus, Platt vy och Källor öppnas; i Fokus följer testet ett rike och går sedan tillbaka
- ett rike och en väg syns: i Platt vy år 1420 slår testet av och på Riken och Linjer (före #3468: Resor och handelsvägar) och kontrollerar att kartan ändras
- ingen horisontell scroll, före och efter att menyerna har öppnats

Testet väntar på att sidan når ett visst läge (en meny syns, årtalet ändras, kartan står still), inte på fasta tider, så att det inte ska bli rött av en slump. Hela sviten tog cirka 24 minuter i ett jobb (mätt 2026-11-07 och 2026-11-08 på main) och växer med varje ny kontroll, så den delades i tre jobb (#864, [beslut 2026-11-08](beslut/2026-11-08-webblasartestet-tre-jobb-864.md)): mål cirka 15 minuter per jobb, och varje Chromium-jobb avbryts efter 25 minuter. Firefox och WebKit (bara på release-PR:en och med etiketten `alla-webbläsare`) körs i ett jobb vardera och avbryts efter 60 minuter (45 till 2026-11-14, då Firefox nådde 42–45 minuter och avbröts på PR #1601, [beslut 2026-11-14](beslut/2026-11-14-firefox-webkit-tidsgrans-60.md)). Steget som installerar Playwright avbryts efter 5 (#617). **Mätt i Actions (2026-11-08, pull request #920, [körning 679](https://github.com/DasKrokodil/historia-globen/actions/runs/42462140643)):** hela körningen tog 11 min 2 s och blev grön. Tiderna för jobben (hela jobbet, varav själva testet): **tung** 7 min 18 s (6 min 50 s), **dator, övrigt** 10 min 46 s (10 min 14 s), **mobil** 3 min 39 s (3 min 16 s) och planeringsjobbet 14 s. Alla ligger under målet på cirka 15 minuter och långt under gränsen på 25. Före delningen tog allt i ett jobb cirka 24 minuter, så väntetiden på en PR är ungefär hälften. **Ny mätning 2026-11-09 (#1005):** efter ett dygns nya kontroller tog **dator, övrigt** cirka 24 minuter i CI (körning 42609384131; avbröts i avsnittet presentationsläge vid 25-minutersgränsen), och i en annan körning 21 minuter. Det längsta var nio kontroller för länkar, lägen och tidsintervall (112, 95, 86, 82, 77, 73, 66, 46 och 44 sekunder, tillsammans cirka 11 minuter). De ligger nu i ett eget jobb, **dator, länkar och intervall** (`lang` i `tests/jobb.json`), och då gick hela körningen grönt (pull request #1029, körning 2026-11-09, hela jobben): **dator, övrigt** 9 min 39 s, **dator, länkar och intervall** 5 min 6 s, **tung** 9 min 1 s, **mobil** 7 min 41 s och **kombinationsmatris** 8 min 8 s. Det längsta jobbet ligger alltså under målet på cirka 15 minuter. Tiderna i loggen före delningen var längre än tiderna efter den, så sekundsiffrorna ovan summerar inte till jobbets tid. Tidsgränsen på 25 minuter är oförändrad. Detta är historiska tider från 2026-11-09; den aktuella fördelningen har elva jobb (se mätningen 2026-11-21 nedan). Flytta kontroller från ett jobb som passerar cirka 15 minuter till ett jobb med uppmätt utrymme i samma bredd. Med tre jobb samtidigt på fyra kärnor lokalt tog tung 636 s, dator övrigt 900 s och mobil 422 s mot 1 525 s för hela sviten i en körning; CI var alltså inte långsammare än lokalt, och lokala tider ska inte skalas upp.

#### Mätning och omfördelning 2026-11-12 (#1184)

Underlag: [den gröna main-körningen 43156419432](https://github.com/DasKrokodil/historia-globen/actions/runs/43156419432), commit `4389128`. Det var den senaste avslutade gröna main-körningen när mätningen började. Testkoden och den gamla jobbfördelningen är samma som i `55cbc6d`, som ändringen utgår från. Tiderna nedan kommer från Actions jobb- och stegtider, inte från en lokal körning.

| Jobb | Hela jobbet före omfördelning | Själva webbläsartestet |
|---|---:|---:|
| `dator` – övrigt | 17 min 46 s | 17 min 5 s |
| `lang` – länkar och intervall | 4 min 14 s | 3 min 42 s |
| `tung` – lektion och utskrift | 9 min 35 s | 8 min 53 s |
| `sprak` – fem språk | 5 min 6 s | 4 min 32 s |
| `mobil` | 11 min 32 s | 11 min 3 s |
| `matris` – kombinationsmatris | 7 min 2 s | 6 min 22 s |

I [körning 43043088048, försök 1](https://github.com/DasKrokodil/historia-globen/actions/runs/43043088048/attempts/1) avbröts `dator` däremot vid 25-minutersgränsen: loggen slutar med `The operation was canceled.` efter reducerad rörelse, precis när presentationsläget skulle börja. Ingen `FEL`-kontroll finns före avbrottet. Försök 2 blev senare grönt; det ändrar inte att det första försöket saknade bevis för presentationsläget.

Sex kontroller flyttas därför från `dator` till `lang`. De startar egna testsidor och avslutar dem i `finally`; kontroller som bygger vidare på den gemensamma sidans tillstånd stannar kvar i sin ordning. Kontrollnamn, testkod, testkrav och mobilens urval ändras inte.

| Flyttad kontroll | Tid i den gröna körningen |
|---|---:|
| Skärmläsare: intervallformuläret och platsfältet på fem språk (#977) | 97,0 s |
| Visste du?: mål och Tillbaka på fem språk (#997) | 64,2 s |
| Tema: växling, tomlägen och mobil (#1113) | 46,8 s |
| Delad länk återskapar år och fokus | 30,6 s |
| Kort kameradress stannar på begärd plats | 24,3 s |
| Bild som inte laddas ersätts i faktarutan (#884) | 20,9 s |
| **Summa** | **283,8 s** |

Om samma kontrolltider används ger omfördelningen **cirka 12 min 21 s** testtid i `dator` och **8 min 26 s** i `lang`, före respektive jobbs övriga steg. Detta är beräknade riktvärden, inte uppmätta eftertider: belastning och uppvärmning kan ändra tiderna när grupperna körs på andra runners. Kontrollera den nya PR-körningens faktiska tider och att presentationsläget når sitt slut. Målet är fortsatt cirka 15 minuter per jobb; gränsen är fortfarande **25 minuter**, och inga nya jobb eller beroenden införs.

`node scripts/kontrolltackning.mjs` verifierar att alla **114 kontrollnamn och 3 avsnitt** ligger i exakt ett jobb per relevant bredd. De tre avsnitten för zoom/omflöde, reducerad rörelse och presentationsläge stannar i `dator`. Inga kontroller hoppas över för att spara tid.

#### Mätning och omfördelning 2026-11-21 (#2166)

`plats` nådde 25-minutersgränsen två gånger utan felande kontroll (körningarna 44886756788 och 44887231651). I [den lyckade körningen 44885738629](https://github.com/DasKrokodil/historia-globen/actions/runs/44885738629) tog det 20 min 35 s, varav testet 1 120 s. Fyra kontroller flyttas till befintliga datorjobb med utrymme:

| Kontroll | Från → till | Uppmätt testtid före, CI |
|---|---|---:|
| Dagens gräns, kust och ortnamn på fem språk (#1956) | `plats` → `lang` | 117,6 s |
| Två reglage för människans tid (#1958) | `plats` → `lang` | 86,4 s |
| Tryck på platsen i Fokus (#1978) | `plats` → `dator2` | 105,1 s |
| Platskortets ordning och flagga (#1790, #1791, #1977), en gemensam kontroll | `plats` → `dator2` | 65,6 s |

Med samma kontrolltider blir fördelningen följande. Eftertiderna i tabellen är **beräknade riktvärden**, inte uppmätta CI-resultat.

| Jobb | Hela jobbet före, CI | Testet före, CI | Beräknat test efter | Beräknat helt jobb efter, med samma övriga steg |
|---|---:|---:|---:|---:|
| `plats` | 20 min 35 s | 1 120 s | 745,3 s | cirka 14 min 20 s |
| `lang` | 9 min 51 s | 545 s | 749 s | cirka 13 min 15 s |
| `dator2` | 12 min 1 s | 679 s | 849,7 s | cirka 14 min 52 s |

**Uppmätt efter i [första PR-körningen 44897254625](https://github.com/DasKrokodil/historia-globen/actions/runs/44897254625):** de tre berörda jobben är gröna. `plats` tog **14 min 10 s** (747 s test), `lang` **16 min 33 s** (949 s test) och `dator2` **15 min 54 s** (911 s test). `plats` träffar målet; `lang` ligger 33 s över riktvärdet 16 minuter. Beräkningen ovan ska alltså inte användas som en garanti för mottagarjobbens tid.

Alla elva Chromium-jobb blev gröna i samma körning, men det samlade tidsmålet är **inte uppnått**: även de oförändrade jobben `dator` (18 min 49 s), `tung` (19 min 55 s), `mobil` (17 min 25 s) och `mobilplats` (21 min 45 s) översteg 16 minuter. Omfördelningen löser marginalen för `plats`; de återstående tidsavvikelserna behöver bedömas separat. Mobiljobben är uttryckligen oförändrade i detta uppdrag. Pull requesten redovisar hela tabellen för de elva jobben.

De riktade lokalproven kördes i följd i Node 22.23.5 med Playwright 1.63.0, lokal three.js 0.160.0 och en server för `dist/` som startades i samma körkommando. Alla var gröna: de fyra flyttade kontrollerna tillsammans i det gamla `plats`-urvalet tog **594 s**, de två i nya `lang` **356 s** och de två i nya `dator2` **235 s**, inklusive startkontroller. Det är tider för de flyttade kontrollerna, inte för hela jobben. Kontrollernas egna tider var:

| Kontroll | Lokalt före | Lokalt efter |
|---|---:|---:|
| #1956 | 204,6 s | 188,0 s |
| #1958 | 147,6 s | 159,7 s |
| #1978 | 142,0 s | 134,7 s |
| #1790, #1791, #1977 | 92,0 s | 91,7 s |

Målet är cirka 14–15 minuter för `plats` och högst cirka 16 minuter för varje Chromium-jobb. Belastning och uppstart varierar: i samma äldre körning låg `tung` på 16 min 25 s, `dator` på 16 min 59 s och `mobilplats` på 17 min 16 s. Därför ska DasKrokodil i **första CI-körningen på pull requesten** jämföra tiderna för **alla elva Chromium-jobb**, både hela jobbet och teststeget. Kontrollera att alla är gröna, att `plats` har marginal och att inget annat jobb blivit för långt. Mobiljobben ändras inte i #2166.

Omfördelningen ändrar bara `endast` och `utan` i `plats`, `lang` och `dator2`. Kontroller, tidsgränser och övrig CI behålls. `node scripts/kontrolltackning.mjs` ger OK för **287 kontrollnamn och 3 avsnitt**, varje i exakt ett jobb per bredd (de gemensamma startkontrollerna körs avsiktligt i alla jobb). Se [beslutet](beslut/2026-11-21-plats-jobbet-fordelas-1996.md).

#### Mätning och omfördelning 2026-11-25 (#2168)

Efter #2166 låg flera jobb fortfarande nära 25-minutersgränsen: `dator` (övrigt) var hela jobbet 24 min 16 s i den schemalagda körningen 2026-11-24 (teststeget 1 411 s). Därför mättes alla Chromium-jobb på nytt ur sex körningar med den jobbfördelning som gällde före ändringen (oförändrad sedan #2184): de schemalagda main-körningarna [45407447582](https://github.com/DasKrokodil/historia-globen/actions/runs/45407447582) (2026-11-24) och [45619561592](https://github.com/DasKrokodil/historia-globen/actions/runs/45619561592) (2026-11-25) samt pull request-körningarna 45574942745, 45575126971, 45662585810 och 45662754040 (2026-11-25). Alla jobb hade kört klart (`sprak` var rött i samtliga körningar på grund av en annan kontroll, men körde alla sina kontroller). Tid per kontroll är raderna `✓ <namn> (N s)` i jobbloggarna, och teststeget är stegets start och slut i Actions.

| Jobb | Teststeg, median (max) | Hela jobbet, median (max) |
|---|---:|---:|
| `dator` – övrigt | 20 min 51 s (23 min 50 s) | 21 min 47 s (24 min 39 s) |
| `tung` – lektion och utskrift | 17 min 42 s (19 min 57 s) | 18 min 30 s (20 min 52 s) |
| `mobil` | 16 min 46 s (17 min 58 s) | 17 min 32 s (18 min 53 s) |
| `mobilplats` | 17 min 4 s (21 min 5 s) | 17 min 54 s (21 min 54 s) |
| `dator2` – kort och turer | 15 min 2 s (15 min 23 s) | 15 min 54 s (16 min 20 s) |
| `plats` | 13 min 18 s (16 min 44 s) | 15 min 12 s (18 min 46 s) |
| `fokus` | 12 min 55 s (13 min 20 s) | 13 min 40 s (14 min 11 s) |
| `sprak` | 13 min 11 s (14 min 16 s) | 13 min 59 s (15 min 1 s) |
| `lang` | 12 min 47 s (15 min 29 s) | 13 min 37 s (16 min 17 s) |
| `matris` | 10 min 38 s (11 min 51 s) | 11 min 26 s (12 min 37 s) |
| `mobil2` | 9 min 23 s (11 min 41 s) | 10 min 6 s (12 min 31 s) |

Slutsatser ur mätningen:

- Samma jobb med samma kontroller varierar upp till cirka 25 % över medianen mellan körningar (`mobilplats` 17:04 → 21:05, `plats` 13:18 → 16:44). En fördelning måste därför ha marginal för 30 %.
- Summan av kontrollernas mediantider är 6 237 s i datorbredd (sju jobb, 14 min 51 s per jobb i snitt) och 2 577 s i mobilbredd (tre jobb, 14 min 19 s per jobb i snitt). Det räcker inte för målet cirka 13–14 minuter uppmätt teststeg: jämn fördelning på dagens jobb ger 14 min 51 s respektive 14 min 19 s, och en liten ojämnhet ger över 16 minuter. Därför läggs två jobb till (`dator3` och `mobil3`), vilket ger tretton Chromium-jobb. `matris` kan inte ta emot kontroller utan att köra dem i båda bredderna och ändras inte.
- Den största enskilda posten var `dator` (övrigt), som också bär avsnitten zoom och omflödning, reducerad rörelse och presentationsläge (cirka 28 s). De stannar där.

28 kontroller flyttas: 14 i datorbredd och 14 i mobilbredd. Samma kontrollnamn finns i båda bredderna men har olika tider, så de räknas var för sig. Kontrollnamn och testkod ändras inte; bara `endast` och `utan` i `tests/jobb.json` samt två nya poster. Tiderna är medianen (max) ur de sex körningarna, i sekunder.

| Flyttad kontroll | Bredd | Från → till | Tid, s |
|---|---|---|---:|
| elevbladet och lärarbladet ryms på en A4-sida i alla språk… (#757) | dator | `tung` → `dator3` | 231 (265) |
| lektionens sista steg: uppdragslänken syns helt, Klar avslut… (#1861) | dator | `tung` → `dator3` | 29 (34) |
| faktarutan: Ljuba, en osäkerhet och ≈ år sedan i datumraden… (#1979) | dator | `dator` → `dator3` | 115 (128) |
| växlaren: dörren ger en Tillbaka-rad som återställer året oc… (#1959, #997) | dator | `dator` → `dator3` | 53 (63) |
| tidsraden: teckenförklaringen ligger inom fönstret och under… (#1713, omgång 3) | dator | `dator` → `dator3` | 43 (50) |
| Samtidigt-kortet visar relationen i tid för en fun fact (#1311) | dator | `dator` → `dator3` | 42 (52) |
| vanlig tur från Översikt visar alla händelser och återställe… (#1181) | dator | `dator` → `dator3` | 31 (38) |
| krigets första kort startar berättelsen med kapitel och frågor (#247) | dator | `dator` → `dator3` | 24 (30) |
| Tillbaka återställer tid och lager för alla Fokus-typer | dator | `dator` → `dator3` | 23 (31) |
| växlaren mellan tidsreglagen: knappar, namn, tryckytor och b… (#1959) | dator | `dator` → `dator3` | 23 (28) |
| årshopp vrider bara globen vid behov | dator | `dator` → `dator3` | 23 (25) |
| krigets slutkort ligger ovanför fokusraden (#627) | dator | `dator` → `dator3` | 23 (27) |
| platskortet: listan före anteckningarna, Om kartan och källo… (#1977) | dator | `dator2` → `dator3` | 92 (96) |
| Enter i Fokus på en plats öppnar kortet igen, och i andra lä… (#1454) | dator | `plats` → `dator3` | 46 (58) |
| platskortets kartknapp har samma namn i alla storlekar och k… (#1692, #1948) | mobil | `mobilplats` → `mobil2` | 73 (88) |
| träffytor och text i korten, Hjälp, introduktionen och menye… (#1713, omgång 2) | mobil | `mobil` → `mobil3` | 96 (104) |
| lektionsläget låser menyerna och har en utgång som behåller… (#795) | mobil | `mobil` → `mobil3` | 61 (67) |
| faktarutan: Ljuba, en osäkerhet och ≈ år sedan i datumraden… (#1979) | mobil | `mobil` → `mobil3` | 59 (64) |
| tidslinjen, årshoppet, Platt vy, affischen och källorna på f… (#672) | mobil | `mobil` → `mobil3` | 45 (50) |
| årshoppet: aktivt eraval, år 0 och ogiltig inmatning på fem… (#1075) | mobil | `mobil` → `mobil3` | 42 (44) |
| tidsraden: teckenförklaringen ligger inom fönstret och under… (#1713, omgång 3) | mobil | `mobil` → `mobil3` | 34 (39) |
| två reglage för människans tid: val ur året, drag, steg, upp… (#1958) | mobil | `mobilplats` → `mobil3` | 62 (78) |
| träffytor: varje synlig knapp tar själv emot trycket i mitte… (#1932) | mobil | `mobilplats` → `mobil3` | 57 (69) |
| trasig länk: raden säger vad som saknades | mobil | `mobilplats` → `mobil3` | 43 (58) |
| tryck på platsen i Fokus öppnar kortet utan nytt Fokus, med… (#1978) | mobil | `mobilplats` → `mobil3` | 43 (51) |
| Visste du? visar målet och Tillbaka återställer år och kamer… (#997) | mobil | `mobilplats` → `mobil3` | 39 (44) |
| liggande telefon: kortets kryss och knapp går att trycka på… (#1667) | mobil | `mobilplats` → `mobil3` | 38 (51) |
| platsens adress: en plats som laddas medan en annan länk ell… (#865, #1162) | mobil | `mobilplats` → `mobil3` | 32 (38) |

Summor per flytt (median, s): `tung` → `dator3` 260, `dator` → `dator3` 399, `dator2` → `dator3` 92, `plats` → `dator3` 46, `mobilplats` → `mobil2` 73, `mobil` → `mobil3` 338 och `mobilplats` → `mobil3` 315.

**Beräknad fördelning efter ändringen.** Tabellen är **beräknad ur de uppmätta kontrolltiderna, inte uppmätt i CI**: summan av kontrollernas medianer, plus 5 s för de gemensamma startkontrollerna och 28 s avsnitt i `dator`. Kolumnen med 30 % visar teststeget om körningen blir 30 % långsammare än medianen. Till hela jobbet kommer ungefär 1–2 minuter för installation och uppstart, och `plats` har dessutom steget för tangentbordsfokus (#1950, cirka 57 s).

| Jobb | Kontroller (bredd) | Beräknat teststeg | Med 30 % marginal | Före, uppmätt median |
|---|---:|---:|---:|---:|
| `tung` | 16 | 13 min 21 s | 17 min 21 s | 17 min 42 s |
| `dator` | 110 + avsnitten | 13 min 55 s | 18 min 5 s | 20 min 51 s |
| `dator2` | 44 | 13 min 23 s | 17 min 24 s | 15 min 2 s |
| `dator3` (ny) | 14 | 13 min 22 s | 17 min 23 s | – |
| `lang` | 18 | 12 min 47 s | 16 min 37 s | 12 min 47 s |
| `sprak` | 13 | 12 min 52 s | 16 min 43 s | 13 min 11 s |
| `plats` | 57 | 12 min 36 s | 16 min 23 s | 13 min 18 s |
| `fokus` | 18 | 12 min 49 s | 16 min 39 s | 12 min 55 s |
| `mobil` | 154 | 11 min 2 s | 14 min 20 s | 16 min 46 s |
| `mobil2` | 60 | 10 min 39 s | 13 min 51 s | 9 min 23 s |
| `mobil3` (ny) | 13 | 10 min 57 s | 14 min 15 s | – |
| `mobilplats` | 63 | 10 min 39 s | 13 min 50 s | 17 min 4 s |
| `matris` | 4 (båda bredderna) | 10 min 38 s | 13 min 49 s | 10 min 38 s |

De beräknade medianerna för jobben före ändringen stämmer med de uppmätta (till exempel `tung` 17 min 41 s mot 17 min 42 s och `mobil` 16 min 40 s mot 16 min 46 s), så modellen duger för en jämförelse, men den ersätter inte CI-mätningen. Med 30 % marginal ligger alla jobb högst cirka 18 minuter i teststeget, alltså runt 20 minuter för hela jobbet mot 24 min 39 s tidigare. Det samlade målet (cirka 13–14 minuter uppmätt, högst cirka 16 med marginal) nås i medianen men inte helt med 30 % marginal i datorbredd; nästa steg om det behövs är ett åttonde datorjobb.

**Ändringen i CI.** Ingen arbetsflödesfil ändras. `.github/workflows/browser-test.yml` bygger jobblistan ur `tests/jobb.json`, så de nya jobben får samma tidsgräns som de andra (25 minuter i Chromium, 45 i Firefox och WebKit), artefaktnamnet `skarmbilder-<motor>-<jobb-id>` (`skarmbilder-chromium-dator3` och `skarmbilder-chromium-mobil3`) och körs på samma sätt av `scripts/kontrolltackning.mjs`. Veckokörningen med Firefox och WebKit får också tretton jobb per motor. Kommentarerna i arbetsflödesfilen säger fortfarande "elva jobb"; de är bara text och ändras vid nästa ändring av filen. `node scripts/kontrolltackning.mjs` ger OK för **296 kontrollnamn och 3 avsnitt**, varje i exakt ett jobb per bredd, och `node --test 'tests/*.test.mjs'` är grönt (720 prov).

**Lokala prov.** De två nya jobben kördes lokalt med exakt det urval som står i `tests/jobb.json` (`BREDD`, `ENDAST` och `UTAN` ur filen, Node 22.23.5, Playwright 1.63.0, lokal three.js 0.160.0 och en server startad i samma körkommando, båda jobben samtidigt på fyra kärnor): `dator3` gick grönt med alla 14 kontroller plus startkontrollerna på 645 s och `mobil3` grönt med alla 13 kontroller plus startkontrollerna på 671 s. Det är bara ett bevis för att urvalen hittar sina kontroller och att de går igenom på egen hand; tiderna är inte CI-mätningar och är inte jämförbara med tabellerna ovan.

**Så mäter du nästa gång:** hämta jobben för en avslutad körning och leta efter jobb som ligger över cirka 16 minuter i teststeget eller över 20 minuter hela. Med GitHub CLI:

```
gh api "repos/DasKrokodil/historia-globen/actions/runs/<körning>/jobs?per_page=100" --jq '.jobs[] | [.name, .id] | @tsv'
gh api "repos/DasKrokodil/historia-globen/actions/jobs/<jobb>/logs" > jobb.log
grep -E "^\S+Z\s+(✓|✗) .* \([0-9.]+ s\)$" jobb.log
```

Raderna `✓ <namn> (N s)` och `✗ <namn> (N s)` ger tid per kontroll (jobb som avbröts av gränsen saknar de sista raderna). Ta medianen över minst tre körningar, helst de schemalagda main-körningarna (`event: schedule`), eftersom pull request-körningar kör olika testkod. Summera per jobb, flytta kontroller från de långa till de korta jobben i `tests/jobb.json` (lägg ett token som träffar just den kontrollen i mottagarens `endast` och i avsändarens `utan`) och kontrollera med `node scripts/kontrolltackning.mjs`. Se [beslutet](beslut/2026-11-25-ci-jobben-fordelas-2168.md).

**Urvalet i jobben** (`tests/webblasare.mjs`, `tests/urval.mjs`): `ENDAST=<text>` kör bara kontroller vars namn innehåller texten (#587), `UTAN=<text>` kör allt utom dem, och `BREDD=dator|mobil` kör bara den bredden; flera alternativ skiljs med `|`. Anges både `ENDAST` och `UTAN` körs det som matchar `ENDAST` men inte `UTAN`. `sidan svarar`, `globen laddas` och `inga fel i konsolen` körs i alla jobb, och avsnitten zoom och omflödning, reducerad rörelse och presentationsläge ligger i datorjobbet. **Lokalt** ger körningen utan variabler hela sviten som förut. **Kontrolltäckningen** kan prövas utan webbläsare: `node scripts/kontrolltackning.mjs` visar hur många kontroller varje jobb kör och avslutas med fel om en kontroll ligger i noll eller flera jobb. Lägger du till en kontroll behöver du inte ändra något: den hamnar i datorjobbet eller mobiljobbet efter namnet, och den tunga gruppen väljs med ord i namnet (`lektion`, `skriver ut`, `ryms på en A4`; se `tests/jobb.json`).

Apt-paketen som Playwright installerar med `--with-deps` (mest typsnitt) sparas i en egen cache (`apt-debs-…`) och läggs tillbaka i apt:s arkiv före installationen, så att de inte laddas ner från Ubuntus spegel varje gång (#684). Cachen fylls stegvis: varje körning sparar de paket den hann hämta, även när installationen stoppades av tidsgränsen, så en långsam spegel kan ge några röda körningar i följd efter en ny Playwright- eller Ubuntu-version, men varje omkörning kommer längre tills alla paket finns i cachen.

#### Avbruten eller röd: tre olika fall (#617)

En körning som inte blir grön kan ha tre helt olika orsaker. Titta på statusen och på hur länge körningen höll på innan du ändrar något:

| Fall | Så ser det ut | Vad du gör |
| --- | --- | --- |
| **En nyare push till samma gren** | `cancelled` efter 0–10 minuter, och en nyare körning finns för samma gren (`concurrency: cancel-in-progress`) | Inget. Det är avsikten; titta på den nyaste körningen. |
| **Tidsgränsen** | `cancelled` efter cirka 25 minuter för ett Chromium-jobb (45 för Firefox och WebKit), eller steget "Installera Playwright …" stoppat efter cirka 5 minuter | Ingen kontroll har fallerat. Har installationen stoppats (oftast `apt` som hämtar typsnittspaket långsamt, vilket numera bara kan hända när apt-cachen saknas, #684): **kör om körningen en gång** ("Re-run jobs"). Stoppas den igen, eller tar själva testet mer än 25 minuter i ett jobb, är det ett eget fel som ska bli ett issue. |
| **Ett riktigt fel** | `failure`, och loggen visar `FEL` vid en kontroll | Följ regeln om röd kontroll i [AGENTS.md](../AGENTS.md#röd-kontroll-eller-slut-på-tid-samma-regel-för-alla-agenter-beslut-2026-11-05-skärpt-samma-dag): hitta den första felande kontrollen. |

Blir ett av de fjorton Chromium-jobben för långsamt igen (mät först enligt [mätningen 2026-11-25](#mätning-och-omfördelning-2026-11-25-2168)): flytta kontroller mellan jobben i `tests/jobb.json` (ändra `endast` och `utan`) och kör `node scripts/kontrolltackning.mjs`. Har ett jobb en röd kontroll kör du bara det jobbet lokalt, till exempel `BREDD=mobil node tests/webblasare.mjs 8000`.

**Skärmbilderna** sparas i 14 dagar som `skarmbilder-chromium-tung`, `skarmbilder-chromium-dator`, `skarmbilder-chromium-dator2`, `skarmbilder-chromium-lang`, `skarmbilder-chromium-sprak`, `skarmbilder-chromium-plats`, `skarmbilder-chromium-fokus`, `skarmbilder-chromium-mobil`, `skarmbilder-chromium-mobil2`, `skarmbilder-chromium-mobilplats` och `skarmbilder-chromium-matris`, samt `skarmbilder-firefox-allt` och `skarmbilder-webkit-allt` när de motorerna körs: öppna körningen under Actions (eller "Details" vid kontrollen i pull requesten) och ladda ner artefakten längst ned på sidan. Bilderna heter `dator-…` och `mobil-…`, i den ordning testet tar dem; en kontroll som misslyckas ger en bild som börjar på `dator-FEL-` eller `mobil-FEL-`. Loggen visar varje kontroll som `OK` eller `FEL` med ett kort mått (till exempel hur många pixlar som ändras när rikena slås på).

Mallen `.github/PULL_REQUEST_TEMPLATE/release.md` är releasechecklistan. Den används när release-PR:en öppnas med `?template=release.md` (se nedan).

Workflowen underkänns om något steg misslyckas.

#### Firefox och WebKit i testet (#888)

Firefox och WebKit går inte att ladda ner i molnmiljön där agenterna arbetar, så de provas bara i CI: sätt etiketten **`alla-webbläsare`** på en pull request mot `main` (gäller från nästa push) eller kör en release-PR. Lokalt kör du Chromium. Körningen 2026-11-08 (PR #923) gick från sju fel i Firefox och sex i WebKit till grönt i alla tre motorerna; varje fel hade en egen orsak, och ingen kontroll är avstängd eller överhoppad:

| Motor | Första felet | Orsak | Rättning |
|---|---|---|---|
| Firefox | `inga fel i konsolen`, texten `JSHandle@object` | `console.error(err)` ger ett handtag som text, och handtaget går inte att läsa efter att sidan navigerat | `Error`-argument görs om till text i sidan, i varje kontext som testet skapar (`newTestContext()` i `tests/webblasare.mjs` lägger `textifyConsoleErrors` från `tests/avbrutna-hamtningar.mjs` som initskript, se raden om #1561 nedan) |
| Firefox | samma, efter läsbar text: `NetworkError when attempting to fetch resource.` och `AbortError: The operation was aborted.` | en hämtning som avbröts av omladdning eller navigering; konsolfelen kom under språkbytets omladdning (markerade `[under: …]`) | `ABORTED_FETCH` räknas bort, bara de exakta meddelandena och bara medan sidan navigerar |
| Firefox | A4-kontrollen: "webbtypsnitten laddades inte" | `document.fonts` skriver familjenamnet med citattecken i Firefox | jämförelsen tar bort citattecken |
| Firefox | A4-kontrollen: det tyska lärarbladet i reservtypsnitt 1040 px mot A4:s 1039 px | ett riktigt mått (1037 px i Chromium, alltså 1 px marginal) | lärarbladets listor 2,5 pt i stället för 4 pt ([beslut](beslut/2026-11-08-lararblad-a4-marginal.md), #934) |
| Firefox | fokusraden mot pausraden | fast väntan på 100 ms på `ResizeObserver` | väntan på tillståndet |
| WebKit | turlänk: året 1325 i stället för 1500 | testet läste året direkt efter att laddningsrutan försvunnit, innan adressen ställts in | väntan på året |
| WebKit | A4: "reservmätningen använder fel typsnitt" | WebKit skriver `DejaVu Sans, sans-serif` utan citattecken | jämförelsen tar bort citattecken |
| WebKit | `TypeError: Load failed` och `Fetch API cannot load … due to access control checks` | hämtningar som avbryts av navigering skrivs som konsol- eller sidfel | `ABORTED_FETCH` och `cancelled()`, bara medan sidan navigerar |
| Firefox | #865-kontrollen: `[JavaScript Error: "downloadable font: download failed … status=2152398850 source: https://fonts.gstatic.com/…"]` (Instrument Sans 600, IM Fell kursiv) | turkortets typsnitt hämtas först när kortet visas, och nästa `goto` avbryter dem; Firefox skriver det som konsolfel utan adress, så `isFont(url)` räknar inte bort det (2152398850 är `NS_BINDING_ABORTED`) | `ABORTED_FONT`: exakt det meddelandet, bara från Googles typsnittsvärdar och bara medan sidan navigerar (#959); en annan status fäller kontrollen som förut |
| WebKit (mobil) | tur och lektion startade inte medan ett fokus laddades | laddningsrutan döljs före `address.start()` (`js/main.js`), och `popstate` registreras först efter `await apply(s)`: testet satte hashen innan lyssnaren fanns | `addressReady()` väntade på att adressen var redo. Appfönstret rättades i #893 (`popstate` lyssnas på före startens `apply()`), och #953 tog bort `addressReady()`: kontrollerna sätter nu hashen direkt efter laddningsrutan, som en besökare kan |
| WebKit | release-PR:en för v6.3.0 (#1391, körning 43395097932): `… /data/genererat/handelser-1500-1799.json due to access control checks` och samma för `img/icons/sulde.svg` i #994/#995, #1134 och #884 | kontrollerna laddar om sin egen sida, och WebKit skriver hämtningar som avbryts av sidbytet som sidfel; 31 av 39 ställen saknade filter och sex filtrerade för brett med `cancelled()` | `abortWatch()` (#1393, [beslut](beslut/2026-11-13-webkit-avbrutna-hamtningar-och-releasekrav.md), koden i `tests/avbrutna-hamtningar.mjs` med prov i `tests/avbrutna-hamtningar.test.mjs`): ett sidfel räknas bort bara om det kom under sidans eget `goto`, `reload`, `goBack`, `goForward` eller appens egen omladdning (`nav`), har WebKits exakta text, gäller den egna webbplatsen och också syns som en avbruten begäran. Antalet bortfiltrerade fel står i kontrollens OK-rad. Steg 1 (#1425) gällde de kontroller som föll och de som filtrerade brett |
| WebKit | körning 43433628576 efter steg 1: #865, #996 och #1138 föll fortfarande med `… due to access control checks` (hämtningar som avbröts i början av sidladdningen, `handelser.json`, `funfacts.json`, `land.json` …) | trolig orsak (inte bekräftad, WebKit går inte att köra i molnmiljön): villkor 4 i steg 1 godtog bara en begäran med texten `cancelled` eller `abort`. Före #1393 godtog testet också WebKits rad för åtkomstkontroll som text på den avbrutna begäran, och en hämtning som avbryts mitt i svaret kan få den som `requestfailed`-text | steg 2 (#1393): villkor 4 godtar också WebKits rad när den nämner just begärans egen adress; hjälpfunktionen används i alla kontroller som laddar om eller byter sida på samma sida (21 kontroller till), och `check()` avgör en bevakning som kontrollen glömde att avgöra. Ett sidfel som ändå fäller kontrollen får en rad om vilka begäranden som misslyckades för adressen, så att nästa körning i WebKit visar orsaken. Effekten i WebKit redovisas ur CI med etiketten `alla-webbläsare` |
| Firefox | pull request #1531, Firefox-jobbet 2026-11-14: kontrollen "platsens adress: en plats som saknas eller är utkast ger ett lugnt besked (#1162)" föll med `konsol: TypeError: NetworkError when attempting to fetch resource.` (#1561) | kontrollen byter adress (`goto`, Bakåt, Framåt) medan riken och andra filer hämtas; Firefox avbryter hämtningen och sidans egen `.catch` loggar den med `console.error`. Det är ett avbrott vid sidbyte och inget fel i sidan: platsfilen har redan en egen `.catch` som ger en tom lista, ingen avvisning blir ofångad och besökaren får det lugna beskedet (kontrollen visar det). Filtret från #1393 gällde bara sidfel och WebKits text, inte konsolfel | `abortWatch().deferConsole()` (#1561, `tests/avbrutna-hamtningar.mjs`, prov i `tests/avbrutna-hamtningar.test.mjs`): ett konsolfel räknas bort bara om det kom under sidans eget sidbyte, texten är exakt en av raderna i `ABORTED_FETCH` och en begäran till den egna webbplatsen också avbröts under samma sidbyte (`requestfailed` med `cancelled`, `net::ERR_ABORTED` eller Firefox `NS_BINDING_ABORTED`). Samma text utan sidbyte, utan avbruten begäran eller med en annan text fäller fortfarande kontrollen. Firefox gick inte att köra i molnmiljön: Firefox-jobbet i CI avgör |
| WebKit | körning 43575810806 (#1531) och 43680977726 (#1632) efter steg 2: 4–5 kontroller föll fortfarande med `… due to access control checks.` för egna filer, alla med `misslyckade begäranden: inga` | WebKit skickar ingen `requestfailed` för en hämtning som avbryts av ett sidbyte, så villkor 4 kunde aldrig uppfyllas där. Villkor 1–3 var uppfyllda (diagnosraden skrivs bara då) | steg 3 (#1393, [beslut 2026-11-15](beslut/2026-11-13-webkit-avbrutna-hamtningar-och-releasekrav.md)): villkor 4 godtar också att samma adress var en ofullbordad egen begäran (`request` utan `requestfinished` eller `requestfailed`) när sidfelet kom. En begäran som misslyckades på riktigt, en färdig hämtning och en annan adress fäller fortfarande. Effekten i WebKit redovisas ur CI med etiketten `alla-webbläsare` |
| WebKit | körning 43685349202 efter steg 3: 30 bortfiltrerade, men sex kontroller föll ändå; spåret per fil i körning 43689485698 visade att sidfelet kom före varje `request` för adressen, eller att ingen `request` alls syntes | WebKit skickar varken `request` eller `requestfailed` för en hämtning som avbryts av ett sidbyte, så villkor 4 går inte att observera där | steg 3, andra delen (#1393, beslut 2026-11-15): villkor 4 räcker också när adressen saknar motbevis under kontrollen (ingen `requestfailed` utan avbrott, inget svar med status 400 eller högre). Villkor 1–3 är oförändrade, och `touchPage()` lägger sina `goto` och `reload` genom `abortWatch()` |
| Firefox och WebKit | körning 43620198695 på #1601 (2026-11-14): Firefox-kontrollen om platsens adress föll ändå med `konsol: TypeError: NetworkError when attempting to fetch resource.`, utan diagnosraden från `deferConsole`; WebKit-felen slutar alla med `misslyckade begäranden: inga` | **Antagen, inte bevisad:** konsolraden kom när inget sidbyte pågick (`tests/webblasare.mjs`, `placeAddrPage()`, raden går `pushConsole` direkt när `deferConsole` ger false, alltså `navigating === 0`; touchPage lägger bara på `pageerror`), troligen för att motorn rapporterar avbrottet efter att `goto`/`goBack`/`goForward` har returnerat. WebKit (och troligen Firefox) skickar ingen `requestfailed` alls för avbrottet, så villkor 3 kan inte uppfyllas där | **Villkoren är oförändrade.** `abortWatch()` skriver nu en tidslinje på samma rad när ett konsolfel av typen `ABORTED_FETCH` fäller kontrollen (`consoleDiag()`, och i `settle()`): ms sedan kontrollens start för varje sidbyte (start/slut och åtgärd), main-frame-navigering och `load`, `requestfailed` (adress och text), svar med 4xx/5xx, konsolfelets tid och sidans adress, och vilka egna begäranden som var ofullbordade (`request` utan `requestfinished`/`requestfailed`). Nästa Firefox- och WebKit-jobb avgör om felet kom före, under eller efter ett sidbyte och om "ofullbordad egen begäran" hade räckt som villkor 3 |
| Firefox | körning 43624749998 på #1601 (2026-11-14, commit e4fcd15): kontrollen om platsens adress föll med `konsol: JSHandle@object` tre gånger, utan tidslinje | **Bekräftad ur koden:** initskriptet från #888 låg bara på huvudkontexten (`run()`), men kontrollerna om platsens adress använder `touchPage()`, som skapar en egen kontext med `browser.newContext` utan initskript. Där ger Firefox `JSHandle@object` som `m.text()` för `console.error(err)` när konsolhändelsen kommer, och `pushConsole` hinner inte lösa upp handtaget när sidan har bytt adress. Därför matchade `deferConsole()` och `consoleDiag()` aldrig `ABORTED_FETCH` i Firefox: filtret och tidslinjen aktiverades aldrig. (Körningen före, cc801b0, visade den uppslösta texten först i efterhand.) | `newTestContext(browser, opts)` i `tests/webblasare.mjs` skapar nu alla kontexter i testet (huvud, pekning, språk, låg höjd, reducerad rörelse, presentation) och lägger `textifyConsoleErrors` som initskript: `Error` och `DOMException` blir strängen `Namn: meddelande` innan de når konsolen, så `m.text()` är en riktig sträng direkt (enhetsprov i `tests/avbrutna-hamtningar.test.mjs`). Andra argument skickas oförändrade och `console.error` anropas som förut; sidans egen kod ändras inte. **Villkoren är oförändrade.** Nästa Firefox-körning ger antingen att felet räknas bort, eller `konsol: TypeError: NetworkError when attempting to fetch resource.` med tidslinjen på raden |
| Firefox | körning 43698493223 på #1697 (2026-11-15): kontrollen "liggande telefon: kortets kryss och knapp …" (#1667) föll i båda bredderna med `640 × 360: drag uppåt i handtaget gav läget half, inte helt` | **Antagen, inte bevisad:** reglerna för liggande telefon gäller bara med `pointer: coarse`. Chromium ger det redan med `hasTouch`, Firefox troligen först med `isMobile` (kontrollen för krysset på bred skärm sätter `isMobile` och gick igenom i Firefox). Utan reglerna är arket i läget helt bara cirka 150 px högt, och draget i handtaget landade då på halvt | kontrollen öppnar sidan med `touchPage({ isMobile: true })` och kräver `pointer: coarse` från start (#1667). Når draget ändå inte läget helt säger felraden arkets höjd i de tre lägena, så att nästa Firefox-körning visar orsaken. Därefter nådde Firefox-jobbet två gånger tidsgränsen på 60 minuter i datorbredden utan logg (körning 43703737904, båda försöken). Kontrollen har nu en egen gräns på 4 minuter som anger steget den stod på, så att ett stopp blir ett fel med plats och resten av sviten körs. Körning 43723342500 visade steget: `800 × 360: storlek`, alltså `setViewportSize` på en sida med `isMobile`, som aldrig blev klar i Firefox. Kontrollen öppnar nu ett nytt sammanhang i rätt storlek för varje storlek i stället. Då stannade den inte längre, men i körning 43732449431 gav draget med Playwrights mus fortfarande halvt läge i Firefox, trots att läget helt var 296 px högt och halvt 90 px. I Firefox prövas därför handtagets tryck (halvt → helt) i stället för draget. Draget prövas i Chromium och WebKit, men är inte bevisat i Firefox |
| WebKit | körning 43698493223 på #1697 (2026-11-15): kontrollen "reglagets upplösning i förhistorien (#1320)" föll med `länken #y=-7412 gav året 1325` | **Bekräftad ur koden:** `js/main.js` döljer laddningsrutan före `address.start()`, så reglaget står en stund på startåret 1325 innan länkens år läses. Kontrollen läste året direkt när rutan var borta | kontrollen väntar på att reglaget står på länkens år (högst 15 s) innan den läser av (#1725). Felet med Home-tangenten i förhistorien (#1089, `Home: värdet är "1325"`) har troligen samma orsak |
| WebKit | release-PR #2160, körning 44904354245: storskärmsknappen föll med `knappen slog på läget i smal skärm: {"on":true,"param":true}` (#2171) | **Bekräftad i ett separat prov på WebKit för Mac:** `createPresentation()` använder en `MediaQueryList` som skapades vid sidans start. WebKit lämnar den på `false` tills webbläsaren rapporterar ändringen, medan en ny instans redan ger `true` (40 av 40 storleksbyten). Att vänta på en ny `matchMedia(...).matches` räckte därför inte (körning 44910503024, försök 1) | testet skapar en lyssnare på mediefrågan före storleksbytet och klickar först när webbläsaren har rapporterat ändringen och två bildrutor har ritats, så att sidans egen instans har uppdaterats. Kontrollens krav är desamma. WebKit på Linux återstår för den senaste ändringen |
| WebKit | release-PR #2160, körning 44904354245: Mer i låg höjd (#1712) föll vid 800 px med `challenges.cloudflare.com … Protocols must match.` (#2171) | förslagsformuläret laddade Cloudflare Turnstile och WebKit rapporterade åtkomst mellan en https-ram och sidan på http | de tre kontroller som öppnar förslagsformuläret stubbar Turnstile före sidladdning. Testet trycker fortfarande på varje menyval i bägge storlekarna. WebKit gav OK för 800 × 360 och 640 × 360 i körning 44910503024, försök 1 |
| WebKit | release-PR #2160, körning 44904354245: Samtidigt-panelen (#1317) föll med `chip av: text 1.38:1` (#2171) | i den samlade lokala körningen gav WebKit en ljus bakgrund i `oklab(0.883876 0.002233 0.055333)`. Testet läste Oklabs tre tal som sRGB-värden på skalan 0–255 och räknade därför mot nästan svart | provet låter webbläsaren omvandla Oklab till sRGB med alfakanalen kvar och tar med bakomliggande lager när färgen har alfa. WebKit gav OK med 10,71:1 efter omvandling i körning 44910503024, försök 1. Gränserna 4,5:1 för text och 3:1 för ramar gäller som tidigare |
| WebKit | körning 44922322385 på #2172 (2026-11-21): turkortets slutkort (#1866) föll med `efter Stäng: touring false, slutkort false, rad false, adress #y=1537&…&t=det-har-har-du-hort&s=el-dorado` (#2171) | **Bekräftad ur koden:** adressen skrivs av en avläsning var 700:e ms (`POLL_MS` i `js/controllers/address.js`), inte i samma bildruta som turkortet stängs, och kontrollen läste adressen direkt | kontrollen väntar (högst 15 s) på att `t=` försvunnit ur adressen innan den läses. Kravet (ingen `t=` efter Stäng) är detsamma. `OK` i WebKit i körning 44935040800 |
| WebKit | körningarna 44904354245, 44922322385, 44931612538 och 44935040800 (#2171): jobbet avbröts av runnern (`The runner has received a shutdown signal`) efter 21–26 minuter, tre gånger under platskortets kartknapp (#1692, #1948) eller regionvyn på fem språk (#1956) | **Trolig orsak, inte bevisad:** de kontrollerna höll upp till femton sidor med WebGL öppna samtidigt, och en WebKit-runner kan ta slut på minne. Efter att kontrollerna börjat stänga föregående sida (`stangSida()`, 10 s gräns) kom inget avbrott i körning 44941970798 och 44948040892 | kontrollerna #1692, #1948, #1952, #1956 och #1978 öppnar en sida i taget |
| WebKit | körning 44948040892 på #2172 (2026-11-21): dator-omgången ensam tog över 60 minuter, och mobil-omgången hann aldrig börja (#2171) | **Bekräftad ur loggen:** de nya raderna per kontroll visar jämn framfart till `tidsintervallet … (#755)` kl. 21:46:30 när tidsgränsen avbröt kl. 21:46:53, utan hängning | Firefox och WebKit körs i samma elva jobb som Chromium med 45 minuter per jobb (beslutet 2026-11-22). Testet skriver också `✓`/`✗` direkt per kontroll, så att ett avbrutet jobb ändå visar vad som gick igenom |
| Firefox | körning 44987723163 på #2172 (2026-11-22): "Visa i Platt karta ramar in platsen" (#1161) föll med `dataset.view is undefined` | **Bekräftad ur koden:** `data-view` skrivs först när kartan har ritats (`js/ui/flatmap.js`), och väntevillkoret kastade i stället för att vänta | villkoret läser `dataset.view ?? ''` och väntar vidare. Kravet är detsamma |
| Firefox | samma körning: "Mingmuren ritas som linje" (#1785) föll med `linjefilen gav 304` | **Bekräftad ur loggen:** Firefox frågar om filen är oförändrad när en tidigare sida i körningen har hämtat den, och Playwright rapporterar då 304 | kontrollen godtar 200 eller 304 och läser filen ur cachen vid 304. Kravet att linjen ritas är detsamma |
| WebKit | samma körning: "låg höjd: faktarutan visar text och rullas till slutet" (#1310) föll med `Element is not attached to the DOM` | trolig orsak: listan ritades om medan `scrollIntoViewIfNeeded` väntade på att knappen skulle stå still | `click()` rullar själv fram knappen och försöker om |
| WebKit | samma körning: "tangentbord och skärmläsare i förhistoriens segment" (#1089) föll med `Home: värdet är \"50 000 f.Kr. …\"` | trolig orsak: fokus sattes på reglaget före länkens år, som läses en stund efter laddningen (som i #1725) | kontrollen väntar på länkens år innan fokus sätts. Kravet är detsamma |
| Firefox och WebKit | samma körning: 8 kontroller faller kvar (lektionens jakt #1709, Upptäcktsvyn, regionvyn och musen i mobilemulering i Firefox m.fl.) | **Inte visat att felet sitter i testet.** Samlade med felrad och jobblänk i #2178 | v6.5.0 släpps med dem enligt beslutet [2026-11-22-v650-godtar-roda-firefox-webkit](beslut/2026-11-22-v650-godtar-roda-firefox-webkit.md); rättas efter releasen |
| WebKit | release-PR #2160, körning 44904354245 och #2172, körning 44910503024, försök 1: `The runner has received a shutdown signal` under platskortets kartknapp (#1692, #1948), följt av 172 `Target page, context or browser has been closed` i vardera körningen | runnern stängdes av innan WebKit avslutat datoromgången. Vid båda avbrotten väntade kontrollen på `#detail .place-type`. Orsaken till nedstängningen är okänd | en omkörning gjordes för att få återstoden av datoromgången och mobilomgången |
| WebKit | #2172, körning 44910503024, försök 2: `Canceling since a higher priority waiting request for webblasartest-refs/pull/2172/merge exists` | en nyare körning hade företräde i GitHub Actions. Teststegets logg saknas för det avbrutna försöket | den senaste versionen av testet körs i en ny CI-körning på #2172. Resten av datoromgången och mobilomgången återstår att verifiera |

**Att tänka på när en kontroll är röd i bara en motor:** läs först texten (konsolfel görs läsbara i testet, och en väntan som tar slut visar adress, kortets tillstånd och konsolfelen), och sök efter en motorskillnad i hur något *skrivs* (typsnittsnamn, felmeddelanden) innan du misstänker appen. Räkna bara bort de exakta meddelandena för avbruten hämtning, och bara medan testet navigerar; ett annat konsolfel ska fortfarande fälla kontrollen. Det enda riktiga appfyndet i den här omgången, ett litet fönster vid start där en vybyte kunde gå förlorad, är rättat i #893, och testet döljer det inte längre (#953 tog bort `addressReady()`).

**Firefox och fokus efter Stäng (#1436, 2026-11-14), orsaken bekräftad:** kontrollen "stängregistret: dialog pausar uppspelningen, Escape stänger årshoppet och fokus följer faktarutan (#1323)" föll i Firefox med att fokus låg på ett element utan id och utan `data-id`. Spåret från en Firefox-körning på CI (körning 43575814402) visade att Firefox behöll det dolda Stäng-elementet (`button.detail-close`) som `document.activeElement` i 1,7 s, tills sidans `requestAnimationFrame` flyttade fokus till radens knapp (`focusout: body` och `focusin: button.event-btn` med en millisekund emellan). Kontrollens väntan (`activeElement !== body`) läste det mellanläget. Felet låg alltså i kontrollen och inte i sidan. Kontrollen väntar nu på det element fokus ska hamna på (raden eller `btn-panel`, upp till 15 s), och påståendet är detsamma som förut. Kommer fokus aldrig dit faller kontrollen som förut, och det tidsatta spåret skrivs fortfarande ut.

### Inställningar i GitHub

Det här går inte att lägga i repot. Rikard gjorde det under Settings → Rules den 30 oktober 2026, med två rulesets:

| Ruleset | Gäller | Regler | Får gå förbi |
|---|---|---|---|
| `main` | standardgrenen (`main`) | ingen radering, ingen force-push, pull request krävs (0 godkännanden), **"Bygg och validera dist/"** måste vara grön | ingen |
| `production` | `refs/heads/production` | ingen radering, ingen force-push, pull request krävs (0 godkännanden, bara merge commit), **"Bygg och validera dist/"** och **"Release kommer från main"** måste vara gröna | Repository admin (alltid), för nödläget i [Rollback](#rollback-till-en-tidigare-release) |

Godkännanden är satta till 0 eftersom projektet har en ägare, och GitHub låter ingen godkänna sin egen pull request. "Release kommer från main" går bara att lägga till som krävd kontroll när den har körts en gång mot `production`; det gjordes med pull request #277.

**Webbläsartestet (#339) är inte en krävd kontroll i rulesetet, men rökprovet är ett krav vid release.** Sedan 2026-12-26 ([beslut](beslut/2026-12-26-rokprov-vid-release.md), #5053) kör en release-PR mot `production` bara rökprovet (jobbet "Öppna sidan i Chromium, rökprov"); det ska vara grönt enligt steg 4 i release-checklistan nedan, men GitHub stoppar inte sammanslagningen av sig själv. Vill DasKrokodil att GitHub ska stoppa den lägger han till jobbet bland de krävda kontrollerna i rulesetet för `production` (Settings → Rules) efter att det har körts en gång på en release-PR. Hela sviten är en varning som körs nattligt, söndagar och på begäran.

## Release: från main till production

1. Kontrollera att `main` är grön i Actions och att förhandsversionen (dev.historiagloben.se) ser rätt ut i dator och mobil.
   **Växeln för nya sidan (beslut 2026-12-28, [ny-sida-i-produktion](beslut/2026-12-28-ny-sida-i-produktion.md)):** `AMNEN_I_PRODUKTION` i `js/prova-uppflyttat.js` avgör om historiagloben.se får nya sidan (`true`) eller dagens sida (`false`). Kontrollera värdet före varje release; `?vy=dagens` ger dagens sida även med `true`.
2. Välj versionsnummer (se nedan).
   Innehåller releasen nya eller omgjorda översättningar: låt Codex göra den större språkgranskningen med en starkare modell och skriv rapporten i release-PR:en (beslut 2026-11-07, [oversattningsgranskning-vid-release](beslut/2026-11-07-oversattningsgranskning-vid-release.md)).
3. Öppna release-PR:en med checklistan:
   `https://github.com/DasKrokodil/historia-globen/compare/production...main?expand=1&template=release.md`
   Sätt rubriken till `Release vX.Y.Z` och fyll i "Nytt sedan förra releasen".
4. Vänta tills **"Bygg och validera dist/"** och **"Release kommer från main"** är gröna, och bocka av checklistan.
   **Webbläsartestet (#5053, [beslut 2026-12-26](beslut/2026-12-26-rokprov-vid-release.md)):** release-PR:en kör bara **rökprovet** (jobbet "Öppna sidan i Chromium, rökprov", cirka 5 minuter, högst 10), och det ska vara grönt. Hela sviten och Firefox och WebKit är inte längre krav för släpp; de körs varje natt och söndagar som varning (rött där samlas i #4385). Tidigare krav (#1393, [beslut](beslut/2026-11-13-webkit-avbrutna-hamtningar-och-releasekrav.md)) är ersatt. `continue-on-error` används inte.
5. Slå ihop med **Create a merge commit** (det enda sättet som är tillåtet mot `production`). Då bygger Cloudflare Pages `production` och publicerar historiagloben.se, oftast inom någon minut.
6. Kontrollera i Cloudflare → Deployments att produktionsbygget blev klart, och öppna historiagloben.se.
7. Kör Actions → **Skapa release** från grenen `production` med versionsnumret. Det skapar taggen `vX.Y.Z` och en GitHub Release och kör därefter **Kontrollera produktionen** automatiskt.

Inget annat än en sammanslagen release-PR uppdaterar historiagloben.se: `production` går inte att pusha till direkt, och sammanslagningar till `main` bygger bara förhandsversionen.

### Versionsnummer vX.Y.Z

`data/version.json` visar versionen i Om källorna. På `main` används en utvecklingsversion med suffixet `-dev` och tomt `released`-datum. När en release förbereds uppdateras filen till `X.Y.Z` och datumet då den publiceras; efteråt får `main` nästa `X.Y.Z-dev`. Release-PR:ens checklista påminner om båda ändringarna.

Taggarna skrivs `vX.Y.Z` med gemener och tre tal (semantisk versionering):
- **X (huvudversion):** versionen i versionsplanen, till exempel `v3.0.0` när version 3 (Krig och slag) släpps.
- **Y (delversion):** nytt innehåll eller nya funktioner inom samma version, till exempel fler krig: `v3.1.0`.
- **Z (rättning):** bara rättningar, till exempel ett faktafel eller en bugg: `v3.1.1`.

Tidigare releaser har taggarna `V2` och `V2.1`. De ligger kvar som de är. Från och med första releasen till `production` används `vX.Y.Z`. Vilket nummer den första får (till exempel `v3.0.0`) bestämmer Rikard.

## Rollback till en tidigare release

Visar historiagloben.se något trasigt finns tre sätt att gå tillbaka, i den här ordningen:

1. **Rulla tillbaka i Cloudflare Pages.**
   - **När:** det snabbaste sättet, eftersom Cloudflare Pages sparar tidigare publiceringar.
   - **Hur:** välj publiceringen från den förra taggen.
   - **Efteråt:** ändrar ingen kod, så rätta sedan enligt punkt 2.
   - **Var:** Cloudflare → Workers & Pages → `historia-globen` → Deployments, välj en tidigare produktionspublicering och "Rollback to this deployment".
2. **Ångra ändringen via main** (det normala sättet, följer regeln om pull request från `main`):
   ```bash
   git checkout -b rollback-v3.1.0 origin/main
   git revert -m 1 <merge-commit för PR:en som orsakade felet>
   git push -u origin rollback-v3.1.0
   ```
   - Öppna en pull request till `main` och slå ihop den.
   - Gör sedan en ny release från `main` till `production`, med nästa rättningsnummer, till exempel `v3.1.1`.
3. **Nödläge:** återställ `production` till en tidigare tagg direkt.
   - **Krav:** bryter mot regeln om pull request från `main`. Görs bara av en administratör, när punkt 1 inte finns och felet är allvarligt.
   - **Hur:**
     ```bash
     git checkout -b nodlage origin/production
     git revert -m 1 <merge-commit för releasen>
     git push origin nodlage
     ```
     Öppna en pull request `nodlage` → `production`. Kontrollen "Release kommer från main" underkänner den, så en administratör slår ihop med undantag.
   - **Efteråt:** för in nödrättningen i `main` genom att öppna en pull request **`production` → `main`** och slå ihop den med en merge commit. Annars stoppar kontrollen "Release kommer från main" nästa release, eftersom `production` då har en commit som saknas i `main`.

Taggarna ändras eller flyttas aldrig. En rollback ger en ny version.

## GitHub Pages (stängs av)

GitHub Pages har varit påslaget för repot sedan 28 oktober 2026. GitHub har gjort en Pages-publicering (miljön `github-pages`) vid varje push till `main`, senast för `3345871` kl. 13:03 den 30 oktober 2026, med kontrollerna `build`, `deploy` och `report-build-status` från jobbet pages-build-deployment. **Rikard avpublicerade sidan 2026-10-30** ("GitHub Pages unpublished"), men källan stod då kvar på *Deploy from a branch → main / (root)*.

Så länge källan är `main` kan `main` publiceras **publikt och utan Cloudflare Access**, troligen på daskrokodil.github.io/historia-globen, med hela repot inklusive interna filer. Det kringgår skyddet av dev.historiagloben.se.

**Stäng av helt:** Settings → Pages → Build and deployment → Branch → välj **None** och tryck Save (utöver "Unpublish site"). Kontrollera efteråt att nästa push till `main` inte ger någon ny publicering i miljön `github-pages` (fliken Deployments i repot) och att kontrollerna `build`, `deploy` och `report-build-status` inte dyker upp.

## Öppna frågor

- **dev.historiagloben.se och Cloudflare Access:** inte verifierat härifrån om domänen pekar på `main.historia-globen.pages.dev` och om Access skyddar den (förhandsadresserna på pages.dev är skyddade). Det ställs in i Cloudflare, inte i repot.
- **DNS:** historiagloben.se och dev.historiagloben.se går inte att slå upp eller nå från arbetsmiljön, så DNS-posterna är inte kontrollerade härifrån.
- **Bygginställningar i Cloudflare:** byggkommando och utdatakatalog står inte i repot; se [Cloudflare Pages](#cloudflare-pages).
- **Externa resurser:** bara Turnstile är tillåtet i den skarpa CSP:n i `_headers` (#707; jsDelivr och Google Fonts togs bort i #4239).

Testrad för #5704 (test-PR som inte slås ihop).
