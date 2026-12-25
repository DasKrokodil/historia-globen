// Provet för serien om fotbollen (#4739). De gemensamma proven för serier ligger i animationer.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tidForAr } from '../js/animationer/bana.js';
import { edtfSpan } from '../js/model.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const post = las('data/moments.json').moments.find(m => m.event === 'forsta-landskampen-i-fotboll' && m.scene === 'serie');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));

test('serien om fotbollen: åren är händelsernas, stegen följer platserna, och definitionen står i texten', () => {
  const tr = las(post.track), ar = Object.fromEntries(tr.labels.map(l => [l.name.en, byId[l.event].start]));
  assert.deepEqual(ar, { Glasgow: 1872, 'Buenos Aires': 1916, Montevideo: 1930, 'Hong Kong': 1956, Khartoum: 1957, Abidjan: 1984, Guangzhou: 1991, Yokohama: 2002, Johannesburg: 2010, Libreville: 2012 });
  // "Tio platser, 140 år" i slutsteget ska gå att räkna fram
  assert.equal(post.events.length, 10);
  assert.equal(ar.Libreville - ar.Glasgow, 140);
  const tands = post.events.map(id => tidForAr(tr.years, edtfSpan(byId[id])[0]));
  tands.forEach((ms, i) => assert.ok(i === 0 || ms - tands[i - 1] >= 1100, post.events[i]));
  [[0], [1, 2], [3, 4], [5, 6], [7, 8], [9]].forEach((platser, i) => platser.forEach(p => assert.ok(tands[p] >= post.steps[i].at && tands[p] < (post.steps[i + 1]?.at ?? post.duration), `steg ${i}`)));
  assert.ok(tr.labels.filter(l => l.keep).length <= 5);
  assert.match(post.caption.sv, /urval/);
  assert.match(post.caption.sv, /inte när spelet kom dit/);
  for (const s of post.steps.map(x => x.text)) { assert.doesNotMatch(s.sv, /först|störst|mest|äldst/i); assert.doesNotMatch(s.en, /first|largest|most|oldest/i); }
});
