// Förklaringarna av jordens tidsåldrar (#4677): data/geologi-forklaringar.json mot data/geologi.json, och urvalet i rutan
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { buildGeologicScale, unitsAt, viewOf } from '../js/jordens-skala.js';
import { wordUnits } from '../js/ui/jordens-ord.js';

const read = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const geologi = read('data/geologi.json'), { units: words } = read('data/geologi-forklaringar.json');
const known = new Set(read('data/sources.json').sources.map(s => s.id));
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];

test('varje enhet i tidsskalan har en kort, källkontrollerad förklaring på alla fem språk', () => {
  assert.deepEqual(Object.keys(words), geologi.units.map(u => u.id));
  for (const [id, w] of Object.entries(words)) {
    for (const l of LANGS) assert.ok(w.text[l]?.trim() && w.text[l].length <= 190, `${id} ${l}: ${w.text[l]?.length}`);
    assert.ok(w.sources.length && w.sources.every(s => known.has(s)), `${id}: ${w.sources}`);
    assert.equal(w.review, 'source-checked');
  }
});

test('texterna har inga årtal (de läses ur ICS-tabellen) och inget "här levde"', () => {
  for (const [id, w] of Object.entries(words)) for (const l of LANGS) assert.ok(!/\d|här levde/i.test(w.text[l]), `${id} ${l}`);
});

test('rutan förklarar varje namn på skalan en gång, det man står i först', () => {
  const scale = buildGeologicScale(geologi, read('data/forntida-kartsteg.json'));
  for (const [ma, view] of [[250, 'phanerozoic'], [250, null], [150, 'jurassic'], [3000, null], [4300, 'hadean']]) {
    const v = viewOf(scale, view), now = unitsAt(scale, ma), r = wordUnits(scale, now, v);
    const ids = [...r.now, ...r.others].map(u => u.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const c of v.children) assert.ok(ids.includes(c.id), `${c.id} saknas vid ${ma}`);
  }
});
