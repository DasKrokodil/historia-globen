import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { grupperat, sprakNamn } from '../js/sprakbord.js';

const { words } = JSON.parse(fs.readFileSync(new URL('../data/ord.json', import.meta.url), 'utf8'));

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
