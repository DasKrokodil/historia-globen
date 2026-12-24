// Provet för en enskild animation (#4739). De gemensamma proven ligger i animationer.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { klockslag } from '../js/animationer/bana.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const animationer = las('data/moments.json').moments.filter(m => m.type === 'animation');

test('Berlinmurens fall 1989: ungefärliga klockslag, platserna på rätt sida om muren, och källorna som skiljer sig redovisas', () => {
  const post = animationer.find(m => m.event === 'berlinmurens-fall'), tr = las(post.track), sv = post.steps.map(s => s.text.sv);
  assert.deepEqual(tr.rows.map(r => [...r.slice(2, 5), klockslag(r[5])]), [[1989, 11, 9, '19:00'], [1989, 11, 9, '23:30']]);
  assert.equal(tr.approx, true);
  assert.deepEqual(tr.line[0], tr.line.at(-1)); // muren går runt hela Västberlin
  const inne = ([lat, lon]) => tr.line.reduce((n, [y, x], i) => { const [v, u] = tr.line.at(i - 1); return (y > lat) !== (v > lat) && lon < (u - x) * (lat - y) / (v - y) + x ? !n : n; }, false);
  assert.ok(tr.rows.every(r => !inne(r))); // presskonferensen och vakterna fanns i Östberlin
  assert.deepEqual(tr.areas.map(a => inne(a.at)), [true, false]); // Västberlin, Östberlin
  const [v, s, o, n] = tr.frame;
  for (const [lat, lon] of [...tr.rows, ...tr.areas.map(a => a.at)]) assert.ok(lat > s && lat < n && lon > v && lon < o);
  assert.ok(sv[1].includes('23.30') && sv.at(-1).includes('28 år'));
  for (const t of ['18.50', '18.57', '22.30', '23.30']) assert.ok(post.caption.sv.includes(t), t);
});
