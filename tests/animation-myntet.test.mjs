// Provet för serien om mynten (#4739). De gemensamma proven för serier ligger i animationer.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tidForAr } from '../js/animationer/bana.js';
import { edtfSpan } from '../js/model.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const post = las('data/moments.json').moments.find(m => m.event === 'lydiska-mynt' && m.scene === 'serie');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));

test('serien om mynten: spannen är händelsernas och ungefärliga, stegen följer platserna, och osäkerheten står i texten', () => {
  const tr = las(post.track), ar = Object.fromEntries(tr.labels.map(l => [l.name.en, [byId[l.event].start, byId[l.event].end]]));
  assert.deepEqual(ar, { Lydia: [-699, -549], 'Zhou (China)': [-649, -649], India: [-599, -199], Olbia: [-499, -400], 'Qin (China)': [-377, -220], 'The Boii (Bratislava)': [-99, 0], Aksum: [270, 270],
    Damascus: [696, 696], Kilwa: [1100, 1100], Florence: [1252, 1252], 'Kutná Hora': [1300, 1300], Delhi: [1330, 1330], 'Hall, Tyrol': [1486, 1486], 'Mexico City': [1536, 1536] });
  // Ett spann på flera år ska vara märkt som ungefärligt eller osäkert (~ eller ?, som scenen läser): då tonas platsen in och skylten säger cirka
  for (const id of post.events) if (byId[id].end > byId[id].start) assert.match(byId[id].edtf, /[~?]/, id);
  const tands = post.events.map(id => tidForAr(tr.years, edtfSpan(byId[id])[0]));
  tands.forEach((ms, i) => assert.ok(i === 0 || ms - tands[i - 1] >= 1100, post.events[i]));
  [[0], [1, 2], [3, 4], [5, 6], [7, 8], [9, 10, 11], [12, 13]].forEach((platser, i) => platser.forEach(p => assert.ok(tands[p] >= post.steps[i].at && tands[p] < post.steps[i + 1].at, `steg ${i}`)));
  assert.ok(tr.labels.filter(l => l.keep).length <= 5);
  assert.match(post.caption.sv, /osäkra och källorna oense/);
  for (const s of post.steps.map(x => x.text)) { assert.doesNotMatch(s.sv, /först|störst|mest|äldst/i); assert.doesNotMatch(s.en, /first|largest|most|oldest/i); }
});
