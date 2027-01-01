// Serien om buddhismens väg (#4739). Egen fil, så att grenar med nya animationer inte krockar.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { tidForAr } from '../js/animationer/bana.js';
import { edtfSpan } from '../js/model.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const m = las('data/moments.json').moments.find(x => x.event === 'asokas-inskrifter' && x.scene === 'serie');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));
const tr = las(m.track), nar = id => tidForAr(tr.years, byId[id].start);

test('buddhismens väg: årtalen är de som källorna anger, och varje plats får minst en sekund', () => {
  assert.deepEqual(Object.fromEntries(m.events.map(id => [id, byId[id].start])), {
    'ashokas-pelare-i-lumbini': -267, 'asokas-inskrifter': -267, 'buddhismen-kommer-till-anuradhapura': -246, 'kanishkas-stupa-peshawar': 101, 'bamiyans-buddhastatyer-huggs-ut': 544, 'horyu-ji-byggs-607': 607,
    'khao-rang-inskriften-639': 639, 'vat-prei-val-inskriften-664': 664, 'klostret-samye-byggs-i-tibet': 763, 'borobudur-byggs': 780, 'somapura-mahavihara': 781,
    'diamantsutran-trycks': 868, 'dong-duong-klostret-875': 875, shwezigonpagoden: 1059, 'tripitaka-koreana': 1237, 'pha-that-luang-1566': 1566, 'erdene-zuu-klostret-1585': 1585, 'klostret-taktsang-1692': 1692 });
  const tider = m.events.map(nar);
  for (let i = 1; i < tider.length; i++) assert.ok(tider[i] - tider[i - 1] >= 1100 || byId[m.events[i]].start === byId[m.events[i - 1]].start, m.events[i]); // samma år tänds samtidigt
  const [vast, syd, ost, nord] = tr.frame;
  for (const id of m.events) { const [lo, la] = byId[id].location.coordinates; assert.ok(lo > vast && lo < ost && la > syd && la < nord, id); }
});

test('buddhismens väg: stegen börjar när platsen de handlar om tänds, och högst fem skyltar står kvar', () => {
  assert.deepEqual(m.steps.slice(1).map(s => s.at), ['kanishkas-stupa-peshawar', 'bamiyans-buddhastatyer-huggs-ut', 'khao-rang-inskriften-639', 'klostret-samye-byggs-i-tibet', 'diamantsutran-trycks', 'shwezigonpagoden', 'pha-that-luang-1566'].map(nar));
  assert.ok(tr.labels.filter(l => l.keep).length <= 5);
});

test('buddhismens väg: texten rangordnar inte, säger att det är ett urval och att året inte är när buddhismen kom', () => {
  for (const t of [m.caption, ...m.steps.map(s => s.text)]) { assert.doesNotMatch(t.sv, /först(?!ör)|störst|äldst|mest/i); assert.doesNotMatch(t.en, /\bfirst\b|largest|oldest|\bmost\b/i); }
  assert.match(m.caption.sv, /urval/); assert.doesNotMatch(m.caption.sv, /saknas/); assert.doesNotMatch(m.caption.en, /missing/); assert.match(m.caption.sv, /ofta äldre i landet/); assert.match(m.caption.sv, /257–256 f\.Kr\./);
});

test('ett århundrade i edtf (01XX) är ett spann, så att punkten tonas in och skylten inte säger år 101', () => {
  assert.equal(byId['kanishkas-stupa-peshawar'].edtf, '01XX');
  assert.deepEqual(edtfSpan(byId['kanishkas-stupa-peshawar']), [101, 201]);
  assert.match(fs.readFileSync(new URL('../js/animationer/serie.js', import.meta.url), 'utf8'), /\[~\?X\]/);
});

test('buddhismens väg: varje id finns i events.json och serien har de tidiga platserna (#5697)', () => {
  for (const id of m.events) assert.ok(byId[id], id);
  for (const id of ['ashokas-pelare-i-lumbini', 'buddhismen-kommer-till-anuradhapura', 'khao-rang-inskriften-639', 'vat-prei-val-inskriften-664', 'klostret-samye-byggs-i-tibet', 'dong-duong-klostret-875']) {
    assert.ok(m.events.includes(id), id);
  }
});
