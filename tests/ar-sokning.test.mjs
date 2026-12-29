// Sök förstår årtal (#5099): frågan och träffarna. Ren logik, ingen webbläsare.
import test from 'node:test';
import assert from 'node:assert/strict';
import { arUrFraga, arIFras, utanArtal, traffarPaAr } from '../js/ar-sokning.js';

test('årtal i frågan: e.Kr. och f.Kr. räknas astronomiskt, annat ger null', () => {
  assert.equal(arUrFraga('1066'), 1066);
  assert.equal(arUrFraga(' 1066 e.Kr. '), 1066);
  assert.equal(arUrFraga('2550 f.Kr.'), -2549);
  assert.equal(arUrFraga('500 BC'), -499);
  assert.equal(arUrFraga('Hastings'), null);
  assert.equal(arUrFraga('1066 slaget'), null);
  assert.equal(arUrFraga(''), null);
});

test('träffar på ett år: de som börjar då först, korta spann före långa, högst limit', () => {
  const idx = [
    { id: 'a', start: 1000, end: 1100 }, { id: 'b', start: 1066, end: 1066 }, { id: 'c', start: 1066, end: 1070 },
    { id: 'd', start: 1060, end: 1066 }, { id: 'e', start: 1200 }, { id: 'f', start: 1066 },
  ];
  assert.deepEqual(traffarPaAr(idx, 1066).map(i => i.id), ['b', 'f', 'c', 'd', 'a']);
  assert.equal(traffarPaAr(idx, 1066, 2).length, 2);
  assert.deepEqual(traffarPaAr(idx, NaN), []);
});

test('årtal i fraser (#5284): år-prefix, ett tal i en längre fras, f.Kr.', () => {
  assert.equal(arUrFraga('år 1066'), 1066);
  assert.equal(arUrFraga('year 1500 BC'), -1499);
  assert.equal(arIFras('1066 Hastings'), 1066);
  assert.equal(arIFras('slaget 1500 f.Kr.'), -1499);
  assert.equal(arIFras('Hastings'), null);
  assert.equal(arIFras('Rom 753'), 753);
  assert.equal(utanArtal('1066 Hastings'), 'Hastings');
  assert.equal(utanArtal('slaget år 1066'), 'slaget');
});

test('datumfraser (#5447): dagen tas inte för ett år', () => {
  assert.equal(arIFras('14 oktober 1066'), 1066);
  assert.equal(arIFras('1 januari 1900'), 1900);
  assert.equal(arIFras('14 oktober'), null);
  assert.equal(arIFras('år 14 Augustus'), 14);
  assert.equal(arIFras('slaget 44 f.Kr.'), -43);
  assert.equal(utanArtal('14 oktober 1066'), '14 oktober');
});
