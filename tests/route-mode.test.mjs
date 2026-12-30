// #2599: färdsättet `mode` får bara stå på etapper med belagd sjöfärd, och varje sådan etapp måste ha en öppnad utgåva som källa.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const FILES = ['columbus', 'magellan', 'cook'];
// Utgåvorna (Project Gutenberg, public domain) som belägger färdsättet per etapp i #2599.
const EDITIONS = new Set([
  'bourne-northmen-columbus-1906', 'major-select-letters-1870',
  'pigafetta-blair-robertson-33', 'pigafetta-blair-robertson-34',
  'cook-journal-wharton-1893', 'cook-voyage-south-pole-1777', 'cook-king-three-voyages-1821',
]);
// Etapper där sjöfärd bara är delvis belagd: inget `mode` (neutral prick).
const DELVIS = new Set(['columbus-resa-2#7', 'columbus-resa-2#8', 'columbus-resa-4#5']);

test('mode står bara på etapper med en belagd utgåva som källa', () => {
  let antal = 0;
  for (const f of FILES) {
    const { routes } = JSON.parse(readFileSync(new URL(`../data/routes/${f}.json`, import.meta.url), 'utf8'));
    for (const r of routes) {
      r.legs.forEach((leg, i) => {
        const nyckel = `${r.id}#${i + 1}`;
        if (leg.mode === undefined) {
          assert.ok(DELVIS.has(nyckel), `${nyckel}: saknar mode men är inte en av de tre delvis belagda etapperna`);
          return;
        }
        assert.equal(leg.mode, 'ship', nyckel);
        assert.ok(!DELVIS.has(nyckel), `${nyckel}: delvis belagd etapp ska inte ha mode`);
        assert.ok(leg.sources.some((s) => EDITIONS.has(s)), `${nyckel}: mode utan öppnad utgåva bland etappens källor`);
        for (const s of leg.sources) assert.ok(r.sources.includes(s), `${nyckel}: källa ${s} saknas på rutten`);
        antal++;
      });
    }
  }
  assert.equal(antal, 87); // 86 + Timor som egen etapp (#4824)
});
