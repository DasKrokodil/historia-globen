# Licensrader på valt språk (F-25, #5078)

Datum: 2026-12-27. Beslut av DasKrokodil 2026-12-27 (kommentar på #5078: "F-25 och F-26: gör som rekommenderat").

## Beslut

- Titlarna i `data/sources.json` lämnas som de är (källornas egna namn). Datamodellen ändras inte.
- De fasta orden i licensraderna visas på valt språk i gränssnittet. F-26 (delningstaggar) lämnas.

## Mekanism

- `data/sources.json` har cirka 550 olika licensrader i fri svensk text. De är inte översatta i datan.
- `js/license-text.js` ersätter vid visning återkommande fasta fraser ("bara länkad", "ingen text kopierad", "licens ej granskad", "Alla rättigheter förbehållna", "enligt", "Public domain", "Upphovsrätt" med flera) med språkets text. Ordagrann frasersättning, längsta fras först, bara hela ord, versal i början behålls.
- Fraserna är gränssnittstexter med nycklarna `lic.*` i alla fem `data/ui/{sv,en,de,es,fr}.json`. Svenskan är originalfrasen och är också det som matchas mot datan. Tilltal och termer följer ordlistan (licens: `Licence`, `Lizenz`, `licencia`, `licence`).
- Visas på svenska är raden orörd. Används i Om källorna (källtabellen och Bilder-tabellen, `js/ui/sources.js`).
- Sökningen i källistan matchar både originalet och den visade texten.

## Avgränsning

- Egennamn, CC-koder, PD-koder, årtal och `beslut ÅÅÅÅ-MM-DD` är inga fraser och står orörda. I rader som börjar med © lämnas namnet på upphovsrättsinnehavaren (fram till första komma, semikolon, kolon eller parentes) orört.
- Rader som inte helt täcks av fraserna blir delvis översatta (fasta ord på språket, resten som i källan). Fler fraser läggs till i `LICENSE_PHRASES` och språkfilerna när behov visar sig.
- Andra ställen som skriver ut `license` (till exempel turbilder och språkljud) ändras inte här.
- Inget nytt beroende, ingen ändrad datamodell, ingen ändrad `data/sources.json`.

Prov: `tests/licenstext.test.mjs`.
