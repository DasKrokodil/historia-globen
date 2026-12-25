// Animationen av Panamakanalens öppning 1914 (#4739, docs/animationer.md): slussarnas klockslag är årsrapportens, och linjen är nära kanalens längd
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ruttLangd } from '../js/animationer/bana.js';

const doc = JSON.parse(fs.readFileSync(new URL('../data/moments.json', import.meta.url), 'utf8'));

test('Panamakanalen 1914: Ancon är vid slussarna vid årsrapportens klockslag, och linjen är nära 82 km', () => {
  const m = doc.moments.find(x => x.event === 'panamakanalen-oppnas' && x.scene === 'rutt'), { rows, start } = JSON.parse(fs.readFileSync(new URL(`../${m.track}`, import.meta.url)));
  const lokal = lat => { const [, h] = rows.find(r => r[2] === lat).slice(0, 2); return Date.parse(start) / 60e3 + h * 60 - 5 * 60 - Date.parse('1914-08-15T00:00Z') / 60e3; }; // minuter efter midnatt i Panama
  for (const [namn, lat, tid] of [['Cristóbal', 9.35, 7 * 60 + 10], ['in i Gatun', 9.2829, 8 * 60 + 6], ['ut ur Gatun', 9.2674, 9 * 60 + 15], ['in i Pedro Miguel', 9.0155, 12 * 60 + 51], ['ut ur Pedro Miguel', 9.0115, 13 * 60 + 19],
    ['in i Miraflores', 9.0023, 13 * 60 + 55], ['ut ur Miraflores', 8.9943, 15 * 60 + 23], ['Panamabukten', 8.888, 16 * 60 + 50]]) assert.ok(Math.abs(lokal(lat) - tid) < 1, `${namn}: ${lokal(lat)}`);
  assert.ok(rows.every((r, i) => !i || r[1] > rows[i - 1][1]));
  const km = ruttLangd(rows) * 6371;
  assert.ok(km > 82 * 0.9 && km < 82 * 1.05, `${km} km`);
});
