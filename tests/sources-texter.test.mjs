// Om källorna, texterna (#4340, T-19): utkastmeningen är hel, antalen har tusentalsavstånd och står en gång,
// och källtitlarna har inga filsökvägar eller fältnamn.
// Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { formatCount, totalText } from '../js/ui/sources-batches.js';

const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const read = file => JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'));
const uiFor = lang => {
  const doc = read(`data/ui/${lang}.json`);
  return (key, vars) => (doc[key] ?? key).replace(/\{(\w+)\}/g, (m, k) => vars?.[k] ?? m);
};
const nbsp = text => text.replace(/[\u00a0\u202f]/g, ' ');

test('tusentalsavstånd efter språk', () => {
  assert.equal(nbsp(formatCount(11986, 'sv')), '11 986');
  assert.equal(formatCount(11986, 'de'), '11.986');
  assert.equal(formatCount(5, 'sv'), '5');
  assert.equal(nbsp(formatCount(5063, 'sv')), '5 063');
});

test('ett utkast ger en hel mening i ental, flera i flertal och inga utkast ingen mening', () => {
  const sv = uiFor('sv');
  const one = nbsp(totalText({ checked: 4153, two: 910, draft: 1 }, sv, 'sv'));
  assert.equal(one, '5 063 uppgifter har kontrollerad källa, och för 910 av dem stämmer också en andra källa. 1 uppgift är ett utkast.');
  assert.doesNotMatch(one, /1 är utkast/);
  assert.match(nbsp(totalText({ checked: 10, two: 2, draft: 12 }, sv, 'sv')), /12 uppgifter är utkast\.$/);
  const none = totalText({ checked: 10, two: 2, draft: 0 }, sv, 'sv');
  assert.doesNotMatch(none, /utkast/);
  assert.match(none, /\.$/);
});

test('utkastmeningen finns i ental och flertal på alla fem språk, med antalet i flertalet', () => {
  for (const lang of LANGS) {
    const doc = read(`data/ui/${lang}.json`);
    assert.match(doc['sources.draftOne'], /^1 /, `${lang}: sources.draftOne ska börja med 1`);
    assert.match(doc['sources.draftMany'], /\{draft\}/, `${lang}: sources.draftMany saknar {draft}`);
    assert.doesNotMatch(doc['sources.total'], /\{draft\}/, `${lang}: sources.total ska inte längre ha {draft}`);
    assert.match(totalText({ checked: 3, two: 1, draft: 1 }, uiFor(lang), lang), /1 /);
  }
});

test('källtitlarna har inga filsökvägar eller fältnamn', () => {
  const { sources } = read('data/sources.json');
  const dirty = sources.filter(s => /\bdata\/|\btools\/|\bjs\/|\.(json|py|js|md)\b|\b(se )?fältet\b[^,.]*\bwikidata\b|fälten [A-Z]/.test(s.title));
  assert.deepEqual(dirty.map(s => s.id), [], 'källtitlar med sökvägar eller fältnamn');
});

test('sources.js skriver antalet en gång, med tusentalsavstånd, och Version sist i dialogen', () => {
  const src = readFileSync(new URL('../js/ui/sources.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /src-more-status/, 'raden under listan ska inte upprepa antalet');
  assert.match(src, /shown: nf\(more\.shown\), total: nf\(more\.total\)/);
  assert.match(src, /totalText\(counts, ui, LANG\)/);
  assert.ok(src.indexOf('class="src-version"') > src.indexOf('class="src-method"'), 'Version ska stå i dialogens fot, efter Hur vi kontrollerar källor');
});
