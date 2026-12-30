// Ämnena, spår 2C (#5056): js/amnen-hemvy.js. Kör: node --test 'tests/amnen-hemvy.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as A from '../js/amnen-hemvy.js';
import { buildIndex } from '../js/search-index.js';

const json = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const events = json('data/genererat/handelser.json').events;
const byId = Object.fromEntries(events.map(e => [e.id, e]));
// De långa fälten (källor, anteckningar) ligger i den fullständiga filen; sidan hämtar dem per period (needDetails)
const full = json('data/events.json');
const fullById = Object.fromEntries((full.events ?? full).map(e => [e.id, e]));
const funfacts = json('data/funfacts.json').funfacts;
const sources = json('data/sources.json');
const srcById = Object.fromEntries((sources.sources ?? sources).map(s => [s.id, s]));
const t = x => (typeof x === 'string' ? x : x?.sv ?? '');
// Utgångsindelningen ur de gemensamma reglerna (#4572); den riktiga ligger i data/amnen.json (spår 2A)
const amnen = [
  { id: 'makt', kategorier: ['civilisationer'] }, { id: 'krig', kategorier: ['krig'] }, { id: 'tro', kategorier: ['religion'] },
  { id: 'handel', kategorier: ['ekonomi', 'upptackter'] }, { id: 'manniskan', kategorier: ['manniskan', 'sport', 'barn'] },
  { id: 'jorden', kategorier: ['natur', 'klimat', 'katastrofer', 'rymden'] }, { id: 'ideer', kategorier: ['kultur'] },
  { id: 'uppfinn', kategorier: ['vetenskap', 'halsa'] },
];

test('hemvyn är flaggskeppet, året ur datan ligger i kortets fönster och båda leden är two-sources', () => {
  const h = A.hemvyKort(funfacts, byId);
  assert.equal(h.funfact.id, 'mammut-pyramid');
  assert.equal(h.funfact.review, 'two-sources');
  assert.ok(h.events.every(e => e.review === 'two-sources'));
  const [a, b] = h.funfact.show;
  assert.ok(h.year >= a && h.year <= b);
  assert.ok(h.events.every(e => e.start <= h.year && h.year <= e.end));
  assert.ok(h.punkt.length === 2 && h.punkt.every(Number.isFinite));
});

test('ingen hemvy om kortet saknas, inte är two-sources eller året hamnar utanför fönstret', () => {
  assert.equal(A.hemvyKort(funfacts, byId, 'finns-inte'), null);
  const svagt = funfacts.map(f => f.id === A.HEMVY_ID ? { ...f, review: 'source-checked' } : f);
  assert.equal(A.hemvyKort(svagt, byId), null);
  const fel = funfacts.map(f => f.id === A.HEMVY_ID ? { ...f, show: [0, 10] } : f);
  assert.equal(A.hemvyKort(fel, byId), null);
});

test('regeln "något led": kortet syns i varje ämne som något led hör till, och andra ämnen räknas ut', () => {
  const f = funfacts.find(x => x.id === A.HEMVY_ID);
  assert.deepEqual(A.amnenForHandelser(amnen, f.events.map(id => byId[id])), ['jorden', 'ideer']);
  assert.ok(A.visasIAmne(f, byId, amnen, 'jorden') && A.visasIAmne(f, byId, amnen, 'ideer'));
  assert.ok(!A.visasIAmne(f, byId, amnen, 'krig'));
  assert.ok(A.visasIAmne(f, byId, amnen, null));
  assert.deepEqual(A.andraAmnen(f, byId, amnen, 'jorden'), ['ideer']);
});

test('fler kort syns med "något led" än med "alla led" i varje ämne, och räkningen går att mäta', () => {
  const per = A.kortPerAmne(funfacts, byId, amnen);
  assert.equal(Object.keys(per).length, 8);
  const synliga = funfacts.filter(f => !f.kind && (f.review === 'source-checked' || f.review === 'two-sources'));
  for (const a of amnen) {
    const alla = synliga.filter(f => f.events.every(id => a.kategorier.includes(byId[id]?.category))).length;
    assert.ok(per[a.id] >= alla, a.id);
  }
});

test('ämnet härleds ur adressens kategorier', () => {
  assert.equal(A.amneFranAdress(amnen, '?k=ekonomi,upptackter'), 'handel');
  assert.equal(A.amneFranAdress(amnen, 'k=krig'), 'krig');
  assert.equal(A.amneFranAdress(amnen, '?k=krig,religion'), null);
  assert.equal(A.amneFranAdress(amnen, ''), null);
});

test('källraden per led ur registret: titel och länk, och ett led utan källa står kvar utan länk', () => {
  const f = funfacts.find(x => x.id === A.HEMVY_ID);
  const rader = A.kallorPerLed(f, fullById, srcById, t);
  assert.equal(rader.length, 2);
  for (const r of rader) { assert.ok(r.sources.length >= 1); assert.ok(r.sources.every(s => s.title && /^https?:/.test(s.url))); }
  const tom = A.kallorPerLed({ events: ['mammutar-wrangel'] }, fullById, {}, t);
  assert.deepEqual(tom[0].sources, []);
});

test('Källorna skiljer sig syns på anteckningar av typen disagreement', () => {
  const e = (full.events ?? full).find(x => x.note?.kind === 'disagreement');
  assert.ok(A.skiljerSig([e]));
  assert.ok(!A.skiljerSig([fullById['slaget-vid-hastings']]));
});

test('Sök tar årtal: 1066 ger Hastings först, f.Kr. räknas astronomiskt', () => {
  assert.equal(A.arUrFraga('1066'), 1066);
  assert.equal(A.arUrFraga(' 2550 f.Kr. '), -2549);
  assert.equal(A.arUrFraga('44 BC'), -43);
  assert.equal(A.arUrFraga('Hastings'), null);
  assert.equal(A.arUrFraga('1066 slaget'), null);
  const index = buildIndex({ events }, { t, visible: r => r === 'source-checked' || r === 'two-sources' });
  const hits = A.traffarPaAr(index, 1066);
  assert.equal(hits[0].id, 'slaget-vid-hastings');
  assert.ok(hits.every(h => h.start <= 1066 && 1066 <= h.end));
});

test('Sök under ett ämne ritar inga markörer från andra ämnen', () => {
  const index = buildIndex({ events }, { t, visible: r => r === 'source-checked' || r === 'two-sources' });
  const hits = A.traffarPaAr(index, 1066);
  const { iAmnet, andra } = A.delaEfterAmne(A.foljAmne(hits, amnen, 'tro'));
  assert.ok(iAmnet.every(h => h.ref.category === 'religion'));
  assert.ok(andra.some(h => h.id === 'slaget-vid-hastings'));
  assert.equal(A.delaEfterAmne(A.foljAmne(hits, amnen, null)).andra.length, 0);
});

test('läsfartstakt: längre text står kvar längre, inom golv och tak', () => {
  assert.equal(A.visningstid(''), A.MIN_VISNING_MS);
  assert.ok(A.visningstid('ord '.repeat(30)) > A.visningstid('ord '.repeat(10)));
  assert.equal(A.visningstid('ord '.repeat(1000)), A.MAX_VISNING_MS);
});

test('Spela ämne: startar aldrig av sig självt, N av M, pausar vid tragedi och slutar med "Slut på ämnet"', () => {
  const plan = A.spelaPlan(events, amnen, 'krig', 1000, { max: 4 });
  assert.equal(plan.total, 4);
  assert.ok(plan.steg.every(e => e.category === 'krig' && e.start >= 1000));
  assert.ok(plan.steg.every((e, i) => !i || plan.steg[i - 1].start <= e.start));
  let s = A.nySpelning(plan);
  assert.equal(s.spelar, false);
  assert.equal(A.nasta(s), s, 'utan start händer inget');
  assert.deepEqual(A.framsteg(s), { n: 1, m: 4, slut: false });
  s = A.starta(s);
  s = A.nasta(s);
  assert.deepEqual(A.framsteg(s), { n: 2, m: 4, slut: false });
  while (!s.klar) s = A.nasta(s);
  assert.deepEqual(A.framsteg(s), { n: 4, m: 4, slut: true });
  assert.equal(s.spelar, false);
  assert.equal(A.starta(s).i, 0, 'efter slutet börjar Spela om från början');
  const med = A.spelaPlan(events, amnen, 'krig', 1000, { max: 4, tragedier: new Set([plan.steg[2].id]) });
  let p = A.starta(A.nySpelning(med));
  p = A.nasta(p); p = A.nasta(p);
  assert.equal(p.spelar, false);
  assert.equal(p.pausadVid, med.steg[2].id);
});

test('Spela ämne, Från början: från -Infinity ligger ämnets tidigaste händelse först och m räknar det som spelas', () => {
  const krig = events.filter(e => e.category === 'krig' && (e.review === 'source-checked' || e.review === 'two-sources'));
  const tidigast = Math.min(...krig.map(e => e.start));
  const plan = A.spelaPlan(events, amnen, 'krig', -Infinity, { max: 3 });
  assert.equal(plan.steg[0].start, tidigast);
  assert.equal(A.framsteg(A.nySpelning(plan)).m, plan.steg.length);
});

test('Spela ämne, steg för hand (#5348): Föregående och Nästa står stilla, ändrar inget före första steget och slutar med "Slut på ämnet"', () => {
  const plan = A.spelaPlan(events, amnen, 'krig', 1000, { max: 4 });
  let s = A.starta(A.nySpelning(plan));
  assert.equal(A.steg(s, -1), s, 'före första steget ändras inget');
  s = A.steg(s, 1);
  assert.deepEqual([s.i, s.spelar, s.klar], [1, false, false], 'Nästa pausar och går ett steg');
  s = A.steg(s, -1);
  assert.deepEqual([s.i, s.spelar], [0, false]);
  while (!s.klar) s = A.steg(s, 1);
  assert.deepEqual(A.framsteg(s), { n: 4, m: 4, slut: true });
  assert.equal(A.steg(s, 1), s, 'efter slutet händer inget mer framåt');
  const tillbaka = A.steg(s, -1);
  assert.deepEqual([tillbaka.i, tillbaka.klar], [3, false], 'Föregående ur slutet går till sista steget');
});
