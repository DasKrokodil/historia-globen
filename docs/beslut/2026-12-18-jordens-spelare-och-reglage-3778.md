# Jordens spelare och tidsreglage, bakom avstängd väg (#3778)

Beslutat på delegerat ok: DasKrokodil 2026-12-15 (nattkörningen, #3805); rekommendationerna i #3778 följdes, och svaren i [beslutet 2026-12-18](2026-12-18-ja-till-rekommendationerna-1103-1102-3776-3778-3779.md) (skalan stannar vid period; farten föreslås av agenten och provas i den dolda länken).

**Datum:** 2026-12-18 · **Del av:** #1516, #397 · **Bygger på:** [skalposten](2026-12-18-jordens-skalpost-3778.md) och [adressfältet `ma`](2026-12-18-adressfaltet-domain-och-ma-3777.md)

## Vad som byggs
1. **`js/jordens-spelare.js` (`GeologicPlayer`)** sätter, stegar och spelar upp tiden i jordens läge. Den skriver `ma` med `store.setDomain('geologic', { ma })`, så att allt som redan lyssnar på tillståndet får `change`. Ingen egen klocka och inget DOM: `requestAnimationFrame` och klockan skickas in, så den prövas i node (`tests/jordens-spelare.test.mjs`).
2. **`js/ui/jordens-reglage.js` (`GeologicSlider`)** ritar reglaget ur skalposten: sex segment med namn (`t()` ur `data/geologi.json`), tidsraden med `formatMa`, raden eon › era › period, stegknappar (100, 10, 1, 0,1), uppspelning, fart per nivå och en rad om kartsteget ("Närmaste karta: cirka 95 miljoner år sedan."). Texterna ligger i `data/ui/*.json` (`geo.*`, alla fem språk). CSS i `css/style.css` (`.geo-*`), ritat på 400 px utan sidled scroll.
3. **Stegen avrundas aldrig tillbaka.** Ett steg som är mindre än upplösningen vid tiden (steg 1 där upplösningen är 5) blir upplösningens steg. Tangenterna på reglaget (pilar, PageUp/PageDown, Home/End) flyttar alltid ett helt steg; reglagets egna steg (1/1000 av längden) är mindre än upplösningen och skulle annars fastna.
4. **Uppspelningen** går mot i dag med nivåns fart (förvald: eon 100, era 25, period 5 Ma per sekund), pausar i dag och börjar om från äldsta tiden om den startas i dag. En paus längre än 250 ms hoppar inte över tid. Ändrar något annat tiden under uppspelning följer den det.

## Avstängd väg
Inget av detta monteras av `main.js`, och `index.html` har ingen plats för reglaget. `GEOLOGIC_ENABLED` är fortfarande `false`. Människans `Timeline` och människans läge är orörda; alla befintliga prov är gröna.

## Kvar innan jordens läge kan slås på (inte i den här ändringen)
- Plats och montering: reglaget ersätter människans tidsrad när `domain === 'geologic'` (visa/dölj i `main.js`), tillsammans med avstängningarna i #3779.
- Grundkartans växling till kartstegen (`mapStepAt`), #51 och #1517.
- Siffrorna för segmentens bredd och farterna är fortfarande förslag och provas av DasKrokodil i den dolda länken innan något bestäms.
