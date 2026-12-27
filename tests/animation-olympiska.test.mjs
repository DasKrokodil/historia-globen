// Provet för serien om de olympiska spelen (#4739). De gemensamma proven för serier ligger i animationer.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tidForAr } from '../js/animationer/bana.js';
import { edtfSpan } from '../js/model.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const post = las('data/moments.json').moments.find(m => m.event === 'olympiska-spelen' && m.scene === 'serie');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));

test('serien om de olympiska spelen: åren är händelsernas, stegen följer platserna, och osäkerheten står i texten', () => {
  const tr = las(post.track), ar = Object.fromEntries(tr.labels.map(l => [l.name.en, byId[l.event].start]));
  assert.deepEqual(ar, { Olympia: -775, Athens: 1896, Antwerp: 1920, Chamonix: 1924, Melbourne: 1956, Tokyo: 1964, 'Mexico City': 1968, Moscow: 1980, Sydney: 2000, Beijing: 2008, 'Rio de Janeiro': 2016 });
  assert.equal(post.events.length, 11); // "Elva platser" i slutsteget
  // "över femtonhundra år" mellan Olympia och Aten, på två sekunder
  assert.ok(ar.Athens - byId['olympiska-spelen'].end > 1500);
  assert.ok(Math.abs(tidForAr(tr.years, 1896.26) - tidForAr(tr.years, 393) - 2000) <= 300);
  assert.match(byId['olympiska-spelen'].edtf, /~/); // skylten säger cirka
  const tands = post.events.map(id => tidForAr(tr.years, edtfSpan(byId[id])[0]));
  tands.forEach((ms, i) => assert.ok(i === 0 || ms - tands[i - 1] >= 1100, post.events[i]));
  [[0], [1, 2], [3], [4, 5], [6, 7], [8, 9], [10]].forEach((platser, i) => platser.forEach(p => assert.ok(tands[p] >= post.steps[i].at && tands[p] < (post.steps[i + 1]?.at ?? post.duration), `steg ${i}`)));
  assert.ok(tr.labels.filter(l => l.keep).length <= 5);
  assert.match(post.caption.sv, /urval/);
  assert.match(post.caption.sv, /776 f\.Kr\. är traditionens årtal/);
  for (const s of post.steps.map(x => x.text)) { assert.doesNotMatch(s.sv, /först|störst|mest|äldst/i); assert.doesNotMatch(s.en, /first|largest|most|oldest/i); }
});
