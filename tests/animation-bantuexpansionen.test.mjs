// Provet för en enskild animation (#4739). De gemensamma proven ligger i animationer.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const animationer = las('data/moments.json').moments.filter(m => m.type === 'animation');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));

test('Bantuexpansionen: ungefärliga områden med spann ur källorna, märkta som tolkning, utan vägar', () => {
  const m = animationer.find(a => a.event === 'bantuexpansionen'), tr = las(m.track), bp = y => 1950 - y;
  assert.equal(m.scene, 'omraden');
  assert.deepEqual(tr.rows[0].slice(3), [bp(5770), bp(4640)]); // Koile m.fl. 2022: 1950 − BP, som i data/spridning.json
  assert.deepEqual(tr.rows[1].slice(3), [bp(4370), bp(3590)]);
  assert.deepEqual(tr.rows[0].slice(0, 2).toReversed(), byId[m.event].location.coordinates);
  assert.ok(tr.rows.every(([, , km, fran, till]) => km > 0 && fran < till && fran > tr.years[0][1] && till <= tr.years.at(-1)[1]));
  for (const s of [m.steps[0].text, m.caption]) for (const [l, ord] of Object.entries({ sv: 'tolkning', en: 'interpretation', de: 'Deutung', es: 'interpretación', fr: 'interprétation' })) assert.ok(s[l].includes(ord), l);
  assert.ok(m.caption.sv.includes('inga gränser') && m.caption.sv.includes('oense'));
});
