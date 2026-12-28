// Platt vy på smal yta (#5234): ryms inte den långa etiketten ("Afghanistan · 5 år före (2021)") prövas den korta utan årsparentesen,
// i stället för att etiketten döljs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { placeLabels } from '../js/ui/clusters.js';

const e = { id: 'afghanistan', category: 'war' };
const lang = 'Afghanistan · 5 år före (2021)', kort = 'Afghanistan · 5 år före';
// Etikettens ruta flyttas inåt men ändras inte, så ett hinder (en klunga, ett rikesnamn, en knapp) är det som gör att den långa inte ryms
const hinder = [{ x0: 245, x1: 300, y0: 0, y1: 300 }];
const kor = (blocked, shortText) => placeLabels([{ e, p: { x: 150, y: 100, facing: 1 } }], {
  W: 300, H: 300, hoverId: null, markers: [], badges: [], blocked, text: () => lang, shortText, pxOf: () => 10,
});

test('ryms den långa etiketten används den', () => {
  const ut = kor([], () => kort);
  assert.equal(ut.length, 1);
  assert.equal(ut[0].text, lang);
});

test('ryms den långa inte (221 px mot hindret) visas den korta (182 px) i stället för ingen etikett', () => {
  const ut = kor(hinder, () => kort);
  assert.equal(ut.length, 1);
  assert.equal(ut[0].text, kort);
});

test('utan kort variant döljs etiketten som förut', () => {
  assert.equal(kor(hinder, undefined).length, 0);
});
