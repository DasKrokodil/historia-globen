// Platsernas uppdelning (#4255, beslut 2026-12-20, alternativ A): tools/dela_platser.py skriver listan data/genererat/platser.json
// (utan gränsens geometri, med bbox, bounds, eventIds och wholeEvents) och en gränsfil per plats i data/platser/gransen/.
// Provet visar att Python och JavaScript ger samma urval för alla platser: det JavaScript räknar ur källfilen data/platser.json med
// js/place-geo.js (placeEvents, placeBounds, rawBox, smallestPlace) är exakt det som står i listan, och att listan med gränsfilerna
// ger tillbaka källfilen. Faller provet: kör python3 tools/dela_data.py, och har en regel i place-geo.js ändrats, ändra samma regel i
// tools/dela_platser.py. Körs med node --test 'tests/*.test.mjs'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { placeEvents, placeBounds, rawBox, placeBox, smallestPlace, placeAt, candidatesAt, hasBoundary, linkIncludeEvents } from '../js/place-geo.js';
import { wholePlace } from '../js/region-markers.js';
import { sourcePlaces, listPlaces, boundaryFile, mergedPlaces, events, VISIBLE } from './platser-data.mjs';

const source = sourcePlaces();
const list = listPlaces();
// Som loadPlaces i js/model.js: platser med gräns som får visas (utan "visa utkast"), länkade (#2333, #1847)
const shown = linkIncludeEvents(source.filter(p => typeof p.id === 'string' && p.boundary?.geometry && VISIBLE.has(p.review)));
const shownList = linkIncludeEvents(list.filter(p => typeof p.id === 'string' && hasBoundary(p) && VISIBLE.has(p.review)));
const evs = events();
const byId = new Map(list.map(p => [p.id, p]));

test('listan har samma platser i samma ordning som källfilen, och alla fält utom gränsens geometri och grannländer', () => {
  // Nya kopior: linkIncludeEvents ovan har lagt _siblings och _claimedElsewhere på de delade platserna
  const fresh = sourcePlaces(), items = listPlaces();
  assert.deepEqual(items.map(p => p.id), fresh.map(p => p.id));
  for (const [i, src] of fresh.entries()) {
    const item = items[i];
    for (const [k, v] of Object.entries(src)) {
      if (k === 'boundary') continue;
      assert.deepEqual(item[k], v, `${src.id}: fältet ${k}`);
    }
    const { geometry, neighbours, ...rest } = src.boundary;
    assert.deepEqual(item.boundary, rest, `${src.id}: boundary utan geometry och neighbours`);
    assert.equal(item.boundary.geometry, undefined, `${src.id}: listan har ingen geometri`);
    assert.ok(geometry && neighbours, `${src.id}: källfilen har gräns och grannländer`);
  }
});

const merged = mergedPlaces();

test('gränsfilen för varje plats är källfilens geometri, och listan med gränsfilerna ger tillbaka källfilen (utom grannländerna)', () => {
  for (const [i, src] of source.entries()) {
    assert.equal(boundaryFile(src.id).place, src.id);
    assert.deepEqual(merged[i].boundary.geometry, src.boundary.geometry, `${src.id}: geometrin`);
    const { neighbours, ...boundary } = src.boundary;
    assert.deepEqual(merged[i].boundary, boundary, `${src.id}: hopslagen gräns`);
  }
});

test('Python och JavaScript ger samma händelser för alla platser (placeEvents, kustmarginalen, grannländer, syskon, includeEvents)', () => {
  let total = 0;
  for (const p of shown) {
    const js = placeEvents(p, evs).map(e => e.id);
    assert.deepEqual(byId.get(p.id).eventIds, js, `${p.id}: händelserna`);
    total += js.length;
  }
  assert.ok(total > 1000, `${total} kopplingar mellan plats och händelse`);
});

test('listans väg ger samma händelser i samma ordning som gränsens väg', () => {
  const live = new Map(shown.map(p => [p.id, placeEvents(p, evs).map(e => e.id)]));
  for (const p of shownList) assert.deepEqual(placeEvents(p, evs).map(e => e.id), live.get(p.id), p.id);
});

test('bbox och bounds är samma rutor som rawBox och placeBounds räknar ur gränsen', () => {
  for (const src of source) {
    const item = byId.get(src.id), box = rawBox(src.boundary.geometry);
    assert.deepEqual(item.bbox, [box.west, box.south, box.east, box.north], `${src.id}: bbox`);
    assert.deepEqual(item.bounds, placeBounds(src), `${src.id}: bounds`);
    assert.deepEqual(placeBounds(item), placeBounds(src), `${src.id}: placeBounds ur listan`);
    assert.deepEqual(placeBox(item), placeBox(src), `${src.id}: placeBox ur listan`);
  }
});

test('wholeEvents: den minsta platsen för händelser som gäller hela platsen är densamma i Python och JavaScript', () => {
  let n = 0;
  for (const e of evs) {
    if (e.scope !== 'place' || !e.locationPrecision) continue;
    const type = e.locationPrecision === 'country' ? 'country' : undefined;
    const best = smallestPlace(shown, e._lon, e._lat, type);
    for (const p of shownList) {
      const listed = (p.wholeEvents ?? []).includes(e.id);
      assert.equal(listed, best?.id === p.id, `${e.id} i ${p.id}`);
      assert.equal(wholePlace(e, p, shownList), best?.id === p.id, `${e.id}: wholePlace i ${p.id}`);
    }
    if (best) n++;
  }
  assert.ok(n > 50, `${n} händelser gäller hela sin plats`);
});

test('ett tryck: platserna vars ruta innehåller punkten är kandidaterna, och med deras gränser ger placeAt samma svar som förut', () => {
  for (const [lon, lat] of [[13.2, 55.7], [-40, 72], [174.8, -41.3], [-179.5, 66], [2.35, 48.85], [0, 0]]) {
    const cand = candidatesAt(merged, lon, lat);
    assert.equal(placeAt(cand, lon, lat)?.id ?? null, placeAt(source, lon, lat)?.id ?? null, `${lon}, ${lat}`);
    assert.equal(placeAt(list, lon, lat), null, 'utan laddade gränser träffas ingenting');
  }
});
