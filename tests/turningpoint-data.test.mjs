// Vändpunkter (#465, #2612, beslut 2026-11-13): pilotens händelser har text på alla fem språk och källor som står i händelsens sources.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const events = JSON.parse(readFileSync(new URL('../data/events.json', import.meta.url))).events;
const sources = new Set(JSON.parse(readFileSync(new URL('../data/sources.json', import.meta.url))).sources.map(s => s.id));
const med = events.filter(e => e.turningPoint);

test('vändpunktspiloten har högst fem händelser (beslut 2026-11-13 punkt 5)', () => {
  assert.ok(med.length >= 1, 'minst en händelse har fältet');
  assert.ok(med.length <= 5, `för många vändpunkter: ${med.map(e => e.id).join(', ')}`);
});

test('varje vändpunkt har text på alla fem språk och källor som finns och står i händelsens sources', () => {
  for (const e of med) {
    const tp = e.turningPoint;
    for (const lang of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(tp.text?.[lang]?.length > 20, `${e.id}: texten saknar ${lang}`);
    assert.ok(tp.sources?.length >= 1, `${e.id}: källa saknas`);
    for (const s of tp.sources) {
      assert.ok(sources.has(s), `${e.id}: källan ${s} finns inte i sources.json`);
      assert.ok(e.sources.includes(s), `${e.id}: källan ${s} står inte i händelsens sources`);
    }
  }
});
