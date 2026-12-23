// Vilka händelser Globen svarar ringar in (#4456 paket 3).
import test from 'node:test';
import assert from 'node:assert/strict';
import { nyaHandelser } from '../js/svarar-urval.js';

const e = (id, start, mer = {}) => ({ id, start, precision: 9, _lat: 0, _lon: 0, category: 'x', review: 'source-checked', ...mer });
const val = { synlig: r => r !== 'draft' };
const ids = (ev, a, b, v = val) => nyaHandelser(ev, a, b, v).map(x => x.id);

test('nyaHandelser: det som börjar mellan förra och nya året, åt båda hållen', () => {
  const ev = [e('a', 1000), e('b', 1001), e('c', 1005)];
  assert.deepEqual(ids(ev, 1000, 1005), ['c', 'b']);
  assert.deepEqual(ids(ev, 1005, 1000), ['a', 'b']);
  assert.deepEqual(ids(ev, 1000, 1000), []);
  assert.deepEqual(ids(ev, 0, 1005), ['c', 'b', 'a']);
  assert.deepEqual(ids([e('gammal', 900), e('c', 1005)], 0, 1005), ['c']); // stort hopp: bara det som nyss börjat
});

test('nyaHandelser: utan säkert år, plats eller källkontroll ringas inget in, och högst tolv', () => {
  const ev = [e('p', 10, { kind: 'person' }), e('grov', 10, { precision: 7 }), e('fraga', 10, { edtf: '0010?' }),
    e('utkast', 10, { review: 'draft' }), e('utanplats', 10, { _lat: undefined }), e('annan', 10, { category: 'y' })];
  assert.deepEqual(ids(ev, 9, 10, { ...val, filter: new Set(['x']) }), []);
  assert.equal(nyaHandelser(Array.from({ length: 20 }, (_, i) => e(`n${i}`, 10)), 9, 10, val).length, 12);
});
