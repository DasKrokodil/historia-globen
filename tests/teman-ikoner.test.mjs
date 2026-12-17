// Ikon per tema (#3653, beslut 2026-12-14 punkt 8): fältet icon pekar på en egen ikon i img/icons/, Förintelsen har ingen.
// node --test tests/teman-ikoner.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, existsSync } from 'node:fs';

const teman = JSON.parse(readFileSync(new URL('../data/teman.json', import.meta.url), 'utf8')).themes;

test('varje icon i data/teman.json finns som egen fil i img/icons/', () => {
  const med = teman.filter(t => t.icon);
  assert.ok(med.length >= 7, `sju teman ska ha ikon, ${med.length} har`);
  for (const t of med) assert.ok(existsSync(new URL(`../img/icons/${t.icon}.svg`, import.meta.url)), `${t.id}: img/icons/${t.icon}.svg saknas`);
});

test('Förintelsen har ingen dekorativ ikon', () => {
  assert.equal(teman.find(t => t.id === 'forintelsen').icon, undefined);
});
