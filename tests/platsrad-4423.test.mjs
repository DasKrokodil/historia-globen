// Platsraden i händelsekortet (#4423): aldrig "…", texten skrivs aldrig om, och en upplysning om att platsen är osäker tas aldrig bort.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { placeLine, PLACE_LINE_WHOLE } from '../js/ui/bildtext.js';

test('platsraden är en hel början av platstexten för alla händelser och språk', () => {
  const events = JSON.parse(fs.readFileSync(new URL('../data/events.json', import.meta.url))).events;
  let shortened = 0;
  for (const e of events) for (const text of Object.values(e.place ?? {})) {
    const line = placeLine(text);
    assert.ok(text.trim().startsWith(line), `${e.id}: raden är inte början av texten`);
    assert.ok(!line.endsWith('…') || text.trim() === line, `${e.id}: raden slutar på …`);
    if (line !== text.trim()) { shortened++; assert.ok(text.length > PLACE_LINE_WHOLE); }
  }
  assert.ok(shortened > 0);
});

test('osäkerheten om platsen står kvar', () => {
  const long = `${'Nära staden Plataiai i Boiotien, Grekland, på slätten norr om berget Kithairon'}; den exakta platsen är osäker och flera fält har föreslagits av forskare`;
  assert.equal(placeLine(long), long);
});
