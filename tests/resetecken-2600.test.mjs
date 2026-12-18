// Resetecken (#2600, del av #1576): en etapp med källbelagt färdsätt (mode "ship") ger skeppet i lagret ett mode, så att båtens tecken
// ritas; en etapp utan mode ger den neutrala pricken. Tecknet följer året (står stilla med tiden) och finns på alla språk i klickrutan.
// node --test tests/resetecken-2600.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { register } from 'node:module';

register('data:text/javascript,' + encodeURIComponent(`
  export async function resolve(specifier, context, next) {
    if (specifier.startsWith('https://')) return { url: 'data:text/javascript,export default {}', shortCircuit: true };
    return next(specifier, context);
  }
`));
const { LinesLayer } = await import('../js/layers/lines.js');

const voyage = legs => ({ id: 'resa', kind: 'voyage', category: 'upptackter', review: 'source-checked', title: { sv: 'Resa' }, legs });
const leg = (from, to, extra = {}) => ({ from, to, path: [[0, 0], [20, 0]], ...extra });
const ships = (layer, year) => { layer.update({ year, fine: true, window: 0, windowBefore: 0 }); return layer.active[0]?.ships ?? []; };

test('en pågående etapp med mode ship ger ett skepp med mode, en utan mode ger ingen', () => {
  const layer = new LinesLayer([voyage([leg(1500, 1502, { mode: 'ship' }), leg(1502, 1504)])]);
  assert.deepEqual(ships(layer, 1501).map(s => s[3]), ['ship']);
  assert.deepEqual(ships(layer, 1503).map(s => s[3]), [undefined], 'etappen utan mode: neutral prick');
});

test('mellan två etapper står skeppet kvar med den senaste etappens mode, och tecknet följer året', () => {
  const layer = new LinesLayer([voyage([leg(1500, 1501, { mode: 'ship' }), leg(1503, 1504)])]);
  const a = ships(layer, 1502), b = ships(layer, 1502);
  assert.deepEqual(a.map(s => s[3]), ['ship']);
  assert.deepEqual(a, b, 'samma år ger samma plats: ingenting rör sig av sig självt');
  assert.deepEqual(ships(layer, 1503.5).map(s => s[3]), [undefined]);
});

test('drawOverlay ritar båtens tecken för mode ship (Path2D) och pricken annars, utan fel', () => {
  const calls = [];
  const ctx = new Proxy({}, { get: (_, k) => k === 'fill' || k === 'stroke' ? (p) => calls.push([k, p?.constructor?.name]) : () => {}, set: () => true });
  globalThis.Path2D = class Path2D { constructor(d) { this.d = d; } };
  const ship = new LinesLayer([voyage([leg(1500, 1502, { mode: 'ship' })])]);
  ship.update({ year: 1501, fine: true, window: 0 }); ship.drawOverlay(ctx, 2048, 1024);
  assert.ok(calls.some(c => c[1] === 'Path2D'), 'båtens tecken ritades');
  calls.length = 0;
  const dot = new LinesLayer([voyage([leg(1500, 1502)])]);
  dot.update({ year: 1501, fine: true, window: 0 }); dot.drawOverlay(ctx, 2048, 1024);
  assert.ok(!calls.some(c => c[1] === 'Path2D'), 'ingen båt utan mode');
});

test('texten för färdsättet finns på alla fem språk', () => {
  for (const l of ['sv', 'en', 'de', 'es', 'fr']) {
    const ui = JSON.parse(readFileSync(new URL(`../data/ui/${l}.json`, import.meta.url), 'utf8'));
    assert.ok(ui['route.mode.ship']?.length > 5, l);
  }
});
