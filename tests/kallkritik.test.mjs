import { test } from 'node:test';
import assert from 'node:assert/strict';
import { klass, KLASSER, STIL } from '../js/kallkritik.js';

test('oense källor går före osäker tid, och osäker går före antalet källor', () => {
  assert.equal(klass({ note: { kind: 'disagreement' }, edtf: '1000~', review: 'two-sources' }), 'oense');
  assert.equal(klass({ edtf: '1000~', review: 'two-sources' }), 'ungefarlig');
  assert.equal(klass({ locationPrecision: 'region', review: 'two-sources' }), 'ungefarlig');
  assert.equal(klass({ edtf: '1000', precision: 9, review: 'two-sources' }), 'tva');
  assert.equal(klass({ edtf: '1000', precision: 9, review: 'source-checked' }), 'en');
});

test('varje klass har en linjestil', () => assert.deepEqual(Object.keys(STIL).sort(), [...KLASSER].sort()));
