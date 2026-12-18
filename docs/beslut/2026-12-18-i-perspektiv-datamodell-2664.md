# I perspektiv: datamodell och första tre jämförelserna (#128, #2664, #2665)

**Beslutat på delegerat ok: DasKrokodil 2026-12-18 (nattkörningen, #3805); rekommendationen följdes.** Ingen ny kategori, inget nytt beroende och ingen ändrad kärnarkitektur: jämförelserna är en liten datafil och en ny sort Visste du?-kort.

## Rekommendation (som följdes)
1. **Egen fil `data/perspektiv.json`** (schema `schemas/perspektiv.schema.json`), inte rader i `funfacts.json`: en jämförelse har två led med varsitt tal, enhet och källa, och passar inte fun factens enda `text`.
2. **Kvoten lagras aldrig.** Varje led har `value` (ett positivt tal ur en öppnad källa) och `unit`; "300 m ÷ 146,6 m ≈ 2 gånger" räknas fram i `js/perspektiv.js` och avrundas öppet ("ungefär", ett decimaltal under 10, annars heltal). Det uppfyller källpolicyns regel 5: siffran går att räkna fram ur de redovisade värdena.
3. **Visas som kort av slaget "I perspektiv" i Visste du?-kortet** (`kind: "perspective"`, `js/ui/funfact.js`), vid årtalen i `show`, med en källänk per led och raden "Uträkning". Granskningsnivån är aldrig högre än den lägsta av händelsernas och jämförelsens egen.
4. **Första omgången är tre jämförelser**, alla med tal ur Wikipedia-artiklar som öppnades 2026-12-18 (`source-checked`; en andra oberoende källa är inte jämförd):
   - Cheopspyramiden (ursprunglig höjd 146,6 m) och Eiffeltornet (arkitektonisk höjd 300 m, utan antennen).
   - Atlanten 1492 och 1927: Columbus från La Gomera 6 september till landstigningen 12 oktober 1492 (36 dygn, 864 timmar) och Lindberghs flygning New York–Paris (33 timmar 30 minuter).
   - Wrightbrödernas första flygning 1903 (120 fot, 37 m, 12 sekunder) och vingspannet på en Boeing 747-100 (59,6 m). Wright Flyer-artikeln gör själv jämförelsen.
5. **Medvetet inte med:** jämförelser där ett led är en uppskattning med stort spann, eller som kräver ett mått som källorna räknar olika (Apollo-datorn mot en mobil läggs sist och kräver en modell och en källa för varje tal). Jämförelsen sägs aldrig värdera ("större", "bättre"), bara mäta.
6. **Kontroller:** `perspektiv_problems` i `scripts/validate-site.py` (händelser och källor finns, id unika, tal över noll, fem språk), `tests/perspektiv.test.mjs` och en kontroll i `tests/webblasare.mjs`.

## Berör
#128, #2664, #2665, `data/perspektiv.json`, `schemas/perspektiv.schema.json`, `js/perspektiv.js`, `js/ui/funfact.js`, `js/model.js`, `js/main.js`, `scripts/build-site.sh`, `data/ui/*.json`, `docs/datamodell.md`.
