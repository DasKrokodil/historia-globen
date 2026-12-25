// Animationen av justinianska pesten 541–544 (#4739, docs/animationer.md, Spridningen): källornas år och ordning, och inga dödstal i rutan
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));

test('Justinianska pesten: platserna har källans år, bågarna går framåt i tiden och ursprunget är ett förslag', () => {
  const m = las('data/moments.json').moments.find(x => x.event === 'justinianska-pesten-541' && x.type === 'animation'), { rows, places, start } = las(m.track);
  const forsta = Number(start.slice(0, 4)), ar = r => new Date(Date.UTC(forsta, r[0], 1)).getUTCFullYear();
  const vid = namn => rows[places.find(p => p.name.en === namn).row];
  for (const [namn, y] of [['Pelusium', 541], ['Alexandria', 541], ['Constantinople', 542], ['Antioch', 542], ['Italy', 543], ['Arles', 543], ['Persia', 543], ['England', 544]]) assert.equal(ar(vid(namn)), y, namn);
  for (const r of rows) if (r[3] >= 0) assert.ok(rows[r[3]][0] < r[0]);
  assert.deepEqual(rows.filter(r => r[5] === 1).length, 2);
  assert.ok(places.filter(p => rows[p.row][5] === 1).every(p => Object.values(p.name).every(n => n.includes('?'))));
  assert.equal(m.tragedy, true);
  // Årtalen och ”omkring 200 år” är de enda talen i stegen: inga dödstal
  for (const s of m.steps) assert.ok((s.text.sv.match(/\d+/g) ?? []).every(n => ['541', '542', '543', '200'].includes(n)), s.text.sv);
});
