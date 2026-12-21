// Glöm mina inställningar (#4244): rensningen tar sidans nycklar (hg-… och förvarningen) i båda lagringarna och inget annat.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { forgetStored, STORAGE_PREFIXES } from '../js/ui/forget.js';

const lagring = obj => ({
  data: { ...obj },
  get length() { return Object.keys(this.data).length; },
  key(i) { return Object.keys(this.data)[i] ?? null; },
  removeItem(k) { delete this.data[k]; },
});

test('forgetStored tar bort hg-nycklar och förvarningen i localStorage och sessionStorage, och lämnar andra nycklar', () => {
  const lokal = lagring({ 'hg-lang': 'en', 'hg-calm': '1', 'hg-resa': '{}', 'historia-globen.forvarning': '[]', annat: 'kvar' });
  const session = lagring({ 'hg-citat-utfallt': '1', 'hg-layer-customize': '1', 'hg-ff-min:x': '1', 'tredje-part': 'kvar' });
  assert.equal(forgetStored([lokal, session]), 7);
  assert.deepEqual(Object.keys(lokal.data), ['annat']);
  assert.deepEqual(Object.keys(session.data), ['tredje-part']);
});

test('forgetStored tål blockerad lagring', () => {
  const blockerad = { get length() { throw new Error('blockerad'); } };
  assert.equal(forgetStored([blockerad, lagring({ 'hg-x': '1' })]), 1);
});

test('alla nycklar som koden sparar under har ett prefix som rensningen tar (#4244)', () => {
  const filer = [];
  const gå = dir => { for (const e of readdirSync(dir, { withFileTypes: true })) { const p = `${dir}/${e.name}`; if (e.isDirectory()) gå(p); else if (p.endsWith('.js')) filer.push(p); } };
  gå(new URL('../js', import.meta.url).pathname);
  const nycklar = new Set();
  for (const f of filer) for (const m of readFileSync(f, 'utf8').matchAll(/(?:_KEY|KEY)\s*=\s*['"`]([^'"`]+)['"`]/g)) nycklar.add(m[1]);
  assert.ok(nycklar.size >= 10, `hittade bara ${nycklar.size} nycklar`);
  for (const k of nycklar) assert.ok(STORAGE_PREFIXES.some(p => k.startsWith(p)), `nyckeln ${k} täcks inte av rensningen`);
  // Inget anrop sparar med en bokstavlig nyckel utanför prefixen
  for (const f of filer) for (const m of readFileSync(f, 'utf8').matchAll(/(?:localStorage|sessionStorage)\.setItem\(\s*(['"`])([^'"`]+)\1/g)) {
    assert.ok(STORAGE_PREFIXES.some(p => m[2].startsWith(p)), `${f}: nyckeln ${m[2]} täcks inte av rensningen`);
  }
});
