// Animationen av Stillahavskabeln 1902 (#4739, docs/animationer.md): sträckornas datum är källans, och vägarna är kortare än den utlagda kabeln
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ruttLangd } from '../js/animationer/bana.js';

const doc = JSON.parse(fs.readFileSync(new URL('../data/moments.json', import.meta.url), 'utf8'));

test('Stillahavskabeln 1902: sträckornas datum är källans, och storcirklarna är kortare än den utlagda kabeln', () => {
  const m = doc.moments.find(x => x.event === 'stillahavskabeln-blir-klar-1902' && x.scene === 'rutt'), { rows, start } = JSON.parse(fs.readFileSync(new URL(`../${m.track}`, import.meta.url)));
  const [anglia, colonia] = [0, 1].map(f => rows.filter(r => r[0] === f)), dag = r => new Date(Date.parse(start) + r[1] * 3600e3).toISOString().slice(5, 10);
  assert.deepEqual(anglia.map(dag), ['03-08', '03-18', '03-20', '03-26', '04-03', '04-10', '10-18', '10-31']);
  assert.deepEqual(colonia.slice(1).map(dag), ['09-18', '10-06', '10-31']);
  // Källans kabellängder i sjömil: högst 15 procent slack och omvägar
  for (const [r, i, langd] of [[anglia, 0, 837], [anglia, 2, 519], [anglia, 4, 981], [anglia, 6, 2043], [colonia, 1, 3458]]) {
    const andel = ruttLangd(r.slice(i, i + 2)) * 6371 / 1.852 / langd;
    assert.ok(andel > 0.8 && andel <= 1, `${langd}: ${andel}`);
  }
});
