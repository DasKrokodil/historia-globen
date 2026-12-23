// Samtidigt (#4435): top och major sorteras först även när fältet saknas (undefined - true gav NaN, så att fälten inte styrde ordningen).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { importanceOrder } from '../js/model.js';

test('top går före major, som går före övriga, också när fälten saknas', () => {
  const list = [{ id: 'vanlig' }, { id: 'major', major: true }, { id: 'vanlig2', top: false }, { id: 'top', top: true }, { id: 'toppmajor', top: true, major: true }];
  assert.deepEqual([...list].sort(importanceOrder).map(e => e.id), ['toppmajor', 'top', 'major', 'vanlig', 'vanlig2']);
});

test('Samtidigt använder jämförelsen', () => {
  const panel = fs.readFileSync(new URL('../js/ui/panel.js', import.meta.url), 'utf8');
  assert.match(panel, /const rank = [^\n]*importanceOrder\(a\.e, b\.e\)/);
});
