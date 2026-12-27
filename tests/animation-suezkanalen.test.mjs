// Animationen av Suezkanalens invigning 1869 (#4739, docs/animationer.md): klockslagen är den samtida skildringens, och linjen är lika lång som kanalen
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ruttLangd } from '../js/animationer/bana.js';

const doc = JSON.parse(fs.readFileSync(new URL('../data/moments.json', import.meta.url), 'utf8'));

test('Suezkanalen 1869: fartyget är vid källans platser vid källans klockslag, och linjen är nära källans 164 km', () => {
  const m = doc.moments.find(x => x.event === 'suezkanalen-oppnas' && x.scene === 'rutt'), { rows, start } = JSON.parse(fs.readFileSync(new URL(`../${m.track}`, import.meta.url)));
  const lokal = r => new Date(Date.parse(start) + r[1] * 3600e3 + 129 * 60e3).toISOString().slice(5, 16); // lokal tid i Port Said: 2 timmar och 9 minuter före Greenwich
  const vid = lat => rows.filter(r => r[2] === lat).map(lokal);
  assert.deepEqual(vid(31.2727), ['11-17T08:00']); // Port Said
  assert.deepEqual(vid(30.8556), ['11-17T13:15']); // Kantara
  assert.equal(vid(30.5664)[1], '11-19T12:00');    // avfärden från Timsahsjön
  assert.deepEqual(vid(30.4239), ['11-19T17:00']); // in i Bittersjöarna
  assert.equal(lokal(rows.at(-1)), '11-20T11:30'); // Suez redd
  assert.ok(rows.every((r, i) => !i || r[1] > rows[i - 1][1]));
  const km = ruttLangd(rows) * 6371;
  assert.ok(km > 164 * 0.95 && km < 164 * 1.05, `${km} km`);
});
