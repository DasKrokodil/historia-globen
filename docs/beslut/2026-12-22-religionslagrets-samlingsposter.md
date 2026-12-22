# Religionslagrets samlingsposter delas bara med stöd i källan (#4317, #4376)

**Datum:** 2026-12-22 (DasKrokodils svar "Ja till rekommendationerna" i dirigenttråden)

## Beslut
1. **Felen i #4376 rättas först**, var och en med öppnad källa:
   - Gyllene horden ritas inte efter 1502. Cliopatrias post "Golden Horde" 1547–1695 i Mongoliet och norra Kina tas bort (`KLIPP` i `tools/religioner.py`), eftersom horden upphörde 1502 (*Golden Horde*, Wikipedia). Därmed ärvs ingen tengrism till Qingdynastin, Kuomintang, Kinas kommunistparti, Mongoliska folkrepubliken eller Sovjetunionen. Horden visas som muslimsk från 1313 (faktarutans "Islam (1313–1502)").
   - En ny regel, `ingen religion`: när faktarutan bara säger statsateism får riket ingen religion och ärver ingen (Sovjetunionen, Mongoliska folkrepubliken). Nordkorea får en etapp utan religion från 1948 (`stages` med `religion: null`), eftersom källan säger att landet officiellt är en ateistisk stat. En nutida majoritet utan religion räknas inte, eftersom den gäller i dag och inte 1900.
   - Champa följer faktarutans etapper med årtal (nytt valfritt fält `stages`): traditionell religion före 401, hinduism–buddhism (visas som hinduism, osäker) från 401 och islam från 1501.
   - Kushriket får en egen post, kushitisk religion (faktarutans "Kushite religion"). Mali står kvar som traditionell afrikansk religion, osäker: källorna anger både traditionell religion och islam utan något år för ett byte, och det står öppet att de skiljer sig.
   - Romarriket visas med grekisk och romersk religion (osäker) före 380, som faktarutan säger, i stället för att ärva nabateisk och georgisk religion. Silla visas som buddhistiskt från 527, som faktarutan säger.
   - Ett ärvt områdes ursprung (`from`) räknas per sammanhängande område, inte över hela världen.
2. **Samlingsposterna delas stegvis och bara där källan namnger traditionen.** Sex nya poster: yorubareligion, akanreligion, kushitisk religion, förkristen georgisk religion, sydarabisk religion (förislamisk) och koreansk schamanism (musok). Där källan inte säger vilken tradition det är står samlingsposten kvar med ett ärligare namn: "Traditionell afrikansk religion (vilken framgår inte av källan)" och "Övriga traditionella religioner (olika traditioner)". Tengrism är oförändrad, eftersom alla dess riken har ordet i faktarutan.
3. Små traditioner som faktarutan namnger men som bara gäller ett rike (till exempel trakisk, urartisk, ungersk och vietnamesisk religion) står tills vidare kvar i "Övriga traditionella religioner" och kan få egna poster i ett senare steg, med samma regel.

## Varför
Faktabalansgranskningen 2026-12-21 (K6) fann att samlingsposterna blandade ihop orelaterade riken, och att arvet gav tengrism åt Sovjetunionen och folkreligion åt Nordkorea. En egen färg för en tradition som källan inte namnger vore en slutsats ur geografin, vilket källpolicyn inte tillåter. Ett ärligare namn på samlingsposten säger öppet att källan inte räcker.

## Ny i datamodellen
Två fält i registret i `data/religions.json` är en utökning av lagrets datamodell: `stages` (religion i etapper med årtal ur källan, också `religion: null` för ingen religion; Champa och Nordkorea) och `before` på Romarriket (fältet fanns sedan #866 för religionen före kristnandet och används nu också där faktarutan anger religionen före bytet). Regeln `ingen religion` är ny i `tools/religioner.py`.

## Färger
De nya färgerna är dova och följer observatorietemat, med kontrast mot land och hav inom de befintliga religionsfärgernas spann och tydligt skilda från alla andra religioners färger (siffrorna i docs/datamodell.md). Teckenförklaringen läser färgerna och namnen ur `data/religions.json`, så varken `js/ui/legend.js` eller `css/style.css` behövde ändras.

## Berör
`tools/religioner.py`, `data/religions.json`, `data/religions-polities.json`, `data/sources.json` (`wp-gojoseon`), `data/licenses.json`, `data/oversattning.json`, `tests/religioner-samlingsposter.test.mjs`, `tests/religioner-test.py`, docs/datamodell.md; #4317, #4376, #4377, beslut 2026-12-21 (fråga 7).
