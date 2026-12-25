// Förslagen på en vandrare i provläget 3D-figurer (#4901): tre att välja mellan, på fem språk, och inte inbyggda någonstans före valet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const las = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('det finns exakt tre förslag, och alla tre står i förslagsfilen', () => {
  const former = [...las('js/figurer-vandrare.js').matchAll(/^ {4}'([a-z-]+)'\(fig\) \{/gm)].map(m => m[1]);
  assert.deepEqual(former, ['wanderer-a', 'wanderer-b', 'wanderer-c']);
  const forslag = las('docs/beslut/2026-12-25-vandrarfigur-forslag.md');
  for (const b of ['A', 'B', 'C']) assert.match(forslag, new RegExp(`\\*\\*${b}, `));
});

test('texterna finns på fem språk', () => {
  for (const sprak of ['sv', 'en', 'de', 'es', 'fr']) {
    const ui = JSON.parse(las(`data/ui/${sprak}.json`));
    assert.ok(ui['prova.figurer.wanderer'], sprak);
    assert.match(ui['prova.figurer.wandererOption'], /\{letter\}/, sprak);
  }
});

test('ingen händelse eller animation använder ett förslag innan DasKrokodil har valt', () => {
  assert.ok(!las('data/events.json').includes('wanderer-'));
  assert.ok(!las('data/moments.json').includes('wanderer-'));
});
