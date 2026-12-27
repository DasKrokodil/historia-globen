// Animationen av digerdöden 1346–1353 (#4739, docs/animationer.md): platserna har källans månad eller år, och bågarna går framåt i tiden
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tidForTimme, timmeVid } from '../js/animationer/bana.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const animationer = las('data/moments.json').moments.filter(m => m.type === 'animation');

test('Digerdöden: varje plats har källans månad eller år, stegen följer dem, och bågarna går framåt i tiden', () => {
  const m = animationer.find(x => x.event === 'digerdoden'), { rows, places, columns, start } = las(m.track);
  assert.deepEqual(columns, ['month', 'lat', 'lon', 'from', 'precision', 'proposed']);
  const namn = Object.fromEntries(places.map(p => [p.name.sv, rows[p.row]])), manad = r => new Date(Date.UTC(Number(start.slice(0, 4)), Math.floor(r[0]), 1)).toISOString().slice(0, r[4] === 10 ? 7 : 4);
  assert.deepEqual(['Kaffa', 'Konstantinopel', 'Sicilien', 'England', 'Kairo', 'Bergen', 'Stockholm', 'Moskva'].map(n => manad(namn[n])), ['1346', '1347', '1347-10', '1348-06', '1348-09', '1349', '1350', '1353']);
  for (const r of rows) {
    assert.ok(r[3] === -1 || (r[3] >= 0 && rows[r[3]][0] < r[0] && !rows[r[3]][5]), `${r}: smittan kan inte komma från en plats som inte är nådd`);
    assert.ok(r[4] === 9 || r[4] === 10);
    assert.ok(tidForTimme(m.steps, r[0], 'month') <= m.duration);
  }
  assert.deepEqual(rows.filter(r => r[5]).map(r => r[3]), [-1, -1]); // de föreslagna ursprungen har ingen båge
  assert.ok(rows.filter(r => r[5]).every(r => !rows.some(q => q[3] === rows.indexOf(r)))); // och ingen båge utgår från dem
  assert.equal(timmeVid(m.steps, m.duration, 'month'), Math.max(...rows.map(r => r[0])));
  for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(!m.steps.some(s => /procent|percent|Prozent|por ciento|pour cent|miljon|million/i.test(s.text[l]))); // inga dödstal i rutan
  for (const [l, ord] of Object.entries({ sv: 'tragedi', en: 'tragedy', de: 'Tragödie', es: 'tragedia', fr: 'tragédie' })) assert.ok(m.steps.at(-1).text[l].includes(ord), l);
});
