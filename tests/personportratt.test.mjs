// Porträtt på globen (#5326, utvidgat i #5604, beslut 2026-12-31): alla personer i temat med en fri porträttbild av en avliden, märkta i kortets bildtext.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PORTRATTSMITT } from '../js/figurer-portratt.js';

const handelser = JSON.parse(readFileSync(new URL('../data/events.json', import.meta.url), 'utf8'));
const lista = Array.isArray(handelser) ? handelser : handelser.events;
const portratt = lista.filter(e => e.figure === 'portrait');
const FRIA = /^(Public domain|CC0|CC BY(-SA)?( [\d.]+)?( [A-Z]{2})?)$/;
const kod = readFileSync(new URL('../js/figurer.js', import.meta.url), 'utf8');

test('porträtten är de flesta av personerna, och bara personer', () => {
  assert.ok(portratt.length >= 100 && portratt.length <= 148, `${portratt.length} porträtt`);
  for (const e of portratt) assert.equal(e.kind, 'person', `${e.id} är ingen person`);
});

test('varje porträtt är en fri bild av en avliden person med bildtext på alla språk', () => {
  for (const e of portratt) {
    assert.ok(e.image?.file, `${e.id} saknar bild`);
    assert.ok(existsSync(new URL(`../${e.image.file}`, import.meta.url)), `${e.id}: filen ${e.image.file} finns inte`);
    const licens = typeof e.image.license === 'string' ? e.image.license : e.image.license?.en;
    assert.match(licens, FRIA, `${e.id}: licensen "${licens}" är inte fri`);
    assert.ok(e.end !== undefined && e.end <= 2025 && e.end > e.start, `${e.id} har inget dödsår i det förflutna`);
    assert.ok(['source-checked', 'two-sources'].includes(e.review), `${e.id} är inte källkontrollerad`);
    for (const språk of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(e.image.caption?.[språk], `${e.id} saknar bildtext på ${språk}`);
  }
});

test('högst fem porträtt samtidigt, tre på smal skärm', () => {
  assert.match(kod, /MAX_PORTRATT = 5, MAX_PORTRATT_NARROW = 3/);
});

test('varje beskärning hör till ett porträtt och ligger inom bilden', () => {
  const ids = new Set(portratt.map(e => e.id));
  for (const [id, v] of Object.entries(PORTRATTSMITT)) {
    assert.ok(ids.has(id), `${id} har en beskärning men inget porträtt`);
    const [x, y = 0.5, forstor = 1] = [v].flat();
    assert.ok(x > 0 && x < 1 && y > 0 && y < 1 && forstor >= 1 && forstor <= 3, `${id}: ${v}`);
  }
});
