// Ämnen (#5054): data/amnen.json täcker kategorierna exakt en gång och js/amnen.js härleder och tillämpar ämnen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseAmnen, aktivtAmne, tillampaAmne, styrdaLager, antalPerAmne } from '../js/amnen.js';

const doc = JSON.parse(readFileSync(new URL('../data/amnen.json', import.meta.url), 'utf8'));
const model = readFileSync(new URL('../js/model.js', import.meta.url), 'utf8');
const kategorier = [...model.matchAll(/\{ id: '(\w+)',\s+name: \{/g)].map(m => m[1]);
const amnen = parseAmnen(doc);
const events = JSON.parse(readFileSync(new URL('../data/events.json', import.meta.url), 'utf8')).events;

test('åtta ämnen och varje kategori i exakt ett', () => {
  assert.equal(amnen.length, 8);
  assert.equal(kategorier.length, 15);
  const alla = amnen.flatMap(a => a.kategorier);
  assert.deepEqual([...alla].sort(), [...kategorier].sort());
});

test('namn och beskrivning på alla fem språk, och inget "tema"', () => {
  for (const a of amnen) for (const f of ['namn', 'beskrivning']) for (const l of ['sv', 'en', 'de', 'es', 'fr']) {
    assert.ok(a[f][l]?.length, `${a.id}.${f}.${l}`);
    assert.ok(!/\btema\b/i.test(a[f][l]) || l !== 'sv', `${a.id}.${f}.${l}`);
  }
});

test('alla visbara händelser täcks av något ämne', () => {
  const n = antalPerAmne(events, amnen);
  const synliga = events.filter(e => e.review !== 'draft').length;
  assert.equal(Object.values(n).reduce((s, x) => s + x, 0), synliga);
});

function fake(on = {}) {
  const layers = { on: { events: true, areas: false, wars: false, religions: false, routes: false, spread: false, funfacts: true, ...on }, calls: [],
    set(k, v) { this.on[k] = v; }, onChange(k, v) { this.calls.push([k, v]); } };
  const panel = { filters: new Set(), setFilters(ids) { this.filters = new Set(ids); } };
  return { layers, panel };
}
const stateOf = app => ({ filters: app.panel.filters, layers: app.layers.on });

test('tillämpa ett ämne och härled det igen; andra ämnen släcker lagren', () => {
  const app = fake();
  for (const a of amnen) {
    assert.ok(tillampaAmne(app, amnen, a.id));
    assert.equal(aktivtAmne(stateOf(app), amnen), a.id);
    for (const l of styrdaLager(amnen)) assert.equal(!!app.layers.on[l], a.lager.includes(l), `${a.id}/${l}`);
    assert.equal(app.layers.on.funfacts, true, 'ostyrda lager rörs inte');
  }
});

test('eget urval (null) när inget ämne passar, och okänt id ändrar inget', () => {
  const app = fake();
  tillampaAmne(app, amnen, 'krig');
  app.panel.filters = new Set(['krig', 'religion']);
  assert.equal(aktivtAmne(stateOf(app), amnen), null);
  assert.equal(aktivtAmne({ filters: kategorier, layers: { events: true } }, amnen), null);
  assert.equal(tillampaAmne(app, amnen, 'finns-inte'), false);
  assert.deepEqual([...app.panel.filters].sort(), ['krig', 'religion']);
});
