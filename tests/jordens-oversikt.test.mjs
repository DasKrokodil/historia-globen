// Översiktsraden (#1519): talen i raden räknas ur skalposten och människans domän, inte ur texten. DOM-delen prövas i webbläsaren.
import test from 'node:test';
import assert from 'node:assert/strict';
import { shareText, humanYears } from '../js/ui/jordens-oversikt.js';
import { MIN_YEAR, MAX_YEAR } from '../js/state.js';

test('människans historia avrundas till en gällande siffra ur domänens gränser', () => {
  assert.equal(humanYears(), 100000);
  assert.equal(humanYears(-99999, 2026), 100000);
  assert.equal(humanYears(0, 2500), 3000);
  assert.ok(MAX_YEAR - MIN_YEAR > 100000, 'domänen är lite över 100 000 år');
});

test('andelen av raden: heltal från 1 %, annars en gällande siffra, aldrig falsk exakthet', () => {
  const sv = n => n.replace(/\u00a0/g, ' ');
  assert.equal(sv(shareText(538.8 / 4600)), '12');
  assert.equal(sv(shareText(0.5)), '50');
  assert.equal(sv(shareText(100000 / 4600e6)), '0,002');
  assert.equal(sv(shareText(0.004)), '0,4');
});
