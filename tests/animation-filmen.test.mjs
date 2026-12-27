// Provet för serien om filmen (#4739). De gemensamma proven för serier ligger i animationer.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tidForAr } from '../js/animationer/bana.js';
import { edtfSpan } from '../js/model.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const post = las('data/moments.json').moments.find(m => m.event === 'lumiere-forsta-betalda-filmvisning' && m.scene === 'serie');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));

test('serien om filmen: årtalen är källornas, varje skylt hinner läsas, stegen följer platserna och texten rangordnar inte', () => {
  const tr = las(post.track), ar = Object.fromEntries(tr.labels.map(l => [l.name.en, byId[l.event].start]));
  assert.deepEqual(ar, { Paris: 1895, Beijing: 1905, Melbourne: 1906, 'Bombay (Mumbai)': 1913, 'Buenos Aires': 1917, 'Calcutta (Kolkata)': 1955, Ouagadougou: 1969, 'Prizren, Kosovo': 2002, Maputo: 2006 });
  const tands = post.events.map(id => tidForAr(tr.years, edtfSpan(byId[id])[0]));
  tands.forEach((ms, i) => assert.ok(i === 0 || ms - tands[i - 1] >= 1100, post.events[i]));
  // Platserna som ett steg nämner tänds medan steget visas
  [[0], [1, 2], [3, 4], [5, 6], [7, 8]].forEach((platser, i) => platser.forEach(p => assert.ok(tands[p] >= post.steps[i].at && tands[p] < post.steps[i + 1].at, `steg ${i}`)));
  assert.ok(tr.labels.filter(l => l.keep).length <= 5);
  for (const s of post.steps.map(x => x.text)) { assert.doesNotMatch(s.sv, /först|störst|mest/i); assert.doesNotMatch(s.en, /first|largest|most/i); }
});
