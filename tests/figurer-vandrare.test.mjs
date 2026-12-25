// Vandraren i provläget 3D-figurer (#4901): texter på fem språk, och inte inbyggd någonstans innan formen är godkänd.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const las = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('texterna finns på fem språk', () => {
  for (const sprak of ['sv', 'en', 'de', 'es', 'fr']) {
    const ui = JSON.parse(las(`data/ui/${sprak}.json`));
    assert.ok(ui['prova.figurer.wanderer'], sprak);
    assert.match(ui['prova.figurer.wandererOption'], /\{letter\}/, sprak);
  }
});

test('ingen händelse eller animation använder vandraren innan DasKrokodil har godkänt formen', () => {
  assert.ok(!las('data/events.json').includes('wanderer-'));
  assert.ok(!las('data/moments.json').includes('wanderer-'));
});
