// Provet för en enskild animation (#4739). De gemensamma proven ligger i animationer.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { vinkel, ruttLangd } from '../js/animationer/bana.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const animationer = las('data/moments.json').moments.filter(m => m.type === 'animation');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));

test('Saltmarschen 1930: dagarna ur Gandhi Heritage Portal, vägen är aldrig längre än de gångna dagsetapperna, och stegen följer datumen', () => {
  const post = animationer.find(m => m.event === 'saltmarschen'), { rows, start, frame, places } = las(post.track);
  const datum = timme => new Date(Date.parse(start) + (timme + 5.5) * 3600e3).toISOString().slice(5, 16); // indisk tid
  assert.equal(datum(rows[0][1]), '03-12T06:30');
  // Rastplatsen och dagen då gruppen var framme, och portalens miles från Sabarmati dit (bara de dagar som slutar vid en rad)
  const framme = [[1, '03-12', 13], [3, '03-13', 22], [4, '03-14', 32], [5, '03-15', 47], [7, '03-16', 62], [10, '03-18', 73], [11, '03-21', 107], [13, '03-22', 119], [14, '03-23', 131], [18, '03-26', 154], [20, '03-30', 196], [22, '04-01', 207], [23, '04-02', 219], [24, '04-03', 232], [26, '04-04', 251], [27, '04-05', 255]];
  for (const [i, dag, miles] of framme) {
    assert.equal(datum(rows[i][1]).slice(0, 5), dag, `rad ${i}`);
    const km = ruttLangd(rows.slice(0, i + 1)) * 6371;
    assert.ok(km <= miles * 1.609344 && km > miles * 0.7, `rad ${i}: ${km} km mot ${miles} miles`);
  }
  for (const i of [8, 15, 21]) assert.deepEqual(rows[i].slice(2), rows[i - 1].slice(2)); // vilodagarna 17, 24 och 31 mars
  for (const [, , lat, lon] of rows) assert.ok(lon > frame[0] && lat > frame[1] && lon < frame[2] && lat < frame[3]);
  assert.ok(vinkel(byId.saltmarschen.location.coordinates, [rows.at(-1)[3], rows.at(-1)[2]]) * 6371 < 1);
  assert.equal(datum(post.steps.at(-1).hour), '04-06T06:30');
  for (const [steg, plats] of [[2, 1], [3, 2], [4, 3]]) assert.equal(post.steps[steg].hour, rows[places[plats].row][1]);
});
