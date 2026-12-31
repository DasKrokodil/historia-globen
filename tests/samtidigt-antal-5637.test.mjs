// Antalsmärket på knappen Samtidigt (#5637): talet är det listan räknar som pågående, också när Händelser är av, och märket döljs vid noll.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EventsLayer } from '../js/layers/events.js';
import { Panel } from '../js/ui/panel.js';

const ctx2d = new Proxy({}, { get: () => () => {}, set: () => true });
globalThis.document ??= { createElement: () => ({ getContext: () => ctx2d }) };

const ev = (id, start, end = start, extra = {}) => ({ id, category: 'krig', start, end, review: 'source-checked', location: { coordinates: [10, 50] }, title: { sv: id }, ...extra });
const data = [ev('a', 990, 1010), ev('b', 1000), ev('nara', 960), ev('utkast', 1000, 1000, { review: 'draft' }), ev('annan', 1000, 1000, { category: 'kultur' }),
  ev('slag', 1000, 1000, { partOf: 'kriget' })];
const urval = { year: 1000, filters: new Set(['krig']), selectedId: null };

test('ongoing räknar samma händelser som update kallar pågående (#5637)', () => {
  const layer = new EventsLayer({ markerGroup: { add() {} } }, structuredClone(data));
  const visible = layer.update({ ...urval, window: 100, highlight: new Set() });
  assert.equal(layer.ongoing(urval), visible.filter(v => v.inside).length);
  assert.equal(layer.ongoing(urval), 2, 'varken utkast, annan kategori, krigets slag eller det som bara ligger nära räknas');
  assert.equal(layer.ongoing({ ...urval, year: 500 }), 0);
});

const knapp = () => {
  const badge = { textContent: '', hidden: true, skrivningar: 0 };
  return { badge, panel: { toggle: { querySelector: () => badge } } };
};

test('märket visar talet, döljs vid noll och tar lagrets tal när Händelser är av (#5637)', () => {
  const { badge, panel } = knapp();
  const sync = (...a) => Panel.prototype.syncNowBadge.call(panel, ...a);
  assert.equal(sync([{ inside: true }, { inside: false }, { inside: true }]), 2);
  assert.deepEqual([badge.textContent, badge.hidden], ['2', false]);
  assert.equal(sync([{ inside: false }]), 0);
  assert.deepEqual([badge.textContent, badge.hidden], ['', true]);
  panel.offCount = 55;
  assert.equal(sync([], false), 55);
  assert.deepEqual([badge.textContent, badge.hidden], ['55', false]);
});

test('knappen har märket och namnet finns med singular och plural på alla fem språk (#5637)', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /<button id="btn-panel"[^\n]*Samtidigt <span id="panel-now" class="count panel-badge" aria-hidden="true" hidden><\/span><\/button>/);
  for (const lang of ['sv', 'en', 'de', 'es', 'fr']) {
    const texts = JSON.parse(readFileSync(new URL(`../data/ui/${lang}.json`, import.meta.url), 'utf8'))['panel.nowCount'];
    assert.equal(texts?.length, 2, lang);
    for (const s of texts) assert.match(s, /\{n\}/, lang);
  }
});
