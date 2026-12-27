// Rutor som är öppna samtidigt (#4354, beslut 2026-12-21): RUTREGEL, skarmklass() och trim() i js/surfaces.js. Rena funktioner utan webbläsare:
// ytorna är öppna så länge deras flagga är sann, och stängaren sänker flaggan. Webbläsarproven (en kontroll per skärmstorlek) ligger i
// tests/webblasare.mjs, "Rutor som är öppna samtidigt".
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSurfaces, RUTREGEL, skarmklass } from '../js/surfaces.js';

const YTOR = [['panel', 'sidopanel'], ['funfact', 'lasning'], ['place-card', 'kort'], ['layers', 'meny'], ['help', 'dialog'], ['jump', 'popover'], ['range', 'popover'], ['empire-pop', 'popover']];

/** Alla ytor anmälda med en öppen-flagga; `screen` är skärmklassen. open(id) öppnar och anropar opened(), som main.js och MutationObserver gör. */
function setup(screen) {
  const s = createSurfaces();
  const on = {};
  for (const [id, group] of YTOR) { s.register(id, group, () => { on[id] = false; }, { isOpen: () => !!on[id] }); on[id] = false; }
  s.screen = () => screen;
  const open = (...ids) => { for (const id of ids) { on[id] = true; s.opened(id); } };
  const nu = () => Object.keys(on).filter(id => on[id] && s.counts(id)).sort();
  return { s, on, open, nu };
}

test('skarmklass: mobil före liggande före surfplatta, och dator delas vid 1400 px', () => {
  assert.equal(skarmklass({ smal: true, liggande: true, platta: true }), 'mobil');
  assert.equal(skarmklass({ liggande: true, platta: true }), 'liggande');
  assert.equal(skarmklass({ platta: true, trang: true }), 'ipad');
  assert.equal(skarmklass({ trang: true }), 'datorTrang');
  assert.equal(skarmklass({}), 'dator');
});

test('RUTREGEL: 2 rutor på dator, 1 på iPad, mobil och liggande telefon; en läsruta på dator under 1400 px', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(RUTREGEL).map(([k, v]) => [k, [v.max, v.las]])),
    { dator: [2, 2], datorTrang: [2, 1], ipad: [1, 1], mobil: [1, 1], liggande: [1, 1] });
});

test('dator 1400 px: Samtidigt och Visste du? får ligga bredvid varandra (2 rutor)', () => {
  const { open, nu } = setup('dator');
  open('funfact', 'panel');
  assert.deepEqual(nu(), ['funfact', 'panel']);
});

test('dator: en tredje ruta (Hoppa till år) fäller ihop Visste du?, den äldsta, och lämnar Samtidigt', () => {
  const { open, nu } = setup('dator');
  open('funfact', 'panel', 'jump');
  assert.deepEqual(nu(), ['jump', 'panel']);
});

test('dator: en meny stänger Samtidigt (CLOSES) men Visste du? får stå kvar (2 rutor)', () => {
  const { open, nu } = setup('dator');
  open('funfact', 'panel', 'layers');
  assert.deepEqual(nu(), ['funfact', 'layers']);
});

test('dator under 1400 px: Samtidigt fäller ihop Visste du?, och Visste du? stänger Samtidigt (en läsruta)', () => {
  const { open, nu } = setup('datorTrang');
  open('funfact', 'panel');
  assert.deepEqual(nu(), ['panel']);
  open('funfact');
  assert.deepEqual(nu(), ['funfact']);
});

test('dator under 1400 px: en meny och Visste du? är två rutor och får ligga samtidigt', () => {
  const { open, nu } = setup('datorTrang');
  open('funfact', 'layers');
  assert.deepEqual(nu(), ['funfact', 'layers']);
});

for (const skarm of ['ipad', 'mobil', 'liggande']) {
  test(`${skarm}: en ruta åt gången; den som öppnas sist vinner`, () => {
    const { open, nu } = setup(skarm);
    open('funfact');
    assert.deepEqual(nu(), ['funfact']);
    open('panel');
    assert.deepEqual(nu(), ['panel'], 'Samtidigt fäller ihop Visste du?');
    open('funfact');
    assert.deepEqual(nu(), ['funfact'], 'Visste du? stänger Samtidigt');
    open('layers');
    assert.deepEqual(nu(), ['layers'], 'en meny fäller ihop Visste du?');
    open('help');
    assert.deepEqual(nu(), ['help'], 'en dialog är ensam');
    open('jump');
    assert.deepEqual(nu(), ['jump'], 'Hoppa till år stänger dialogen');
    open('place-card');
    assert.deepEqual(nu(), ['place-card'], 'ett platskort stänger årshoppet');
  });
}

test('rutorna på kartan (rikets ruta) räknas inte och stänger ingen läsruta', () => {
  const { open, nu, on } = setup('mobil');
  open('panel');
  on['empire-pop'] = true; // en popover på kartan öppnas: opened() anropas, men den räknas inte
  open('empire-pop');
  assert.deepEqual(nu(), ['panel']);
});

test('passive: ett Visste du? som visas av sig självt viker sig i stället för att stänga en öppen ruta', () => {
  const { s, on, nu } = setup('ipad');
  on.panel = true;
  on.funfact = true; // kortet dyker upp när ett år får nya kort
  s.trim('funfact', { passive: true });
  assert.deepEqual(nu(), ['panel']);
  on.funfact = true;
  on.panel = false;
  s.trim('funfact', { passive: true }); // inget annat är öppet: kortet står kvar
  assert.deepEqual(nu(), ['funfact']);
});

test('utan skärmklass (s.screen saknas) gäller ingen gräns, som förut', () => {
  const { s, on, nu } = setup(null);
  on.panel = true; on.funfact = true; on.jump = true;
  s.trim('jump');
  assert.deepEqual(nu(), ['funfact', 'jump', 'panel']);
  assert.deepEqual(s.openCounts(), { max: 3, las: 2 });
});

test('stängaren får id för ytan som öppnades (by), så att ett platskort kan stå kvar under en dialog som öppnades inifrån det', () => {
  const s = createSurfaces();
  const by = [];
  s.register('place-card', 'kort', (refocus, id) => by.push(id), { isOpen: () => true });
  s.register('help', 'dialog', () => {}, { isOpen: () => true });
  s.screen = () => 'mobil';
  s.opened('help');
  assert.ok(by.every(x => x === 'help') && by.length >= 1);
});

test('Visste du? (gruppen lasning) räknas i RUTREGEL men syns inte i list() eller anyOpen() utan grupp: Escape och lägena rörs inte', () => {
  const { s, on } = setup('dator');
  on.funfact = true;
  assert.equal(s.anyOpen(), false);
  assert.equal(s.anyOpen('lasning'), true);
  assert.ok(!s.list().some(y => y.id === 'funfact'));
  assert.deepEqual(s.openCounts(), { max: 1, las: 1 });
  on.panel = true;
  assert.equal(s.anyOpen(), true);
});

test('mobil: Hoppa till år stänger inte en modal dialog, men en yta som öppnas av sig själv viker för den (S-01, #4656)', () => {
  const s = createSurfaces();
  const on = { feedback: false, jump: false, funfact: false };
  s.register('feedback', 'dialog', () => { on.feedback = false; }, { isOpen: () => on.feedback, modal: true });
  s.register('jump', 'popover', () => { on.jump = false; }, { isOpen: () => on.jump });
  s.register('funfact', 'lasning', () => { on.funfact = false; }, { isOpen: () => on.funfact });
  s.screen = () => 'mobil';
  for (const id of ['feedback', 'jump']) { on[id] = true; s.opened(id); }
  assert.deepEqual([on.feedback, on.jump], [true, true]);
  on.jump = false;
  on.funfact = true;
  s.trim('funfact', { passive: true });
  assert.deepEqual([on.feedback, on.funfact], [true, false]);
});
