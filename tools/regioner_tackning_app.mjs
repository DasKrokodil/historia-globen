// Antal synliga händelser per plats enligt appens egen placeEvents() (js/place-geo.js), till för att kontrollera
// tools/regioner_tackning.py mot appen (#579). Skriver JSON { platsId: [typ, boundary.ne, antal] } till filen i första argumentet,
// eller till skärmen. Ändrar ingenting i data/. Kör: node tools/regioner_tackning_app.mjs [ut.json]
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { placeEvents, linkIncludeEvents } from '../js/place-geo.js';

const rot = fileURLToPath(new URL('..', import.meta.url));
const lasa = f => JSON.parse(fs.readFileSync(rot + f, 'utf8'));
// Samma urval som appen: inte draft, med punkt; _lon och _lat sätts av js/model.js
const handelser = lasa('data/events.json').events.filter(e => e.review !== 'draft' && e.location)
  .map(e => ({ ...e, _lon: e.location.coordinates[0], _lat: e.location.coordinates[1] }));
const platser = linkIncludeEvents(lasa('data/platser.json').places);
const ut = {};
for (const p of platser) {
  if (p.boundary?.geometry) ut[p.id] = [p.type, p.boundary.ne ?? p.boundary.admin1 ?? p.boundary.landskap ?? '', placeEvents(p, handelser).length];
}
if (process.argv[2]) fs.writeFileSync(process.argv[2], JSON.stringify(ut));
else console.log(JSON.stringify(ut));
