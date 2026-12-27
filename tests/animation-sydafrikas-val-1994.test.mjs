// Provet för en enskild animation (#4739). De gemensamma proven ligger i animationer.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { vinkel } from '../js/animationer/bana.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const animationer = las('data/moments.json').moments.filter(m => m.type === 'animation');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));

test('Sydafrikas val 1994: källornas dagar utan klockslag, valets siffror i sluttexten, och ingen rörelse', () => {
  const post = animationer.find(m => m.event === 'sydafrikas-forsta-fria-val'), tr = las(post.track), sv = post.steps.map(s => s.text.sv);
  assert.deepEqual(tr.rows.map(r => r.slice(2)), [[1994, 4, 27], [1994, 5, 10]]);
  assert.ok(!tr.columns.includes('minute') && !post.tragedy);
  assert.ok(vinkel(byId[post.event].location.coordinates, [tr.rows[1][1], tr.rows[1][0]]) * 6371 < 1); // Unionsbyggnaderna
  assert.equal(tr.camera.length, 1); // kameran står stilla
  assert.ok(sv[0].includes('27 april') && sv[1].includes('10 maj'));
  for (const t of ['26–29 april', '19,7 miljoner', '87 procent', 'apartheid']) assert.ok(sv.at(-1).includes(t), t);
  assert.ok(post.caption.sv.includes('uppskattat')); // ingen röstlängd fanns
});
