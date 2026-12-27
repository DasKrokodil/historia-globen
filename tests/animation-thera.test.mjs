// Animationen av utbrottet på Thera (#4739): fynden, avstånden och osäkerheten följer källorna.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { dagVid, vinkel } from '../js/animationer/bana.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const animationer = las('data/moments.json').moments.filter(m => m.type === 'animation');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));

test('Thera: platserna är Karstens tabell, avstånden stämmer och texten säger att både året och ankomsten är okända', () => {
  const post = animationer.find(m => m.event === 'vulkanutbrottet-pa-thera'), tr = las(post.track), [vulkan, ...fynd] = tr.rows;
  assert.ok(!tr.hours && !tr.start); // ingen källa säger när askan kom fram
  assert.deepEqual([vulkan[1], vulkan[0]], byId[post.event].location.coordinates);
  assert.equal(fynd.length, 15);
  assert.ok(fynd.every((r, i) => r[2] === r[3] && (!i || r[2] >= fynd[i - 1][2])) && fynd.at(-1)[2] === tr.distance);
  for (const r of fynd) assert.ok(Math.abs(vinkel([vulkan[1], vulkan[0]], [r[1], r[0]]) * 6371 - r[2]) <= 6, String(r)); // avrundade till tiotal km
  assert.match(post.caption.sv, /efter avståndet, inte tiden.*15 platser.*1680 och 1500 f\.Kr\..*1550–1480 f\.Kr\./); // samma spann som i händelsens note
  const platser = tr.rows.map(r => ({ at: [r[1], r[0]], dag: r[2] })), tat = (lat, lon) => dagVid(platser, [lon, lat], ...tr.reach).tat;
  for (const [namn, lat, lon] of [['Nildeltat', 31.5, 32], ['Cypern', 35, 33.3], ['Libyen', 32.8, 22.5], ['Sofia', 42.7, 23.3]]) assert.ok(tat(lat, lon) < 0.05, `${namn} ${tat(lat, lon)}`); // slöjan ritas inte där vi saknar fynd
  assert.ok(post.tragedy && post.steps.at(-1).text.sv.includes('tragedi'));
});
