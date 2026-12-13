// Jämför två tider, steg 1 (#3484): provparametern, att inget skapas för besökare, och att lager som inte stöds hoppas över.
import test from 'node:test';
import assert from 'node:assert/strict';
import { compareYear, createCompare } from '../js/controllers/compare.js';
import { LayerRegistry } from '../js/layers/registry.js';

test('?jamfor=<år>: bara heltal läses, annars null', () => {
  assert.equal(compareYear('?jamfor=1750'), 1750);
  assert.equal(compareYear('?jamfor=-500'), -500);
  assert.equal(compareYear('?jamfor=0'), 0);
  for (const bad of ['', '?x=1', '?jamfor=', '?jamfor=abc', '?jamfor=17.5', '?jamfor=1e3', '?jamfor=1750x', '?jamfor=1234567']) assert.equal(compareYear(bad), null, bad);
});

// En låtsasapp med bara det jämförelsen rör, och en logg över vad som anropades
function fakeApp({ mobile = false, flat = false, canEnter = true, year = 1913 } = {}) {
  const log = [];
  const state = { compare: null, layers: { areas: true }, filters: new Set(), labels: {} };
  const exits = {};
  const globe = {
    mobileTexture: mobile, _flatView: flat,
    canvas: { dataset: {}, listeners: {}, addEventListener(t, fn) { this.listeners[t] = fn; }, removeEventListener(t, fn) { if (this.listeners[t] === fn) delete this.listeners[t]; } }, comparing: false, compareSplit: 0.5, _textureWidth: 4096,
    enableCompare() { log.push('enable'); this.comparing = true; return { width: 4096, height: 2048 }; },
    disableCompare() { log.push('disable'); this.comparing = false; },
    setCompareSplit(f) { this.compareSplit = Math.min(0.97, Math.max(0.03, f)); log.push(`split ${this.compareSplit}`); return this.compareSplit; },
    compareContext: () => ({}), commitCompare() { log.push('commit'); }, drawFaded() {},
  };
  const timeline = { year, domain: { from: -99999, to: 2026 }, pause() {}, stepFrom: (y, n) => y + n, windowSpan: () => ({ before: 5, after: 5 }) };
  const registry = { update() { log.push('update'); }, draw() { log.push('draw'); } };
  const store = { canEnter: () => canEnter, enter: m => { log.push(`enter ${m}`); return canEnter; }, leave: m => log.push(`leave ${m}`), onExit: (m, fn) => { exits[m] = fn; } };
  const app = { registry, globe, timeline, state, store, applyLayers: () => log.push('applyLayers'), refresh: () => log.push('refresh') };
  return { app, log, state, exits, globe };
}

/** Ett fönster med en viss höjd för blocked(): matchMedia('(min-height: 601px)') är sant bara från 601 px. */
function withWindowHeight(t, height) {
  const before = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');
  globalThis.matchMedia = q => ({ matches: height >= Number(/min-height:\s*(\d+)px/.exec(q)?.[1] ?? 0) });
  t.after(() => { if (before) Object.defineProperty(globalThis, 'matchMedia', before); else delete globalThis.matchMedia; });
}

test('jämförelsen skapar ingenting förrän den startas, och inte i ett lågt fönster, i Platt vy eller under en tur', t_ => {
  withWindowHeight(t_, 800);
  const { app, log } = fakeApp();
  const c = createCompare(app);
  assert.deepEqual(log, [], 'att skapa styrningen rör inte klotet');
  assert.equal(c.active, false);
  assert.equal(app.state.compare, null);
  for (const [opts, why, height] of [[{}, 'narrow', 360], [{ flat: true }, 'flat', 800], [{ canEnter: false }, 'mode', 800]]) {
    withWindowHeight(t_, height);
    const t = fakeApp(opts), tc = createCompare(t.app);
    assert.equal(tc.blocked(), why);
    assert.equal(tc.start(), false);
    assert.deepEqual(t.log.filter(x => x !== 'enter jamfor'), [], `${why}: ingen bild, ingen sfär`);
    assert.equal(t.state.compare, null);
  }
});

test('start: läget börjar, den andra tiden är tio steg efter huvudtiden, och stop ger tillbaka allt', () => {
  const { app, log, state, globe } = fakeApp({ year: 1913 });
  const c = createCompare(app);
  assert.equal(c.start(), true);
  assert.deepEqual(log.slice(0, 5), ['enter jamfor', 'enable', 'split 0.5', 'applyLayers', 'refresh']);
  assert.deepEqual([c.active, c.year, state.compare], [true, 1923, { year: 1923, split: 0.5 }]);
  c.setYear(1950.4);
  assert.equal(c.year, 1950, 'hela år');
  c.setYear(99999);
  assert.equal(c.year, 2026, 'inom tidslinjens gränser');
  c.setSplit(2);
  assert.equal(state.compare.split, 0.97, 'linjen hålls inom kanterna');
  log.length = 0;
  c.stop();
  assert.deepEqual(log, ['leave jamfor', 'applyLayers', 'disable', 'refresh']);
  assert.deepEqual([c.active, c.year, state.compare, globe.comparing], [false, null, null, false]);
});

test('start nära slutet av tidslinjen flyttar huvudtiden tillbaka, så att efter aldrig ligger före före', () => {
  const { app } = fakeApp({ year: 2026 });
  const c = createCompare(app);
  c.start();
  assert.deepEqual([app.timeline.year, c.year], [2016, 2026]);
});

test('en annan modul som börjar avslutar jämförelsen genom onExit, utan egen omritning', () => {
  const { app, log, exits } = fakeApp();
  const c = createCompare(app);
  c.start();
  log.length = 0;
  exits.jamfor('fokus');
  assert.equal(c.active, false);
  assert.ok(!log.includes('refresh'), 'den som avslutade ritar själv om');
  assert.ok(log.includes('disable'));
});

test('den andra bilden ritas bara om när något i den ändrats, och invalidate tvingar en ny ritning', () => {
  const { app, log, state } = fakeApp();
  const c = createCompare(app);
  c.start();
  const view = { level: 1, pxPerImg: 0.7, keepouts: [], markers: [] };
  log.length = 0;
  c.paint(state, null, view);
  assert.deepEqual(log, ['update', 'draw', 'commit'], 'första ritningen');
  log.length = 0;
  c.paint({ ...state, year: 1500 }, null, view); // huvudtidens år ingår inte
  assert.deepEqual(log, [], 'huvudtiden flyttades: bilden står kvar');
  c.paint({ ...state, layers: { areas: true, routes: true } }, null, view);
  assert.equal(log.length, 3, 'ett lager slogs på');
  log.length = 0;
  c.paint({ ...state, layers: { areas: true, routes: true } }, null, { ...view, level: 2 });
  assert.equal(log.length, 3, 'zoomnivån ändrades');
  log.length = 0;
  c.invalidate();
  c.paint({ ...state, layers: { areas: true, routes: true } }, null, { ...view, level: 2 });
  assert.equal(log.length, 3, 'invalidate');
  log.length = 0;
  c.setYear(1930);
  c.paint({ ...state, layers: { areas: true, routes: true } }, null, { ...view, level: 2 });
  assert.deepEqual(log.filter(x => x !== 'refresh'), ['update', 'draw', 'commit'], 'den andra tiden ändrades');
});

test('lager som inte stöds (noCompare) hoppas över för den andra tiden men inte för huvudtiden', () => {
  const reg = new LayerRegistry();
  const calls = [];
  for (const [id, noCompare] of [['a', false], ['b', true]]) {
    reg.entries.push({ id, z: 1, noCompare, update: s => { calls.push(`${id}:${s.view ?? 'main'}`); return id; }, drawOverlay: () => calls.push(`draw-${id}:${'x'}`) });
  }
  reg.update({ view: 'compare', layers: {}, on: {}, focus: null });
  assert.deepEqual(calls, ['a:compare']);
  calls.length = 0;
  reg.update({ layers: {}, on: {}, focus: null });
  assert.deepEqual(calls, ['a:main', 'b:main']);
  calls.length = 0;
  reg.draw({}, 1, 1, { view: 'compare', faded: new Set() }, () => {});
  assert.deepEqual(calls, ['draw-a:x']);
  calls.length = 0;
  reg.draw({}, 1, 1, { faded: new Set() }, () => {});
  assert.deepEqual(calls, ['draw-a:x', 'draw-b:x']);
});

test('lager som inte stöds är av medan jämförelsen är på (registry.apply) och listas för raden i Lager', () => {
  const reg = new LayerRegistry();
  reg.add({ id: 'ok', enabled: s => s.layers.ok });
  reg.add({ id: 'dimma', noCompare: true, enabled: s => s.layers.dimma });
  const layers = { ok: true, dimma: true };
  const state = { layers, on: {}, compare: null, domain: undefined };
  reg.apply(state);
  assert.deepEqual(state.on, { ok: true, dimma: true });
  assert.equal(reg.unsupported(state).size, 0);
  state.compare = { year: 1750 };
  reg.apply(state);
  assert.deepEqual(state.on, { ok: true, dimma: false });
  assert.deepEqual([...reg.unsupported(state)], ['dimma']);
  state.layers = { ok: true, dimma: false };
  assert.equal(reg.unsupported(state).size, 0, 'bara valda lager får en rad');
});

test('stående mobil (halv bild) får jämförelsen, och ett högt fönster med dator-bild också (#3550)', t => {
  withWindowHeight(t, 800);
  for (const mobile of [true, false]) {
    const { app } = fakeApp({ mobile }), c = createCompare(app);
    assert.equal(c.blocked(), null, `mobil ${mobile}`);
    assert.equal(c.start({ year: 1950 }), true);
    assert.equal(c.year, 1950);
  }
});

test('förlorat grafikminne lämnar jämförelsen och berättar det (#3550)', t => {
  withWindowHeight(t, 800);
  const { app, log, globe } = fakeApp({ mobile: true }), c = createCompare(app);
  const events = [];
  c.on(e => events.push(e.type));
  assert.equal(c.start(), true);
  assert.equal(typeof globe.canvas.listeners.webglcontextlost, 'function', 'lyssnar på förlorad grafikkontext medan läget är på');
  globe.canvas.listeners.webglcontextlost(new Event('webglcontextlost'));
  assert.equal(c.active, false);
  assert.ok(log.includes('leave jamfor') && log.includes('disable'));
  assert.deepEqual(events.slice(-2), ['stop', 'lost']);
  assert.deepEqual(globe.canvas.listeners, {}, 'lyssnaren är borta när läget är stängt');
});
