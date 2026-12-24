// Stoppen när man följer en plats eller ett tema (#1255, #1620): urvalet i js/theme-stops.js som playback.js köar.
// Körs med node --test 'tests/*.test.mjs'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { themeStops, placeStops, sparsePlaceEvents, themeKey, passedThemeStops } from '../js/theme-stops.js';

const ev = (id, start, extra = {}) => ({ id, start, ...extra });
// Samma regel som playback.js: tiden passerades om den ligger efter förra ritningen och till och med den här
const passedBetween = (lastYear, year) => tt => tt > lastYear && tt <= year;
const ids = list => list.map(e => e.id);

test('bara de viktiga (major eller top) blir stopp, i tidsordning', () => {
  const evs = [ev('c', 1700, { major: true }), ev('a', 1500), ev('b', 1600, { top: true })];
  assert.deepEqual(ids(themeStops(evs)), ['b', 'c']);
});

test('utan viktiga händelser blir alla stopp (reserv för platser och teman utan urval)', () => {
  assert.deepEqual(ids(themeStops([ev('b', 20), ev('a', 10)])), ['a', 'b']);
  assert.deepEqual(themeStops([]), []);
  assert.deepEqual(themeStops(), []);
});

test('flera stopp samma år kommer alla med, den som slutar först först (Skåne 1658)', () => {
  const stops = themeStops([ev('uppakra', -99, { major: true }), ev('forsvenskningen', 1658, { end: 1719, major: true }),
    ev('trohetseden', 1658, { end: 1658, major: true }), ev('slaget', 1676, { major: true })]);
  const hits = passedThemeStops(stops, new Set(), passedBetween(1650, 1660));
  assert.deepEqual(ids(hits), ['trohetseden', 'forsvenskningen']);
});

test('ett visat stopp kommer inte igen, men nästa samma år gör det', () => {
  const stops = themeStops([ev('trohetseden', 1658, { major: true }), ev('forsvenskningen', 1658, { major: true })]);
  const shown = new Set([themeKey(stops[0])]);
  assert.deepEqual(ids(passedThemeStops(stops, shown, passedBetween(1650, 1660))), ['forsvenskningen']);
  shown.add(themeKey(stops[1]));
  assert.deepEqual(passedThemeStops(stops, shown, passedBetween(1650, 1660)), []);
});

test('stopp i olika år: bara de som passerades i steget', () => {
  const stops = themeStops([ev('a', 1000, { major: true }), ev('b', 1332, { major: true }), ev('c', 1658, { major: true })]);
  assert.deepEqual(ids(passedThemeStops(stops, new Set(), passedBetween(999, 1001))), ['a']);
  assert.deepEqual(ids(passedThemeStops(stops, new Set(), passedBetween(1001, 1700))), ['b', 'c']);
  assert.deepEqual(passedThemeStops(stops, new Set(), passedBetween(1700, 1800)), []);
});

test('nyckeln skiljer platsens stopp från krigens och resornas', () => {
  assert.equal(themeKey({ id: 'x' }), 't:x');
});

test('ett litet landskap pausar vid alla händelser, också när en är major i Sveriges lista (#2453)', () => {
  const evs = [ev('b', 1600), ev('a', 1500, { major: true }), ev('c', 1700)];
  assert.deepEqual(ids(placeStops({ type: 'landskap' }, evs)), ['a', 'b', 'c']);
  assert.deepEqual(ids(placeStops({ type: 'country' }, evs)), ['a'], 'andra platser väljer de viktiga som förut');
  const many = Array.from({ length: 10 }, (_, i) => ev('e' + i, 1000 + i, i === 3 ? { major: true } : {}));
  assert.deepEqual(ids(placeStops({ type: 'landskap' }, many)), ['e3'], 'ett landskap med fler än nio väljer de viktiga');
  assert.deepEqual(placeStops({ type: 'landskap' }), []);
});

test('glesa platsfokus tar med alla händelser under gränsen tolv', () => {
  const evs = Array.from({ length: 11 }, (_, i) => ev(`e${i}`, 1100 - i, i === 4 ? { major: true } : {}));
  assert.deepEqual(ids(sparsePlaceEvents(evs)), ids([...evs].sort((a, b) => a.start - b.start)));
  assert.equal(sparsePlaceEvents(Array.from({ length: 12 }, (_, i) => ev(`e${i}`, i))), null);
  assert.equal(sparsePlaceEvents([ev('only', 1)]), null);
  // ?prova=gles (#4577): få händelser per århundrade behåller stegen, upp till tjugo händelser
  const spread = (n, step) => Array.from({ length: n }, (_, i) => ev(`s${i}`, i * step));
  assert.equal(sparsePlaceEvents(spread(13, 400)), null, 'utan provläget gäller antalet');
  assert.equal(sparsePlaceEvents(spread(13, 400), { byDensity: true }).length, 13);
  assert.equal(sparsePlaceEvents(spread(13, 50), { byDensity: true }), null, 'tätt i tid räknas inte som glest');
  assert.equal(sparsePlaceEvents(spread(21, 400), { byDensity: true }), null, 'över tjugo är aldrig glest');
});

// Beslut 2026-12-13 (#3563): första Spela i en gles plats börjar vid platsens första händelse, också när året där följningen började ligger
// efter den (Kazakstan följd från 1325: Botaifolket och Guldmannen hoppades över). Flyttat år eller ett visat stopp: Spela går från året som förut.
test('första Spela i en gles plats börjar vid platsens första händelse (#3563)', async () => {
  const { firstPlaceStop } = await import('../js/theme-stops.js');
  const kaz = [ev('botai', -3500), ev('guldmannen', -400), ev('a', 1456), ev('b', 1731), ev('c', 1860)];
  assert.equal(firstPlaceStop(kaz, { year: 1325, startYear: 1325 })?.id, 'botai');
  // Året står före eller på första händelsen: ingen särskild start, nästa händelse från året är redan den första
  assert.equal(firstPlaceStop(kaz, { year: -3500, startYear: -3500 }), null);
  // Året flyttat för hand, eller inte där följningen började: Spela går från året
  assert.equal(firstPlaceStop(kaz, { year: 1325, startYear: 1325, untouched: false }), null);
  assert.equal(firstPlaceStop(kaz, { year: 1500, startYear: 1325 }), null);
  // Ett stopp har redan visats (Föregående/Nästa eller en tidigare paus): fortsätt därifrån
  assert.equal(firstPlaceStop(kaz, { year: 1325, startYear: 1325, shown: new Set([themeKey(kaz[2])]) }), null);
  assert.equal(firstPlaceStop([], { year: 1325, startYear: 1325 }), null);
  assert.equal(firstPlaceStop(null, { year: 1325, startYear: 1325 }), null);
});

test('temat: varje händelse är en hållplats i tidsordning, också utan top och major (#3650)', async () => {
  const { themeSequence } = await import('../js/theme-stops.js');
  const evs = [{ id: 'c', start: 300 }, { id: 'a', start: 100, top: true }, { id: 'b2', start: 200, end: 250 }, { id: 'b1', start: 200, end: 210 }];
  assert.deepEqual(themeSequence(evs).map(e => e.id), ['a', 'b1', 'b2', 'c']);
  assert.equal(themeSequence([]), null);
  assert.equal(evs[0].id, 'c', 'listan ändras inte');
  // Fler än tolv händelser räknas också: ingen gräns som för glesa platser
  const many = Array.from({ length: 40 }, (_, i) => ({ id: `e${i}`, start: i * 10 }));
  assert.equal(themeSequence(many).length, 40);
});
