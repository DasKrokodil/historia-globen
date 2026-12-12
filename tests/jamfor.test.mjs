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

test('utan provparametern, och på mobil, skapas ingenting: ingen bild, ingen sfär, inget tillstånd', () => {
  let touched = 0;
  const trap = new Proxy({}, { get: () => { touched++; return () => {}; } });
  const app = { registry: trap, globe: { mobileTexture: false, enableCompare: () => { touched++; } }, timeline: trap, state: { compare: null } };
  assert.equal(createCompare(app, { search: '' }), null);
  assert.equal(createCompare(app, { search: '?flodesprov=1' }), null);
  assert.equal(createCompare({ ...app, globe: { mobileTexture: true, enableCompare: () => { touched++; } } }, { search: '?jamfor=1750' }), null, 'inte på mobil');
  assert.equal(touched, 0);
  assert.equal(app.state.compare, null);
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
