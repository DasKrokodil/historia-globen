// Serien om vaccin (#4739): årtalen är källornas, stegen följer platserna och undantagen från definitionen står i texten.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tidForAr } from '../js/animationer/bana.js';
import { edtfSpan } from '../js/model.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));
const m = las('data/moments.json').moments.find(x => x.event === 'haffkines-pestvaccin-1897' && x.scene === 'serie'), tr = las(m.track);
const nar = id => tidForAr(tr.years, edtfSpan(byId[id])[0]); // samma tid som scenen, alltså datumet när det är känt

test('serien om vaccin: varje årtal är det som källan i track.notes anger', () => {
  const ar = Object.fromEntries(m.events.map(id => [tr.labels.find(l => l.event === id).name.en, byId[id].start]));
  assert.deepEqual(ar, { 'Berkeley, England': 1796, 'Paris, rabies': 1885, 'Paris, cholera': 1892, Bombay: 1897, Pittsburgh: 1952, 'Léopoldville': 1958, Tashkent: 1959, Matlab: 1985, Cuba: 1987, 'Bogotá': 1988, 'Manhiça': 2003, Conakry: 2015 });
  assert.deepEqual(['salks-poliovaccin-provas-pa-barn-i-pittsburgh', 'koprowskis-poliovaccin-i-leopoldville-1958', 'kubas-vaccin-mot-meningokocker-b', 'malariavaccinet-rtss-provas-i-manhica-2003'].map(id => byId[id].end), [1954, 1960, 1989, 2004]); // spannen som bildtexten nämner
});

test('serien om vaccin: varje plats får minst 1,1 sekund, och stegen byts när platserna de nämner tänds', () => {
  const t = m.events.map(nar);
  assert.ok(t.every(x => x + 2600 < m.duration)); // alla tänds, och slutbilden hinner visas (Infinity om klockan stannar före datumet)
  for (let i = 1; i < t.length; i++) assert.ok(t[i] - t[i - 1] >= 1100, m.events[i]);
  for (const [steg, id] of [[1, 'pasteurs-vaccin-mot-rabies'], [2, 'haffkines-pestvaccin-1897'], [3, 'salks-poliovaccin-provas-pa-barn-i-pittsburgh'], [4, 'koleravaccin-provas-i-matlab-1985'], [5, 'malariavaccinet-rtss-provas-i-manhica-2003']]) assert.ok(Math.abs(nar(id) - m.steps[steg].at) <= 100, id);
});

test('serien om vaccin: texten säger att det är ett urval, vad året betyder, att variolation är äldre och hur malariavaccinet gick', () => {
  assert.match(m.caption.sv, /urval.*Bogotá.*publicerades.*1987–1989.*Havanna.*variolation.*Källorna skiljer sig.*WHO.*Institut Pasteur.*Malariavaccinet.*svagt.*Afrika eller Asien/);
  for (const s of [m.caption, ...m.steps.map(x => x.text)]) {
    assert.doesNotMatch(s.sv, /äldst|störst|främst|\bförst/i);
    assert.doesNotMatch(s.en, /oldest|largest|leading|\bfirst\b/i);
  }
  assert.ok(tr.labels.filter(l => l.keep).length <= 5);
});
