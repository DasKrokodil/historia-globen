// Tolkningen av mätdata i stängmätningen (tools/anvandartest/stangtolkning.mjs, #3489 del 2). Rena funktioner, ingen webbläsare:
// själva mätskriptet (stangmatning.mjs) kräver Playwright och körs inte i CI.
import test from 'node:test';
import assert from 'node:assert/strict';
import { tolkaYta, forvantanUtanfor, namnStatus, grupperaNamn, sammanfatta, rapportMarkdown, tryckTroskel, TEXTTUNG_GRANS, PROBLEM } from '../tools/anvandartest/stangtolkning.mjs';

const bra = () => ({
  id: 'layers', grupp: 'meny', nadd: true, oppnaIRegistret: ['layers'], oppnaOvriga: [], oppnaTotalt: 1,
  stangsatt: { typ: 'kryss', namn: 'Stäng', w: 44, h: 44, synlig: true, inne: true, tackt: null },
  primar: { element: 'button', tackt: null },
  escape: { stanger: true, fokusTillbaka: true }, kryssKlick: { stanger: true, fokusTillbaka: true },
  utanfor: { stanger: true, forvantat: true }, fokusOppning: { plats: 'krysset', ok: true },
  oppnare: { ariaExpanded: 'true' }, tecken: 600,
});

test('En yta som följer stängreglerna ger inga problem', () => {
  assert.deepEqual(tolkaYta(bra(), { pekenhet: true }), []);
});

test('Träffytan: 44 px på pekenhet, 24 px med mus', () => {
  assert.equal(tryckTroskel(true), 44);
  assert.equal(tryckTroskel(false), 24);
  const m = bra(); m.stangsatt.w = 30; m.stangsatt.h = 30;
  assert.deepEqual(tolkaYta(m, { pekenhet: true }), ['stangsatt-litet']);
  assert.deepEqual(tolkaYta(m, { pekenhet: false }), []);
  m.stangsatt.w = 62; m.stangsatt.h = 32; // en bred knapp är lika hög som sin kortaste sida
  assert.deepEqual(tolkaYta(m, { pekenhet: true }), ['stangsatt-litet']);
  assert.deepEqual(tolkaYta(m, { pekenhet: false }), []);
});

test('Saknat, dolt eller täckt stängsätt', () => {
  const m = bra(); m.stangsatt = { typ: 'saknas' };
  assert.deepEqual(tolkaYta(m, { pekenhet: true }), ['saknar-stangsatt']);
  m.stangsatt = { typ: 'kryss', w: 44, h: 44, synlig: true, inne: false, tackt: null };
  assert.deepEqual(tolkaYta(m, { pekenhet: true }), ['stangsatt-utanfor']);
  m.stangsatt = { typ: 'kryss', w: 44, h: 44, synlig: true, inne: true, tackt: 'aside#panel' };
  assert.deepEqual(tolkaYta(m, { pekenhet: true }), ['stangsatt-tackt']);
});

test('Escape, kryss, tryck utanför och fokus', () => {
  const m = bra();
  m.escape = { stanger: false }; m.kryssKlick = { stanger: false, fokusTillbaka: false };
  m.utanfor = { stanger: false, forvantat: true };
  m.fokusOppning = { plats: 'body', ok: false };
  m.oppnare = { ariaExpanded: 'false' };
  assert.deepEqual(tolkaYta(m, { pekenhet: false }), ['kryss-stanger-inte', 'esc-stanger-inte', 'utanfor-avviker', 'fokus-oppning', 'fokus-stangning', 'oppnare-ej-markerad']);
});

test('Escape som inte stänger ett beslutat undantag (escUndantag) ger inget problem, men andra koder står kvar (#3522)', () => {
  const m = bra();
  m.escape = { stanger: false }; m.escUndantag = 'stängregeln del 3';
  assert.deepEqual(tolkaYta(m, { pekenhet: true }), []);
  m.stangsatt = { typ: 'knapp', w: 40, h: 34, synlig: true, inne: true, tackt: null };
  assert.deepEqual(tolkaYta(m, { pekenhet: true }), ['stangsatt-litet']);
});

test('Ej mätt (null) och ej förväntat (null) ger inget problem', () => {
  const m = bra();
  m.escape = { stanger: true, fokusTillbaka: null }; m.kryssKlick = null;
  m.utanfor = { stanger: false, forvantat: null }; m.oppnare = { ariaExpanded: null };
  assert.deepEqual(tolkaYta(m, { pekenhet: true }), []);
});

test('Flera öppna ytor i registret, täckt första kontroll och mycket text', () => {
  const m = bra();
  m.oppnaIRegistret = ['help', 'panel']; m.primar = { tackt: 'footer.timebar' }; m.tecken = TEXTTUNG_GRANS + 1;
  assert.deepEqual(tolkaYta(m, { pekenhet: true }), ['primar-tackt', 'flera-oppna', 'texttung']);
  m.tecken = TEXTTUNG_GRANS; m.oppnaIRegistret = ['help'];
  assert.deepEqual(tolkaYta(m, { pekenhet: true }), ['primar-tackt']);
});

test('En yta som inte nåddes ger bara ej-nadd', () => {
  assert.deepEqual(tolkaYta({ nadd: false }, { pekenhet: true }), ['ej-nadd']);
});

test('Varje problemkod som tolkningen ger har en text', () => {
  const m = bra();
  m.stangsatt = { typ: 'kryss', w: 10, h: 10, synlig: false, inne: true, tackt: 'x' };
  m.escape = { stanger: false, fokusTillbaka: false }; m.kryssKlick = { stanger: false };
  m.utanfor = { stanger: true, forvantat: false }; m.fokusOppning = { ok: false }; m.oppnare = { ariaExpanded: 'false' };
  m.oppnaIRegistret = ['a', 'b']; m.primar = { tackt: 'y' }; m.tecken = 9999;
  for (const k of [...tolkaYta(m, { pekenhet: true }), ...tolkaYta({ nadd: false }, { pekenhet: true }), ...tolkaYta({ nadd: true }, { pekenhet: true })]) assert.ok(PROBLEM[k], `kod utan text: ${k}`);
});

test('Förväntat beteende vid tryck utanför per grupp', () => {
  assert.equal(forvantanUtanfor('meny', 'layers'), true);
  assert.equal(forvantanUtanfor('popover', 'jump'), true);
  assert.equal(forvantanUtanfor('sidopanel', 'panel'), false);
  assert.equal(forvantanUtanfor('kort', 'place-card'), true); // uttalat undantag (#3522): trycket på tom karta avmarkerar platsen
  assert.equal(forvantanUtanfor('kort', 'event-card'), true);
  assert.equal(forvantanUtanfor('dialog', 'help'), null);
});

test('Namnstatus: text, ikon med aria-label, namnlös', () => {
  assert.equal(namnStatus({ text: 'Lager' }), 'synligt');
  assert.equal(namnStatus({ text: ' × ', ariaLabel: 'Stäng' }), 'bara-tillgangligt');
  assert.equal(namnStatus({ text: '×' }), 'namnlos');
  assert.equal(namnStatus({ text: '', bildAlt: 'Karta' }), 'bara-tillgangligt');
  assert.equal(namnStatus({ text: '', title: 'Hela världen' }), 'bara-tillgangligt');
  assert.equal(namnStatus({ text: '', harIkon: true }), 'namnlos');
  assert.equal(namnStatus({ text: '  ' }), 'namnlos');
  assert.equal(namnStatus({ text: '▶', labelledbyText: 'Spela' }), 'bara-tillgangligt');
});

test('Namnlistan: namnlösa en och en, ikoner grupperade', () => {
  const lista = [
    { enhet: 'dator1280', lage: 'start', element: 'button#a', status: 'namnlos', storlek: '30×30' },
    { enhet: 'dator1280', lage: 'start', element: 'button.menu-x', status: 'bara-tillgangligt', namn: 'Stäng', storlek: '44×44' },
    { enhet: 'dator1280', lage: 'layers', element: 'button.menu-x', status: 'bara-tillgangligt', namn: 'Stäng', storlek: '44×44' },
    { enhet: 'dator1280', lage: 'focus', element: 'button.menu-x', status: 'bara-tillgangligt', namn: 'Stäng sök', storlek: '44×44' },
    { enhet: 'mobil400', lage: 'start', element: 'button.menu-x', status: 'bara-tillgangligt', namn: 'Stäng', storlek: '44×44' },
  ];
  const g = grupperaNamn(lista);
  assert.equal(g.namnlosa.length, 1);
  assert.equal(g.ikoner.length, 2);
  assert.deepEqual(g.ikoner[0], { enhet: 'dator1280', element: 'button.menu-x', antal: 3, exempel: ['Stäng', 'Stäng sök'], lagen: ['start', 'layers', 'focus'] });
});

test('Sammanfattning och rapport', () => {
  const ok = { ...bra(), problem: [] };
  const fel = { ...bra(), id: 'help', grupp: 'dialog', stangsatt: { typ: 'saknas' }, problem: ['saknar-stangsatt', 'texttung'] };
  const ej = { id: 'moon', grupp: 'dialog', nadd: false, orsak: 'timeout', problem: ['ej-nadd'] };
  assert.deepEqual(sammanfatta([ok, fel, ej]), { ytor: 3, nadda: 2, utanProblem: 1, perKod: { 'saknar-stangsatt': 1, texttung: 1 } });
  const md = rapportMarkdown({
    meta: { datum: '2026-12-12', sajt: 'site' },
    enheter: [{ namn: 'dator1280', vy: '1280×800', pekenhet: false, rader: [ok, fel, ej] }],
    par: [{ enhet: 'dator1280', a: 'panel', b: 'help', efterA: ['panel'], efterB: ['help'], tackta: [] }],
    namn: { namnlosa: [], ikoner: [] },
  });
  assert.match(md, /^# Stängmätning/);
  assert.match(md, /\| dator1280 \| 3 \| 2 \| 1 \| saknar-stangsatt 1, texttung 1 \|/);
  assert.match(md, /\| help \| dialog \| SAKNAS \|/);
  assert.match(md, /ej nådd/);
  assert.match(md, /### Namnlösa \(0\)/);
});
