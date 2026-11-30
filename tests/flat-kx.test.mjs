// Öst–västskalan i Platt karta vid inzoomning (#2573).
import test from 'node:test';
import assert from 'node:assert/strict';
import { flatKx, KX_FROM, KX_TO, KX_MAX_LAT } from '../js/flat-kx.js';

test('hela världen och låg zoom är som förut (1)', () => {
  assert.equal(flatKx(1, 60), 1);
  assert.equal(flatKx(KX_FROM, 60), 1);
});

test('full inzoomning ger cos(bredd)', () => {
  assert.ok(Math.abs(flatKx(KX_TO, 60) - 0.5) < 1e-9);
  assert.ok(Math.abs(flatKx(10, 60) - 0.5) < 1e-9);
  assert.ok(Math.abs(flatKx(10, -60) - 0.5) < 1e-9, 'söder och norr lika');
});

test('ekvatorn ändras inte', () => {
  assert.equal(flatKx(10, 0), 1);
});

test('övergången är mjuk och minskar med zoomen', () => {
  let prev = 1;
  for (let z = KX_FROM; z <= KX_TO; z += 0.25) {
    const k = flatKx(z, 60);
    assert.ok(k <= prev + 1e-12, `zoom ${z}`);
    prev = k;
  }
});

test('nära polerna hålls skalan över ett golv', () => {
  assert.ok(flatKx(10, 89.9) >= Math.cos(KX_MAX_LAT * Math.PI / 180) - 1e-9);
});
