// Porträtt på globen (#5326, beslut 2026-12-29): pilot med 10–15 personer, bara fria porträtt av avlidna, märkta i kortets bildtext.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const handelser = JSON.parse(readFileSync(new URL('../data/events.json', import.meta.url), 'utf8'));
const lista = Array.isArray(handelser) ? handelser : handelser.events;
const portratt = lista.filter(e => e.figure === 'portrait');
const FRIA = /^(Public domain|CC0|CC BY( [\d.]+)?)$/;

test('pilotens porträtt är 10–15 personer', () => {
  assert.ok(portratt.length >= 10 && portratt.length <= 15, `${portratt.length} porträtt`);
  for (const e of portratt) assert.equal(e.kind, 'person', `${e.id} är ingen person`);
});

test('varje porträtt är en fri bild av en avliden person med bildtext på alla språk', () => {
  for (const e of portratt) {
    assert.ok(e.image?.file, `${e.id} saknar bild`);
    const licens = typeof e.image.license === 'string' ? e.image.license : e.image.license?.en;
    assert.match(licens, FRIA, `${e.id}: licensen "${licens}" är inte fri`);
    assert.ok(e.end !== undefined && e.end < 2025 && e.end > e.start, `${e.id} har inget dödsår i det förflutna`);
    assert.ok(['source-checked', 'two-sources'].includes(e.review), `${e.id} är inte källkontrollerad`);
    for (const språk of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(e.image.caption?.[språk], `${e.id} saknar bildtext på ${språk}`);
  }
});
