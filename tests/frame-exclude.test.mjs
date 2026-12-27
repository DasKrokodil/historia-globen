import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { placeBounds, inPlace, frameGeometry } from '../js/place-geo.js';

const places = JSON.parse(readFileSync(new URL('../data/platser.json', import.meta.url), 'utf8')).places;
const place = id => places.find(p => p.id === id);

test('avlägsna öar räknas men styr inte platskartans ram (#4574)', () => {
  // [plats, punkt på den avlägsna ön (lon, lat), ramen före: väst, syd, öst, nord]
  for (const [id, lon, lat, west, south, east, north] of [
    ['seychellerna', 46.35, -9.4, 55.38, -4.79, 55.54, -4.56],   // Aldabra
    ['marshalloarna', 165.38, 11.6, 166.85, 5.8, 171.76, 11.17], // Bikini
  ]) {
    const p = place(id);
    assert.ok(inPlace(p, lon, lat), `${id}: ön räknas inte`);
    const b = placeBounds(p);
    for (const [key, value] of [['west', west], ['south', south], ['east', east], ['north', north]])
      assert.ok(Math.abs(b[key] - value) < 0.03, `${id}: ramens ${key} är ${b[key]}, förr ${value}`);
  }
});

test('utan frameExclude är ramens gräns hela gränsen', () => {
  const p = place('tonga');
  assert.equal(frameGeometry(p), p.boundary.geometry);
});
