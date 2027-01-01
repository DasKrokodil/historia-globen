// Provet för serien om elektrisk gatubelysning (#4881). De gemensamma proven för serier ligger i animationer.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tidForAr } from '../js/animationer/bana.js';
import { edtfSpan } from '../js/model.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const post = las('data/moments.json').moments.find(m => m.event === 'kimberley-far-elektrisk-gatubelysning-1882' && m.scene === 'serie');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));

test('serien om gatubelysningen: minst sex händelser, var och en med en källa utöver Wikipedia', () => {
  assert.ok(post.events.length >= 6);
  for (const id of post.events) assert.ok(byId[id].sources.some(s => !s.startsWith('wp-')), id);
});

test('serien om gatubelysningen: stegen följer platserna, skyltarna hinner läsas och texten säger aldrig vem som var först', () => {
  const tr = las(post.track), tands = post.events.map(id => tidForAr(tr.years, edtfSpan(byId[id])[0]));
  tands.forEach((ms, i) => assert.ok(i === 0 || ms - tands[i - 1] >= 1100, post.events[i]));
  [[0], [1], [2, 3], [4], [5, 6]].forEach((platser, i) => platser.forEach(p => assert.ok(tands[p] >= post.steps[i].at && tands[p] < post.steps[i + 1].at, `steg ${i}`)));
  assert.ok(tr.labels.filter(l => l.keep).length <= 5);
  for (const s of post.steps.map(x => x.text)) { assert.doesNotMatch(s.sv, /först|störst|mest|äldst/i); assert.doesNotMatch(s.en, /first|largest|most|oldest/i); }
  assert.match(post.caption.sv, /urval.*togs i drift/);
});
