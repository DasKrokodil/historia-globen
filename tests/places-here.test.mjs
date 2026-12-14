// "Länder och landskap här" (#1954): vilka platser raden listar, och att konturens linje når 3:1 (WCAG 1.4.11) mot det den ligger mot.
// Körs med node --test 'tests/*.test.mjs'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { placesHere, HERE_MAX } from '../js/ui/places-here.js';
import { hexToRgb, kontrast, blanda } from './farg-berakning.mjs';

const json = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const places = json('data/platser.json').places.filter(p => p.review !== 'draft');
const names = (lon, lat) => placesHere(places, lon, lat).map(p => p.id);

test('raden listar landskapet före landet under en punkt (Skåne före Sverige)', () => {
  const ids = names(13.5, 55.9); // nära Lund
  assert.ok(ids.includes('skane') && ids.includes('sverige'), ids.join());
  assert.ok(ids.indexOf('skane') < ids.indexOf('sverige'), 'det minsta först');
});

test('raden är tom i havet och utan punkt, och har högst HERE_MAX knappar', () => {
  assert.deepEqual(names(-30, 30), []);
  assert.deepEqual(placesHere(places, null, null), []);
  for (const [lon, lat] of [[13.5, 55.9], [174, -41], [15, 62]]) assert.ok(names(lon, lat).length <= HERE_MAX);
});

test('Aotearoa har en knapp över Nordön och ingen över Sverige', () => {
  assert.deepEqual(names(175.5, -38), ['aotearoa']);
  assert.ok(!names(175.5, -38).includes('sverige'));
});

// Konturen (layers/places.js, drawHints): ljus kärna med mörk kant under, prickad. Kärnan mot kanten är det linjen syns genom.
test('konturens linje har minst 3:1 mot sin mörka kant, över land och över hav (WCAG 1.4.11)', () => {
  const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');
  const land = hexToRgb(css.match(/--land:\s*(#[0-9a-f]{6})/i)[1]), ocean = hexToRgb(css.match(/--ocean:\s*(#[0-9a-f]{6})/i)[1]);
  const core = [246, 230, 190], casing = [12, 24, 44];
  for (const [name, under] of [['land', land], ['hav', ocean]]) {
    const edge = blanda(casing, under, 0.55), line = blanda(core, under, 0.95);
    assert.ok(kontrast(line, edge) >= 3, `kärnan mot kanten över ${name}: ${kontrast(line, edge).toFixed(2)}`);
  }
  // Kanten mot landet, där kärnan ensam skulle vara svag (kärnan mot land ligger under 3:1, därför finns kanten)
  assert.ok(kontrast(blanda(casing, land, 0.55), land) >= 3, 'kanten mot land');
});
