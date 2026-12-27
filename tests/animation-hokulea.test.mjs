// Animationen av Hōkūleʻas resa 1976 (#4739): dagarna, vägen och navigatörerna följer källorna.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { vinkel } from '../js/animationer/bana.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const animationer = las('data/moments.json').moments.filter(m => m.type === 'animation');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));

test('Hōkūleʻa 1976: källans tre dagar, ingen instrumenthemresa, och vägen går från Maui förbi Mataiva till Papeʻete', () => {
  const post = animationer.find(m => m.event === 'hokulea-seglar-till-tahiti-1976'), { rows, places, start, figures } = las(post.track);
  const dag = timme => new Date(Date.parse(start) + timme * 3600e3).toISOString().slice(0, 10), rad = namn => rows[places.find(p => p.name.sv.startsWith(namn)).row];
  assert.deepEqual(['Honolua', 'Mataiva', 'Papeʻete'].map(n => dag(rad(n)[1])), ['1976-05-01', '1976-06-01', '1976-06-04']);
  assert.deepEqual(figures, ['hokulea-canoe']);
  assert.ok(vinkel([rows.at(-1)[3], rows.at(-1)[2]], byId[post.event].location.coordinates) * 6371 < 5);
  assert.ok(rows.every((r, i) => !i || r[1] > rows[i - 1][1]));
  assert.ok(rows.filter(r => r[1] >= post.steps[2].hour).every(r => r[2] < 0)); // steget om ekvatorn kommer när kanoten har passerat den
  assert.match(post.caption.sv, /ungefärlig.*tre dagar.*uträknade.*stiltje.*Kawika Kapahulehua.*Hemresan gjordes med instrument/);
  assert.ok(post.steps[1].text.sv.includes('Mau Piailug från ön Satawal'));
});
