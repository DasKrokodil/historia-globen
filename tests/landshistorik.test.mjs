// Landets historia i korthet (#2557, steg 3a): fältet history på ett land i data/platser.json har alla fem språk, kort text, källor som finns
// i sources.json och högst source-checked; rubriken finns på alla fem språk. Visningen i platskortet provas i webbläsaren (tests/webblasare.mjs).
// Körs med node --test 'tests/*.test.mjs'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const json = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const MAX = { sv: 300, en: 380, de: 380, es: 380, fr: 380 };
const places = json('data/platser.json').places;
const srcIds = new Set(json('data/sources.json').sources.map(s => s.id));
const withHistory = places.filter(p => p.history);

test('Sverige, Polen och Aotearoa har landets historia i korthet (exemplen i steg 3a)', () => {
  for (const id of ['sverige', 'polen', 'aotearoa']) assert.ok(withHistory.some(p => p.id === id), `${id} saknar history`);
});

test('history finns bara på länder och har alla fem språk inom gränsen', () => {
  for (const p of withHistory) {
    assert.equal(p.type, 'country', `${p.id}: history bara på länder`);
    for (const l of LANGS) {
      assert.ok(p.history[l], `${p.id}: history saknar ${l}`);
      assert.ok(p.history[l].length <= MAX[l], `${p.id}: history.${l} är ${p.history[l].length} tecken (högst ${MAX[l]})`);
    }
  }
});

test('history har minst en källa som finns och är högst source-checked', () => {
  for (const p of withHistory) {
    assert.ok(p.history.sources.length >= 1, `${p.id}: källa saknas`);
    for (const s of p.history.sources) assert.ok(srcIds.has(s), `${p.id}: källan ${s} finns inte i sources.json`);
    assert.ok(['draft', 'source-checked'].includes(p.history.review), `${p.id}: review ${p.history.review} (högst source-checked)`);
  }
});

test('rubriken place.history finns på alla fem språk', () => {
  for (const l of LANGS) assert.ok(json(`data/ui/${l}.json`)['place.history'], `place.history saknas på ${l}`);
});
