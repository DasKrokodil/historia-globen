import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { showsGapNote, GAP_NOTE_FROM, GAP_NOTE_BEFORE } from '../js/map-gap-note.js';

test('kartnoten (#4493) visas mellan 3000 f.Kr. och 1879 när rikeslagret är på och inget följs', () => {
  assert.equal(showsGapNote({ year: 1325, areasOn: true }), true);
  assert.equal(showsGapNote({ year: GAP_NOTE_FROM, areasOn: true }), true);
  assert.equal(showsGapNote({ year: GAP_NOTE_FROM - 1, areasOn: true }), false, 'före staterna finns ingen källbrist att förklara');
  assert.equal(showsGapNote({ year: GAP_NOTE_BEFORE, areasOn: true }), false);
  assert.equal(showsGapNote({ year: 1325, areasOn: false }), false);
  assert.equal(showsGapNote({ year: 1325, areasOn: true, focus: { type: 'war' } }), false);
  assert.equal(showsGapNote({ year: 1325, areasOn: true, range: { from: 1300, to: 1400 } }), false);
});

test('kartnotens text finns på alla fem språken och står i sidhuvudet', () => {
  for (const lang of ['sv', 'en', 'de', 'es', 'fr']) {
    const ui = JSON.parse(readFileSync(new URL(`../data/ui/${lang}.json`, import.meta.url), 'utf8'));
    assert.ok(ui['map.gapNote']?.length > 10, lang);
  }
  assert.match(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), /id="map-gap-note"[^>]*data-i18n="map\.gapNote"/);
});
