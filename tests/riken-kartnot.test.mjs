// Kartnoten om tomma ytor i rikeslagrets förklaring (#4318): Cliopatria ritar inte gränser för alla stater och samhällen,
// så en tom yta ska inte läsas som "ingen stat". Nyckeln finns på alla fem språk och används i rikesförklaringen.
// Att den syns när förklaringen är öppen prövas i webbläsaren (tests/webblasare.mjs, "Lager öppnas").
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ui = lang => JSON.parse(readFileSync(new URL(`../data/ui/${lang}.json`, import.meta.url), 'utf8'));
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];

test('noten finns på alla fem språk, nämner källan och har inga siffror (#4318)', () => {
  for (const lang of LANGS) {
    const text = ui(lang)['legend.noBorders'];
    assert.equal(typeof text, 'string', `legend.noBorders saknas på ${lang}`);
    assert.ok(text.includes('Cliopatria'), `noten nämner inte Cliopatria på ${lang}`);
    assert.ok(!/\d/.test(text), `noten har en siffra på ${lang}; siffror bara om de går att räkna fram`);
  }
  assert.notEqual(ui('en')['legend.noBorders'], ui('sv')['legend.noBorders'], 'engelskan är inte översatt');
});

test('rikesförklaringen (EmpireLegend) visar noten i sin utfällda lista (#4318)', () => {
  const src = readFileSync(new URL('../js/ui/legend.js', import.meta.url), 'utf8');
  const empire = src.slice(src.indexOf('export class EmpireLegend'));
  assert.ok(empire.length < src.length, 'EmpireLegend finns inte i legend.js');
  assert.match(empire, /id="el-body"[^\n]*class="rl-note el-note el-no-borders">\$\{esc\(ui\('legend\.noBorders'\)\)\}/);
});
