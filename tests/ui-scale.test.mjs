// #4205: reglerna för förstoringen (js/ui-scale.js): automatiskt från 1 600 px, Stor text i Inställningar, ingenting på små skärmar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { scaleFor, classFor, parsePref, BigText, BIG_TEXT_KEY } from '../js/ui-scale.js';

test('från 1 600 px förstoras gränssnittet till 125 %, med Stor text 150 %', () => {
  assert.equal(scaleFor({ width: 1600 }), 1.25);
  assert.equal(scaleFor({ width: 1920 }), 1.25);
  assert.equal(scaleFor({ width: 1920, pref: true }), 1.5);
  assert.equal(scaleFor({ width: 3840, pref: true }), 1.5);
});

test('Stor text på en dator under 1 600 px ger 125 %, utan valet ingenting', () => {
  assert.equal(scaleFor({ width: 1599 }), 1);
  assert.equal(scaleFor({ width: 1280 }), 1);
  assert.equal(scaleFor({ width: 1599, pref: true }), 1.25);
  assert.equal(scaleFor({ width: 1280, pref: true }), 1.25);
  assert.equal(scaleFor({ width: 900, pref: true }), 1.25);
});

test('under 900 px förstoras inget av sig självt, men med valet blir det 125 % också på telefon (#5074)', () => {
  assert.equal(scaleFor({ width: 899, pref: true }), 1.25);
  assert.equal(scaleFor({ width: 400, pref: true }), 1.25);
  assert.equal(scaleFor({ width: 899 }), 1);
  assert.equal(scaleFor({ width: 400 }), 1);
  assert.equal(scaleFor({ width: NaN, pref: true }), 1);
  assert.equal(scaleFor(), 1);
});

test('klasserna på #app', () => {
  assert.equal(classFor(1), '');
  assert.equal(classFor(1.25), 'ui-big');
  assert.equal(classFor(1.5), 'ui-huge');
});

test('det sparade valet: bara 1 är på', () => {
  assert.equal(parsePref('1'), true);
  for (const x of ['0', '', null, undefined, 'true', 'ja']) assert.equal(parsePref(x), false);
});

function fake(width, stored = null) {
  const classes = new Set(), listeners = {}, store = new Map(stored == null ? [] : [[BIG_TEXT_KEY, stored]]);
  const root = { classList: { toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) } };
  const input = { checked: false, addEventListener: (n, f) => { listeners.input = f; } };
  const win = { innerWidth: width, addEventListener: (n, f) => { listeners[n] = f; } };
  const storage = { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  return { classes, listeners, store, root, input, win, storage };
}

test('BigText: läser det sparade valet, sparar ändringen och följer fönstrets bredd', () => {
  const f = fake(1920, '1');
  const b = new BigText({ input: f.input, root: f.root, storage: f.storage, win: f.win });
  assert.deepEqual([...f.classes], ['ui-huge']);
  assert.equal(f.input.checked, true);
  f.input.checked = false; f.listeners.input();
  assert.equal(f.store.get(BIG_TEXT_KEY), '0');
  assert.deepEqual([...f.classes], ['ui-big']);
  f.win.innerWidth = 1000; f.listeners.resize();
  assert.deepEqual([...f.classes], []);
  assert.equal(b.scale, 1);
});
