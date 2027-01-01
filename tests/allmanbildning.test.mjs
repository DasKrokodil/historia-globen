// Allmänbildningsquizet, spåret konst (#1126): datan (källor, nivåer, ett rätt svar) och reglerna (js/allmanbildning-rules.js).
// Kör: node --test tests/allmanbildning.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { LEVELS, OPTIONS, TIME_GAP, playable, nextArtQuestion, optionsOf, optionKey, answerOf, isRight, periodGap } from '../js/allmanbildning-rules.js';

const read = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const doc = read('data/allmanbildning/konst.json');
const qs = doc.questions;
const sources = new Map(read('data/sources.json').sources.map(s => [s.id, s]));
const langs = ['sv', 'en', 'de', 'es', 'fr'];

test('piloten: högst 20 frågor, unika id och alla nivåer finns', () => {
  assert.ok(qs.length > 0 && qs.length <= 20, `${qs.length} frågor`);
  assert.equal(new Set(qs.map(q => q.id)).size, qs.length);
  for (const level of LEVELS) assert.ok(qs.some(q => q.level === level), level);
});

test('varje fråga har giltig nivå, år före 1900, källor som finns och texter på fem språk', () => {
  for (const q of qs) {
    assert.ok(LEVELS.includes(q.level), `${q.id}: nivå ${q.level}`);
    assert.ok(['artist', 'time'].includes(q.ask), q.id);
    assert.equal(q.review, 'source-checked', q.id);
    assert.ok(Number.isInteger(q.start) && Number.isInteger(q.end) && q.start <= q.end && q.end < 1900, `${q.id}: år`);
    assert.ok(q.sources?.length, `${q.id}: källa saknas`);
    for (const id of [...q.sources, q.image.source]) assert.ok(sources.has(id), `${q.id}: källan ${id} saknas`);
    for (const text of [q.title, q.place, q.image.alt, ...(q.note ? [q.note] : [])]) {
      for (const l of langs) assert.ok(text?.[l], `${q.id}: ${l} saknas`);
    }
    assert.match(q.image.file, new RegExp(`^images/allmanbildning/konst/${q.id}\\.webp$`));
    assert.match(q.image.url, /^https:\/\/(images\.metmuseum\.org|openaccess-cdn\.clevelandart\.org)\//);
    assert.equal(q.image.license, 'CC0', q.id);
    assert.ok(q.image.credit, q.id);
    assert.ok(playable(q), `${q.id}: kan inte visas`);
  }
});

test('varje fråga har exakt ett rätt svar, och felsvaren är säkert fel', () => {
  const artists = new Set(qs.map(q => q.artist).filter(Boolean));
  for (const q of qs) {
    const options = optionsOf(q, () => 0.5);
    assert.equal(options.length, OPTIONS, q.id);
    assert.equal(new Set(options.map(optionKey)).size, OPTIONS, `${q.id}: dubbletter`);
    assert.equal(options.filter(v => isRight(q, v)).length, 1, `${q.id}: antal rätta`);
    if (q.ask === 'artist') {
      // Felsvaren är konstnärer vars verk och källa finns i filen
      for (const name of q.distractors) assert.ok(artists.has(name), `${q.id}: ${name}`);
    } else {
      for (const p of q.distractors) {
        assert.ok(periodGap(p, answerOf(q)) >= TIME_GAP[q.level], `${q.id}: ${p.join('–')} ligger för nära`);
        assert.ok(p[0] <= p[1] && p[1] <= 1900, `${q.id}: ${p.join('–')}`);
        assert.equal(p[0] === p[1], q.start === q.end, `${q.id}: formen får inte avslöja svaret`);
      }
      for (const a of q.distractors) for (const b of q.distractors) if (a !== b) assert.ok(periodGap(a, b) > 0, `${q.id}: felsvaren överlappar`);
    }
  }
});

test('en fråga vars bildfil saknas visas inte', () => {
  const q = qs.find(x => x.level === 'latt');
  assert.equal(playable(q, new Set([q.id])), false);
  assert.equal(playable({ ...q, image: undefined }), false);
  const level = qs.filter(x => x.level === 'latt');
  const missing = new Set(level.slice(1).map(x => x.id));
  for (let i = 0; i < 5; i++) assert.equal(nextArtQuestion(qs, 'latt', new Set(), missing).id, level[0].id);
  assert.equal(nextArtQuestion(qs, 'latt', new Set(), new Set(level.map(x => x.id))), null);
});

test('frågorna upprepas inte förrän alla på nivån har kommit', () => {
  const asked = new Set(), n = qs.filter(q => q.level === 'medel').length;
  for (let i = 0; i < n; i++) asked.add(nextArtQuestion(qs, 'medel', asked).id);
  assert.equal(asked.size, n);
  assert.ok(nextArtQuestion(qs, 'medel', asked));
});

test('bildfilerna som finns är små nog', () => {
  for (const q of qs) {
    const url = new URL(`../${q.image.file}`, import.meta.url);
    if (existsSync(url)) assert.ok(statSync(url).size <= 150_000, `${q.id}: för stor bild`);
  }
});

test('hamta_lokalt.py --allmanbildning hittar just de frågor vars bildfil saknas', () => {
  const code = `
import importlib.util, json, sys, tempfile, pathlib
spec = importlib.util.spec_from_file_location('hl', 'tools/hamta_lokalt.py'); hl = importlib.util.module_from_spec(spec); spec.loader.exec_module(hl)
rot = pathlib.Path(tempfile.mkdtemp()); (rot / 'data/allmanbildning').mkdir(parents=True); (rot / 'img').mkdir()
(rot / 'img/a.webp').write_bytes(b'x')
frag = lambda i: {'id': i, 'image': {'file': 'img/' + i + '.webp', 'url': 'https://example.org/' + i + '.jpg'}}
(rot / 'data/allmanbildning/konst.json').write_text(json.dumps({'questions': [frag('a'), frag('b')]}))
print(json.dumps(hl.allmanbildning(rot)))
`;
  const out = JSON.parse(execFileSync('python3', ['-c', code], { cwd: new URL('..', import.meta.url), encoding: 'utf8' }));
  assert.deepEqual(out, [{ ref: 'https://example.org/b.jpg', id: 'b', passa: false, filnamn: 'b' }]);
});
