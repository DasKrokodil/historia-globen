// Jordtexturens storlek (#4248, js/texture-size.js). Körs med node --test 'tests/*.test.mjs'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { isWeakDevice, forcedTextureWidth, textureWidth, GLOBE_TEXTURE, SMALL_GLOBE_TEXTURE } from '../js/texture-size.js';

test('svag enhet: högst 4 kärnor eller högst 4 GB, okända värden räknas inte', () => {
  assert.equal(isWeakDevice({ hardwareConcurrency: 4 }), true);
  assert.equal(isWeakDevice({ hardwareConcurrency: 2, deviceMemory: 8 }), true);
  assert.equal(isWeakDevice({ hardwareConcurrency: 8, deviceMemory: 4 }), true);
  assert.equal(isWeakDevice({ hardwareConcurrency: 8, deviceMemory: 8 }), false);
  assert.equal(isWeakDevice({ hardwareConcurrency: 12 }), false); // Safari och Firefox uppger inget minne
  assert.equal(isWeakDevice({}), false);
  assert.equal(isWeakDevice({ hardwareConcurrency: 0, deviceMemory: 0 }), false);
});

test('?textur=2048 och ?textur=4096 tvingar fram en storlek, annat värde ger ingen tvingning', () => {
  assert.equal(forcedTextureWidth('?textur=2048'), 2048);
  assert.equal(forcedTextureWidth('?a=1&textur=4096'), 4096);
  assert.equal(forcedTextureWidth('?textur=1024'), null);
  assert.equal(forcedTextureWidth(''), null);
});

test('texturens bredd: 4096 som vanligt, 2048 på telefon och svag enhet, Platt vy alltid 4096', () => {
  assert.equal(textureWidth({}), GLOBE_TEXTURE);
  assert.equal(textureWidth({ mobile: true }), SMALL_GLOBE_TEXTURE);
  assert.equal(textureWidth({ weak: true }), SMALL_GLOBE_TEXTURE);
  assert.equal(textureWidth({ weak: true, flat: true }), GLOBE_TEXTURE);
  assert.equal(textureWidth({ mobile: true, flat: true }), GLOBE_TEXTURE);
  assert.equal(textureWidth({ forced: 2048 }), 2048);
  assert.equal(textureWidth({ weak: true, forced: 4096 }), 4096);
  assert.equal(textureWidth({ forced: 2048, flat: true }), GLOBE_TEXTURE);
});
