// Cache-reglerna i _headers (#4247, docs/DEPLOYMENT.md). Körs med node --test 'tests/*.test.mjs'.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/** _headers som { mönster: { Rubrik: värde } } (Cloudflare Pages: rad utan indrag är sökvägen, indragna rader är rubriker). */
function rules() {
  const out = {};
  let cur = null;
  for (const line of readFileSync(new URL('../_headers', import.meta.url), 'utf8').split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue;
    if (/^\S/.test(line)) { cur = line.trim(); out[cur] ??= {}; continue; }
    const m = line.trim().match(/^([^:]+):\s*(.*)$/);
    if (cur && m) out[cur][m[1]] = m[2];
  }
  return out;
}

test('sidan, js, css och data kontrolleras alltid, medan bilder och ljud sparas en vecka', () => {
  const r = rules();
  for (const path of ['/', '/index.html', '/js/*', '/css/*', '/data/*']) assert.equal(r[path]?.['Cache-Control'], 'no-cache', `${path} ska ha no-cache`);
  for (const path of ['/images/*', '/img/*', '/audio/*']) assert.match(r[path]?.['Cache-Control'] ?? '', /(^|, )max-age=604800$/, `${path} ska ha max-age=604800`);
});

test('CSP:n tillåter three.js från jsDelivr (min-filen ligger på samma värd)', () => {
  const csp = rules()['/*']['Content-Security-Policy'];
  assert.match(csp, /script-src [^;]*https:\/\/cdn\.jsdelivr\.net/);
});

test('globen och detaljkartan läser three.module.min.js i exakt version 0.160.0', () => {
  for (const file of ['../js/globe.js', '../js/globe-detail.js']) {
    assert.match(readFileSync(new URL(file, import.meta.url), 'utf8'), /from 'https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.160\.0\/build\/three\.module\.min\.js'/, file);
  }
});
