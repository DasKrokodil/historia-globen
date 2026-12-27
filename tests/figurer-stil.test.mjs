// Den gemensamma stilen för de stilla 3D-figurerna (#4906): dämpade färger, inga konturlinjer, ingen bottenplatta, på marken.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { THREE } from '../js/globe.js';
import { stenDel, lada, stolpe } from '../js/figurer-delar.js';
import { gemensamStil, lugnFarg, MED_GRUND, FRITT } from '../js/figurer-stil.js';

const hus = () => { const g = new THREE.Group(); stenDel(g, lada(1, 0.06, 1), 0x6d8850, 0, 0.03, 0); stenDel(g, lada(0.5, 0.6, 0.5), 0xff2010, 0, 0.36, 0); stenDel(g, stolpe(0.1, 0.1, 0.4), 0x2040ff, 0, 0.86, 0); return g; };
const lagst = g => new THREE.Box3().setFromObject(g).min.y;

test('plattan och konturlinjerna tas bort, och det som stod på plattan står på marken', () => {
  const g = hus();
  assert.equal(gemensamStil(g, 'ett-hus'), true);
  assert.equal(g.children.length, 2);
  g.traverse(o => assert.ok(!o.isLineSegments));
  assert.ok(Math.abs(lagst(g)) < 1e-6);
});

test('en grund som hör till förlagan är kvar', () => {
  const g = hus();
  gemensamStil(g, [...MED_GRUND][0]);
  assert.equal(g.children.length, 3);
});

test('farkoster i rymden tappar stolpen och hänger kvar ovanför marken', () => {
  const g = new THREE.Group();
  stenDel(g, stolpe(0.2, 0.2, 0.05), 0x8d8478, 0, 0.025, 0); stenDel(g, stolpe(0.02, 0.02, 0.4), 0x55524c, 0, 0.25, 0); stenDel(g, lada(0.4, 0.4, 0.4), 0xdfe4e8, 0, 0.6, 0);
  gemensamStil(g, [...FRITT][1]);
  assert.equal(g.children.length, 1);
  assert.ok(lagst(g) > 0.35);
});

test('ingen färg är klar, och ljusheten är ungefär densamma', () => {
  const ljus = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;
  for (const f of [[1, 0, 0], [0, 0, 1], [0, 0.8, 0], [1, 0.8, 0], [0.9, 0.9, 0.85], [0.2, 0.15, 0.1]]) {
    const u = lugnFarg(f);
    assert.ok(Math.max(...u) - Math.min(...u) < 0.45, `${f} blev ${u}`); // skillnaden mellan starkaste och svagaste kanalen, 1 är en helt klar färg
    assert.ok(Math.abs(ljus(u) - ljus(f)) < 0.06, `${f} blev ${u}`);
  }
});

test('lådorna får avfasade kanter inom samma mått, och normalerna har längden 1', () => {
  const g = hus();
  gemensamStil(g, 'ett-hus');
  const m = g.children[0], b = new THREE.Box3().setFromBufferAttribute(m.geometry.attributes.position), n = m.geometry.attributes.normal, s = b.getSize(new THREE.Vector3());
  assert.ok(Math.abs(s.x - 0.5) < 1e-6 && Math.abs(s.y - 0.6) < 1e-6);
  assert.equal(m.geometry.attributes.position.count, 44 * 3);
  const v = new THREE.Vector3(), p = m.geometry.attributes.position, q = new THREE.Vector3();
  for (let i = 0; i < n.count; i++) { v.fromBufferAttribute(n, i); assert.ok(Math.abs(v.length() - 1) < 1e-4); assert.ok(v.dot(q.fromBufferAttribute(p, i)) > 0, 'normalen pekar utåt'); }
});

test('en figur med egna skulpterade ytor ändras inte', () => {
  const g = new THREE.Group(), m = new THREE.Mesh(lada(1, 0.05, 1), new THREE.MeshStandardMaterial({ color: 0xff0000 }));
  g.add(m, m.clone());
  assert.equal(gemensamStil(g, 'egen'), false);
  assert.equal(m.material.color.getHex(), 0xff0000);
  assert.equal(g.children.length, 2);
});
