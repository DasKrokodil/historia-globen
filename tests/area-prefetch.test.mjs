// #4246: förhämtningen av rikesfiler runt ett år (js/area-prefetch.js). Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { groupsToPrefetch, PREFETCH_PAD, PLAY_PAD } from '../js/area-prefetch.js';

const groups = JSON.parse(fs.readFileSync(new URL('../data/empires/index.json', import.meta.url), 'utf8')).groups.filter(g => g.file);

test('lektionen Andra världskriget (1939–1945) hämtar högst 160 rikesfiler, inte 274', () => {
  const ids = new Set();
  for (const year of [1939, 1941, 1943, 1945]) groupsToPrefetch(groups, year).forEach(g => ids.add(g.id));
  const before = new Set(groups.filter(g => 1939 >= g.from - 100 && 1939 <= g.to + 100).map(g => g.id));
  assert.equal(before.size, 274, 'räkningen av den gamla marginalen ska ge de 274 som rapporten mätte för 1939');
  assert.ok(groupsToPrefetch(groups, 1939).length <= 160, `1939: ${groupsToPrefetch(groups, 1939).length} filer`);
  assert.ok(ids.size <= 180, `hela lektionen: ${ids.size} filer`);
});

test('rikena som täcker året ligger alltid med, för varje år och båda lägen', () => {
  for (let year = -3500; year <= 2100; year += 1) {
    const covering = groups.filter(g => year >= g.from && year <= g.to).map(g => g.id);
    for (const playing of [false, true]) {
      const got = new Set(groupsToPrefetch(groups, year, playing).map(g => g.id));
      for (const id of covering) assert.ok(got.has(id), `${year} ${playing}: ${id} saknas`);
    }
  }
});

test('under uppspelning hinner filerna komma: det som täcker året om 1 sekund vid 100 år/s är redan hämtat', () => {
  for (let year = -3500; year <= 2000; year += 5) {
    const got = new Set(groupsToPrefetch(groups, year, true).map(g => g.id));
    for (const g of groups) if (year + 100 >= g.from && year + 100 <= g.to) assert.ok(got.has(g.id), `${year}: ${g.id}`);
  }
  assert.equal(PLAY_PAD, 100);
  assert.ok(PREFETCH_PAD <= 25);
});

test('marginalen utan uppspelning är mindre än under uppspelning och ger färre filer', () => {
  assert.ok(groupsToPrefetch(groups, 1939).length < groupsToPrefetch(groups, 1939, true).length);
});
