import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mytTurer } from '../js/amnen.js';

const json = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url)));

test('myturerna (#5637) kommer ur ämnenas mytologier, och alla finns som turer', () => {
  const myths = mytTurer(json('data/amnen.json'));
  const tours = new Set(json('data/turer/index.json').tours.map(x => x.id ?? x));
  assert.ok(myths.has('herakles-tolv-arbeten'));
  assert.ok(!myths.has('forintelsen') && !myths.has('mammuten-och-pyramiden'));
  for (const id of myths) assert.ok(tours.has(id), id);
});

test('raden om berättelsens år och årskursrubriken finns på fem språk (#5637)', () => {
  for (const l of ['sv', 'en', 'de', 'es', 'fr']) {
    const ui = json(`data/ui/${l}.json`);
    assert.ok(ui['tour.yearNotStory'], l);
    assert.match(ui['teacher.gradeHeading'], /\{grades\}/, l);
  }
});

test('mytTurer tål att datan saknas', () => assert.equal(mytTurer(null).size, 0));
