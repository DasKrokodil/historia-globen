// Språken på jordgloben (#5229, steg 3): lagret har globen för sig själv medan det är på, och ritar ur samma vy som scenen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LayerRegistry, Z } from '../js/layers/registry.js';
import { LanguageLayer, storcirkel, entry } from '../js/layers/languages.js';
import { vy } from '../js/sprakhistoria.js';
import { createState, createStore } from '../js/state.js';

const data = JSON.parse(fs.readFileSync(new URL('../data/sprak.json', import.meta.url), 'utf8'));

function register() {
  const registry = new LayerRegistry(), ritat = [], sett = {};
  const lager = (id, extra = {}) => ({ id, enabled: s => !!s.layers[id], update: s => { sett[id] = s; return [id]; }, drawOverlay: () => ritat.push(id), z: 10, ...extra });
  registry.add(lager('events', { z: Z.events }));
  registry.add(lager('grundkarta', { underSolo: true, z: -10 }));
  registry.add(entry());
  const state = { ...createState(), layers: { events: true, grundkarta: true }, faded: new Set(), selectedId: 'x', labels: {} };
  return { registry, state, ritat, sett };
}

test('medan språken visas är de andra lagren av, ser inga val och ritas inte; grundkartan fortsätter', () => {
  const { registry, state, ritat, sett } = register();
  registry.apply(state);
  assert.equal(state.on.events, true);
  assert.equal(state.on.sprak, false);
  state.sprak = { lage: 'roster', vald: null };
  registry.apply(state); registry.update(state);
  assert.deepEqual([state.on.events, state.on.grundkarta, state.on.sprak], [false, true, true]);
  assert.equal(sett.events.layers.events, false);
  assert.equal(sett.events.selectedId, null);
  assert.equal(sett.grundkarta.layers.events, true);
  const ctx = { save() {}, restore() {}, fillRect() {}, beginPath() {}, setLineDash() {}, measureText: () => ({ width: 10 }) };
  registry.get('sprak').drawOverlay = () => ritat.push('sprak');
  registry.draw(ctx, 2048, 1024, state, () => {});
  assert.deepEqual(ritat, ['grundkarta', 'sprak']);
  // Språken släcks: allt är som förut
  state.sprak = null;
  registry.apply(state); registry.update(state);
  assert.equal(state.on.events, true);
  assert.equal(sett.events.selectedId, 'x');
});

test('språklagret visar det vyn ger för året, och tömmer sig när språken släcks', () => {
  const lager = new LanguageLayer();
  lager.kalla = ({ lage, vald }, ar) => vy(data, lage, Math.floor(ar), vald);
  const namn = () => lager.punkter.map(p => p.nyckel);
  lager.update({ sprak: { lage: 'roster', vald: null }, year: -2500, labels: {} });
  assert.ok(namn().includes('egyptian') && !namn().includes('greek'));
  lager.update({ sprak: { lage: 'roster', vald: null }, year: -1200, labels: {} });
  assert.ok(namn().includes('greek'));
  assert.ok(lager.punkter.every(p => typeof p.namn === 'string' && p.namn));
  lager.update({ sprak: null, year: -1200, labels: {} });
  assert.deepEqual([lager.punkter, lager.tradar, lager.poster], [[], [], []]);
});

test('en tråd följer storcirkeln mellan sina ändar', () => {
  const vag = storcirkel([0, 0], [90, 0], 4);
  assert.equal(vag.length, 5);
  assert.deepEqual(vag.map(([lon, lat]) => [Math.round(lon * 10) / 10, Math.round(lat * 10) / 10 || 0]), [[0, 0], [22.5, 0], [45, 0], [67.5, 0], [90, 0]]);
  assert.deepEqual(storcirkel([10, 10], [10, 10]), []);
});

test('läget står i det gemensamma tillståndet och meddelas', () => {
  const store = createStore(), hort = [];
  store.subscribe(({ type }) => hort.push(type));
  store.setSprak({ lage: 'slakt', vald: null });
  assert.deepEqual(store.state.sprak, { lage: 'slakt', vald: null });
  store.setSprak(null);
  assert.equal(store.state.sprak, null);
  assert.deepEqual(hort, ['sprak', 'sprak']);
});
