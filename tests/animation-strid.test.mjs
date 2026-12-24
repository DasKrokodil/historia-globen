// Slagen (js/animationer/strid.js, #4739): egna prov, bredvid tests/animationer.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { truppVid, skottVid } from '../js/animationer/bana.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const animationer = las('data/moments.json').moments.filter(m => m.type === 'animation');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));

test('slagen: trupperna håller sig i skissen, raderna är i ordning, och ingen siffra eller plats står i scenens kod', () => {
  const slag = animationer.filter(m => m.scene === 'strid');
  assert.ok(slag.length);
  for (const m of slag) {
    const { rows, units, frame: [v, s, o, n], times, era, sides, columns } = las(m.track), namn = m.event;
    assert.deepEqual(columns, ['unit', 'action', 'from', 'to', 'x', 'y', 'facing']);
    assert.equal(m.tragedy, true, namn); // knappen heter Visa tid och plats, som vid katastroferna
    assert.ok(era && sides.length === 2 && times[0].at === 0, namn);
    assert.deepEqual(new Set(units.map(u => u.side)), new Set([0, 1]), namn);
    for (const [unit, action, from, to, x, y, facing] of rows) {
      assert.ok(units[unit] && [0, 1, 2, 3].includes(action) && from < to && to <= m.duration && facing >= 0 && facing <= 360, `${namn}: ${[unit, action, from, to]}`);
      if (action !== 1) assert.ok(x >= v && x <= o && y >= s && y <= n, `${namn}: ${unit} går utanför skissen`);
    }
    units.forEach((u, i) => {
      if (u.show) for (const r of rows.filter(q => q[0] === i)) assert.ok(u.show[0] <= r[2] && u.show[1] >= r[3], `${namn}: trupp ${i} rör sig när den inte syns`);
      const flytt = rows.filter(r => r[0] === i && r[1] !== 1);
      flytt.forEach((r, k) => assert.ok(!k || r[2] >= flytt[k - 1][3], `${namn}: trupp ${i} gör två saker samtidigt`));
    });
    for (const text of Object.values(m.caption)) assert.match(text, /[Ss]chemati|[Ee]squem|[Ss]chémati/, namn);
  }
  const kod = fs.readFileSync(new URL('../js/animationer/strid.js', import.meta.url), 'utf8').replace(/#\d+/g, '');
  for (const m of slag) assert.ok(!kod.includes(String(byId[m.event].start)) && !kod.includes(byId[m.event].title.sv.split(' ').at(-1)), m.event);
});

test('slagens räkning: en trupp går, viker och glesnar, och skotten hinner fram före radens slut', () => {
  const rader = [[0, 0, 1000, 2000, 10, 0, 90], [0, 1, 2000, 4000, 20, 0, 90], [0, 2, 4000, 5000, 0, 0, 270]], start = { at: [0, 0], facing: 90 };
  assert.deepEqual(truppVid(rader, 0, start, 0), { x: 0, y: 0, riktning: 90, los: 0 });
  assert.deepEqual(truppVid(rader, 0, start, 3000), { x: 10, y: 0, riktning: 90, los: 0 });
  const slut = truppVid(rader, 0, start, 9000);
  assert.deepEqual([slut.x, slut.los, Math.abs(slut.riktning)], [0, 1, 90]); // 270 och -90 är samma håll
  assert.deepEqual(truppVid(rader, 1, start, 9000), { x: 0, y: 0, riktning: 90, los: 0 });
  assert.equal(skottVid(2000, 4000, 1999, 9, 850, 750).length, 0);
  assert.ok(skottVid(2000, 4000, 2500, 9, 850, 750).length > 0);
  assert.equal(skottVid(2000, 4000, 4000, 9, 850, 750).length, 0);
});
