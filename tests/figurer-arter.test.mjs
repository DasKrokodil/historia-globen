// Människoarterna (#4965, docs/beslut/2026-12-25-levande-manniskor-4965.md): egna huvuden, kroppsmått efter fossilen och en gång som är en funktion av fasen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { THREE } from '../js/globe.js';
import { ARTER } from '../js/figurer-arter.js';

const byggd = Object.fromEntries(['erectus', 'moa', 'neanderthal', 'sapiens'].map(namn => { const g = new THREE.Group(); for (const _ of ARTER[namn].bygg(g)); return [namn, g]; }));
const matt = g => { g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g, true); return { b, s: b.getSize(new THREE.Vector3()) }; };
const pose = g => { const v = []; g.traverse(o => v.push(...o.rotation.toArray().slice(0, 3), o.position.y)); return v; };

test('neandertalaren är kortare och bredare i förhållande till längden än Homo sapiens, och arterna delar ingen form', () => {
  const [n, s] = ['neanderthal', 'sapiens'].map(k => { byggd[k].userData.ga(0, 0); return matt(byggd[k]).s; });
  assert.ok(n.y < s.y, `${n.y} ${s.y}`);
  assert.ok(n.x / n.y > s.x / s.y * 1.1, `${n.x / n.y} ${s.x / s.y}`);
  const former = k => { const ut = new Set(); byggd[k].traverse(o => o.isMesh && ut.add(o.geometry.uuid)); return ut; };
  assert.equal([...former('neanderthal')].filter(x => former('sapiens').has(x)).length, 0);
});

test('gången är en ren funktion av fasen, rör benen och håller fötterna på marken', () => {
  for (const [namn, g] of Object.entries(byggd)) {
    g.userData.ga(1, 1); const a = pose(g); g.userData.ga(2.5, 1); const b = pose(g); g.userData.ga(1, 1);
    assert.deepEqual(pose(g), a, namn);
    assert.notDeepEqual(a, b, namn);
    for (let i = 0; i < 8; i++) { g.userData.ga(i / 8 * Math.PI * 2, 1); const y = matt(g).b.min.y; assert.ok(Math.abs(y) < 0.05, `${namn} fas ${i}: ${y}`); }
  }
});
