// Fyra rättighetsskyddade verk visas inte som figur förrän rättigheterna är utredda (#5654, docs/beslut/2026-12-31-figurer-utokning-5654.md).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const las = fil => readFileSync(new URL(`../${fil}`, import.meta.url), 'utf8');
const DOLDA = { 'sydneyoperan-invigs': 'opera-shells', 'den-lilla-sjojungfrun-1913': 'little-mermaid', 'cristo-redentor-rio-1931': 'christ-redeemer', 'picasso-guernica-1937': 'painting' };

test('de fyra verken finns kvar som händelser men har ingen figur, och beslutsfilen säger hur den läggs tillbaka', () => {
  const { events } = JSON.parse(las('data/events.json')), beslut = las('docs/beslut/2026-12-31-figurer-utokning-5654.md').split('\n');
  for (const [id, form] of Object.entries(DOLDA)) {
    const e = events.find(x => x.id === id);
    assert.ok(e, `${id} saknas`);
    assert.equal(e.figure, undefined, `${id} har figur`);
    assert.ok(beslut.some(r => r.includes(`\`${id}\``) && r.includes(`\`${form}\``)), `${id} saknas i beslutsfilens tabell`);
  }
  const egna = Object.values(DOLDA).filter(f => f !== 'painting');
  assert.deepEqual(events.filter(e => egna.includes(e.figure)).map(e => e.id), []);
});
