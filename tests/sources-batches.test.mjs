// Källregistret i omgångar (#3529): rena funktioner i js/ui/sources-batches.js.
// Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FIRST_ROWS, MIN_STEP, MAX_STEP, stepFor, nextLimit, visibleRows, progress } from '../js/ui/sources-batches.js';

const rows = (n, pinned = () => false) => Array.from({ length: n }, (_, i) => ({ id: i, pinned: pinned(i) }));
const count = list => list.filter(Boolean).length;

test('första vyn är kort men inte tom', () => {
  assert.ok(FIRST_ROWS >= 1 && FIRST_ROWS <= 10, `FIRST_ROWS ${FIRST_ROWS}: första vyn ska ha högst tio rader`);
  assert.equal(count(visibleRows(rows(10948), FIRST_ROWS)), FIRST_ROWS);
});

test('de första raderna ritas i listans ordning, resten väntar', () => {
  const visible = visibleRows(rows(20), 6);
  assert.deepEqual(visible.slice(0, 6), Array(6).fill(true));
  assert.deepEqual(visible.slice(6), Array(14).fill(false));
});

test('en lista som är kortare än gränsen ritas helt och har inget kvar', () => {
  const visible = visibleRows(rows(3), FIRST_ROWS);
  assert.deepEqual(visible, [true, true, true]);
  assert.deepEqual(progress(visible, FIRST_ROWS), { shown: 3, total: 3, rest: 0, next: 0 });
  assert.deepEqual(visibleRows([], FIRST_ROWS), []);
});

test('en fastnålad rad (källorna för ett kort eller en tur) ritas alltid, även långt ned', () => {
  const list = rows(10948, i => i === 9000 || i === 10947);
  const visible = visibleRows(list, FIRST_ROWS);
  assert.equal(visible[9000], true);
  assert.equal(visible[10947], true);
  assert.equal(count(visible), FIRST_ROWS + 2, 'de fastnålade tar inte platsen från de första raderna');
  assert.equal(visible.slice(0, FIRST_ROWS).every(Boolean), true);
});

test('ett urval där alla rader är fastnålade ritas helt, hur lågt gränsen än är', () => {
  const visible = visibleRows(rows(40, () => true), 0);
  assert.equal(count(visible), 40);
  assert.equal(progress(visible, 0).rest, 0);
});

test('gränsen 0 eller negativ ritar inga fria rader', () => {
  assert.equal(count(visibleRows(rows(5), 0)), 0);
  assert.equal(count(visibleRows(rows(5), -3)), 0);
});

test('Visa fler växer med det som visas, men inom ett tak och aldrig över antalet rader', () => {
  assert.equal(stepFor(FIRST_ROWS), Math.max(MIN_STEP, FIRST_ROWS));
  assert.equal(stepFor(0), MIN_STEP);
  assert.equal(stepFor(50000), MAX_STEP);
  assert.equal(nextLimit(5, 10948), 5 + MIN_STEP);
  assert.equal(nextLimit(200, 10948), 400);
  assert.equal(nextLimit(5000, 10948), 5000 + MAX_STEP);
  assert.equal(nextLimit(10900, 10948), 10948, 'aldrig fler än det finns');
});

test('hela registret nås på några få tryck, och varje tryck ritar fler rader', () => {
  const total = 10948;
  let limit = FIRST_ROWS, presses = 0;
  while (count(visibleRows(rows(total), limit)) < total) {
    const next = nextLimit(limit, total);
    assert.ok(next > limit, 'ett tryck ritar alltid minst en rad till');
    limit = next; presses++;
    assert.ok(presses < 40, 'registret nås inte på rimligt många tryck');
  }
  assert.equal(limit, total);
  assert.ok(presses <= 25, `${presses} tryck för att nå hela registret`);
});

test('progress säger hur många som syns, hur många som finns kvar och hur många nästa tryck lägger till', () => {
  const visible = visibleRows(rows(100), 20);
  assert.deepEqual(progress(visible, 20), { shown: 20, total: 100, rest: 80, next: 40 });
  const near = visibleRows(rows(100), 90);
  assert.deepEqual(progress(near, 90), { shown: 90, total: 100, rest: 10, next: 10 }, 'det sista trycket lägger bara till det som är kvar');
});

test('Visa fler ritar om från den fria gränsen: antalet fastnålade ändrar inte vad nästa omgång innehåller', () => {
  const list = rows(300, i => i === 250);
  let limit = FIRST_ROWS;
  const seen = new Set();
  for (let i = 0; i < 20; i++) {
    visibleRows(list, limit).forEach((v, k) => { if (v) seen.add(k); });
    limit = nextLimit(limit, list.length);
  }
  assert.equal(seen.size, 300);
});

test('sources.js använder omgångarna och har en knapp med antal för Visa fler', () => {
  const src = readFileSync(new URL('../js/ui/sources.js', import.meta.url), 'utf8');
  assert.match(src, /from '\.\/sources-batches\.js'/);
  assert.match(src, /visibleRows\(/);
  assert.match(src, /pinned: !!this\.highlight/, 'urvalet (highlight) är fastnålat');
  for (const lang of ['sv', 'en', 'de', 'es', 'fr']) {
    const ui = JSON.parse(readFileSync(new URL(`../data/ui/${lang}.json`, import.meta.url), 'utf8'));
    assert.match(ui['sources.more'], /\{n\}/, `${lang}: sources.more saknar {n}`);
    assert.match(ui['sources.listShown'], /\{shown\}.*\{total\}/, `${lang}: sources.listShown saknar antalen`);
  }
  const fr = JSON.parse(readFileSync(new URL('../data/ui/fr.json', import.meta.url), 'utf8'));
  for (const key of ['sources.more', 'sources.listShown']) assert.doesNotMatch(fr[key], /[a-z] [:;?!]/i, `fr: ${key} ska ha hårt blanksteg före kolon`);
});
