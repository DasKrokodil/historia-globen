# Integritetsgranskning av Historia-globen (2026-12-20)

Granskat: ren kopia av `main` (lokalt på port 8301) och https://historiagloben.se. Playwright (Chromium, 1280×800, sv-SE), inga personuppgifter, formuläret öppnades men skickades aldrig. Rådata ligger i samma mapp (se sist).

## Sammanfattning

1. Sidan sätter **inga cookies**, har inget statistikskript, ingen service worker och ingen IndexedDB. Bilder och ljud ligger på egen domän; inga anrop till Wikimedia vid användning.
2. **Varje sidladdning** skickar besökarens IP-adress, användaragent och `Referer: https://historiagloben.se/` till **Google Fonts** (fonts.googleapis.com, fonts.gstatic.com) och **jsDelivr** (three.js). Det sker utan att eleven gjort något val.
3. **Förslagsformuläret är påslaget i produktionen.** När det bara *öppnas* laddas Cloudflare Turnstile (8 anrop till challenges.cloudflare.com), alltså redan innan något skickas. Integritetstexten säger att IP behandlas "då … en människa som skickar", vilket inte stämmer helt.
4. Det finns **ingen integritetssida** för sidan som helhet. Det enda som finns är rutan i formuläret, och den anger ingen personuppgiftsansvarig och ingen kontaktväg utom formuläret självt (enligt ett medvetet beslut i `docs/feedback.md`).
5. Svarshuvudena är i stort sett bra: skarp CSP, `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` och en Permissions-Policy. **HSTS saknas**, `Access-Control-Allow-Origin: *` gäller alla filer, och Cloudflares NEL-rapportering är på.
6. Delade länkar och fragmentet innehåller bara vyns tillstånd (år, kamera, lager, tur), inga personuppgifter. localStorage innehåller bara inställningar och turens framsteg.
7. Största frågan för en skolhuvudman: tredjepartsanrop till Google och jsDelivr utan information. Det åtgärdas billigast genom att typsnitt och three.js serveras från egen domän (kräver beslut, ändrar arkitekturbeslut 6).

## Anrop till andra domäner

Uppmätt i produktionen; lokalt blev det likadant (bara Turnstiles två sista anrop saknades lokalt). `Referer` är det värde Chromium skickade. Inga cookies följde med något tredjepartsanrop, och inga cookies sattes.

| Domän | Vad hämtas | När | Uppgifter som följer med |
|---|---|---|---|
| fonts.googleapis.com | CSS för IM Fell English, Instrument Sans och IBM Plex Mono | varje sidladdning (`index.html` rad 51, plus preconnect) och varje omladdning (även byte av språk och länkar till lektion) | IP, användaragent, språkhuvuden, `Referer: https://historiagloben.se/` (bara origin, ingen sökväg och inget fragment) |
| fonts.gstatic.com | 4–5 woff2-filer vid laddning, ytterligare 3 när Fokus/sök öppnas (fler teckenvikter) | sidladdning, sök (Fokus) | IP, användaragent, `Referer: https://fonts.googleapis.com/`, `Origin: https://historiagloben.se` |
| cdn.jsdelivr.net | `three@0.160.0/build/three.module.js` (ES-import i `js/globe.js`, `js/globe-detail.js`) | varje sidladdning | IP, användaragent, `Referer`/`Origin: https://historiagloben.se/`. Ingen SRI-kontroll (går inte med vanlig `import` utan importmap) |
| challenges.cloudflare.com, brunhild.challenges.cloudflare.com | Turnstiles skript, iframe och utmaningsanrop (8 anrop) | när förslagsformuläret **öppnas**, inte när det skickas | IP, användaragent, `Referer: https://historiagloben.se/` och webbläsarsignaler som Turnstile samlar in (innehållet i dem är inte kontrollerat) |
| challenges.cloudflare.com (från servern) | `siteverify` med token och `remoteip` | när ett förslag skickas (läst i `functions/api/feedback.js`, inte provat) | token och besökarens IP |
| api.github.com (från servern) | skapar ett issue i ett privat repo | när ett förslag skickas (kod, inte provat) | kategori, beskrivning, källa, frivillig e-post, händelse-id, sidans adress utan fragment och frågesträng, datum. Ingen IP |
| a.nel.cloudflare.com | NEL-felrapporter (`Report-To`/`NEL` i svaren, `success_fraction: 0`) | bara om webbläsaren får nätverksfel mot sidan | enligt NEL-standarden: adress, felkod, serverns IP, tid; webbläsaren skickar dessutom sin egen IP. Inte observerat i körningen |
| Google (talsyntes) | `speechSynthesis` i turernas Lyssna (`js/ui/tour.js`) väljer ingen `localService`-röst | när någon trycker Lyssna i en tur | i Chrome kan standardrösten vara en nätverksröst, och då går turens text och IP till Google. **Inte kontrollerat** |
| Länkar (Wikipedia, Ko-fi, GitHub, museer) | ingenting förrän man klickar; alla har `rel="noopener noreferrer"` | vid klick | vanlig sidvisning hos mottagaren, ingen `Referer` |

Flöden som **inte** gav några externa anrop: Visste du?, tur (öppna och bläddra), lektion (utöver omladdningen), Platt vy, Dela (kopiera länk). Bilderna i turerna och faktarutorna är lokala (`images/`), och CSP:n tillåter bara `img-src 'self' data: blob:`.

## Vad som lagras

| Var | Vad | Bedömning |
|---|---|---|
| Cookies | inga, varken egna eller från Cloudflare (inga `Set-Cookie` i svaren, `document.cookie` tom, kontexten hade 0 cookies efter alla flöden, även efter att Turnstile laddats) | bra |
| localStorage | inställningar: `hg-lang`, `hg-calm`, `hg-pause`, `hg-speed-ars`, `hg-ff-min`, `hg-humor`, `hg-focus-sort`, `hg-vy`, olika "tips visat" (`hg-rel-tip`, `hg-region-hint`, `hg-empire-area-hint`, `hg-ff-drag-hint`, `hg-citat-dolt` m.fl.) och **`hg-resa`**: turernas framsteg (steg och klarade steg per tur) | inga personuppgifter i sig. På delade skoldatorer ser nästa elev föregående elevs framsteg i turer. Ingen utgångstid. Efter körningen fanns bara `hg-ff-min` |
| sessionStorage | språkbyte (`hg-lang-chosen`, `hg-lang-year`, `hg-lang-view`), öppna/stängda paneler, sedda innehållsvarningar | försvinner när fliken stängs |
| Adressen/fragmentet | `#y=…&c=lat,lon,zoom&l=…&k=…&g=…&t=…&s=…&u=…&m=lektion` m.m. (`js/url-state.js`) | inga personuppgifter. Fragmentet skickas aldrig till servern eller i `Referer`. `?lang=` står i frågesträngen och når Cloudflare |
| Dela | `navigator.share` bara på pekskärm, annars urklipp. Delar sidans titel och adress | inget annat |
| QR (#4185) | finns inte i `main` (ingen QR-kod hittad i `js/` eller `index.html`) | se "Inte kontrollerat" |
| Förslagsformuläret | det som skrivs, frivillig e-post, sparas som issue i privat GitHub-repo. Funktionen loggar bara statuskoder. Frekvensräknare per IP finns bara i minnet hos ett isolat | rimligt byggt. Se riskerna nedan |
| Cloudflare | Pages-statistik på serversidan (beslut 2026-11-06) och Cloudflares egna loggar | vad Cloudflare sparar och hur länge är inte kontrollerat |
| Service worker, Cache Storage, IndexedDB | inga | bra |

## Svarshuvuden (historiagloben.se, 2026-12-20)

| Huvud | Värde | Bedömning |
|---|---|---|
| Content-Security-Policy | skarp; `default-src 'self'`, script från jsDelivr och Turnstile, style från Google Fonts (+ `'unsafe-inline'`), font från gstatic, `img-src 'self' data: blob:`, `connect-src 'self'` + Turnstile, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `object-src 'none'` | bra. `'unsafe-inline'` för stilar är en liten svaghet. `/api/feedback` saknar CSP (svarar JSON, spelar liten roll) |
| Referrer-Policy | `strict-origin-when-cross-origin` (sätts av Cloudflare, finns inte i `_headers`; saknas på `/api/feedback`) | bra nog: tredje part ser bara `https://historiagloben.se/`. `no-referrer` eller `same-origin` vore strängare |
| Permissions-Policy | `camera=(), microphone=(), geolocation=(), payment=()` | bra. Kan utökas (t.ex. `interest-cohort`/`browsing-topics=()`, `usb=()`) |
| Strict-Transport-Security | **saknas** | http → https ger 301, men utan HSTS kan första besöket över http avlyssnas eller styras om på skolnät |
| X-Content-Type-Options | `nosniff` | bra |
| X-Frame-Options | saknas | täcks av `frame-ancestors 'none'` |
| Access-Control-Allow-Origin | `*` på sidan, `js/` och `data/` (Cloudflare Pages standard) | ofarligt för öppen data utan cookies. Gör att andra sidor kan läsa `data/events.json` (12,5 MB) direkt från servern |
| NEL / Report-To | på, till `a.nel.cloudflare.com`, `success_fraction: 0` | Cloudflares standard; bör nämnas i en integritetstext eller stängas av |
| Early Hints (103) | `link: <https://fonts.googleapis.com>; rel=preconnect` | webbläsaren kopplar upp mot Google redan innan HTML:en kommit |
| Set-Cookie | inget | bra |

Rådata: `prod-svarshuvuden.txt`. `www.historiagloben.se` gick inte att nå härifrån (proxyn gav 502).

## Integritetstext

- **För sidan som helhet: ingen.** Varken i hjälpen, Om projektet, Om källorna, README eller `data/ui/*.json` finns en text om vilka anrop sidan gör eller vad som sparas lokalt.
- **I formuläret:** en kort text och en hopfällbar ruta "Om dina uppgifter", på fem språk (godkänd 2026-10-30). Jämfört med det som syns:
  - Stämmer: förslaget sparas privat i GitHub, inget publiceras automatiskt, e-post är frivillig, radering senast efter 12 månader, Cloudflare tar emot förfrågan.
  - Stämmer inte helt: "Cloudflare Turnstile kontrollerar att det är en människa som **skickar**, och Cloudflare behandlar **då** din IP-adress". Turnstile laddas och kör redan när formuläret **öppnas** (8 anrop innan något skrivits).
  - Den korta texten "Vi sparar bara det du skriver här" säger inget om Turnstile; det står bara i den hopfällda rutan.
  - Saknas: vem som är personuppgiftsansvarig och hur man når hen (utom via formuläret), rättslig grund, att GitHub (USA) är mottagare, att Cloudflare behandlar IP (står), rätten att klaga hos IMY. Att ingen ansvarig med namn anges är DasKrokodils beslut enligt `docs/feedback.md`. Om det räcker enligt GDPR artikel 13 **bör kontrolleras med jurist**.
  - Barn: formuläret riktar sig till alla, även elever under 13. Texten är skriven i ni-/vuxenform. Att barn kan skriva in namn eller annat i fritext hanteras inte i texten.

## Risker (1 = störst)

1. **Google Fonts och jsDelivr vid varje sidladdning, utan information.** IP-adress och användaragent går till Google och till jsDelivrs CDN för varje elev, varje gång. En tysk domstol (Landgericht München I, januari 2022; datum och målnummer är skrivna ur minnet och **inte kontrollerade mot källan**) ska ha funnit att dynamiskt inbäddade Google Fonts utan samtycke bröt mot GDPR i det fallet. Domen är tysk och från första instans; hur den väger i Sverige **bör kontrolleras med jurist**. Oavsett rättsläget är det just det här skolhuvudmän och dataskyddsombud brukar fråga om först. Vem som driver jsDelivr och var data hamnar har jag inte kontrollerat. Sidan går dessutom inte att starta om jsDelivr är blockerat i skolans nät (tillgänglighet, inte bara integritet).
2. **Ingen integritetssida och ingen angiven ansvarig.** En skola som ska bedöma tjänsten hittar inget att läsa och ingen att fråga. GDPR artikel 13 kräver bland annat den personuppgiftsansvariges identitet och kontaktuppgifter när personuppgifter samlas in; om och hur det gäller ett hobbyprojekt med anonyma besök **bör kontrolleras med jurist**.
3. **Förslagsformuläret i produktionen.** Turnstile körs redan när formuläret öppnas, vilket inte stämmer med texten. Barn kan skriva personuppgifter i fritext och e-post som hamnar hos GitHub i USA. Raderingsrutinen är manuell (12 månader) och bygger på att DasKrokodil kommer ihåg. Om överföringen till GitHub täcks av EU-US Data Privacy Framework har jag inte kontrollerat; **bör kontrolleras med jurist**.
4. **Mindre saker:** HSTS saknas; NEL-rapporter till Cloudflare nämns ingenstans; `hg-resa` visar turframsteg för nästa elev på delade datorer; Lyssna kan skicka turtext till Google via webbläsarens nätverksröster (inte provat); `?lang=` i frågesträngen loggas hos Cloudflare (ofarligt). Inga cookies betyder att ett cookie-samtycke **inte** ser ut att behövas för lagringen; localStorage för inställningar som besökaren själv gör brukar räknas som nödvändig, men det **bör kontrolleras med jurist** (lagen om elektronisk kommunikation 9 kap. 28 §, källan inte öppnad i den här granskningen).

## Åtgärder (i prioritetsordning)

| # | Åtgärd | Kostnad | Beslut krävs |
|---|---|---|---|
| 1 | Servera de tre typsnitten från egen domän (woff2 i t.ex. `fonts/`, `@font-face` i CSS, ta bort Google-länkarna, preconnect och `fonts.googleapis.com`/`fonts.gstatic.com` ur CSP). Licenserna är OFL och tillåter det; lägg dem i `THIRD-PARTY-NOTICES.md` | liten (en PR, ca 200–400 kB filer) | **ja** (ändrar externa resurser, CSP och arkitekturbeslut 6 i praktiken) |
| 2 | Servera `three.module.js` 0.160.0 från egen domän (exakt samma fil, MIT-licens i NOTICES), ändra två `import`-rader och ta bort jsDelivr ur CSP | liten | **ja** (arkitekturbeslut 6 säger jsDelivr) |
| 3 | Kort integritetssida "Om dina uppgifter på Historia-globen" på fem språk, länkad från Hjälp/Om projektet och formuläret: inga cookies, vad som sparas i webbläsaren och hur man rensar det, vilka externa anrop som finns (efter 1–2 bara Cloudflare och Turnstile), formuläret, kontaktväg, rätten att klaga hos IMY | liten–medel (text + översättning, inga nya beroenden) | **ja** (ny text, och frågan om ansvarig/kontaktadress) |
| 4 | Rätta formulärets text så att den säger att Turnstile körs när formuläret öppnas, eller ladda Turnstile först när man trycker Skicka | liten | **ja** för texten (den är godkänd av DasKrokodil); kodändringen är liten |
| 5 | Lägg till `Strict-Transport-Security: max-age=31536000` (först kortare, t.ex. en vecka) och `Referrer-Policy: same-origin` i `_headers` | mycket liten | nej (säkerhetshuvud), men bör stämmas av med DasKrokodil eftersom HSTS är svårt att ångra |
| 6 | Stäng av NEL i Cloudflare (Network Error Logging under domänens inställningar) eller nämn det i integritetstexten | mycket liten (en inställning) | ja, DasKrokodil gör det i Cloudflare |
| 7 | Knapp "Glöm mina inställningar och framsteg" (rensar `hg-*` i localStorage), till nytta på delade skoldatorer | liten | ja (nytt gränssnitt) |
| 8 | Välj bara lokala röster (`voice.localService`) i Lyssna, eller nämn i texten att webbläsaren kan använda nätrösten | liten | nej för koden om beteendet annars är oförändrat; ja om knappen döljs oftare |
| 9 | Valfritt: ett kort "faktablad för skolor" (vad sidan gör, inga konton, inga cookies, vilka domäner som behöver vara öppna) | liten | ja |
| — | Bilder lokalt i stället för Wikimedia: **redan gjort**. Inga Wikimedia-anrop sker vid användning och CSP:n förbjuder dem | 0 | — |

## Beslutsfrågor till DasKrokodil

1. **Ska typsnitt och three.js serveras från historiagloben.se?** Rekommendation: **ja**. Det tar bort alla tredjepartsanrop vid normal användning utom Cloudflare, gör sidan oberoende av jsDelivr i skolans nät och är billigt. Det kräver ett nytt beslut som ersätter arkitekturbeslut 6 (three.js exakt version 0.160.0 ligger kvar, bara adressen ändras).
2. **Ska sidan få en integritetssida på fem språk?** Rekommendation: **ja**, kort och konkret, efter punkt 1 så att den blir enkel att skriva.
3. **Ska en ansvarig och en kontaktväg anges (t.ex. en funktionsadress som inte är ditt namn)?** Rekommendation: **ja, en funktionsadress**; låt en jurist säga om "kontakt via formuläret" räcker. Beslutet från 2026-10-30 behöver då ändras.
4. **Ska Turnstile laddas först vid Skicka, eller texten ändras?** Rekommendation: ladda vid Skicka **och** justera texten, så att den som bara tittar på formuläret inte skickar något till Cloudflare Turnstile.
5. **HSTS och NEL?** Rekommendation: slå på HSTS med kort tid först och stäng av NEL i Cloudflare.
6. **Knapp för att glömma lokala inställningar?** Rekommendation: ja, låg prioritet.

## Inte kontrollerat

- Att skicka formuläret (förbjudet i uppdraget): vad Turnstile och GitHub faktiskt tar emot är läst i koden, inte observerat.
- Vilka signaler Turnstile samlar in och hur länge Cloudflare sparar dem, och vad Cloudflare Pages sparar i sina loggar.
- Vem som driver jsDelivr, var dess data lagras och dess integritetsvillkor. Samma för Google Fonts villkor.
- Om GitHub och Cloudflare omfattas av EU-US Data Privacy Framework och om personuppgiftsbiträdesavtal finns eller behövs.
- Rättsliga frågor: GDPR art. 13 för ett hobbyprojekt, art. 8 (barn), lagen om elektronisk kommunikation för localStorage. Ingen rättslig källa öppnades i den här granskningen, utöver att München-domen nämns efter minnet med mål-nummer; **bör kontrolleras med jurist**.
- Om Lyssna i Chrome använder nätverksröster (provades inte).
- `www.historiagloben.se` och dev-miljön (proxyn gav 502 för www).
- QR-koden från #4185: finns inte i `main`, så den kunde inte granskas. Om den genereras med en extern tjänst blir det ett nytt tredjepartsanrop.
- Mobil (400 px), Firefox och Safari; bara Chromium på dator.
- Sökrutan provades bara i produktionen (lokalt hittades den inte av skriptet). Sökningen ser ut att vara helt lokal (`js/search-index.js`, `js/place-search.js`).

## Rådata i den här mappen

- `prod-anrop.json`, `lokal-anrop.json`: varje anrop till annan domän med flöde, typ, `Referer`, `Origin`, cookie ja/nej.
- `prod-lagring.json`, `lokal-lagring.json`: localStorage, sessionStorage, cookies, service workers, IndexedDB, Cache Storage och `Set-Cookie` på egna svar efter alla flöden.
- `prod-steg.json`, `lokal-steg.json`: vilka klick som lyckades och konsolmeddelanden.
- `prod-svarshuvuden.txt`: svarshuvuden för `/`, `/data/events.json`, `/api/feedback` (GET → 405), `/js/main.js`, CORS-prov och http → https.
- Mätskriptet låg i granskarens arbetsmapp och är inte incheckat.
