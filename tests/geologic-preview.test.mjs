// Den dolda förhandsvisningen av jordens läge (#3778): flaggan ?geologi=1 och tiden ur &ma=. Själva monteringen prövas i webbläsaren.
import test from 'node:test';
import assert from 'node:assert/strict';
import { geologicPreview, previewMa, startsInGeologic, visibleTours, DEFAULT_PREVIEW_MA, PROVA_START } from '../js/geologic-preview.js';
import { geologicAllowed, GEOLOGIC_ENABLED } from '../js/state.js';

test('förhandsvisningen kräver ?geologi=1 i adressen', () => {
  assert.equal(geologicPreview('?geologi=1'), true);
  assert.equal(geologicPreview('?a=b&geologi=1&ma=252'), true);
  for (const s of ['', '?geologi=0', '?geologi=10', '?xgeologi=1', '?geologi', null, undefined]) assert.equal(geologicPreview(s), false, String(s));
});

test('tiden i förhandsvisningen ur &ma= ligger inom domänen, annars 66', () => {
  assert.equal(previewMa('?geologi=1&ma=252'), 252);
  assert.equal(previewMa('?geologi=1&ma=0.5'), 0.5);
  assert.equal(previewMa('?geologi=1&ma=99999'), 4600);
  assert.equal(previewMa('?geologi=1&ma=-3'), 0);
  for (const s of ['?geologi=1', '?geologi=1&ma=', '?geologi=1&ma=abc', '']) assert.equal(previewMa(s), DEFAULT_PREVIEW_MA, s);
});

// #4100: filerna som förhandsvisningen hämtar måste följa med bygget, annars ger de 404 i dist/ (som webbläsartestet i CI serverar).
test('bygget kopierar de datafiler som förhandsvisningen hämtar', async () => {
  const { readFileSync } = await import('node:fs');
  const build = readFileSync(new URL('../scripts/build-site.sh', import.meta.url), 'utf8');
  const src = readFileSync(new URL('../js/geologic-preview.js', import.meta.url), 'utf8');
  const files = [...src.matchAll(/load\('(data\/[^']+\.json)'\)/g)].map(m => m[1]);
  assert.ok(files.length >= 2, 'förhandsvisningen hämtar skalan och kartstegen');
  for (const f of files) assert.match(build, new RegExp(`^copy ${f.replace(/[.]/g, '\\.')}$`, 'm'), `${f} saknas i scripts/build-site.sh`);
});

test('adressen får läsa jordens läge bara med flaggan (eller när det är slaget på för alla)', () => {
  assert.equal(geologicAllowed('?geologi=1'), true);
  assert.equal(geologicAllowed('?geologi=1&ma=5'), true);
  assert.equal(geologicAllowed(''), GEOLOGIC_ENABLED);
  assert.equal(geologicAllowed('?geologi=0'), GEOLOGIC_ENABLED);
  assert.equal(geologicAllowed(null), GEOLOGIC_ENABLED);
});

test('förhandsvisningen startar i människans läge om adressen inte ber om en tid (#1517)', () => {
  assert.equal(startsInGeologic('?geologi=1'), false);
  assert.equal(startsInGeologic('?geologi=1&ma='), false);
  assert.equal(startsInGeologic('?geologi=1&ma=abc'), false);
  assert.equal(startsInGeologic('?geologi=1&ma=252'), true);
  assert.equal(startsInGeologic('?geologi=1&ma=0'), true);
  assert.equal(startsInGeologic(null), false);
});

test('jordens läge är på för alla (#4659) och ?prova=jorden gör varken till eller från', () => {
  assert.equal(GEOLOGIC_ENABLED, true);
  for (const s of ['', '?prova=jorden', '?prova=dittar,jorden', '?vy=dagens', null]) assert.equal(geologicAllowed(s), true, String(s));
  assert.equal(previewMa('?prova=jorden', PROVA_START.ma), PROVA_START.ma);
  assert.equal(previewMa('?prova=jorden&ma=90', PROVA_START.ma), 90);
});

test('dinosaurieturerna (Paleobiology Database, licensen #52 ej kontrollerad) visas inte för besökare', () => {
  assert.deepEqual(visibleTours(false), ['pangea', 'bergskedjorna']);
  assert.deepEqual(visibleTours(true), ['pangea', 'dinosaurernas-tid', 'fjaderdinosaurierna', 'rekordjattarna', 'bergskedjorna']);
});
