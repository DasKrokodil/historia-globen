import test from 'node:test';
import assert from 'node:assert/strict';
import { point, flatCamera, ease } from '../tools/prototyper/kartovergang/projection.mjs';

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, `${a} ≠ ${b}`);
test('experimentets klot har radie ett och planet följer kartans koordinater', () => {
  for (const u of [0, .1, .5, .9, 1]) for (const v of [0, .25, .5, 1]) {
    near(Math.hypot(...point(u, v, 0)), 1);
    const [x, y, z] = point(u, v, 1);
    near(x, (u - .5) * 2 * Math.PI);
    near(y, (v - .5) * Math.PI);
    near(z, 0);
    for (const t of [0, .01, .5, .99, 1]) assert.ok(point(u, v, t).every(Number.isFinite));
  }
  near(point(.5, .5, 0)[2], 1); // Kartans mitt möter kameran.
});
test('datumlinjen är sammanhängande på klotet och öppnas vid planets kant', () => {
  for (const v of [0, .2, .5, 1]) {
    point(0, v, 0).forEach((value, i) => near(value, point(1, v, 0)[i]));
    near(point(1, v, 1)[0] - point(0, v, 1)[0], 2 * Math.PI);
  }
});
test('kameran ger samma skärmpixlar som Platt vy, på bred och smal skärm efter panorering/zoom', () => {
  const fov = 35, height = 480;
  for (const width of [366, 1200]) for (const zoom of [1, 3]) {
    const scale = Math.max(width / 4096, height / 2048) * zoom;
    const cx = 1800, cy = 1200;
    const [cameraX, cameraY, z] = flatCamera({ height, scale, cx, cy, fov });
    const pixelsPerWorld = height / (2 * z * Math.tan(fov * Math.PI / 360));
    for (const [px, py] of [[2048, 1024], [1500, 400]]) {
      const [x, y] = point(px / 4096, 1 - py / 2048, 1);
      near((x - cameraX) * pixelsPerWorld + width / 2, (px - cx) * scale + width / 2);
      near((cameraY - y) * pixelsPerWorld + height / 2, (py - cy) * scale + height / 2);
    }
  }
});
test('övergångens fart börjar och slutar mjukt utan att lämna intervallet', () => {
  near(ease(0), 0); near(ease(1), 1);
  let prev = 0;
  for (let i = 0; i <= 100; i++) {
    const value = ease(i / 100);
    assert.ok(value >= prev && value <= 1); prev = value;
  }
  assert.ok(ease(.001) < .00001);
  assert.ok(1 - ease(.999) < .00001);
});
