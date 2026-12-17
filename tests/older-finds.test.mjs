import test from 'node:test';
import assert from 'node:assert/strict';
import { olderFinds } from '../js/controllers/older-finds.js';

test('äldre fynd: bara synliga poster som slutar strikt före reglagets början, stabil tidsordning', () => {
  const row = (id, start, end, review = 'source-checked') => ({ id, start, end, review });
  const rows = [row('z', -250, -101), row('edge', -200, -100), row('overlap', -300, -90), row('draft', -400, -200, 'draft'), row('b', -350, -150), row('a', -350, -120), row('missing', -500, undefined)];
  assert.deepEqual(olderFinds(rows, -100).map(e => e.id), ['a', 'b', 'z']);
  assert.deepEqual(olderFinds([], -100), []);
  assert.equal(rows[0].id, 'z', 'urvalslistan får inte sortera om appens data');
});
