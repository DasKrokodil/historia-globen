// Närmaste mitt för klusterknapparnas träffytor (#3502): ytorna är 46 × 46 px och kan skära varandra, och trycket ska då gå till klustret vars mitt ligger närmast.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nearestCenter, clusterForTap } from '../js/ui/clusters.js';

// En låtsasknapp med mitt (x, y) och rutan 28 × 28 px
const knapp = (x, y, extra = {}) => ({
  hidden: false, getClientRects: () => [1], getBoundingClientRect: () => ({ left: x - 14, top: y - 14, width: 28, height: 28 }), ...extra,
});

test('nearestCenter ger index för närmaste mitt, första vid lika avstånd, och -1 utan kluster', () => {
  assert.equal(nearestCenter([], 5, 5), -1);
  assert.equal(nearestCenter([{ x: 0, y: 0 }, { x: 30, y: 0 }], 20, 0), 1);
  assert.equal(nearestCenter([{ x: 0, y: 0 }, { x: 30, y: 0 }], 15, 0), 0);
});

test('clusterForTap: ett tryck nära grannens mitt går till grannen, annars till knappen själv', () => {
  const a = knapp(100, 100), b = knapp(130, 100), pool = [a, b];
  assert.equal(clusterForTap({ detail: 1, clientX: 100, clientY: 100 }, a, pool), a);
  assert.equal(clusterForTap({ detail: 1, clientX: 120, clientY: 100 }, a, pool), b, '20 px från a och 10 px från b: b');
  assert.equal(clusterForTap({ detail: 1, clientX: 110, clientY: 100 }, b, pool), a, 'tryck som webbläsaren gav b men som ligger närmast a');
  assert.equal(clusterForTap({ detail: 1, clientX: 115, clientY: 100 }, a, pool), a, 'lika avstånd: knappen som fick trycket behålls');
});

test('clusterForTap: tangentbord och klick från kod (detail 0) flyttas aldrig, dolda kluster räknas inte', () => {
  const a = knapp(100, 100), b = knapp(130, 100), pool = [a, b];
  assert.equal(clusterForTap({ detail: 0, clientX: 0, clientY: 0 }, a, pool), a);
  assert.equal(clusterForTap({ detail: 0, clientX: 128, clientY: 100 }, a, pool), a);
  const dold = knapp(125, 100, { hidden: true }), utanRuta = knapp(124, 100, { getClientRects: () => [] });
  assert.equal(clusterForTap({ detail: 1, clientX: 124, clientY: 100 }, a, [a, dold, utanRuta]), a);
  assert.equal(clusterForTap({ detail: 1, clientX: 124, clientY: 100 }, a, [a, undefined, null]), a);
});
