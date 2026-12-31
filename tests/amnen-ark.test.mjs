// Ämnesarkets rena delar (#5055): tema → ämne och närmaste år. Datan är den riktiga data/amnen.json (spår 2A); härledningen testas i tests/amnen.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parseAmnen } from '../js/amnen.js';
import { amneForTema, narmasteAr, iAmnetNara } from '../js/amnen-ark-rules.js';

const amnen = parseAmnen(JSON.parse(fs.readFileSync(new URL('../data/amnen.json', import.meta.url), 'utf8')));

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

test('varje tur i turregistret ligger i exakt ett ämne (#5080) och bara i ämnen som finns', () => {
  const index = JSON.parse(fs.readFileSync(new URL('../data/turer/index.json', import.meta.url), 'utf8'));
  const lista = amnen.flatMap(a => [...(a.turer ?? []), ...(a.mytologier ?? []).map(m => m.tur)]); // mytologiernas turer (#5485)
  assert.equal(new Set(lista).size, lista.length, 'en tur ligger i två ämnen');
  assert.deepEqual([...lista].sort(), [...index.tours].sort());
});
