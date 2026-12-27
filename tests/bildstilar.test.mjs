// Bildstilar efter tid och plats (data/styles.json, styleFor i js/model.js). #4516: före 500 f.Kr. är grundstilen neutral och
// den egyptiska ramen gäller bara Egypten och Främre Orienten.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { styleFor, region } from '../js/model.js';

const read = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const doc = JSON.parse(read('data/styles.json')), css = read('css/style.css');
const events = JSON.parse(read('data/events.json')).events;
const at = (start, lon, lat) => styleFor({ start, location: { coordinates: [lon, lat] } }, doc);

test('grundstilarna täcker all tid utan lucka eller överlapp', () => {
  const base = doc.styles.filter(s => !s.regions.length).sort((a, b) => a.from - b.from);
  base.slice(1).forEach((s, i) => assert.equal(s.from, base[i].to + 1, `${base[i].id} → ${s.id}`));
});

test('varje ram i styles.json har en regel i css/style.css', () => {
  for (const f of new Set(doc.styles.map(s => s.frame).filter(Boolean))) assert.ok(css.includes(`.frame-${f} {`), f);
});

test('egyptisk ram i Egypten och Mesopotamien, neutral i resten av världen (#4516)', () => {
  assert.equal(at(-2599, 31.1, 30).frame, 'egypten');   // Giza
  assert.equal(at(-1752, 44.4, 32.5).frame, 'egypten'); // Babylon
  assert.equal(at(-1099, 178.8, -17.8).frame, 'forntid'); // Fiji
  assert.equal(at(-1699, 11.3, 58.7).frame, 'forntid');   // Tanum
  assert.equal(at(-1000, 117, 35.6).frame, 'forntid');    // Kina: tuschstil med grundstilens ram
  assert.equal(at(-400, 31.1, 30).frame, 'antik');
});

test('ingen händelse i Oceanien, Amerika eller Europa har egyptisk ram (#4516)', () => {
  const wrong = events.filter(e => e.location && styleFor(e, doc).frame === 'egypten' && !['Afrika', 'Asien'].includes(region(...[e.location.coordinates[1], e.location.coordinates[0]])));
  assert.deepEqual(wrong.map(e => e.id), []);
});
