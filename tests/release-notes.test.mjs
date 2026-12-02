import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { releaseNotes } from '../js/release-notes.js';
const text = Object.fromEntries(['sv', 'en', 'de', 'es', 'fr'].map(l => [l, 'Testtext']));
const entry = (version = '1.0.0', date = '2026-01-01') => ({ version, date, points: Array.from({ length: 3 }, () => ({ ...text })) });
const doc = releases => ({ schema: 'historia-globen/nytt@1', releases });
test('publicerade releasepunkter är kompletta på fem språk (#553)', () => {
  assert.doesNotThrow(() => releaseNotes(JSON.parse(readFileSync(new URL('../data/nytt.json', import.meta.url)))));
  assert.deepEqual(releaseNotes(doc([])), []);
  for (const bad of [null, {}, { releases: [] }, doc([entry('1.0.0-dev')]), doc([entry(), entry()]), doc([entry('1.0.0', '2026-02-30')])]) assert.throws(() => releaseNotes(bad));
  for (const size of [0, 2, 7]) { const e = entry(); e.points = Array.from({ length: size }, () => ({ ...text })); assert.throws(() => releaseNotes(doc([e]))); }
  for (const lang of ['sv', 'en', 'de', 'es', 'fr']) {
    const e = entry(); delete e.points[0][lang]; assert.throws(() => releaseNotes(doc([e])));
    e.points[0][lang] = ' '; assert.throws(() => releaseNotes(doc([e])));
  }
});
test('nyaste release först utan att ändra underlaget (#553)', () => {
  const entries = [entry('1.0.0'), entry('1.9.0', '2026-02-01'), entry('1.10.0', '2026-02-01')];
  assert.deepEqual(releaseNotes(doc(entries)).map(x => x.version), ['1.10.0', '1.9.0', '1.0.0']);
  assert.equal(entries[0].version, '1.0.0');
});
