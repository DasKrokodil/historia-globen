// Serien om skriftens uppkomst (#4739). Egen fil, så att grenar med nya animationer inte krockar.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tidForAr } from '../js/animationer/bana.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const m = las('data/moments.json').moments.find(x => x.event === 'kilskriften' && x.scene === 'serie');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));
const tr = las(m.track);
const nar = id => tidForAr(tr.years, byId[id].start);

test('skriftens uppkomst: tio platser med händelsernas år, minst 1,1 s isär och inom kartans ram', () => {
  assert.deepEqual(Object.fromEntries(m.events.map(id => [id, byId[id].start])), {
    'hieroglyferna-i-egypten': -3399, kilskriften: -3299, indusskriften: -2799, 'kretensiska-hieroglyfer': -2099, 'proto-sinaitisk-skrift': -1849,
    'orakelben-skrift': -1253, 'feniciska-alfabetet': -1049, cascajalblocket: -899, 'zapotekisk-skrift': -649, 'meroitisk-skrift': -299 });
  const tider = m.events.map(nar);
  for (let i = 1; i < tider.length; i++) assert.ok(tider[i] - tider[i - 1] >= 1100, m.events[i]);
  const [vast, syd, ost, nord] = tr.frame;
  for (const id of m.events) { const [lo, la] = byId[id].location.coordinates; assert.ok(lo > vast && lo < ost && la > syd && la < nord, id); }
});

test('skriftens uppkomst: alla år är märkta som ungefärliga, så att skyltarna säger cirka', () => {
  for (const id of m.events) assert.match(byId[id].edtf, /~/, id);
});

test('skriftens uppkomst: stegen börjar när platsen de handlar om tänds, och högst fem skyltar står kvar', () => {
  assert.deepEqual(m.steps.slice(1).map(s => s.at), ['indusskriften', 'kretensiska-hieroglyfer', 'orakelben-skrift', 'cascajalblocket', 'meroitisk-skrift'].map(nar));
  assert.ok(tr.labels.filter(l => l.keep).length <= 5);
});

test('skriftens uppkomst: texten utser ingen etta och säger att det är ett urval och var källorna är oense', () => {
  for (const t of [m.caption, ...m.steps.map(s => s.text)]) { assert.doesNotMatch(t.sv, /först|störst|mest/i); assert.doesNotMatch(t.en, /\bfirst\b|largest|\bmost\b/i); }
  assert.match(m.caption.sv, /urval/); assert.match(m.caption.sv, /ungefärliga/); assert.match(m.caption.sv, /oense/); assert.match(m.caption.sv, /konvention/); assert.match(m.caption.sv, /3500–3300/);
});
