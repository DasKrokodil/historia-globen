// Projektionen för övergången glob ↔ Platt karta (?prova=platt, #3817): markörer och bågar ligger på samma plats som ytan.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three/0.160.0/three.module.min.js';
import { RAD, point, project, focal, arcPoints, arcPoint, wrapDeg, ramp } from '../js/platt-projektion.js';

const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} ≠ ${b}`);
const view = (t, extra = {}) => ({ w: 400, h: 800, fov: 35, tilt: 0.35 * (1 - t), camY: -0.06 * (1 - t), camZ: 9 - 5 * t, offX: 30, offY: -12, kx: 1 - 0.3 * t, ...extra });

test('punkten hamnar på samma skärmpixel som three.js ger samma hörn i ytan, i alla lägen', () => {
  for (const t of [0, 0.2, 0.5, 0.8, 1]) {
    const v = view(t), camera = new THREE.PerspectiveCamera(v.fov, v.w / v.h, 0.01, 100), world = new THREE.Group();
    camera.position.set(0, v.camY, v.camZ);
    camera.setViewOffset(v.w, v.h, v.offX, v.offY, v.w, v.h);
    camera.updateMatrixWorld();
    world.rotation.x = v.tilt; world.scale.x = v.kx; world.updateMatrixWorld();
    for (const [lon, lat] of [[0, 0], [1, 0.5], [-2.9, -1.2], [3.1, 1.4]]) {
      const p = new THREE.Vector3(...point(lon, lat, t)).applyMatrix4(world.matrixWorld).project(camera), mine = project(lon, lat, t, v);
      near(mine.x, (p.x + 1) / 2 * v.w, 1e-3); near(mine.y, (1 - p.y) / 2 * v.h, 1e-3);
    }
  }
});

test('klotets baksida är vänd bort och hela planet är vänt mot kameran', () => {
  const v0 = view(0, { tilt: 0 }), v1 = view(1);
  assert.ok(project(0, 0, 0, v0).facing > 0.99);
  assert.ok(project(Math.PI, 0, 0, v0).facing < -0.99);
  assert.ok(project(0, -Math.PI / 2, 0, view(0)).facing < 0, 'sydpolen när klotet lutar mot norr');
  for (const lon of [-3.1, 0, 3.1]) for (const lat of [-1.5, 0, 1.5]) assert.ok(project(lon, lat, 1, v1).facing > 0.5);
});

test('bågen börjar och slutar i händelserna och följer storcirkeln på klotet', () => {
  const pts = arcPoints([51.75, -1.25], [19.43, -99.13], -40, 0.2);
  assert.equal(pts.length, 97);
  for (const [p, lat, lon] of [[pts[0], 51.75, -1.25], [pts[96], 19.43, -99.13]]) {
    near(p.lat / RAD, lat); near(p.lon / RAD, wrapDeg(lon + 40)); near(p.flatLat / RAD, lat); near(p.flatLon / RAD, wrapDeg(lon + 40)); near(p.lift, 0.006);
  }
  assert.ok(pts[48].lat / RAD > 45, 'storcirkeln går norr om mitten mellan orterna');
  near(pts[48].flatLat, (51.75 + 19.43) / 2 * RAD + 0.1); // halva styrpunktens höjd, som i en kvadratisk kurva
});

test('en båge över datumlinjen går kortaste vägen, är sammanhängande och delas mellan kartans kanter', () => {
  const pts = arcPoints([35.7, 139.7], [37.8, -122.4], 0, 0.1);
  for (let i = 1; i < pts.length; i++) assert.ok(Math.abs(pts[i].lon - pts[i - 1].lon) < 0.2);
  near((pts[96].flatLon - pts[0].flatLon) / RAD, 97.9, 1e-6);
  const v = view(1), seen = turn => pts.filter(p => arcPoint(p, 1, v, turn).seen).length;
  assert.ok(seen(0) > 10 && seen(-1) > 10, 'en del vid var kant');
  assert.equal(seen(1), 0);
  assert.ok(seen(0) + seen(-1) >= 97 && seen(0) + seen(-1) <= 98);
});

test('identiska och nästan motsatta platser ger ändliga tal', () => {
  for (const b of [[10, 20], [-10, -159.99]]) for (const p of arcPoints([10, 20], b, 0, 0.1)) assert.ok(Object.values(p).every(Number.isFinite));
  assert.ok(focal(view(0)) > 0); assert.equal(ramp(0, 0.3, 0.6), 0); assert.equal(ramp(1, 0.3, 0.6), 1);
});
