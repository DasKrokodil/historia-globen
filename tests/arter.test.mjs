import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = file => JSON.parse(readFileSync(new URL('../data/' + file + '.json', import.meta.url), 'utf8'));
const { schema, timeScope, species } = read('arter');

test('artkorten har kända källor och text på fem språk (#3721)', () => {
  const sources = new Set(read('sources').sources.map(s => s.id));
  assert.equal(schema, 'historia-globen/arter@1');
  for (const item of species) {
    assert.equal(item.review, 'source-checked');
    assert.ok(item.sources.length > 0, item.id);
    for (const id of item.sources) assert.ok(sources.has(id), item.id + ': ' + id);
    for (const text of [item.name, item.place, item.find, item.dating, item.note.title, item.note.text]) {
      for (const lang of ['sv', 'en', 'de', 'es', 'fr']) {
        assert.ok(typeof text[lang] === 'string' && text[lang].trim(), item.id + ': ' + lang);
      }
    }
  }
  assert.equal(species.find(s => s.id === 'homo-erectus').note.kind, 'disagreement');
});

test('sju skilda märken kan läsas utan färg (#1877)', () => {
  const letters = { denisovaner: 'D', 'homo-erectus': 'E', 'homo-floresiensis': 'F',
    'homo-luzonensis': 'L', sapiens: 'S', neandertalare: 'N', 'arkaisk-manniska': 'A' };
  assert.deepEqual(species.map(s => s.id).sort(), Object.keys(letters).sort());
  assert.equal(new Set(species.map(s => s.marker.shape)).size, species.length);
  for (const s of species) {
    assert.equal(s.marker.letter, letters[s.id]);
    assert.match(s.marker.shape, /^(circle|triangle|square|diamond|hexagon|cross|ring)$/);
    assert.match(s.color, /^#[0-9a-f]{6}$/i);
  }
  assert.equal(species.find(s => s.id === 'sapiens').color, '#eb6473');
});

test('tidsaxeln avser fynden, med särskild nollpunkt för kalibrerat BP (#2158)', () => {
  assert.equal(timeScope, 'find');
  const ages = {
    denisovaner: [48000, 32000], 'homo-erectus': [117000, 108000],
    'homo-floresiensis': [100000, 60000], 'homo-luzonensis': [67000, 67000],
    sapiens: [300000, 300000], neandertalare: [43600, 41500], 'arkaisk-manniska': [55000, 52000],
  };
  for (const s of species) {
    const base = s.id === 'neandertalare' ? 1950 : 2001;
    assert.deepEqual([s.start, s.end], ages[s.id].map(age => base - age), s.id);
  }
});

test('längd och vikt är spann med antal, källa och text på fem språk, och bara för arter med öppnad källa (#3725)', () => {
  const sources = new Set(read('sources').sources.map(s => s.id));
  const withSize = species.filter(s => s.size).map(s => s.id).sort();
  assert.deepEqual(withSize, ['homo-erectus', 'neandertalare', 'sapiens']);
  for (const s of species.filter(s => s.size)) {
    for (const id of s.size.sources) assert.ok(sources.has(id), s.id + ': ' + id);
    for (const lang of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(s.size.scope[lang]?.trim(), s.id + ': ' + lang);
    for (const key of ['height', 'mass']) {
      const m = s.size[key];
      assert.ok(m.lo > 0 && m.hi > m.lo && Number.isInteger(m.n) && m.n > 0, s.id + ' ' + key);
    }
  }
  // Källvärdena ur Will m.fl. 2017, tabell 3 och 4
  const sap = species.find(s => s.id === 'sapiens').size;
  assert.deepEqual([sap.height.lo, sap.height.hi, sap.height.n, sap.mass.lo, sap.mass.hi, sap.mass.n], [144.8, 191.6, 60, 42.7, 91.3, 57]);
});
