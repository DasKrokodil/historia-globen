// Serien om avkoloniseringen 1945–1980 (#4739). Egen fil, så att grenar med nya animationer inte krockar.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tidForAr } from '../js/animationer/bana.js';
import { edtfSpan } from '../js/model.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));
const m = las('data/moments.json').moments.find(x => x.type === 'animation' && x.event === 'ghanas-sjalvstandighet'), tr = las(m.track);

test('serien om avkolonisering: dagarna är källornas, och texten rangordnar inte', () => {
  const dag = Object.fromEntries(m.events.map((id, i) => [tr.labels[i].name.en, byId[id].edtf]));
  // Office of the Historian (en sida per land); Indonesien, Vietnam och Moçambique ur Store norske leksikon; Filippinerna, Pakistan, Sri Lanka, Nigeria, Algeriet och Angola ur händelsernas egna Wikipedia-källor (#5359)
  assert.deepEqual(dag, { Indonesia: '1945-08-17', Vietnam: '1945-09-02', Philippines: '1946-07-04', Pakistan: '1947-08-14', India: '1947-08-15', 'Burma (Myanmar)': '1948-01-04', 'Sri Lanka (Ceylon)': '1948-02-04', Libya: '1951-12-24', Ghana: '1957-03-06', 'Malaya (Malaysia)': '1957-08-31', Cameroon: '1960', Cyprus: '1960-08-16', Nigeria: '1960-10-01', Samoa: '1962-01-01', Algeria: '1962-07-03', Jamaica: '1962-08-06', Kenya: '1963-12-12', Malta: '1964-09-21', Fiji: '1970-10-10', Mozambique: '1975-06-25', 'Papua New Guinea': '1975-09-16', Angola: '1975-11-11', Djibouti: '1977-06-27', 'Saint Lucia': '1979-02-22', Zimbabwe: '1980-04-18', Vanuatu: '1980-07-30' });
  for (const s of [m.caption, ...m.steps.map(x => x.text)]) {
    assert.doesNotMatch(s.sv, /\bförsta\b|\bförst i\b|störst|\bmest\b/i); assert.doesNotMatch(s.en, /\bfirst\b|largest|\bthe most\b/i);
  }
});

test('serien om avkolonisering: stegen följer platserna, varje plats hinner läsas och högst fem skyltar står kvar', () => {
  const nar = m.events.map(id => tidForAr(tr.years, edtfSpan(byId[id])[0]));
  assert.ok(nar.every(Number.isFinite)); // annars tänds platsen aldrig, och slutbilden saknar skyltar
  assert.ok(tr.years.every((y, i) => !i || y[0] - tr.years[i - 1][0] >= 1100));
  assert.ok(tr.labels.filter(l => l.keep).length <= 5);
  for (const [steg, id] of [[1, 'libyens-sjalvstandighet-1951'], [2, 'afrikas-ar-1960'], [3, 'kenyas-sjalvstandighet-1963'], [4, 'mocambiques-sjalvstandighet-1975']]) assert.ok(Math.abs(nar[m.events.indexOf(id)] - m.steps[steg].at) <= 700, id);
});
