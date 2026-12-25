// Statyer, djur och små scener skulpterade om (#4906): hela ytor, på marken, ingen sockel, inga konturlinjer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { THREE } from '../js/globe.js';
import { gestalt } from '../js/figurer-gestalt.js';
import { statyer } from '../js/figurer-statyer.js';
import { djur, roddbat } from '../js/figurer-djur.js';

const alla = { ...statyer, ...djur, 'rowing-boat': roddbat };

test('varje omgjord figur är en hel yta som står på marken, utan konturlinjer', () => {
  for (const [namn, bygg] of Object.entries(alla)) {
    const g = new THREE.Group();
    for (const _ of bygg(g)); // byggs i små steg
    let trianglar = 0;
    g.traverse(o => { assert.ok(!o.isLineSegments, namn); if (o.isMesh) { const p = o.geometry.attributes.position; trianglar += (o.geometry.index?.count ?? p.count) / 3; assert.ok(!p.array.some(Number.isNaN), `${namn}: saknar läge`); } });
    const b = new THREE.Box3().setFromObject(g), s = b.getSize(new THREE.Vector3());
    assert.ok(trianglar > 2000, `${namn}: ${trianglar} trianglar`);
    assert.ok(b.min.y > -0.35 && b.min.y < 0.06, `${namn}: lägsta punkten är ${b.min.y}`);
    assert.ok(s.y > 0.2 && s.y < 1.9 && Math.max(s.x, s.z) < 1.9, `${namn}: ${s.toArray()}`);
  }
});

test('formerna finns bara en gång: de äldre med samma namn är borttagna', () => {
  for (const fil of ['figurer.js', 'figurer-skulpturer.js', 'figurer-uppfinningar.js', 'figurer-uppf-b.js', 'figurer-kanda.js', 'figurer-rest-ovrigt.js', 'figurer-rest-bygg.js', 'figurer-rest-under.js', 'figurer-serier-b.js', 'figurer-minnen.js']) {
    const t = readFileSync(new URL(`../js/${fil}`, import.meta.url), 'utf8');
    for (const namn of Object.keys(alla)) assert.ok(!t.includes(`'${namn}'(fig`) && !new RegExp(`^\\s+${namn}\\(fig`, 'm').test(t), `${namn} i ${fil}`);
  }
});

test('gestalt: utan huvud, med stumpar och i liggande ställning ger alla lägen värden', () => {
  const f = gestalt({ hoft: [0, 0.2, 0], brost: [0.4, 0.2, 0], huvud: null, fram: [0, 1, 0], ben: [null, [[-0.3, 0.2, 0], [-0.6, 0.1, 0]]], arm: [[[0.5, 0.3, 0.1]], null] });
  for (const c of f) assert.ok(c.p.every(q => q.every(Number.isFinite)));
});
