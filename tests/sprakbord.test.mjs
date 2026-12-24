import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { grupperat, sprakNamn, avslojar } from '../js/sprakbord.js';
import { dator, mobil } from '../js/sprakbord-rot.js';

const { words, tree } = JSON.parse(fs.readFileSync(new URL('../data/ord.json', import.meta.url), 'utf8'));

test('varje ord har fem språk och både ett gemensamt och ett annat ursprung', () => {
  for (const w of words) {
    const g = grupperat(w);
    assert.equal(g.reduce((n, x) => n + x.forms.length, 0), 5, w.id);
    assert.ok(g.some(x => x.kind === 'samma'), w.id);
    assert.ok(g.some(x => x.kind !== 'samma'), w.id);
  }
});

test('ett lån märks som lån, inte som samma ursprung', () => {
  const sobaka = grupperat(words.find(w => w.id === 'hund')).find(g => g.id === 'sobaka');
  assert.equal(sobaka.kind, 'lan');
});

test('språkets namn skrivs på sidans språk och en okänd kod faller tillbaka på koden', () => {
  assert.equal(sprakNamn('fi', 'sv'), 'finska');
  assert.equal(sprakNamn('inte en kod', 'sv'), 'inte en kod');
});

test('varje språk i orden står på en gren i trädet och har en plats i båda kompositionerna', () => {
  const grenar = tree.flatMap(f => f.branches), sprak = grenar.flatMap(g => g.languages.map(l => l.lang));
  assert.equal(new Set(sprak).size, sprak.length);
  for (const w of words) for (const f of w.forms) assert.ok(sprak.includes(f.lang), `${w.id}: ${f.lang}`);
  for (const K of [dator(1200), mobil(400)]) {
    for (const l of sprak) assert.ok(K.sprak[l], `språket ${l} saknar plats`);
    for (const g of grenar) assert.ok(K.grenar[g.id], `grenen ${g.id} saknar plats`);
    assert.deepEqual(K.familjer.map(f => f.id).sort(), tree.map(f => f.id).sort());
  }
});

test('förklaringen väntar bara när den nämner ord som inte är framme', () => {
  const hund = words.find(w => w.id === 'hund'), f = l => hund.forms.find(x => x.lang === l), not = id => hund.groups.find(g => g.id === id).note.sv;
  assert.deepEqual(avslojar(hund, f('sv'), new Set(['sv']), not('hund')).map(x => x.lang), ['fr']);
  assert.deepEqual(avslojar(hund, f('sv'), new Set(['sv', 'fr']), not('hund')), []);
  assert.deepEqual(avslojar(hund, f('en'), new Set(['en']), not('dog')), []);
  assert.deepEqual(avslojar(hund, f('ru'), new Set(['ru']), not('sobaka')).map(x => x.lang), ['sv']);
});
