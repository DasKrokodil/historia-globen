// #4245: förfiltren i js/place-geo.js (rutan före inRing och före inPlace) ska ge exakt samma svar som den gamla beräkningen
// (tests/fixtures/place-geo-fore-4245.mjs) på riktig data: alla platser mot alla händelser med plats, plus punkter på och nära gränserna.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as nytt from '../js/place-geo.js';
import * as gammalt from './fixtures/place-geo-fore-4245.mjs';

const read = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const places = read('../data/platser.json').places.filter(p => p?.boundary?.geometry);
const events = read('../data/events.json').events
  .map(e => ({ ...e, _lon: e.location?.coordinates?.[0], _lat: e.location?.coordinates?.[1] })).filter(e => e._lon != null);
const clone = x => JSON.parse(JSON.stringify(x));

test('placeEvents ger samma händelser som före förfiltret, för alla platser', () => {
  const a = nytt.linkIncludeEvents(clone(places)), b = gammalt.linkIncludeEvents(clone(places));
  assert.ok(a.length > 100 && events.length > 1000);
  let hits = 0;
  a.forEach((p, i) => {
    const x = nytt.placeEvents(p, events).map(e => e.id), y = gammalt.placeEvents(b[i], events).map(e => e.id);
    assert.deepEqual(x, y, `${p.id}`);
    hits += x.length;
  });
  assert.ok(hits > 1000, 'provet ska träffa riktiga händelser');
});

test('inGeometry, inPlace och smallestPlace ger samma svar på ett rutnät och på gränspunkter', () => {
  const a = nytt.linkIncludeEvents(clone(places)), b = gammalt.linkIncludeEvents(clone(places));
  const pts = [];
  for (let lat = -90; lat <= 90; lat += 15) for (let lon = -180; lon <= 180; lon += 15) pts.push([lon, lat]);
  a.forEach((p, i) => { // hörn och kantpunkter, och punkter runt rutans kant (där förfiltret skär)
    const ring = p.boundary.geometry.type === 'Polygon' ? p.boundary.geometry.coordinates[0] : p.boundary.geometry.coordinates[0][0];
    for (let k = 0; k < ring.length; k += Math.max(1, Math.floor(ring.length / 4))) {
      const [lon, lat] = ring[k];
      for (const [dx, dy] of [[0, 0], [0.1, 0], [0, 0.19], [0, -0.2], [-0.5, -0.5]]) pts.push([lon + dx, lat + dy]);
    }
  });
  for (const [lon, lat] of pts) {
    a.forEach((p, i) => {
      if (Math.abs(lat) > 90) return;
      assert.equal(nytt.inPlace(p, lon, lat), gammalt.inPlace(b[i], lon, lat), `${p.id} ${lon},${lat}`);
    });
  }
  for (const [lon, lat] of pts.filter((_, i) => i % 7 === 0)) {
    if (Math.abs(lat) > 90) continue;
    assert.equal(nytt.smallestPlace(a, lon, lat)?.id, gammalt.smallestPlace(b, lon, lat)?.id, `${lon},${lat}`);
    assert.equal(nytt.placeAt(a, lon, lat)?.id, gammalt.placeAt(b, lon, lat)?.id, `${lon},${lat}`);
  }
});

test('platserna på riktig data räknas ut inom rimlig tid (utan långt stopp)', () => {
  const a = nytt.linkIncludeEvents(clone(places));
  const t0 = performance.now();
  let slowest = 0;
  for (const p of a) { const t = performance.now(); nytt.placeEvents(p, events); slowest = Math.max(slowest, performance.now() - t); }
  console.log(`  alla platser: ${Math.round(performance.now() - t0)} ms, längsta plats ${Math.round(slowest)} ms`);
  assert.ok(slowest < 300, `en enskild plats tog ${Math.round(slowest)} ms`);
});

test('warmVisibleEvents (i bitar) ger samma lista som visibleEvents utan bitar', async () => {
  const { warmVisibleEvents, visibleEvents } = await import('../js/focus/place.js').catch(() => ({}));
  if (!warmVisibleEvents) return; // modulen drar in gränssnittet; körs i webbläsarprovet om den inte går att läsa i Node
  const a = nytt.linkIncludeEvents(clone(places)).slice(0, 40), b = gammalt.linkIncludeEvents(clone(places)).slice(0, 40);
  await warmVisibleEvents(a, events, 5, 37);
  a.forEach((p, i) => assert.deepEqual(visibleEvents(p, events).map(e => e.id), gammalt.placeEvents(b[i], events).filter(e => e.review !== 'draft').map(e => e.id), p.id));
});
