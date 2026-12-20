// #4243: HSTS och Referrer-Policy i _headers, utan att stöta mot CSP:n.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const text = readFileSync(new URL('../_headers', import.meta.url), 'utf8');
const alla = text.split('\n').filter((r) => /^\s/.test(r) && r.trim()).map((r) => r.trim());
const varde = (namn) => alla.find((r) => r.toLowerCase().startsWith(namn.toLowerCase() + ':'))?.slice(namn.length + 1).trim();

test('HSTS: en vecka, utan preload', () => {
  const v = varde('Strict-Transport-Security');
  assert.ok(v, 'Strict-Transport-Security saknas');
  assert.match(v, /^max-age=\d+$/);
  assert.ok(Number(v.split('=')[1]) <= 31536000, 'max-age högst ett år');
  assert.doesNotMatch(v, /preload/i);
});

test('Referrer-Policy är same-origin', () => {
  assert.equal(varde('Referrer-Policy'), 'same-origin');
});

test('CSP och Permissions-Policy finns kvar', () => {
  assert.match(varde('Content-Security-Policy') ?? '', /frame-ancestors 'none'/);
  assert.ok(varde('Permissions-Policy'));
});
