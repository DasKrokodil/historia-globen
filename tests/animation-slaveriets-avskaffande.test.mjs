// Serien om slaveriets avskaffande 1793–1981 (#4739). Egen fil, så att grenar med nya animationer inte krockar.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tidForAr } from '../js/animationer/bana.js';
import { edtfSpan } from '../js/model.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));
const m = las('data/moments.json').moments.find(x => x.type === 'animation' && x.event === 'lei-aurea-1888'), tr = las(m.track);

test('serien om slaveriets avskaffande: dagarna är källornas, och texten rangordnar inte', () => {
  const dag = Object.fromEntries(m.events.map((id, i) => [tr.labels[i].name.en, byId[id].edtf]));
  // Lagtexter, arkiv och uppslagsverk, en källa per rad i data/moments.json
  assert.deepEqual(dag, { 'Saint-Domingue (Haiti)': '1793-08-29', Mexico: '1829-09-15', 'London: British colonies': '1834-08-01', Tunisia: '1846-01-23', 'Saint Barthélemy: Swedish colony': '1847-10-09', 'Paris: French colonies': '1848-04-27', 'Danish West Indies': '1848-07-03', 'Moldavia and Wallachia': '1855-12/1856-02', Suriname: '1863-07-01', 'United States': '1865-12-06', Portugal: '1869-02-25', Cuba: '1886-10-07', Brazil: '1888-05-13', Zanzibar: '1897', 'Siam (Thailand)': '1905', China: '1910', Nepal: '1924-11-28', Ethiopia: '1942-08-26', 'Saudi Arabia': '1962', Mauritania: '1981' });
  for (const s of [m.caption, ...m.steps.map(x => x.text)]) {
    assert.doesNotMatch(s.sv, /\bförsta\b|\bförst i\b|störst|\bmest\b/i); assert.doesNotMatch(s.en, /\bfirst\b|largest|\bthe most\b/i);
  }
});

test('serien om slaveriets avskaffande: förbud och frihet hålls isär i texten', () => {
  assert.match(m.steps.at(-1).text.sv, /Förbud och verklig frihet föll inte alltid samman/);
  assert.match(m.caption.sv, /urval/); assert.match(m.caption.sv, /gällde kolonierna/);
});

test('serien om slaveriets avskaffande: stegen följer platserna, varje plats hinner läsas och högst fem skyltar står kvar', () => {
  const nar = m.events.map(id => tidForAr(tr.years, edtfSpan(byId[id])[0]));
  assert.ok(nar.every(Number.isFinite)); // annars tänds platsen aldrig, och slutbilden saknar skyltar
  assert.ok(tr.years.every((y, i) => !i || y[0] - tr.years[i - 1][0] >= 1100));
  assert.ok(tr.labels.filter(l => l.keep).length <= 5);
  for (const [steg, id] of [[1, 'slaveriet-avskaffas-i-brittiska-imperiet-1834'], [2, 'slaveriet-upphor-pa-saint-barthelemy-1847'], [3, 'romernas-slaveri-avskaffas-1856'], [4, 'slaveriet-avskaffas-pa-kuba-1886'], [5, 'kina-avskaffar-slaveriet-1910']]) assert.ok(Math.abs(nar[m.events.indexOf(id)] - m.steps[steg].at) <= 700, id);
});
