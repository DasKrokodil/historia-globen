// Platsernas viktiga händelser (#1620): uppspelningen i Fokus på en plats pausar vid händelserna med top eller major
// (#1255, themeStops i js/theme-stops.js). Varje plats ska ha minst en och högst nio sådana, så att pauserna
// berättar platsens historia utan att stanna hela tiden. Två markerade händelser samma år pausar var för sig (#1620,
// kön i js/controllers/playback.js; tests/theme-stops.test.mjs).
// Körs med node --test 'tests/*.test.mjs'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { visibleEvents } from '../js/focus/place.js';
import { themeStops, placeStops, ALL_STOPS_MAX, WAR_STOPS_MAX } from '../js/theme-stops.js';
import { linkIncludeEvents } from '../js/place-geo.js';

const json = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const events = json('data/events.json').events;
for (const e of events) { [e._lon, e._lat] = e.location?.coordinates ?? []; }
// Platserna länkas som i loadPlaces (js/model.js): landskapen får sina syskon (#1847), så att kustmarginalen inte räknar
// händelser i ett grannlandskap (Dalaborg i Dalsland, 2 km från gränsen, till Västergötland).
const places = linkIncludeEvents(json('data/platser.json').places.filter(p => p.review !== 'draft'));
const important = place => themeStops(visibleEvents(place, events)).filter(e => e.top || e.major);
const stops = place => placeStops(place, visibleEvents(place, events));

// Undantag från taket nio: inga sedan #1675, då Sverige gick från 14 till 9 pauser enligt historikerns lista som
// DasKrokodil godkände. Ett undantag läggs bara till efter DasKrokodils beslut.
const MAX_OK = {};

test('platserna finns och har händelser', () => {
  assert.ok(places.length > 0, 'inga platser i data/platser.json');
});

// En plats med högst nio synliga händelser behöver ingen markering: uppspelningen pausar då vid alla (themeStops, reserven när
// ingen är markerad). Så görs Sveriges landskap (beslut 2026-11-27, #1847): Sverige räknar med alla händelser inom sin gräns, så en
// `major` i ett landskap skulle hamna i Sveriges godkända lista om nio. Har en plats fler än nio synliga händelser krävs minst en
// markerad, annars pausar den vid alla.

test('varje plats har minst en och högst nio viktiga händelser (lokala, top eller major), eller högst nio händelser som alla pausar', () => {
  for (const p of places) {
    const n = p.localStops ? stops(p).length : important(p).length;
    if (p.localStops) assert.deepEqual(stops(p).map(e => e.id), p.localStops, p.id);
    const shown = visibleEvents(p, events).length;
    if (shown > ALL_STOPS_MAX) assert.ok(n >= 1, `${p.id}: inga viktiga händelser, uppspelningen stannar vid alla ${shown}`);
    const max = MAX_OK[p.id] ?? 9;
    assert.ok(n <= max, `${p.id}: ${n} viktiga händelser, fler än ${max} pauser`);
  }
});

test('Skånes och Sveriges pauser följer listan som DasKrokodil godkände (#1620, #1675)', () => {
  const skane = places.find(p => p.id === 'skane'), sverige = places.find(p => p.id === 'sverige');
  assert.ok(skane && sverige, 'Skåne eller Sverige saknas i data/platser.json');
  assert.deepEqual(important(skane).map(e => e.id), ['uppakra', 'forsvenskningen-av-skane', 'slaget-vid-lund']);
  assert.deepEqual(important(sverige).map(e => e.id), ['hallristningarna-i-tanum', 'uppakra', 'kalmarunionen-bildas', 'gustav-vasa',
    'forsvenskningen-av-skane', 'slaget-vid-lund', 'regeringsformen-1809', 'kvinnor-rostar-1921', 'sverige-gar-med-i-eu']);
});

// Alternativ A i #2453: ett landskap med högst nio händelser pausar vid alla, också när en av dem är `major` i Sveriges lista
// (Södermanland: Gustav Vasa, Småland: Kalmarunionen, Bohuslän: hällristningarna i Tanum).
test('landskap med högst nio händelser pausar vid alla sina händelser (#2453)', () => {
  const landskap = places.filter(p => p.type === 'landskap');
  assert.ok(landskap.length >= 20, 'landskapen saknas');
  let small = 0;
  for (const p of landskap) {
    const shown = visibleEvents(p, events);
    if (shown.length > ALL_STOPS_MAX) continue;
    small++;
    assert.equal(stops(p).length, shown.length, `${p.id}: ${stops(p).length} pauser av ${shown.length} händelser`);
  }
  assert.ok(small >= 10, 'för få små landskap att pröva');
  for (const id of ['sodermanland', 'smaland']) {
    const p = places.find(x => x.id === id);
    assert.equal(stops(p).length, visibleEvents(p, events).length, `${id} pausar inte vid alla`);
  }
});

test('Skåne, Uppland och Sverige väljer fortfarande de viktiga (#2453)', () => {
  for (const id of ['skane', 'uppland', 'sverige']) {
    const p = places.find(x => x.id === id);
    assert.deepEqual(stops(p).map(e => e.id), important(p).map(e => e.id), `${id} ändrades`);
  }
});

// #2714: krigens `top` och `major` är satta för krigets egen vy och får inte ta över platsens nio pauser (Kina, Indien).
test('en plats pausar vid högst tre krig (#2714)', () => {
  for (const p of places) {
    const wars = stops(p).filter(e => e.category === 'krig' && (e.top || e.major));
    assert.ok(wars.length <= WAR_STOPS_MAX, `${p.id}: ${wars.length} krigspauser`);
  }
  for (const id of ['kina', 'indien']) {
    const p = places.find(x => x.id === id);
    const st = stops(p);
    assert.ok(st.length >= 4, `${id}: bara ${st.length} pauser`);
    assert.ok(st.filter(e => e.category !== 'krig').length >= 2, `${id}: platsens egna pauser försvann`);
    assert.equal(st.filter(e => e.category === 'krig').length, WAR_STOPS_MAX, `${id}: krigspauserna ska vara ${WAR_STOPS_MAX}`);
  }
});

test('capen rör inte platser med högst tre krig och inte krigets markeringar (#2714)', () => {
  // Skåne och Sverige har högst tre krig bland pauserna: listan som DasKrokodil godkände är oförändrad (se testet ovan).
  const e = (id, category, extra = {}) => ({ id, category, start: 1000 + id.length, ...extra });
  const fyra = [e('a', 'krig', { top: true }), e('bb', 'krig', { top: true }), e('ccc', 'krig', { major: true }),
    e('dddd', 'krig', { top: true, major: true }), e('eeeee', 'civilisationer', { major: true })];
  const ids = placeStops({ type: 'land' }, fyra).map(x => x.id);
  assert.deepEqual(ids, ['a', 'bb', 'dddd', 'eeeee'], 'top+major först, sedan top tidigast; platsens egen major kvar');
  assert.ok(fyra.every(x => x.top || x.major), 'indata ändras inte');
  const tre = fyra.slice(1);
  assert.equal(placeStops({ type: 'land' }, tre).length, 4, 'tre krig och en annan: alla kvar');
  // Omarkerade händelser (reserven) rörs inte, inte ens krig.
  const omark = ['a', 'bb', 'ccc', 'dddd', 'eeeee'].map(id => e(id, 'krig'));
  assert.equal(placeStops({ type: 'land' }, omark).length, 5);
  // Ett litet landskap pausar fortfarande vid alla.
  assert.equal(placeStops({ type: 'landskap' }, fyra).length, 5);
});

test('lokala regionpauser ändrar inte landets stopp eller händelsernas markeringar (#3751)', () => {
  for (const [region, country, count] of [['kalifornien', 'usa', 5], ['vastra-kapprovinsen', 'sydafrika', 6]]) {
    const p = places.find(x => x.id === region), parent = places.find(x => x.id === country);
    const before = stops(parent).map(e => e.id);
    assert.equal(stops(p).length, count);
    assert.deepEqual(stops(p).map(e => e.id), p.localStops);
    assert.deepEqual(stops(parent).map(e => e.id), before);
    assert.equal(important(p).length, 0);
  }
});
