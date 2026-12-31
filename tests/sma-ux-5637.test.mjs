import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../css/style.css', import.meta.url), 'utf8');

test('resans stoppknappar döljs inte av regeln som döljer pausraden vid Följ (#5637)', () => {
  const rules = css.match(/^body\.prova-amnen[^\n]*#pause-note[^\n{]*\{ display: none !important; \}/gm) ?? [];
  assert.ok(rules.length > 0);
  for (const rule of rules) assert.match(rule, /:not\(:has\(\.pause-step:not\(\[hidden\]\)\)\)/);
});
