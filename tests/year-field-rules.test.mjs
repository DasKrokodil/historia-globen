// Årsfältets tolkningsregler (#5677, js/year-field-rules.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { normaliseraEra, tolkaMa } from '../js/year-field-rules.js';
import { parseYear } from '../js/model.js';

test('språkets förkortningar för före och efter vår tideräkning förstås', () => {
  for (const [text, era, year] of [
    ['1500 f.Kr.', { bce: 'f.Kr.', ce: 'e.Kr.' }, -1499],
    ['1500 BC', { bce: 'BC', ce: 'AD' }, -1499],
    ['1500 v. Chr.', { bce: 'v. Chr.', ce: 'n. Chr.' }, -1499],
    ['1500 v.chr', { bce: 'v. Chr.', ce: 'n. Chr.' }, -1499],
    ['1500 a. C.', { bce: 'a. C.', ce: 'd. C.' }, -1499],
    ['1500 av. J.-C.', { bce: 'av. J.-C.', ce: 'apr. J.-C.' }, -1499],
    ['800 apr. J.-C.', { bce: 'av. J.-C.', ce: 'apr. J.-C.' }, 800],
    ['800 n. Chr.', { bce: 'v. Chr.', ce: 'n. Chr.' }, 800],
    ['1066', { bce: 'v. Chr.', ce: 'n. Chr.' }, 1066],
  ]) assert.equal(parseYear(normaliseraEra(text, era), 'ce'), year, text);
});

test('miljoner år före nutid', () => {
  assert.equal(tolkaMa('66'), 66);
  assert.equal(tolkaMa('251,9'), 251.9);
  assert.equal(tolkaMa('251.9', { lang: 'en' }), 251.9);
  assert.equal(tolkaMa('4 600'), 4600);
  assert.equal(tolkaMa('4,600', { lang: 'en' }), 4600);
  assert.equal(tolkaMa('4,6'), 4.6);
  assert.equal(tolkaMa('66 Ma'), 66);
  assert.equal(tolkaMa('66 milj. år', { unit: 'milj. år' }), 66);
  assert.equal(tolkaMa('66 Mio. Jahre', { lang: 'de', unit: 'Mio. Jahre' }), 66);
  assert.equal(tolkaMa('0'), 0);
  for (const fel of ['', 'abc', '-5', '−5', '1,2,3', '66 år sedan', '1e9']) assert.equal(tolkaMa(fel), null, fel);
});
