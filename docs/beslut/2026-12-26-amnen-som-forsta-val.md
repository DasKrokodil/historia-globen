# Ämnen som första val (2026-12-26, #5054)

Beslutat på delegerat ok: DasKrokodil valde k1 och mellanreleasen 2026-12-26, ordagrant i #4572, kommentar 8103901669 ("Ja, förbered PRen och kör spåren samt med de föreslagna valen med förval."). Hans förval: åtta teman heter **Ämnen**, de 22 gamla temana och de 33 turerna blir underrader. Ordet och indelningen bekräftas av DasKrokodil i #4572.

## Beslut

1. **Ordet är "Ämne"** i gränssnitt och kod (`amne`, `amnen`). "Tema" betyder fortsatt de 22 handplockade temana i `data/teman.json`.
2. **Åtta Ämnen är en visningsgruppering av de 15 kategorierna.** Ingen kategori ändras, läggs till eller tas bort; datamodellen för händelser är oförändrad. Varje kategori i `CATEGORIES` (`js/model.js`) ligger i exakt ett ämne.
3. **Ny datafil `data/amnen.json`** (schema `schemas/amnen.schema.json`, kontroll i `scripts/validate-site.py`, med i `scripts/build-site.sh`): `id`, `namn` och `beskrivning` på sv/en/de/es/fr, `kategorier`, `farg` och valfritt `lager` (lagren ämnet tänder utöver händelselagret; alla andra lager som något ämne styr släcks).
4. **Inga nya adressfält.** `js/amnen.js` härleder aktivt ämne ur `state.filters` (`k=`) och lagren (`l=`), och tillämpar ett ämne med samma mekanism som förvalen (`panel.setFilters`, `layers.set`). Passar inget ämne är läget "Eget urval" (`null`); gamla länkar och QR-koder fungerar som förut.
5. Ingen UI i den här ändringen (spår 2B, bakom `?prova=amnen`).

## Namn och siffror (historikerns krav K5)

Namnen lovar inte mer än datan. Siffrorna är synliga händelser (alla utom `draft`) i `data/events.json` 2026-12-26; summan är 4 365 och varje synlig händelse hamnar i ett ämne.

| Ämne (id) | Kategorier | Händelser |
|---|---|---|
| Makt och riken (`makt`) | civilisationer | 908 |
| Krig och konflikter (`krig`) | krig | 661 |
| Religion (`tro`) | religion | 298 |
| Handel och upptäcktsresor (`handel`) | ekonomi 304, upptackter 131 | 435 |
| Människan: ursprung, sport och barn (`manniskan`) | manniskan 167, sport 122, barn 14 | 303 |
| Jorden och himlen (`jorden`) | natur 165, klimat 80, katastrofer 148, rymden 112 | 505 |
| Kultur och arkitektur (`ideer`) | kultur | 772 |
| Vetenskap och hälsa (`uppfinn`) | vetenskap 333, halsa 150 | 483 |

Ändringar mot prototypens namn, och varför:

- **"Krig och fred" blir "Krig och konflikter"**: 23 fredsslut ligger i kategorin civilisationer (Makt och riken), 22 i krig. Beskrivningarna säger det öppet.
- **"Tro och berättelser" blir "Religion"**: kategorin heter Religion; "berättelser" kunde läsas som att tro är sagor.
- **"vardag och lek" försvinner ur namnet**: "vardag" lovade mer än de 14 barnhändelserna. Ämnet heter "Människan: ursprung, sport och barn", och beskrivningen säger att barn och familjeliv är en liten del.
- **"Idéer, konst och språk" blir "Kultur och arkitektur"**: kategorin heter så och språk är ingen kategori.
- **"Handel, resor och upptäckter" blir "Handel och upptäcktsresor"** och **"Uppfinningar och hälsa" blir "Vetenskap och hälsa"**, efter kategorinamnen.
- Samtidigheten (korten, "hände samtidigt i ett annat ämne") är spår 2B:s fråga, inte datafilens.

Inga fakta, inga källor och ingen ny licens berörs. Kontroll: `node --test tests/amnen.test.mjs` och `python3 scripts/validate-site.py`.
