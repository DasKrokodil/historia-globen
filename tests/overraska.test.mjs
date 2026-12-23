// Urvalet och den korta texten i provläget Överraska mig (#4459).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { overraskaUrval, forstaMeningen } from '../js/overraska-urval.js';

const las = p => JSON.parse(fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const funfacts = las('data/funfacts.json').funfacts;
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));
const { hoppa } = las('data/overraska.json');
const synlig = r => r !== 'draft';

test('hoppa-listan pekar på kort som finns, med skäl', () => {
  const ids = new Set(funfacts.map(f => f.id));
  for (const [id, skal] of Object.entries(hoppa)) {
    assert.ok(ids.has(id), `${id} finns inte i funfacts.json`);
    assert.ok(skal.length > 3, `${id} saknar skäl`);
  }
});

test('urvalet har bara synliga, bildsatta, säkert daterade kort och inget från hoppa-listan', () => {
  const urval = overraskaUrval(funfacts, byId, { hoppa, synlig });
  assert.ok(urval.length >= 30, `för få kort: ${urval.length}`);
  for (const f of urval) {
    assert.ok(!hoppa[f.id]);
    assert.ok(f.events.length >= 2, `${f.id} är inget samband`);
    assert.ok(f.events.some(id => byId[id].image), `${f.id} saknar bild`);
    assert.ok(f.events.every(id => (byId[id].precision ?? 9) > 6 && !byId[id].edtf?.includes('?')), `${f.id} har osäkert spann`);
  }
  assert.ok(!urval.some(f => ['wright-herero', 'lomekwi-selam', 'qarawiyyin-oxford'].includes(f.id)));
  const kultur = overraskaUrval(funfacts, byId, { hoppa, synlig, filter: new Set(['kultur']) });
  assert.ok(kultur.every(f => f.events.every(id => byId[id].category === 'kultur')));
});

test('första meningen klipps inte vid förkortningar, årtal eller ordningstal', () => {
  assert.equal(forstaMeningen('Konfucius dör omkring 479 f.Kr. i Kina. Ungefär senare föds Sokrates.'), 'Konfucius dör omkring 479 f.Kr. i Kina.');
  assert.equal(forstaMeningen('Um 479 v. Chr. Wollhaarmammuts leben. Danach.'), 'Um 479 v. Chr. Wollhaarmammuts leben.');
  assert.equal(forstaMeningen('Er stirbt am 14. Juli in Paris. Danach.'), 'Er stirbt am 14. Juli in Paris.');
  assert.equal(forstaMeningen('Kom 1809. Sedan mer.'), 'Kom 1809.');
  assert.equal(forstaMeningen('En enda mening utan punkt'), 'En enda mening utan punkt');
});

test('alla kort ger en första mening på alla fem språk', () => {
  for (const f of funfacts) for (const [lang, text] of Object.entries(f.text)) {
    const m = forstaMeningen(text);
    assert.ok(m.length > 30 && text.startsWith(m), `${f.id} ${lang}: ${m}`);
  }
});
