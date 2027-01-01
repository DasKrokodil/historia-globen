// Serien om tryckkonsten (#4739). Egen fil, så att grenar med nya animationer inte krockar.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tidForAr, arVid } from '../js/animationer/bana.js';
import { edtfSpan } from '../js/model.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const m = las('data/moments.json').moments.find(x => x.event === 'diamantsutran-trycks' && x.scene === 'serie');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));
const tr = las(m.track);
const nar = id => tidForAr(tr.years, edtfSpan(byId[id])[0]); // som i serie.js: en händelse med dag tänds en bit in i året

test('tryckkonsten: femton platser med händelsernas år, minst 1,1 s isär och inom kartans ram', () => {
  assert.deepEqual(m.events.map(id => byId[id].start), [868, 1377, 1450, 1494, 1539, 1556, 1557, 1577, 1590, 1593, 1638, 1663, 1714, 1729, 1837]);
  const tider = m.events.map(nar);
  for (let i = 1; i < tider.length; i++) assert.ok(tider[i] - tider[i - 1] >= 1100, m.events[i]);
  const [vast, syd, ost, nord] = tr.frame;
  for (const id of m.events) { const [lo, la] = byId[id].location.coordinates; assert.ok(lo > vast && lo < ost && la > syd && la < nord, id); }
});

test('tryckkonsten: även Teheran (1 maj 1837) tänds, slutbilden hinner visas och klockan stannar på 1837', () => {
  assert.ok(Math.max(...m.events.map(nar)) + 2600 <= m.duration);
  assert.equal(Math.floor(arVid(tr.years, m.duration)), 1837);
});

test('tryckkonsten: varje steg börjar inom 0,2 s från att platsen det handlar om tänds, och högst fem skyltar står kvar', () => {
  const ids = ['jikji', 'cetinje-oktoih-trycks-1494', 'tryckpressen-i-safed-1577', 'armeniska-tryckpressen-i-new-julfa', 'tamilska-nya-testamentet-tranquebar-1714', 'kaghaz-e-akhbar-forsta-tidningen-i-iran-1837'];
  m.steps.slice(1).forEach((s, i) => assert.ok(Math.abs(s.at - nar(ids[i])) <= 200, ids[i]));
  assert.ok(tr.labels.filter(l => l.keep).length <= 5);
});

test('tryckkonsten: texten rangordnar inte och säger att det är ett urval, vad fyndplatsen är och att Mainz anges omkring 1450', () => {
  for (const t of [m.caption, ...m.steps.map(s => s.text)]) { assert.doesNotMatch(t.sv, /först|störst|äldst|mest/i); assert.doesNotMatch(t.en, /\bfirst\b|largest|oldest|\bmost\b/i); }
  assert.match(m.caption.sv, /urval/); assert.match(m.caption.sv, /fyndplatsen/); assert.match(m.caption.sv, /Mainz anges omkring 1450/);
  assert.match(m.caption.sv, /I Afrika visas bara Kairo/); assert.match(m.caption.sv, /Fez/); assert.match(m.steps.at(-1).text.sv, /Femton platser är ett urval/);
});
