# Etapp 5: göm de gamla ingångarna, radera inget som används (2026-12-28)

**Datum:** 2026-12-28. Del av #5159 (ombyggnaden, #4572). Raderingsplan: [docs/storstadning/fas5/etapp5-raderingsplan.md](../storstadning/fas5/etapp5-raderingsplan.md).

## Beslutet

DasKrokodil 2026-12-28, på frågan om vad som tas bort i etapp 5 (rekommendation: göm vyer och lager, radera nästan inget, all data och alla delade länkar blir kvar): **"Gör raderingen på det sättet som föreslaget"**.

Tolkning (inte hans ord): raderingsplanens rekommendation följs.

- **Göm, behåll koden.** De gamla ingångarna (Turer, Teman, Lager, Platt karta, Gammal karta, Jämför, Händelser) ligger redan bakom `?vy=dagens`; i nya sidan är de dolda (kontrollerat i Chromium: bara med `?vy=dagens` syns de). Ingen bakdörr `?avancerat=1` byggs.
- **Behåll all data:** turer, lektioner, quiz, teman, vyer, platser.
- **Behåll alla delade länkar och QR-koder:** `m=lektion&t=…`, `r=lararen`, `v=duk`, `l=`, `f=`, `j=`. `tests/lankarkiv.json` ändras inte.
- **Behåll** Platt vy, regionvyn, Jämför, quizen, lektion, lärare, utskrift, QR, duk och lagerkoden (`js/ui/layers.js`, `js/ui/thememenu.js`, `js/ui/legend.js`).
- **Radera bara det som är oanvänt.** Inget annat raderas utan DasKrokodils nya ja.

## Vad kontrollen av "oanvänd kod" visade: ingenting raderas

Raderingsplanen (rad G) pekade ut `js/spel.js` och `js/affisch-a.js` som filer utan importerare. Kontrollen med `git grep` mot importvägen och namnet visar att de inte är döda: de är **ingångsskript för egna sidor**, inte moduler som någon importerar.

| Fil | Används av |
|---|---|
| `js/spel.js` | `spel.html` (`<script type="module" src="js/spel.js">`); `scripts/build-site.sh` kopierar `spel.html` och `css/spel.css` i dev-bygget; `scripts/validate-site.py` (rad 868) har den som rotmodul. Den importerar i sin tur `ui/resa.js`, `ui/resa-ljudfx.js` och `ui/resa-scen.js` (Tidsresenären, #472). |
| `js/affisch-a.js` | `affisch-a.html` (`<script type="module" src="js/affisch-a.js">`); `scripts/build-site.sh` kopierar `affisch-a.html`, `css/affisch-a.css` och `data/affisch-a.json` i alla bygget; `scripts/validate-site.py` (rad 868) har den som rotmodul; `tests/affisch-a.webblasare.mjs` och `tests/maerke.test.mjs` nämner den; den läser `js/poster-a.js` och `data/affisch-a.json`. |

Enligt beställningen ("är en fil i själva verket använd: radera den INTE") raderas därför **ingen fil** i den här pull requesten. `css/spel.css`, `spel.html`, `affisch-a.html`, `css/affisch-a.css`, `data/affisch-a.json` och proven lämnas orörda.

Vill DasKrokodil ändå ta bort Tidsresenärens sida (`spel.html` med `js/spel.js`, `css/spel.css`, `ui/resa*.js`, `images/resa/`) eller affisch A (`affisch-a.html` med tillhörande filer och prov) är det en egen, större borttagning som kräver hans nya ja.

## Ändrat i den här pull requesten

- Den här filen.
- Raderingsplanen: rad G och omgång 1 rättade (filerna är ingångsskript, inte död kod), samt en rad om beslutet överst.

Ingen kod, data, länk eller bild ändras.
