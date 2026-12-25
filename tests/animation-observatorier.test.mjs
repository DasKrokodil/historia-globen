// Serien om observatorier (#4739): årtalen är källornas, stegen följer platserna och undantagen från definitionen står i texten.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tidForAr } from '../js/animationer/bana.js';
import { edtfSpan } from '../js/model.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));
const m = las('data/moments.json').moments.find(x => x.event === 'ulugh-begs-observatorium' && x.scene === 'serie'), tr = las(m.track);
const nar = id => tidForAr(tr.years, edtfSpan(byId[id])[0]); // samma tid som scenen, alltså datumet när det är känt

test('serien om observatorier: varje årtal är det som källan i track.notes anger', () => {
  const ar = Object.fromEntries(m.events.map(id => [tr.labels.find(l => l.event === id).name.en, byId[id].start]));
  assert.deepEqual(ar, { 'Maragheh, Iran': 1259, 'Gaocheng, China': 1276, Samarkand: 1420, Copenhagen: 1642, Jaipur: 1728, 'Cape Town': 1820, Sydney: 1858, 'Córdoba': 1871, Kodaikanal: 1899, Namibia: 2002 });
  assert.equal(byId['jantar-mantar-jaipur'].end, 1734);
});

test('serien om observatorier: varje plats får minst 1,1 sekund, och stegen byts när platserna de nämner tänds', () => {
  const t = m.events.map(nar);
  assert.ok(t.every(x => x + 2600 < m.duration)); // alla tänds, och slutbilden hinner visas (Infinity om klockan stannar före datumet)
  for (let i = 1; i < t.length; i++) assert.ok(t[i] - t[i - 1] >= 1100, m.events[i]);
  for (const [steg, id] of [[1, 'rundetarn-star-klart'], [2, 'kapobservatoriet-grundas-1820'], [3, 'hess-teleskopen-namibia-2002']]) assert.ok(Math.abs(nar(id) - m.steps[steg].at) <= 100, id);
});

test('serien om observatorier: texten säger att det är ett urval, vad året betyder och var källorna skiljer sig, och rangordnar aldrig', () => {
  assert.match(m.caption.sv, /urval.*grundades eller började byggas.*Köpenhamn, Sydney, Kodaikanal och Namibia.*1276 eller 1279.*1420 eller 1428.*1728.*1734/);
  for (const s of [m.caption, ...m.steps.map(x => x.text)]) {
    assert.doesNotMatch(s.sv, /äldst|störst|främst|\bförst/i);
    assert.doesNotMatch(s.en, /oldest|largest|leading|\bfirst\b/i);
  }
  assert.ok(tr.labels.filter(l => l.keep).length <= 5);
});
