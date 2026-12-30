// Klusterbrickor som skulle ligga över varandra skjuts isär, och en etikett bredare än skärmen får maxbredd (#5279).
import test from 'node:test';
import assert from 'node:assert/strict';
import { separateClusters, placeLabels } from '../js/ui/clusters.js';

const kl = (x, y, n) => ({ x, y, members: Array.from({ length: n }, () => ({})) });
const skar = (a, b) => {
  const w = c => Math.max(28, 20 + 7 * String(c.members.length).length);
  return (w(a) + w(b)) / 2 - Math.abs(b.x - a.x) > 0 && 28 - Math.abs(b.y - a.y) > 0;
};

test('separateClusters: två tvåsiffriga brickor 30 px isär (34 px breda) skjuts isär', () => {
  const [a, b] = separateClusters([kl(100, 100, 15), kl(130, 100, 16)]);
  assert.ok(!skar(a, b), `${a.x} och ${b.x} skär fortfarande`);
  assert.ok(Math.abs(a.x - 100) <= 6 && Math.abs(b.x - 130) <= 6, 'flyttas bara några pixlar');
});

test('separateClusters: brickor på samma plats (en flyttad under en figur) hamnar bredvid eller ovanför varandra', () => {
  const cs = separateClusters([kl(50, 80, 2), kl(50, 80, 3), kl(55, 85, 27)]);
  for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) assert.ok(!skar(cs[i], cs[j]), `${i} och ${j} skär`);
});

test('separateClusters: brickor som redan ligger fritt rörs inte', () => {
  const cs = [kl(10, 10, 3), kl(80, 10, 4), kl(10, 80, 2)];
  const fore = JSON.stringify(cs.map(c => [c.x, c.y]));
  separateClusters(cs);
  assert.equal(JSON.stringify(cs.map(c => [c.x, c.y])), fore);
});

test('placeLabels: en etikett bredare än skärmen väljer den korta, och om även den är för bred får den maxbredd (maxW) och ligger inom skärmen', () => {
  const e = { id: 'a' }, p = { x: 200, y: 300, facing: 1 };
  const lang = 'De dödas dag i Mexiko uppmärksammas av Unesco · om 3 år (2003)', kort = 'De dödas dag i Mexiko uppmärksammas av Unesco';
  const ut = placeLabels([{ e, p }], { W: 400, H: 800, hoverId: null, markers: [], badges: [], text: () => lang, shortText: () => kort, pxOf: () => 18 });
  assert.equal(ut.length, 1);
  assert.equal(ut[0].text, kort, 'den korta etiketten ryms');
  assert.equal(ut[0].maxW, undefined);
  const ut2 = placeLabels([{ e, p }], { W: 300, H: 800, hoverId: null, markers: [], badges: [], text: () => lang, shortText: () => kort, pxOf: () => 18 });
  assert.equal(ut2.length, 1);
  assert.equal(ut2[0].maxW, 292, 'även den korta är bredare än 292 px: ellips');
  assert.ok(ut2[0].x - 146 >= 3.9 && ut2[0].x + 146 <= 296.1, 'rutan ligger inom skärmen');
});
