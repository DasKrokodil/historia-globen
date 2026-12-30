import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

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

test('åtta skilda märken kan läsas utan färg (#1877)', () => {
  const letters = { denisovaner: 'D', 'homo-erectus': 'E', 'homo-floresiensis': 'F',
    'homo-luzonensis': 'L', 'homo-naledi': 'H', sapiens: 'S', neandertalare: 'N', 'arkaisk-manniska': 'A' };
  assert.deepEqual(species.map(s => s.id).sort(), Object.keys(letters).sort());
  assert.equal(new Set(species.map(s => s.marker.shape)).size, species.length);
  for (const s of species) {
    assert.equal(s.marker.letter, letters[s.id]);
    assert.match(s.marker.shape, /^(circle|triangle|square|diamond|hexagon|cross|ring|star)$/);
    assert.match(s.color, /^#[0-9a-f]{6}$/i);
  }
  assert.equal(species.find(s => s.id === 'sapiens').color, '#eb6473');
});

test('tidsaxeln avser fynden, med särskild nollpunkt för kalibrerat BP (#2158)', () => {
  assert.equal(timeScope, 'find');
  const ages = {
    denisovaner: [48000, 32000], 'homo-erectus': [117000, 108000],
    'homo-floresiensis': [100000, 60000], 'homo-luzonensis': [67000, 67000], 'homo-naledi': [335000, 236000],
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
  assert.deepEqual(withSize, ['homo-erectus', 'homo-floresiensis', 'homo-naledi', 'neandertalare', 'sapiens']);
  for (const s of species.filter(s => s.size)) {
    for (const id of s.size.sources) assert.ok(sources.has(id), s.id + ': ' + id);
    for (const lang of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(s.size.scope[lang]?.trim(), s.id + ': ' + lang);
    for (const key of ['height', 'mass']) {
      const m = s.size[key];
      assert.ok(m.lo > 0 && m.hi >= m.lo && Number.isInteger(m.n) && m.n > 0, s.id + ' ' + key);
      if (m.lo === m.hi) assert.equal(m.n, 1, s.id + ' ' + key + ': ett värde betyder en individ');
    }
  }
  // Källvärdena ur Will m.fl. 2017, tabell 3 och 4
  const sap = species.find(s => s.id === 'sapiens').size;
  assert.deepEqual([sap.height.lo, sap.height.hi, sap.height.n, sap.mass.lo, sap.mass.hi, sap.mass.n], [144.8, 191.6, 60, 42.7, 91.3, 57]);
});

test('nutida referens för kroppskonturerna har källa, text på fem språk och ritas mellan kvinnors och mäns medel (#3725)', () => {
  const doc = read('arter');
  const sources = new Set(read('sources').sources.map(s => s.id));
  const r = doc.reference;
  assert.deepEqual([r.height.women, r.height.men, r.height.drawn], [159, 171, 165]);
  assert.equal(r.height.drawn, (r.height.women + r.height.men) / 2);
  for (const id of r.sources) assert.ok(sources.has(id), id);
  for (const lang of ['sv', 'en', 'de', 'es', 'fr']) { assert.ok(r.label[lang]?.trim(), lang); assert.ok(r.scope[lang]?.trim(), lang); }
  // LB1-skelettet: källorna skiljer sig (Smithsonian 106 cm och 30 kg, Jungers 2016 1,05 m och 27,5 kg, Baab 2016 1,00–1,09 m), så måtten är ett spann (DasKrokodils ja 2026-12-20, #3725)
  const fl = species.find(s => s.id === 'homo-floresiensis').size;
  assert.deepEqual([fl.height.lo, fl.height.hi, fl.height.n, fl.mass.lo, fl.mass.hi, fl.mass.n], [100, 109, 1, 27.5, 30, 1]);
  assert.deepEqual(fl.sources, ['si-humanorigins-floresiensis', 'jungers-2016-body-size', 'baab-2016-lb1']);
  assert.match(fl.scope.sv, /Källorna skiljer sig/);
});

test('Homo naledi: längd och vikt ur Berger m.fl. 2015 (eLife, CC BY) och ett fynd i Dinaledikammaren (#3725)', () => {
  const n = species.find(s => s.id === 'homo-naledi');
  assert.deepEqual([n.size.height.lo, n.size.height.hi, n.size.height.n, n.size.mass.lo, n.size.mass.hi, n.size.mass.n], [144.5, 147.8, 1, 39.7, 55.8, 8]);
  // Will m.fl. 2017 ger lägre värden och nämns i scope (granskning 2026-12-19)
  assert.deepEqual(n.size.sources, ['elife-berger-2015', 'will-2017-body-size']);
  assert.deepEqual(n.sources, ['elife-berger-2015', 'will-2017-body-size', 'dirks-2017-dinaledi']);
  assert.equal(read('sources').sources.find(s => s.id === 'elife-berger-2015').license, 'CC BY 4.0');
  assert.ok(read('teman').themes?.find?.(t => t.id === 'manniskoarter')?.species.includes('homo-naledi') ?? JSON.stringify(read('teman')).includes('"homo-naledi"'));
});

test('artbilderna har fil, mått, licens, källa och text på fem språk, och en tolkning visas aldrig utan riktig bild (#3728)', () => {
  const sources = new Map(read('sources').sources.map(s => [s.id, s]));
  for (const s of species) {
    if (s.interpretation) assert.ok(s.image, s.id + ': tolkning utan riktig bild');
    for (const img of [s.image, s.interpretation].filter(Boolean)) {
      assert.ok(existsSync(new URL('../' + img.file, import.meta.url)), img.file);
      assert.ok(img.width > 0 && img.height > 0 && img.credit, img.file);
      assert.equal(sources.get(img.source)?.license, img.license, img.file);
      for (const lang of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(img.caption[lang]?.trim(), img.file + ': ' + lang);
    }
  }
  assert.deepEqual(species.filter(s => s.interpretation).map(s => s.id).sort(), ['denisovaner', 'homo-floresiensis', 'sapiens']);
});
