// Gemensam hjälpare för prov som läser platserna (#4255): källfilen data/platser.json (med gränser och grannländer, det verktygen och
// de flesta prov läser), listan data/genererat/platser.json som sidan laddar, gränsfilerna i data/platser/gransen/ och listan med
// gränserna ihopslagna (det sidan har när alla gränser har laddats). Händelserna med _lon och _lat som js/layers/events.js sätter.
import { readFileSync } from 'node:fs';

const read = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));

/** Granskningsnivåerna som visas utan "visa utkast" (isVisibleReview i js/model.js). */
export const VISIBLE = new Set(['source-checked', 'two-sources']);
/** Källfilen, en ny kopia varje gång (proven får ändra den). */
export const sourcePlaces = () => read('data/platser.json').places;
/** Listan som sidan laddar (utan geometri, med bbox, bounds, eventIds och wholeEvents). */
export const listPlaces = () => read('data/genererat/platser.json').places;
/** Platsens gränsfil: { place, geometry }. */
export const boundaryFile = id => read(`data/platser/gransen/${id}.json`);
/** Listan med varje plats gräns ilagd (boundary.geometry), som efter loadBoundary i js/model.js. */
export const mergedPlaces = () => listPlaces().map(p => (p.bbox ? { ...p, boundary: { ...p.boundary, geometry: boundaryFile(p.id).geometry } } : p));
/** Alla händelser i data/events.json, med _lon och _lat för dem som har en punkt. */
export const events = () => read('data/events.json').events.map(e => {
  const c = e.location?.coordinates;
  return c ? { ...e, _lon: c[0], _lat: c[1] } : e;
});
