// Animationen av järnvägen över USA 1863–1869 (#4739, docs/animationer.md): två spår med källornas datum som möts på samma plats
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ruttLangd } from '../js/animationer/bana.js';

const doc = JSON.parse(fs.readFileSync(new URL('../data/moments.json', import.meta.url), 'utf8'));

test('Järnvägen 1869: två spår som möts i Promontory, med källornas datum och längd', () => {
  const m = doc.moments.find(x => x.event === 'transkontinentala-jarnvagen-1869' && x.scene === 'rutt'), { rows, start } = JSON.parse(fs.readFileSync(new URL(`../${m.track}`, import.meta.url)));
  const spar = [0, 1].map(f => rows.filter(r => r[0] === f)), dag = r => new Date(Date.parse(start) + r[1] * 3600e3).toISOString().slice(0, 10);
  assert.deepEqual(spar[0].map(dag), ['1863-01-08', '1863-10-26', '1864-06-03', '1865-09-01', '1867-12-01', '1868-06-18', '1868-09-16', '1869-05-10']);
  assert.deepEqual(spar[1].slice(-5).map(dag), ['1868-05-04', '1868-10-01', '1868-12-04', '1869-03-08', '1869-05-10']);
  assert.deepEqual(spar[0].at(-1).slice(1), spar[1].at(-1).slice(1)); // samma plats och samma dag
  const km = spar.reduce((s, r) => s + ruttLangd(r) * 6371, 0);
  assert.ok(km > 2000 && km < 3077, `${km} km`); // raka linjer mellan orterna är kortare än den verkliga banan, 3 077 km i källan
  assert.match(m.steps.find(s => /tusen/.test(s.text.sv)).text.sv, /beräknas/); // uppskattningen kallas uppskattning
});
