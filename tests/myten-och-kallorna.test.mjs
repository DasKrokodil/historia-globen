// Provläget Myten och källorna (#4977): bilderna i datan finns, har källa och är beskrivna, och samlingen står i tidsordning.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { forvarning, ordnade, sidor } from '../js/myten-och-kallorna.js';

const url = f => new URL(`../${f}`, import.meta.url), las = f => JSON.parse(fs.readFileSync(url(f), 'utf8'));
const poster = las('data/missuppfattningar.json').misconceptions, med = poster.filter(m => m.compare);
const SPRAK = ['sv', 'en', 'de', 'es', 'fr'];

test('varje bild i datan finns, är under 150 kB, har en källa och är beskriven på fem språk', () => {
  const kallor = new Set(las('data/sources.json').sources.map(s => s.id));
  assert.ok(med.length >= 2);
  for (const m of med) for (const s of sidor(m)) {
    const { image, caption, alt } = m.compare[s];
    assert.ok(fs.statSync(url(image.file)).size < 150_000, image.file);
    assert.ok(kallor.has(image.source), image.source);
    for (const l of SPRAK) for (const x of [caption, alt, image.license]) assert.ok(x[l], `${m.id}: ${l}`);
  }
});

test('ingen bild i images/myter saknar post', () => {
  assert.deepEqual(fs.readdirSync(url('images/myter')).map(f => `images/myter/${f}`).sort(), med.flatMap(m => sidor(m).map(s => m.compare[s].image.file)).filter(f => f.startsWith('images/myter/')).sort());
});

test('en jämförelse har alltid ett sant påstående som rubrik, och mått står på båda sidorna eller ingen', () => {
  for (const m of med) {
    for (const l of SPRAK) assert.ok(m.trueClaim?.[l], `${m.id}: ${l}`);
    assert.equal(Boolean(m.compare.myth?.height), Boolean(m.compare.sources.height), m.id);
  }
});

test('mytens bild visas aldrig ensam, och känsliga ämnen har ingen mytbild', () => {
  for (const m of med) assert.ok(m.compare.sources, m.id);
  for (const id of ['tasmanska-aboriginer-dog-ut-1876', 'moriori-var-ett-formaoriskt-folk', 'stora-zimbabwe-byggdes-av-utomstaende']) {
    assert.deepEqual(sidor(poster.find(m => m.id === id)), ['sources'], id);
  }
  assert.deepEqual(sidor({}), []);
});

test('fotot av Fanny Cochrane Smith har en förvarning, på fem språk', () => {
  assert.deepEqual(poster.filter(forvarning).map(m => m.id), ['tasmanska-aboriginer-dog-ut-1876']);
  for (const l of SPRAK) for (const k of ['deceased', 'showImage']) assert.ok(las(`data/ui/${l}.json`)[`prova.myt.${k}`], `${l}: ${k}`);
});

test('samlingen ordnas efter händelsens år, annars postens eget', () => {
  const byId = { a: { start: 1500 }, b: { start: -300 } };
  assert.deepEqual(ordnade([{ id: 1, events: ['a'] }, { id: 2, year: 700 }, { id: 3, events: ['b'] }], byId).map(m => m.id), [3, 2, 1]);
});
