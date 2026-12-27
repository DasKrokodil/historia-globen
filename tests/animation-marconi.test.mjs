// Animationen av Marconis radiosignal 1901 (#4739, docs/animationer.md, Signalen): hela signaler, rätt väg och tydligt att mottagningen är omstridd
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { signalVid, vinkel } from '../js/animationer/bana.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));

test('signalVid: tre tecken i följd, hela signaler och tomt före, mellan och efter', () => {
  const play = [1000, 10000], ute = ms => signalVid(play, ms).lagen.filter(u => u !== null);
  assert.deepEqual(ute(999), []);
  const [a, b, c] = signalVid(play, 2500).lagen;
  assert.ok(a > b && b > c && c > 0 && a < 1);
  assert.equal(signalVid(play, signalVid(play).framme).lagen[0], 1);
  assert.deepEqual(ute(10000), []); // den sista signalen är framme före slutet
  for (let ms = 0; ms <= 12000; ms += 10) for (const u of ute(ms)) assert.ok(u >= 0 && u <= 1);
});

test('Marconi 1901: vägen är nära källans 3 500 km, och både stegen och kortet säger att mottagningen är omstridd', () => {
  const m = las('data/moments.json').moments.find(x => x.event === 'marconis-radiosignal-over-atlanten-1901' && x.type === 'animation'), { rows, play, start } = las(m.track);
  const km = vinkel([rows[0][1], rows[0][0]], [rows[1][1], rows[1][0]]) * 6371;
  assert.ok(km > 3300 && km < 3600, `${km} km`);
  assert.equal(start.slice(0, 10), '1901-12-12');
  assert.ok(play[1] <= m.steps.at(-1).at);
  assert.match(m.steps.at(-1).text.sv, /omstritt/);
  assert.equal(las('data/events.json').events.find(e => e.id === m.event).note.kind, 'disagreement');
});
