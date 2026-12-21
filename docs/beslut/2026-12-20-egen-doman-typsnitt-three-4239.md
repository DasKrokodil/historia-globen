# Typsnitt och three.js från egen domän (#4239)

**Datum:** 2026-12-20
**Beslutat av:** DasKrokodil, beslut 1 i [integritet och prestanda 2026-12-20](2026-12-20-integritet-prestanda-beslut.md) ("Ja, gör issues av alla enligt rekommendationerna").
**Underlag:** [integritetsrapporten](../granskningar/2026-12-20-integritet/rapport.md), åtgärd 1–2, och [prestandarapporten](../granskningar/2026-12-20-prestanda/rapport.md), åtgärd 7.

## Beslut

Typsnitten och three.js serveras från historiagloben.se i stället för från Google Fonts och jsDelivr. Det ersätter arkitekturbeslut 6 ("three.js 0.160.0 från jsDelivr"). Nu gäller:

> **three.js 0.160.0**, serveras från egen domän (`vendor/three/0.160.0/`), exakt version. Inga andra externa beroenden utan att fråga.

Versionen är densamma, bara adressen ändras. Inget nytt beroende tillkommer.

## Varför

- Varje sidladdning skickade elevens IP-adress och webbläsarens användaragent till Google och jsDelivr.
- Sidan startade inte om jsDelivr var spärrat i skolans nät.
- Tre uppkopplingar mot andra servrar försvinner (beräknat cirka 1,3 s på en skolmobil, prestandarapporten åtgärd 7). Googles stilmall för typsnitten blockerade dessutom ritningen.

## Hur

**Typsnitten** (`fonts/`): IM Fell English 400 rak och kursiv, Instrument Sans 400–600 (variabelt typsnitt) och IBM Plex Mono 400 och 500, alltså exakt de vikter och stilar som sidan begärde av Google förut. Filerna är de woff2-filer som Google Fonts CSS-API serverade till en aktuell Chrome 2026-12-20, oförändrade, med teckenintervallen latin och latin-ext (å, ä, ö, ß, é, ñ). IM Fell English finns bara i latin hos Google. `fonts/fonts.css` har `@font-face` med `font-display: swap` och samma `unicode-range` som Google, så webbläsaren hämtar latin-ext bara när en sådan bokstav behövs. `index.html` och `affisch-a.html` länkar `fonts/fonts.css` i stället för Google; preconnect är borttaget. Licens: SIL Open Font License 1.1, licenstexterna ligger i `fonts/OFL-*.txt`.

**three.js** (`vendor/three/0.160.0/three.module.min.js`): `js/globe.js` och `js/globe-detail.js` importerar filen med relativ sökväg (ingen importmap behövs). Filen hämtades från jsDelivr och jämfördes med npm-paketet:

| Kontroll | Värde |
|---|---|
| SHA-256 för `build/three.module.min.js` i `three-0.160.0.tgz` från registry.npmjs.org | `3e690ac7d180b0aadf0891bea39eec643e29e2d3e75c99b18689518665f69ba6` |
| SHA-256 för filen från cdn.jsdelivr.net och filen i repot | samma |
| Tarballens SHA-512 jämförd med `dist.integrity` i registret | samma |

MIT-licensen ligger i `vendor/three/0.160.0/LICENSE`. Mappen har versionsnumret i namnet, så `_headers` ger den `Cache-Control: public, max-age=31536000, immutable`; filen ändras aldrig under samma adress. Övriga filer har samma cacheregler som förut (beslut 11 i samma omgång: inga versionsmappar för js/css/data).

**CSP i `_headers`:** `https://cdn.jsdelivr.net`, `https://fonts.googleapis.com` och `https://fonts.gstatic.com` är borttagna; `font-src 'self'`. Kvar utanför egen domän är bara Cloudflare Turnstile, som förslagsformuläret laddar.

**Bygget:** `scripts/build-site.sh` kopierar `fonts/` och `vendor/three/0.160.0/` till `dist/`. `scripts/validate-site.py` kontrollerar som förut att varje relativ import finns.

## Kontroll

- Webbläsartestet (`tests/webblasare.mjs`) räknar förfrågningar till andra domäner i varje kontext, vid start och i alla flöden som körs (kontrollerna "inga anrop till andra domäner (#4239)" per bredd och "inga anrop till andra domäner under hela testet"). Resultatet ska vara 0; bara `challenges.cloudflare.com` är tillåtet. En besökare som själv följer en länk till en annan sida (till exempel Ko-fi) räknas inte.
- Affischens test (`tests/affisch-a.webblasare.mjs`) godtar inte längre anrop till Google Fonts.
- Skärmbilder före och efter i 1280 och 400 px, på svenska och tyska: texten är pixelidentisk (skärmbilderna på grenen `skarmbilder`, mappen `issue-4239/`).

## Samordning

#4247 byter till `three.module.min.js` på jsDelivr. Den här ändringen ersätter det: sidan använder den lokala min-filen. Den pull request som slås ihop sist ombaserar.
