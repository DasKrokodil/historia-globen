// Animationerna på globen (#4739): datan i data/moments.json, räkningen i js/animationer/bana.js och att allt är av utan provläget.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { radVid, narmast, stegVid, klockslag, vinkel } from '../js/animationer/bana.js';
import { MomentsLayer } from '../js/layers/moments.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const doc = las('data/moments.json'), animationer = doc.moments.filter(m => m.type === 'animation');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));
const skugga = animationer.find(m => m.scene === 'manskugga'), skuggaTrack = las(skugga.track);

test('varje animation har en scen som finns och som spelaren känner till', () => {
  const spelare = fs.readFileSync(new URL('../js/animationer.js', import.meta.url), 'utf8');
  for (const m of animationer) {
    assert.ok(fs.existsSync(new URL(`../js/animationer/${m.scene}.js`, import.meta.url)), m.scene);
    assert.match(spelare, new RegExp(`^  ${m.scene}: \\(\\) => import\\(`, 'm'));
  }
});

test('mätvärdena ligger i egna filer: varje track finns och har rader enligt columns', () => {
  for (const m of animationer.filter(x => x.track)) {
    assert.equal(m.track, `data/animationer/${m.event}.json`);
    const { columns, rows, source } = las(m.track);
    assert.ok(rows.every(r => r.length === columns.length), m.event);
    assert.ok(m.sources.includes(source), m.event);
  }
});

test('animationen finns bara när spelaren har startat, och går då före ring och raket', () => {
  const lager = new MomentsLayer({ byId });
  lager.enabled = true;
  lager.load(doc);
  assert.equal(lager.momentFor(skugga.event), null);
  assert.equal(lager.momentFor('apollo-11').type, 'launch');
  lager.animationer = true;
  lager.load(doc);
  assert.equal(lager.momentFor(skugga.event).type, 'animation');
});

test('en händelse som är ett steg i animationen får samma knapp, men bara med spelaren (#4772)', () => {
  const lager = new MomentsLayer({ byId }), sobral = 'formorkelsen-i-sobral-1919';
  lager.enabled = true;
  lager.load(doc);
  assert.equal(lager.momentFor(sobral), null);
  lager.animationer = true;
  lager.load(doc);
  assert.equal(lager.momentFor(sobral), lager.momentFor(skugga.event));
});

test('en animation ritar inte om lagerbilden medan den spelas och går att stoppa', () => {
  const lager = new MomentsLayer({ byId }), lagen = [];
  Object.assign(lager, { enabled: true, animationer: true, onChange: l => lagen.push(l) });
  lager.load(doc);
  assert.ok(lager.play(skugga.event));
  assert.equal(lager.animating(), false);
  lager.finish(); lager.finish();
  lager.reset();
  assert.deepEqual(lagen, ['playing', 'still', 'idle']);
});

test('månskuggan: en rad per minut, 11:30 till 14:47, och skuggan börjar i Stilla havet och slutar i Afrika', () => {
  const { rows } = skuggaTrack;
  assert.equal(rows.length, 198);
  rows.forEach((r, i) => assert.equal(r[0], 690 + i));
  assert.deepEqual([klockslag(rows[0][0]), klockslag(rows.at(-1)[0])], ['11:30', '14:47']);
  assert.deepEqual(rows[0].slice(1, 3), [-19.048, -73.458]); // 19 02.9S 073 27.5W i NASA:s tabell
  assert.deepEqual(rows.at(-1).slice(1, 3), [-11.118, 39.275]); // 11 07.1S 039 16.5E
  const bredder = rows.map(r => r[5]);
  assert.equal(Math.max(...bredder), 244); // samma som i händelsens text
});

test('månskuggan: stegen vid Sobral och Príncipe börjar när skuggan är som närmast, inom bandet', () => {
  const { rows } = skuggaTrack, tider = [];
  for (const s of skugga.steps.filter(x => x.event)) {
    const plats = byId[s.event].location.coordinates, i = narmast(rows, plats, [2, 1]);
    assert.equal(s.at, Math.round(800 + 8600 * i / (rows.length - 1)), s.event);
    assert.ok(vinkel(plats, [rows[i][2], rows[i][1]]) * 6371 < rows[i][5] / 2, `${s.event} ligger utanför bandet`);
    tider.push(klockslag(rows[i][0]));
  }
  assert.deepEqual(tider, ['12:01', '14:16']);
});

test('räkningen: rät linje mellan raderna, vinklar över norr och rätt steg vid en tid', () => {
  assert.deepEqual(radVid([[0, 350], [2, 10]], 0.5, [1]), [1, 360]);
  assert.deepEqual(radVid([[0], [2]], 5), [2]);
  const steg = [{ at: 0 }, { at: 100 }];
  assert.equal(stegVid(steg, 99), steg[0]);
  assert.equal(stegVid(steg, 100), steg[1]);
});
