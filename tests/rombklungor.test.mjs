// Klungorna av Visste du?-märken på tidslinjen i smal skärm (#4409): sammanslagningen av märken som ligger tätt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { clusterByDistance, CLUSTER_PX } from '../js/timeline.js';

const at = xs => xs.map((x, i) => ({ x, i }));
const sizes = groups => groups.map(g => g.items.length);

test('märken minst 20 px isär slås inte ihop', () => {
  assert.equal(CLUSTER_PX, 20);
  assert.deepEqual(sizes(clusterByDistance(at([0, 20, 45]))), [1, 1, 1]);
});

test('märken närmare än 20 px slås ihop, mitt emellan', () => {
  const groups = clusterByDistance(at([100, 10, 105, 110]));
  assert.deepEqual(sizes(groups), [1, 3]);
  assert.equal(groups[1].x, 105);
});

test('ett tätt block blir flera klungor minst 20 px isär, inte en enda, och inget märke tappas', () => {
  const groups = clusterByDistance(at(Array.from({ length: 74 }, (_, i) => i * 5)));
  assert.ok(groups.length > 5, `${groups.length} klungor`);
  for (let i = 1; i < groups.length; i++) assert.ok(groups[i].x - groups[i - 1].x >= CLUSTER_PX);
  assert.deepEqual(groups.flatMap(g => g.items.map(m => m.i)).sort((a, b) => a - b), Array.from({ length: 74 }, (_, i) => i));
});

test('märken på samma plats blir en klunga, och en tom lista ger inga', () => {
  assert.deepEqual(sizes(clusterByDistance(at([7, 7, 7]))), [3]);
  assert.deepEqual(clusterByDistance([]), []);
});
