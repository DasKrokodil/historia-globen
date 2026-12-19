# Flödets utseende: skarpa prickar, teckenförklaring med källa, närmare provdata (2026-12-19, #4124, #3750)

Beslutat av DasKrokodil i #4124 2026-12-19 ("Gör som rekommenderat" efter prov A och B): ja till A, C och D; B bara om A inte räcker. Flödet förblir avstängt för besökare och visas bara med `?flodesprov=1`.

## Beslut

- **A, tydligare prickar.** Varje prick är en liten cirkel (radie 1,15 bildpunkter på en 1024-bild) med tunn mörk kant och 70 % täckning, i stället för två sammanflytande fyrkanter. Täta band syns som en ljusare yta där prickar ligger över varandra, och blir inte ett vitt band. Över 1 500 prickar ritas de i ett svep (utan ackumulering) för att hålla ritningstiden nere i mobil.
- **B, högre upplösning: gjort i liten form, eftersom A ensamt inte räckte.** Skärmbilder på 400 px med skärpa 3 (iPhone) visade att cirklarna blev suddiga fläckar när en 1024 × 512-bild sträcks över klotet. Flödesbilden är nu 1536 × 768 på smal skärm och pekskärm (cirka 4,7 MB, mot 2 MB förut) och 2048 × 1024 på bred skärm (cirka 8 MB). Mobilens egen klotbild är redan 2048 × 1024 (#1421). `&flodesbredd=1024`, `1536` eller `2048` styr för hand, så att DasKrokodil kan jämföra skärpa, värme och batteri på telefonen. Platt vy använder samma bild (ingen skärmbunden ritning ännu; den delen av B i #4124 är inte gjord). Blir minnet ett problem i mätningen på telefon: `flodesbredd=1024` är tillbaka där det var, och standardvärdet ändras i `defaultFlowWidth`.
- **C, teckenförklaring.** Rutan "Flöde" säger "En prick = 1 000 människor under ett årtionde" (förut "En prick står för 1 000 människor", som kunde läsas som per år, #3750) och visar källorna för etappernas riktiga siffror som länkar (Manning och Liu 2020 och dataverse-posten, ur `legs[].flow[].sources`). I provläget visas samma källor, och texten säger öppet att siffrorna i provläget är påhittade och att källorna är de som de riktiga siffrorna bygger på. Källregistret laddas i provläget och teckenförklaringen ritas om när det finns.
- **D, provdata närmare verkligheten.** `tests/fixtures/flodesprov.json` har nu en mjuk kurva per etapp i hela årtionden (högst 54 prickar per årtionde, i stället för 500 prickar varje år under hela vägens tid), i samma form som de riktiga perioderna i `data/routes/slavhandeln.json`. Värdena är fortfarande påhittade, märkta PROVDATA, ligger bara i `tests/fixtures/` och publiceras bara i dev-bygget (beslutet 2026-12-17 gäller oförändrat). Kurvorna är formgivna, inte hämtade ur minnet av någon verklig siffra, och säger inget om verkligheten.

## Följer av

- Ändrade texter: `legend.flowUnit` och `legend.flowProv` på sv, en, de, es och fr. Inga nya nycklar.
- `js/layers/lines.js` (`drawFlow`, `flowLegend`), `js/controllers/flow.js` (`defaultFlowWidth`, källregistret), `js/controllers/render.js` (källorna i rutan), `css/style.css` (tecknet i teckenförklaringen är en cirkel), `tests/flodesmotor.test.mjs`, `tests/webblasare.mjs`, `docs/flodesmotor.md`.
- Ingen ändring av datamodellen, inga nya beroenden. `ux-tillganglighet` granskar ytan före release (#4102). Flödet slås fortfarande inte på för besökare; villkoren i [beslutet 2026-12-11](2026-12-11-flodesmotor-ritvag.md) gäller som förut.

## Prova på dev

```
https://dev.historiagloben.se/?flodesprov=1#y=1750&l=routes
https://dev.historiagloben.se/?flodesprov=1&flodesbredd=1024#y=1750&l=routes
https://dev.historiagloben.se/?flodesprov=1&flodesbredd=2048#y=1750&l=routes
```

Första adressen väljer bredd efter skärmen, de två andra tvingar 1024 respektive 2048 så att skärpan kan jämföras. Tryck på Spela och titta på Lager-rutan "Flöde (prov)".
