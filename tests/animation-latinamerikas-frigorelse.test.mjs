// Serien om självständighetsförklaringar i Latinamerika 1804–1868 (#4739). Egen fil, så att grenar med nya animationer inte krockar.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tidForAr } from '../js/animationer/bana.js';
import { edtfSpan } from '../js/model.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));
const m = las('data/moments.json').moments.find(x => x.type === 'animation' && x.event === 'brasiliens-sjalvstandighet'), tr = las(m.track);

test('serien om Latinamerikas frigörelse: dagarna är källornas, och texten rangordnar inte', () => {
  const dag = Object.fromEntries(m.events.map((id, i) => [tr.labels[i].name.en, byId[id].edtf]));
  // Office of the Historian, Store norske leksikon, El Peruano, UNAM och Herodote, en källa per rad i data/moments.json
  assert.deepEqual(dag, { Haiti: '1804-01-01', 'Bogotá: Colombia': '1810-07-20', Paraguay: '1811-05-14/1811-05-15', Venezuela: '1811-07-05', Argentina: '1816-07-09', Chile: '1818-02-12', 'Guayaquil (Ecuador)': '1820-10-09', Trujillo: '1820-12-29', 'Santo Domingo': '[1821-11-09,1821-12-01]', 'Lima: Peru': '1821-07-28', Mexico: '1821-08-24', 'Central America': '1821-09-15', 'Mexico City': '1821-09-28', Brazil: '1822-09-07', Bolivia: '1825-08-06', Uruguay: '1825-08-25', Cuba: '1868-10-10' });
  for (const s of [m.caption, ...m.steps.map(x => x.text)]) {
    assert.doesNotMatch(s.sv, /\bförsta\b|\bförst i\b|störst|\bmest\b/i); assert.doesNotMatch(s.en, /\bfirst\b|largest|\bthe most\b/i);
  }
  assert.match(m.caption.sv, /urval/);
});

test('serien om Latinamerikas frigörelse: platserna ryms i utsnittet, stegen följer dem och högst fem skyltar står kvar', () => {
  const [vast, syd, ost, nord] = tr.frame, nar = m.events.map(id => tidForAr(tr.years, edtfSpan(byId[id])[0]));
  for (const id of m.events) { const [lo, la] = byId[id].location.coordinates; assert.ok(lo > vast && lo < ost && la > syd && la < nord, id); }
  assert.ok(nar.every(Number.isFinite)); // annars tänds platsen aldrig, och slutbilden saknar skyltar
  assert.ok(tr.years.every((y, i) => !i || y[0] - tr.years[i - 1][0] >= 1100));
  assert.ok(tr.labels.filter(l => l.keep).length <= 5);
  for (const [steg, id] of [[1, 'bogota-julirorelsen-1810'], [3, 'guayaquil-sjalvstandighet-1820'], [5, 'brasiliens-sjalvstandighet']]) assert.ok(Math.abs(nar[m.events.indexOf(id)] - m.steps[steg].at) <= 700, id);
});
