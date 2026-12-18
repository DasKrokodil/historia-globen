// Färden (#2607): stegen i data/moments.json (journeys) är i tidsordning, har alla fem språken och en källa som finns i sources.json;
// texten för knapparna finns på alla språk; tiden formateras i UTC. Stegens fakta kommer ur NASA:s sammanfattning (nasa-apollo11-sp4029).
// node --test tests/farden-2607.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

const read = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const doc = read('data/moments.json');
const journey = doc.journeys.find(j => j.event === 'apollo-11');

test('Apollo 11-färden har fem steg i tidsordning, med alla fem språken', () => {
  assert.ok(journey, 'färden finns');
  assert.deepEqual(journey.stages.map(s => s.at), ['launch', 'orbit', 'landing', 'surface', 'splashdown']);
  const times = journey.stages.map(s => s.utc);
  assert.deepEqual(times, [...times].sort());
  for (const s of journey.stages) for (const f of ['title', 'text']) for (const l of LANGS) assert.ok(s[f][l]?.length > 3, `${s.id}.${f}.${l}`);
  for (const l of LANGS) assert.ok(journey.note[l]?.length > 10, `note.${l}`);
});

test('tiderna stämmer med NASA:s sammanfattning (SP-4029) och månbanans datum följer av flygtiden', () => {
  const at = Object.fromEntries(journey.stages.map(s => [s.id, s.utc]));
  assert.equal(at.uppskjutning, '1969-07-16T13:32:00Z');
  assert.equal(at.landning, '1969-07-20T20:17:00Z');
  assert.equal(at['forsta-steget'], '1969-07-21T02:56:00Z');
  assert.equal(at.hemkomst, '1969-07-24T16:50:00Z');
  // 75 h 49 min 50 s efter 13:32 den 16 juli
  const orbit = new Date(Date.parse(at.uppskjutning) + ((75 * 60 + 49) * 60 + 50) * 1000);
  assert.equal(orbit.toISOString().slice(0, 10), at.manbana);
});

test('källan finns i sources.json och i händelsens egna källor', () => {
  const src = read('data/sources.json'); const ids = new Set((src.sources ?? src).map(s => s.id));
  const ev = read('data/events.json'); const e = (ev.events ?? ev).find(x => x.id === 'apollo-11');
  for (const id of journey.sources) { assert.ok(ids.has(id), id); assert.ok(e.sources.includes(id), `${id} står inte i händelsens sources`); }
  assert.notEqual(journey.review, 'two-sources', 'en källa: högst source-checked');
});

test('texterna i knapparna finns på alla språk', () => {
  for (const l of LANGS) {
    const ui = read(`data/ui/${l}.json`);
    for (const k of ['title', 'schematic', 'alt', 'earth', 'moon', 'prev', 'next', 'play', 'pause', 'stepLabel']) assert.ok(ui[`journey.${k}`]?.length > 2, `${l} journey.${k}`);
  }
});
