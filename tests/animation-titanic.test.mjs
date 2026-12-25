// Animationen om Titanic 1912 (#4739): utredningarnas tider och läge. Egen fil, så att grenar med nya animationer inte krockar.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { vinkel, girVid } from '../js/animationer/bana.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const animationer = las('data/moments.json').moments.filter(m => m.type === 'animation');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));

test('Titanic 1912: utredningarnas tider och läge, stegen följer klockan, och fartyget tonas bort först vid förlisningen', () => {
  const m = animationer.find(x => x.event === 'titanic-sjunker'), { rows, start, gone, quiet } = las(m.track);
  const nar = timme => new Date(Date.parse(start) + timme * 3600e3).toISOString().slice(0, 16); // fartygets tid
  assert.equal(nar(rows[0][1]), '1912-04-10T12:15');
  assert.deepEqual([rows[10][1], gone].map(h => nar(h + 0.005)), ['1912-04-14T23:40', '1912-04-15T02:20']); // timmarna har två decimaler
  assert.ok(Math.abs(rows[10][1] - (107 + 25 / 60)) < 0.01 && Math.abs(gone - (110 + 5 / 60)) < 0.01);
  assert.deepEqual(rows[10].slice(2), rows[11].slice(2));
  assert.equal(quiet, true);
  assert.equal(m.steps[4].hour, rows[10][1]); assert.equal(m.steps[5].hour, rows[10][1]); assert.equal(m.steps[6].hour, gone); // rubriken står kvar på den 14 april medan texten säger 23.40
  const vrak = vinkel([rows[11][3], rows[11][2]], byId[m.event].location.coordinates) * 6371;
  assert.ok(Math.abs(vrak - 24) < 1, `${vrak} km till vraket`); // talet i bildtexten
  const knop = vinkel([rows[9][3], rows[9][2]], [rows[10][3], rows[10][2]]) * 6371 / 1.852 / (rows[10][1] - rows[9][1]);
  assert.ok(knop > 20 && knop < 24, `${knop} knop`); // utredningen: omkring 22
  assert.ok(m.steps.at(-1).text.sv.includes('tragedi') && !/\d/.test(m.steps.at(-1).text.sv)); // inga dödstal
});

test('Kollisionen på nära håll: två streck åt babord, styrbords bog mot isen, och aldrig genom den (#4904)', () => {
  const m = animationer.find(x => x.event === 'titanic-sjunker'), { collision } = las(m.track), HALV = 0.052;
  assert.ok(collision > m.steps[4].at && collision < m.steps[5].at - 3000); // texten säger 23.40 när det händer, och kameran hinner ut igen
  assert.ok(m.steps[5].at - m.steps[4].at >= 4500 && m.duration <= 30000);
  assert.equal(girVid(-10).gir, 0);
  assert.ok(Math.abs(girVid(0).gir * 180 / Math.PI - 22.5) < 1e-9); // två streck
  // Isens närmaste punkt ligger i origo: hur långt fram på fartyget, och hur långt från skrovets styrbordssida
  const matt = s => { const { x, z, gir } = girVid(s), c = Math.cos(gir), n = Math.sin(gir); return { fram: -x * c + z * n, sida: -x * n - z * c - HALV }; };
  assert.ok(matt(0).fram > 0.35 && matt(0).fram < 0.5); // långt fram
  for (let s = 0; s <= 6; s += 0.1) assert.ok(Math.abs(matt(s).sida) < 1e-6);
  for (let s = -3; s < 0; s += 0.1) { const { fram, sida } = matt(s); assert.ok(fram > 0.38 && (fram > 0.5 || Math.abs(sida) < 0.02), `${s}: ${fram} ${sida}`); }
});
