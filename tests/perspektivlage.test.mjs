import { test } from 'node:test';
import assert from 'node:assert/strict';
import { medPerspektiv } from '../js/perspektivlage.js';

const original = { title: { sv: 'Andra världskriget' }, start: 1939, end: 1945, edtf: '1939-09-01/1945-09-02' };

test('utan val gäller globens vanliga uppgifter', () => {
  assert.deepEqual(medPerspektiv(original, null), original);
});

test('en sidas namn och år ersätter de vanliga, och dagsdatumen tas bort', () => {
  const p = { title: { sv: 'Stora fosterländska kriget' }, start: 1941, end: 1945 };
  assert.deepEqual(medPerspektiv(original, p), { title: p.title, start: 1941, end: 1945, edtf: '' });
});

test('en sida utan årtal byter bara namn', () => {
  const p = { title: { sv: 'Annat namn' } };
  assert.deepEqual(medPerspektiv(original, p), { ...original, title: p.title });
});
