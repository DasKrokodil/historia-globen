// Provläget Relief (#4966): när dagens berg får ritas, vilken bild enheten får och att provet är av utan ?prova=relief.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { visaRelief, reliefBild } from '../js/prov-relief.js';
import { aktivaNamn } from '../js/prova.js';

test('reliefen ritas bara i människans läge på dagens karta', () => {
  assert.equal(visaRelief('human', true), true);
  assert.equal(visaRelief('human', undefined), true); // första ritningen, före något kartbyte
  assert.equal(visaRelief('human', false), false);
  assert.equal(visaRelief('geologic', true), false);
  assert.equal(visaRelief('geologic', false), false);
});

test('mobilen får den mindre bilden, och båda finns', () => {
  assert.equal(reliefBild(2048), 'images/lager/terrang-2026-2048.webp');
  assert.equal(reliefBild(4096), 'images/lager/terrang-2026.webp');
  for (const w of [2048, 4096]) assert.ok(readFileSync(new URL(`../${reliefBild(w)}`, import.meta.url)).length > 0);
});

test('av utan ?prova=relief, också i dev-bygget', () => {
  assert.equal(aktivaNamn('', true).has('relief'), false);
  assert.equal(aktivaNamn('?prova=relief', false).has('relief'), false);
  assert.equal(aktivaNamn('?prova=relief', true).has('relief'), true);
});
