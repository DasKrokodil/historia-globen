// Epokknapparna (#845 del 3, #965): periodToRange för de tolv perioderna i data/perioder.json.
// Körs med node --test 'tests/*.test.mjs'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { periodToRange } from '../js/period-range.js';
import { MIN_YEAR as MIN, MAX_YEAR as MAX } from '../js/timeline.js';

const doc = JSON.parse(readFileSync(new URL('../data/perioder.json', import.meta.url)));
const all = doc.divisions.flatMap(d => d.periods);
const r = id => periodToRange(all.find(p => p.id === id), MIN, MAX);

test('det finns tjugotre perioder', () => assert.equal(all.length, 23));

test('vanliga perioder behåller sina årtal och är varken klippta eller öppna', () => {
  assert.deepEqual(r('norden-800-1500'), { from: 800, to: 1500, clippedStart: false, openEnd: false });
  assert.deepEqual(r('norden-1500-1800'), { from: 1500, to: 1800, clippedStart: false, openEnd: false });
  assert.deepEqual(r('norden-1800-1900'), { from: 1800, to: 1900, clippedStart: false, openEnd: false });
  assert.deepEqual(r('imperialism-varldskrig-1850-1950'), { from: 1850, to: 1950, clippedStart: false, openEnd: false });
  assert.deepEqual(r('nordisk-bronsalder'), { from: -1699, to: -499, clippedStart: false, openEnd: false });
  assert.deepEqual(r('nordisk-jarnalder'), { from: -499, to: 550, clippedStart: false, openEnd: false });
  assert.deepEqual(r('antiken'), { from: -799, to: 500, clippedStart: false, openEnd: false });
  assert.deepEqual(r('industrialiseringen'), { from: 1760, to: 1840, clippedStart: false, openEnd: false });
  assert.deepEqual(r('jordbruket-vaxer-fram'), { from: -9999, to: -2499, clippedStart: false, openEnd: false });
});

test('stenålderns början följer tidslinjens gräns och klipps bara när det behövs', () => {
  const stone = all.find(p => p.id === 'nordisk-stenalder');
  const clipped = stone.start < MIN;
  assert.deepEqual(r(stone.id), { from: clipped ? MIN : stone.start, to: -1699, clippedStart: clipped, openEnd: false });
});

test('"1900 till nutid" går till i dag och märks öppen', () => {
  assert.deepEqual(r('demokratisering-globalisering-1900-'), { from: 1900, to: MAX, clippedStart: false, openEnd: true });
});

test('varje period ger ett intervall som går att välja: från före till, inom tidslinjen', () => {
  for (const p of all) {
    const x = periodToRange(p, MIN, MAX);
    assert.ok(x.from < x.to, p.id);
    assert.ok(x.from >= MIN && x.to <= MAX, p.id);
  }
});

// #1100, tillägget i byggordern: upptäck också om Python-validerarens kopia glider isär.
test('validerarens EARLIEST_YEAR följer tidslinjens MIN_YEAR (#1100)', () => {
  const source = readFileSync(new URL('../scripts/validate-site.py', import.meta.url), 'utf8');
  const earliest = /^EARLIEST_YEAR\s*=\s*(-?\d+)\s*(?:#.*)?$/m.exec(source);
  assert.ok(earliest, 'hittar inte EARLIEST_YEAR i Python-valideraren');
  assert.equal(Number(earliest[1]), MIN, 'uppdatera EARLIEST_YEAR i scripts/validate-site.py när MIN_YEAR ändras');
});

// #1343: den egna indelningen "människans förhistoria", med region på varje rad och prefixade id.
const own = doc.divisions.find(d => d.id === 'manniskans-forhistoria');

test('människans förhistoria ligger först och alla dess id har prefixet forhistoria-', () => {
  assert.equal(doc.divisions[0].id, 'manniskans-forhistoria');
  assert.ok(own.periods.length >= 2);
  for (const p of own.periods) assert.match(p.id, /^forhistoria-/, p.id);
});

test('varje rad i den egna indelningen och varje nordisk rad har en region på alla fem språk', () => {
  const regional = [...own.periods, ...doc.divisions.find(d => d.id === 'norden-forntid').periods];
  for (const p of regional) for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(p.region?.[l], `${p.id}: region ${l}`);
});

test('nivå A är geologisk, gäller hela världen och bygger på ICS; ingen rad är two-sources (stadiegränser, #1343 punkt 2)', () => {
  const a = own.periods.filter(p => p.region.sv === 'Hela världen');
  assert.deepEqual(a.map(p => p.id), ['forhistoria-pleistocen', 'forhistoria-holocen']);
  for (const p of a) assert.ok(p.sources.includes('ics-chart-data'), p.id);
  for (const p of own.periods) assert.notEqual(p.review, 'two-sources', p.id);
});

test('pleistocen börjar före tidslinjen och klipps, holocen är öppen och går till i dag', () => {
  assert.deepEqual(r('forhistoria-pleistocen'), { from: MIN, to: -9699, clippedStart: true, openEnd: false });
  assert.deepEqual(r('forhistoria-holocen'), { from: -9699, to: MAX, clippedStart: false, openEnd: true });
});

test('stadier med olika källor säger det öppet i noten', () => {
  for (const id of ['forhistoria-neolitikum-levanten', 'forhistoria-kopparalder-vastasien', 'forhistoria-afrika-middle-stone-age', 'forhistoria-paleolitikum']) {
    const p = own.periods.find(x => x.id === id);
    assert.ok(p.note, id);
    for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(p.note[l].length > 60, `${id} ${l}`);
  }
});
