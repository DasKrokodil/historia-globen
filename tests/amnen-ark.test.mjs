// Ämnesarkets rena delar (#5055): räkning per ämne, aktivt ämne ur kategorierna, tema → ämne och närmaste år. Fixtur: tests/fixtur/amnen.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { giltigaAmnen, raknaPerAmne, aktivtAmne, amneForTema, narmasteAr, iAmnetNara } from '../js/amnen-ark-rules.js';

const amnen = giltigaAmnen(JSON.parse(fs.readFileSync(new URL('./fixtur/amnen.json', import.meta.url), 'utf8')));
const alla = new Set(amnen.flatMap(a => a.kategorier));

test('fixturen har åtta ämnen och varje kategori i exakt ett ämne', () => {
  assert.equal(amnen.length, 8);
  assert.equal(alla.size, amnen.flatMap(a => a.kategorier).length);
});

test('giltigaAmnen hoppar över poster utan namn eller kategorier och tål fel form', () => {
  assert.deepEqual(giltigaAmnen(null), []);
  assert.deepEqual(giltigaAmnen({ amnen: [{ id: 'x', namn: { sv: 'X' }, kategorier: [] }, null, { id: 'y' }] }), []);
});

test('raknaPerAmne summerar kategorierna', () => {
  const ev = [{ category: 'krig' }, { category: 'krig' }, { category: 'ekonomi' }, { category: 'upptackter' }, { category: 'kultur' }];
  const n = raknaPerAmne(ev, amnen);
  assert.equal(n.get('krig'), 2); assert.equal(n.get('handel'), 2); assert.equal(n.get('ideer'), 1); assert.equal(n.get('tro'), 0);
});

test('aktivtAmne: alla kategorier ger null, exakt ett ämne ger ämnet, annat ger eget urval (gamla länkar)', () => {
  assert.equal(aktivtAmne(alla, amnen, alla), null);
  assert.equal(aktivtAmne(['krig'], amnen, alla), 'krig');
  assert.equal(aktivtAmne(['upptackter', 'ekonomi'], amnen, alla), 'handel');
  assert.equal(aktivtAmne(['krig', 'religion'], amnen, alla), 'eget');
  assert.equal(aktivtAmne([], amnen, alla), 'eget');
});

test('amneForTema väljer ämnet för temats vanligaste kategori, med Map eller objekt', () => {
  const byId = { a: { category: 'krig' }, b: { category: 'krig' }, c: { category: 'religion' } };
  assert.equal(amneForTema({ events: ['a', 'b', 'c'] }, byId, amnen), 'krig');
  assert.equal(amneForTema({ events: ['c'] }, new Map(Object.entries(byId)), amnen), 'tro');
  assert.equal(amneForTema({ events: [] }, byId, amnen), null);
  assert.equal(amneForTema({ events: ['saknas'] }, byId, amnen), null);
});

test('narmasteAr: pågående händelse räknas som året självt, annars närmaste kant, lika avstånd ger det tidigare året', () => {
  const ev = [{ category: 'krig', start: 100, end: 120 }, { category: 'krig', start: 200 }, { category: 'kultur', start: 51 }];
  assert.equal(narmasteAr(ev, ['krig'], 110), 110);
  assert.equal(narmasteAr(ev, ['krig'], 130), 120);
  assert.equal(narmasteAr(ev, ['krig'], 160), 120);
  assert.equal(narmasteAr(ev, ['krig'], 150), 120 > 0 ? 120 : 0);
  assert.equal(narmasteAr(ev, ['religion'], 5), null);
  assert.equal(narmasteAr([{ category: 'krig', start: 0 }, { category: 'krig', start: 10 }], ['krig'], 5), 0);
});

test('iAmnetNara räknar händelser vars spann når in i fönstret', () => {
  const ev = [{ category: 'krig', start: 90, end: 99 }, { category: 'krig', start: 150 }, { category: 'religion', start: 100 }];
  assert.equal(iAmnetNara(ev, ['krig'], 100, 5), 1);
  assert.equal(iAmnetNara(ev, ['krig'], 100, 60), 2);
});
