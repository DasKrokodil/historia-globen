// #1251: använd adresshanteringen och tidsreglagets verkliga årssetter tillsammans.
// En redan färdig fokusvy får inte klämma året när en vanlig adress tar över.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createAddress } from '../js/controllers/address.js';
import { createState } from '../js/state.js';
import { Timeline } from '../js/timeline.js';

function globalValue(t, name, value) {
  const before = Object.getOwnPropertyDescriptor(globalThis, name);
  Object.defineProperty(globalThis, name, { configurable: true, writable: true, value });
  t.after(() => {
    if (before) Object.defineProperty(globalThis, name, before);
    else delete globalThis[name];
  });
}

for (const { label, wanted, active = true, keep = false, expected = wanted } of [
  { label: 'efter fokusets slut', wanted: 30 },
  { label: 'före fokusets början', wanted: 5 },
  { label: 'inom fokusets spann', wanted: 15 },
  { label: 'utan aktivt fokus', wanted: 30, active: false },
  { label: 'med samma fokus kvar', wanted: 30, keep: true, expected: 20 },
]) {
  test(`en adress med år ${label} väljer rätt år (#1251)`, async t => {
    // Syntetiskt fokus och årtal, inga historiska uppgifter.
    const state = createState();
    state.year = 20;
    state.layers = { events: true };
    state.filters = new Set(['test']);
    state.focus = active ? { type: 'empire', id: 'test' } : null;
    const timeline = Object.create(Timeline.prototype);
    Object.assign(timeline, {
      _year: 20, focus: active ? { from: 10, to: 20 } : null,
      _render() {}, pause() {},
      dispatchEvent() { state.year = this.year; return true; },
    });
    const location = new URL(`https://example.invalid/#y=20${active ? '&f=empire:test' : ''}`);
    globalValue(t, 'location', location);
    globalValue(t, 'history', {
      replaceState(_state, _title, url) { location.href = new URL(url, location).href; },
    });
    let popstate;
    globalValue(t, 'addEventListener', (name, listener) => { if (name === 'popstate') popstate = listener; });
    t.mock.method(globalThis, 'setInterval', () => 0);
    let ended = 0;
    const app = {
      state, timeline, globe: { view: null },
      data: { events: [{ category: 'test' }], empireGroups: [{ id: 'test' }], byId: {} },
      layers: { on: { events: true }, setTag() {} },
      panel: { setFilters() {} }, store: { ticket() {} },
      refresh() { state.year = timeline.year; },
      startFocus() { assert.fail('samma eller tomt fokus ska inte startas om'); },
      endFocus() { ended++; state.focus = null; timeline.focus = null; },
    };
    await createAddress(app).start();
    assert.equal(typeof popstate, 'function');
    location.hash = `#y=${wanted}${keep ? '&f=empire:test' : ''}`;
    await popstate(new Event('popstate'));
    assert.equal(timeline.year, expected);
    assert.equal(state.year, expected);
    assert.equal(new URLSearchParams(location.hash.slice(1)).get('y'), String(wanted));
    assert.equal(ended, active && !keep ? 1 : 0);
    assert.equal(state.focus?.id ?? null, keep ? 'test' : null);
  });
}

// Jämförelsen av två tider i länken (#3550): j och js öppnar den, ett läge som inte får börja ger ett besked, Bakåt stänger den
test('en länk med j och js öppnar jämförelsen, skriver den tillbaka och Bakåt stänger den (#3550)', async t => {
  const state = createState();
  state.year = 1500;
  state.layers = { events: true };
  state.filters = new Set(['test']);
  const timeline = Object.create(Timeline.prototype);
  Object.assign(timeline, { _year: 1500, focus: null, _render() {}, pause() {}, dispatchEvent() { state.year = this.year; return true; } });
  const location = new URL('https://example.invalid/#y=1500&j=1600&js=30');
  globalValue(t, 'location', location);
  const pushed = [];
  globalValue(t, 'history', {
    replaceState(_s, _t, url) { location.href = new URL(url, location).href; },
    pushState(_s, _t, url) { pushed.push(url); location.href = new URL(url, location).href; },
  });
  let popstate;
  globalValue(t, 'addEventListener', (name, listener) => { if (name === 'popstate') popstate = listener; });
  let poll;
  t.mock.method(globalThis, 'setInterval', fn => { poll = fn; return 0; });
  const compare = { active: false, year: null, split: 0.5, stop() { this.active = false; } };
  const notices = [];
  const opened = [];
  let blocked = null;
  const app = {
    state, timeline, globe: { view: null }, compare,
    data: { events: [{ category: 'test' }], empireGroups: [], byId: {} },
    layers: { on: { events: true }, setTag() {} },
    panel: { setFilters() {} }, store: { ticket() {} },
    linkNotice: { show: p => notices.push(p) },
    refresh() { state.year = timeline.year; },
    endFocus() {},
    openCompare(o) { opened.push(o); if (blocked) return blocked; Object.assign(compare, { active: true, year: o.year, split: o.split }); return null; },
  };
  const address = createAddress(app);
  await address.start();
  assert.deepEqual(opened, [{ year: 1600, split: 0.3 }]);
  assert.equal(compare.active, true);
  assert.deepEqual(notices.at(-1), [], 'ingen rad när jämförelsen öppnades');
  // Adressen skrivs med j och js, och året före är kvar
  assert.match(location.hash, /^#y=1500&.*&j=1600&js=30$/);
  assert.equal(address.link().includes('j=1600&js=30'), true);
  // Linjen och det andra året flyttas: samma länk skrivs om, utan ny post i historiken
  Object.assign(compare, { year: 1650, split: 0.4 });
  address.flush();
  assert.match(location.hash, /j=1650&js=40$/);
  assert.equal(pushed.length, 0, 'att året eller linjen flyttas ersätter bara posten');
  // Bakåt till en länk utan j stänger jämförelsen
  location.hash = '#y=1500';
  await popstate(new Event('popstate'));
  assert.equal(compare.active, false);
  // Ett läge som inte får börja (smal skärm): vanlig vy och ett besked i felkanalen
  blocked = 'narrow';
  location.hash = '#y=1500&j=1700';
  await popstate(new Event('popstate'));
  await new Promise(r => setTimeout(r, 0));
  assert.equal(compare.active, false);
  assert.deepEqual(notices.at(-1), [{ kind: 'compare', why: 'narrow', value: '' }]);
  assert.equal(new URLSearchParams(location.hash.slice(1)).get('y'), '1500');
});
