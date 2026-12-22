// Lokal nivå (#4315): vikten i världsvyerna. Utan fältet reach ska allt ordnas som förut. Körs med node --test 'tests/*.test.mjs'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { worldTier, localDemotion, isLocal, localLast } from '../js/model.js';
import { markersToHide } from '../js/date-events.js';

test('worldTier: top, major, vanlig, lokal med major, lokal', () => {
  assert.deepEqual([{ top: true }, { major: true }, {}, { reach: 'local', major: true }, { reach: 'local' }].map(worldTier), [0, 1, 2, 3, 4]);
});

test('bara värdet "local" räknas som lokalt, och top går alltid först', () => {
  for (const reach of [undefined, null, '', 'regional', 'Local', true]) {
    assert.equal(isLocal({ reach }), false, String(reach));
    assert.equal(worldTier({ reach }), 2);
    assert.equal(localDemotion({ reach }), 0);
  }
  assert.equal(worldTier({ reach: 'local', top: true }), 0);
  assert.equal(localDemotion({ reach: 'local', top: true }), 0);
});

test('localDemotion flyttar bara ner lokala händelser', () => {
  assert.deepEqual([{ top: true }, { major: true }, {}, { reach: 'local', major: true }, { reach: 'local' }].map(localDemotion), [0, 0, 0, 3, 4]);
});

test('utan fältet reach döljer markörgränsen exakt samma markörer som den tidigare rangordningen', () => {
  const events = JSON.parse(readFileSync(new URL('../data/events.json', import.meta.url))).events;
  const items = events.map(e => ({ id: e.id, top: !!e.top, major: !!e.major, partial: false, pinned: false }));
  const before = it => (it.top ? 0 : it.major ? 1 : 2); // regeln före #4315
  const sorted = items.map((it, i) => ({ it, i })).sort((a, b) => before(a.it) - before(b.it) || a.i - b.i);
  for (const limit of [1, 50, 300]) assert.deepEqual([...markersToHide(items, limit)], sorted.slice(limit).map(({ it }) => it.id));
  for (const it of items) assert.equal(localDemotion(it), 0, it.id); // etiketter och Samtidigt sorteras då som förut
});

test('localLast (platt vy, #4437): lokala sist, lokal med major före övriga lokala; utan reach samma lista', () => {
  const plain = [{ id: 'a' }, { id: 'b', major: true }, { id: 'c', top: true }];
  assert.equal(localLast(plain, e => e), plain);
  const list = [{ id: 'lokal', reach: 'local' }, { id: 'a' }, { id: 'lokal-major', reach: 'local', major: true }, { id: 'b', major: true }];
  assert.deepEqual(localLast(list, e => e).map(e => e.id), ['a', 'b', 'lokal-major', 'lokal']);
  assert.deepEqual(localLast(list, e => e, e => e.id === 'lokal').map(e => e.id), ['lokal', 'a', 'b', 'lokal-major'], 'vald eller framlyft flyttas inte');
});
