// Slagen i tidsålderns stil (js/animationer/slagfalt.js, #4925): egna prov, bredvid tests/animationer.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { STILNAMN } from '../js/animationer/tidsstil.js';
import { FIGURER, truppform } from '../js/figurer-trupper.js';
import { truppVid, skottVid } from '../js/animationer/bana.js';

const text = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), las = f => JSON.parse(text(f));
const slag = las('data/moments.json').moments.filter(m => m.scene === 'slagfalt');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));
const schema = las('schemas/animation-track.schema.json').properties;

test('slagen i tidsålderns stil: raderna är i ordning, båda sidor finns och trupperna slutar inte på någon annans plats', () => {
  assert.ok(slag.length);
  for (const m of slag) {
    const { rows, units, times, sides, columns, frame: [v, s, o, n] } = las(m.track), namn = m.event;
    assert.deepEqual(columns, ['unit', 'action', 'from', 'to', 'x', 'y', 'facing']);
    assert.equal(m.tragedy, true, namn); // knappen heter Visa tid och plats
    assert.ok(sides.length === 2 && times[0].at === 0 && times.at(-1).at < m.duration, namn);
    assert.deepEqual(new Set(units.map(u => u.side)), new Set([0, 1]), namn);
    for (const [unit, action, from, to, , , facing] of rows) assert.ok(units[unit] && [0, 1, 2, 3].includes(action) && from < to && to <= m.duration && facing >= 0 && facing <= 360, `${namn}: ${[unit, action, from, to]}`);
    units.forEach((u, i) => {
      const flytt = rows.filter(r => r[0] === i && r[1] !== 1);
      flytt.forEach((r, k) => assert.ok(!k || r[2] >= flytt[k - 1][3], `${namn}: trupp ${i} gör två saker samtidigt vid ${r[2]}`));
    });
    const slut = units.map((u, i) => truppVid(rows, i, u, m.duration)), inne = p => p.x > v && p.x < o && p.y > s && p.y < n;
    slut.forEach((p, i) => slut.slice(i + 1).forEach((q, k) => assert.ok(!inne(p) || Math.hypot(p.x - q.x, p.y - q.y) > 2, `${namn}: trupp ${i} och ${i + 1 + k} slutar på samma plats`)));
  }
});

test('slagens texter: varje steg hinner läsas, och bilden säger att den är schematisk och utan verklig förlaga eller skala', () => {
  for (const m of slag) {
    m.steps.forEach((s, i) => {
      const langst = Math.max(...Object.values(s.text).map(t => t.length)), tid = (m.steps[i + 1]?.at ?? m.duration) - s.at;
      assert.ok(tid >= 1000 + langst / 17 * 1000, `${m.event}, steg ${i + 1}: ${langst} tecken på ${tid} ms`);
    });
    for (const t of Object.values(m.caption)) assert.match(t, /[Ss]chemati|[Ee]squem|[Ss]chémati/, m.event);
  }
});

test('slagens stilar och figurer: schemat och koden har samma namn, och koden nämner inget slag', () => {
  assert.deepEqual([...schema.style.enum].sort(), [...STILNAMN].sort());
  assert.deepEqual([...schema.units.items.properties.figure.enum].sort(), Object.keys(FIGURER).sort());
  for (const f of ['js/animationer/slagfalt.js', 'js/animationer/tidsstil.js']) {
    const kod = text(f).replace(/#\d+/g, '');
    for (const m of slag) assert.ok(!new RegExp(`(?<!\\p{L})${byId[m.event].title.sv.split(' ').at(-1).replace(/[()]/g, '')}(?!\\p{L})`, 'u').test(kod), `${f}: ${m.event}`);
  }
});

test('slagens figurer: varje figur står på marken eller flyter, och är lätt nog att visas i hundratal', () => {
  for (const [namn, F] of Object.entries(FIGURER)) {
    const g = truppform(namn, '#a05040', F.flyter || (F.hojd > 9 && !F.rider && !F.grov) ? 0.024 : 0.034); g.computeBoundingBox();
    const { min, max } = g.boundingBox;
    assert.ok(F.flyter ? min.y < 0.03 && min.y > -0.1 : Math.abs(min.y) < 0.05, `${namn}: lägsta punkt ${min.y}`);
    assert.ok(Math.abs(max.y / F.matt - 1) < 0.6, `${namn}: höjd ${max.y}, matt ${F.matt}`);
    assert.ok(g.attributes.position.count < 40000, `${namn}: ${g.attributes.position.count} punkter`);
  }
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
