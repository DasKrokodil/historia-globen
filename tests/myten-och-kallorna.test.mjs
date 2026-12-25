// Provläget Myten och källorna (#4977): figurerna i datan finns och är beskrivna, och samlingen står i tidsordning.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { MYTFIGURER, byggFigur } from '../js/myt-figurer.js';
import { ordnade, MYT_MAX } from '../js/myten-och-kallorna.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const poster = las('data/missuppfattningar.json').misconceptions, med = poster.filter(m => m.compare);
const SPRAK = ['sv', 'en', 'de', 'es', 'fr'];

test('varje figur i datan finns i koden och i schemat, och är beskriven på fem språk', () => {
  const sida = las('schemas/missuppfattning.schema.json').properties.misconceptions.items.properties.compare.properties;
  for (const s of ['myth', 'sources']) assert.deepEqual([...sida[s].properties.figure.enum].sort(), Object.keys(MYTFIGURER).sort());
  assert.ok(med.length >= 3);
  for (const m of med) for (const s of ['myth', 'sources']) {
    assert.ok(MYTFIGURER[m.compare[s].figure], `${m.id}: ${s}`);
    for (const l of SPRAK) { assert.ok(m.compare[s].alt[l], `${m.id}: ${l}`); if (m.compare[s].caption) assert.ok(m.compare[s].caption[l], `${m.id}: ${l}`); }
  }
});

test('en jämförelse har alltid ett sant påstående som rubrik, och källsidan syns alltid', () => {
  for (const m of med) for (const l of SPRAK) assert.ok(m.trueClaim?.[l], `${m.id}: ${l}`);
  assert.ok(MYT_MAX < 0.9);
});

test('figurerna byggs och får något att visa', async () => {
  for (const namn of Object.keys(MYTFIGURER)) assert.ok((await byggFigur(namn)).children.length, namn);
});

test('samlingen ordnas efter händelsens år, annars postens eget', () => {
  const byId = { a: { start: 1500 }, b: { start: -300 } };
  assert.deepEqual(ordnade([{ id: 1, events: ['a'] }, { id: 2, year: 700 }, { id: 3, events: ['b'] }], byId).map(m => m.id), [3, 2, 1]);
});
