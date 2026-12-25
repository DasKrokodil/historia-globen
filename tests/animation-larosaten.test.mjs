// Serien om högre lärosäten (#4739): årtalen är källornas, stegen följer platserna och texten rangordnar inte.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tidForAr } from '../js/animationer/bana.js';
import { edtfSpan } from '../js/model.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));
const m = las('data/moments.json').moments.find(x => x.event === 'san-marcos-universitet-1551' && x.scene === 'serie'), tr = las(m.track);
const nar = id => tidForAr(tr.years, edtfSpan(byId[id])[0]); // samma tid som scenen, alltså datumet när det är känt

test('serien om lärosäten: varje årtal är det som källan i track.notes anger', () => {
  const ar = Object.fromEntries(m.events.map(id => [tr.labels.find(l => l.event === id).name.en, byId[id].start]));
  assert.deepEqual(ar, { Fez: 857, Changsha: 976, Baghdad: 1065, Padua: 1222, Prague: 1348, Uppsala: 1477, Lima: 1551, Manila: 1611, 'Harvard, USA': 1636, Freetown: 1827, 'Cape Town': 1829, Calcutta: 1857, Beirut: 1866, Christchurch: 1873, Cairo: 1908, Dhaka: 1921, Nsukka: 1960 });
  assert.equal(byId['al-qarawiyyin-grundas'].end, 877);
});

test('serien om lärosäten: varje plats får minst 1,1 sekund, och stegen byts när platserna de nämner tänds', () => {
  const t = m.events.map(nar);
  assert.ok(t.every(x => x + 2600 < m.duration)); // alla tänds, och slutbilden hinner visas (Infinity om klockan stannar före datumet)
  for (let i = 1; i < t.length; i++) assert.ok(t[i] - t[i - 1] >= 1100, m.events[i]);
  for (const [steg, id] of [[1, 'nizamiyya-i-bagdad'], [2, 'san-marcos-universitet-1551'], [3, 'fourah-bay-college-grundas'], [4, 'egyptiska-universitetet-1908']]) assert.ok(Math.abs(nar(id) - m.steps[steg].at) <= 100, id);
});

test('serien om lärosäten: texten säger att det är ett urval och en definitionsfråga, och rangordnar aldrig', () => {
  assert.match(m.caption.sv, /urval.*definitionsfråga.*Nalanda.*877.*1067.*Nsukka.*1955.*1960/);
  for (const s of [m.caption, ...m.steps.map(x => x.text)]) {
    assert.doesNotMatch(s.sv, /äldst|störst|främst|\bförst/i);
    assert.doesNotMatch(s.en, /oldest|largest|leading|\bfirst\b/i);
  }
  assert.ok(tr.labels.filter(l => l.keep).length <= 5);
});
