// Förklarande texter (#5284, punkt 5): omdöpt relation, begripligare tonade markörer, förklarad paus, årtalspennan och snedstrecken. Alla fem språk.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ui = Object.fromEntries(['sv', 'en', 'de', 'es', 'fr'].map(l => [l, JSON.parse(readFileSync(new URL(`../data/ui/${l}.json`, import.meta.url), 'utf8'))]));

test('"Ungefär samtidigt" förväxlas inte med knappen Samtidigt', () => {
  assert.equal(ui.sv['ff.relation.togetherApprox'], 'Händer nära i tid');
  for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.notEqual(ui[l]['ff.relation.togetherApprox'], ui[l]['ff.relation.together']);
});

test('tonade markörer: förklaringen säger "nära i tid, inte samtida" med {n} respektive {before}/{after}', () => {
  for (const l of ['sv', 'en', 'de', 'es', 'fr']) {
    for (const s of ui[l]['time.windowNote']) assert.match(s, /\{n\}/, l);
    assert.match(ui[l]['time.windowNoteAsym'], /\{before\}.*\{after\}/, l);
  }
  assert.match(ui.sv['time.windowNote'][1], /^Tonade markörer är nära i tid, inte samtida/);
});

test('Spela förklarar pausen, behåller sin början, och fr har hårda mellanrum', () => {
  assert.match(ui.sv['play.pausedFf'], /^Pausad vid ett nytt Visste du\?-kort, så att du hinner läsa$/);
  assert.match(ui.fr['play.pausedFf'], /«\u00a0Le saviez-vous\u00a0\?\u00a0»/);
  for (const l of ['en', 'de', 'es', 'fr']) assert.ok(ui[l]['play.pausedFf'].length > 30, l);
});

test('Hjälpen nämner pennan och snedstrecken på alla språk', () => {
  assert.match(ui.sv['help.s2t'], /pennan/);
  assert.match(ui.sv['help.s5t'], /Snedstrecken \/\//);
  for (const l of ['en', 'de', 'es', 'fr']) { assert.match(ui[l]['help.s5t'], / \/\/ /, l); }
});
