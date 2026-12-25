// De stilla 3D-figurerna står på marken (#4906): fötterna på ytan, lutningen efter marken och skuggan under fötterna.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { THREE, R } from '../js/globe.js';
import { MARK, staUpp, paMarken, markskugga, stallPaMarken } from '../js/figurer-mark.js';

const RAD = Math.PI / 180, mot = new THREE.Vector3(0, 0, 1), skarmUpp = new THREE.Vector3(0, 1, 0);
/** Marken v grader från mitten av skärmen, åt hållet h (0 är uppåt, 90 åt höger). */
const mark = (v, h = 0) => new THREE.Vector3(Math.sin(v * RAD) * Math.sin(h * RAD), Math.sin(v * RAD) * Math.cos(h * RAD), Math.cos(v * RAD));
const RIKTNINGAR = Array.from({ length: 24 }, (_, i) => i * 15);

test('fötterna står på marken, inte på markörens höjd ovanför den', () => {
  assert.ok(MARK > R * 1.0035 && MARK <= R * 1.005);
  assert.doesNotMatch(fs.readFileSync(new URL('../js/figurer.js', import.meta.url), 'utf8'), /mesh\.position\.copy\(s\.e\._pos\)/);
});

test('uppåt är rakt ut från marken vid klotets övre kant, och aldrig ner i marken', () => {
  for (const h of [0, 30, 45, 315, 330]) assert.ok(staUpp(mark(88, h), mot, skarmUpp).angleTo(mark(88, h)) < 3 * RAD, `kanten åt ${h}`);
  for (const h of RIKTNINGAR) for (let v = 0; v <= 90; v += 5) assert.ok(staUpp(mark(v, h), mot, skarmUpp).angleTo(mark(v, h)) <= 86.1 * RAD, `${v} grader åt ${h}`);
});

test('på skärmen lutar en figur högst 50 grader från lodrätt, även vid klotets sidokanter (utom längst ner, där den annars hamnar i marken)', () => {
  for (const h of RIKTNINGAR.filter(g => Math.abs(g - 180) > 44)) for (let v = 0; v <= 90; v += 2) { const u = staUpp(mark(v, h), mot, skarmUpp); assert.ok(Math.abs(u.x) <= u.y * Math.tan(50 * RAD) + 1e-6, `${v} grader åt ${h}`); }
  assert.ok(Math.abs(Math.atan2(staUpp(mark(90, 90), mot, skarmUpp).x, staUpp(mark(90, 90), mot, skarmUpp).y) - 50 * RAD) < 0.01);
});

test('nära mitten ses figuren från sidan, inte bara uppifrån', () => {
  for (const h of RIKTNINGAR) for (let v = 0; v <= 25; v += 5) assert.ok(staUpp(mark(v, h), mot, skarmUpp).angleTo(mot) > 40 * RAD, `${v} grader åt ${h}`);
});

test('lutningen ändras mjukt när klotet vrids (utom allra längst ner vid kanten, där uppåt måste vända)', () => {
  for (const h of RIKTNINGAR) for (let v = 0; v < (h > 140 && h < 220 ? 80 : 90); v++) assert.ok(staUpp(mark(v, h), mot, skarmUpp).angleTo(staUpp(mark(v + 1, h), mot, skarmUpp)) < 6 * RAD, `${v} grader åt ${h}`);
});

test('skuggan ligger i marken, och precis under foten på skärmen', () => {
  for (const h of RIKTNINGAR) for (const v of [5, 30, 60]) {
    const n = mark(v, h), d = new THREE.Vector3(0.3, -0.2, 0.7), s = paMarken(d, n, mot);
    assert.ok(Math.abs(s.dot(n)) < 1e-9, 'ligger i marken');
    assert.ok(Math.hypot(s.x - d.x, s.y - d.y) < 1e-9, 'samma plats på skärmen');
  }
});

test('figuren flyttas bara längs synlinjen, och skuggan följer med platsen och storleken', () => {
  const fig = new THREE.Group();
  fig.add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 1, 0.4).translate(0, 0.5, 0), new THREE.MeshBasicMaterial()));
  const skugga = markskugga(fig, 0.3), plats = mark(30, 90).multiplyScalar(MARK);
  stallPaMarken(fig, skugga, { plats, mot, skarmUpp, bredd: 0.05, vrid: 0.3 });
  assert.ok(Math.hypot(fig.position.x - plats.x, fig.position.y - plats.y) < 1e-9);
  assert.ok(new THREE.Vector3().setFromMatrixPosition(skugga.matrix).distanceTo(plats) < 0.004);
  const liten = new THREE.Group();
  liten.add(new THREE.Mesh(new THREE.BoxGeometry(0.03, 1, 0.03).translate(0, 0.5, 0), new THREE.MeshBasicMaterial()));
  assert.ok(markskugga(liten).children[1].scale.x < skugga.children[1].scale.x / 2, 'en stolpe får mindre skugga än ett block');
});
