// "I perspektiv" (#128, #2664, #2665): kvoten räknas ur värdena, och datan följer reglerna (källa per led, fem språk, händelser som finns).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compare, roundRatio, perspectiveCards } from '../js/perspektiv.js';

const read = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const doc = read('data/perspektiv.json');
const events = read('data/events.json').events;
const byId = Object.fromEntries(events.map(e => [e.id, e]));
const sources = new Set(read('data/sources.json').sources.map(s => s.id));
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];

test('compare: större delat med mindre, oavsett vilket led som står först', () => {
  const c = compare({ a: { value: 146.6 }, b: { value: 300 } });
  assert.equal(c.big.value, 300);
  assert.equal(c.small.value, 146.6);
  assert.equal(c.rounded, 2);
  assert.equal(compare({ a: { value: 300 }, b: { value: 146.6 } }).rounded, 2);
});

test('compare: värden som inte är positiva tal ger ingen kvot', () => {
  assert.equal(compare({ a: { value: 0 }, b: { value: 5 } }), null);
  assert.equal(compare({ a: { value: -1 }, b: { value: 5 } }), null);
  assert.equal(compare({ a: { value: '5' }, b: { value: 5 } }), null);
  assert.equal(compare({ a: { value: 5 } }), null);
  assert.equal(compare(null), null);
});

test('roundRatio: heltal från 10, annars en decimal', () => {
  assert.equal(roundRatio(25.79), 26);
  assert.equal(roundRatio(1.6), 1.6);
  assert.equal(roundRatio(1.64), 1.6);
  assert.equal(roundRatio(9.96), 10);
});

test('perspectiveCards: ett kort per jämförelse vars händelser finns, nivån aldrig över händelsernas', () => {
  const p = { id: 'x', events: ['a', 'b'], show: [1, 2], review: 'two-sources', title: { sv: 'T' }, a: { value: 1 }, b: { value: 2 } };
  const cards = perspectiveCards([p, { ...p, id: 'y', events: ['saknas'] }], { a: { review: 'source-checked' }, b: { review: 'two-sources' } });
  assert.equal(cards.length, 1);
  assert.equal(cards[0].id, 'perspektiv-x');
  assert.equal(cards[0].kind, 'perspective');
  assert.equal(cards[0].review, 'source-checked');
  assert.deepEqual(perspectiveCards(undefined, {}), []);
});

test('data/perspektiv.json: minst tre jämförelser, unika id, värden som tal, händelser och källor finns, fem språk', () => {
  assert.ok(doc.perspektiv.length >= 3);
  assert.equal(new Set(doc.perspektiv.map(p => p.id)).size, doc.perspektiv.length);
  for (const p of doc.perspektiv) {
    assert.ok(compare(p), `${p.id}: värdena ger ingen kvot`);
    assert.ok(p.show[0] <= p.show[1], p.id);
    assert.ok(p.events.length >= 1);
    for (const id of p.events) assert.ok(byId[id], `${p.id}: händelsen ${id} finns inte`);
    for (const k of ['title', 'measure']) for (const l of LANGS) assert.ok(p[k]?.[l], `${p.id}.${k}.${l}`);
    for (const side of [p.a, p.b]) {
      assert.ok(side.sources.length >= 1, `${p.id}: led utan källa`);
      for (const id of side.sources) assert.ok(sources.has(id), `${p.id}: källan ${id} finns inte`);
      for (const k of ['label', 'unit', ...(side.note ? ['note'] : [])]) for (const l of LANGS) assert.ok(side[k]?.[l], `${p.id}.${k}.${l}`);
    }
  }
});

test('data/perspektiv.json: ingen kvot är skriven för hand', () => {
  assert.ok(!/"(ratio|kvot|times)"/i.test(readFileSync(new URL('../data/perspektiv.json', import.meta.url), 'utf8')));
});
