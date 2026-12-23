// Provläget ?prova= får bara vara på i dev-bygget, aldrig i produktion (#4458, scripts/provlage.py).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { provaNamn, utanProva, isProva, aktivaNamn, PA_PA_DEV } from '../js/prova.js';
import { PROVLAGE } from '../js/prova-bygge.js';

const SKRIPT = new URL('../scripts/provlage.py', import.meta.url).pathname;
const KALLA = new URL('../js/prova-bygge.js', import.meta.url);

function kor(kommando, env, dist) {
  const miljo = { ...process.env, CF_PAGES_BRANCH: '', INKLUDERA_PROVLAGE: '', ...env };
  return spawnSync('python3', ['-I', SKRIPT, kommando, dist], { env: miljo, encoding: 'utf8' });
}
function nyDist() {
  const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'provlage-'));
  fs.mkdirSync(path.join(dist, 'js'));
  fs.copyFileSync(KALLA, path.join(dist, 'js', 'prova-bygge.js'));
  return dist;
}
const flagga = dist => /PROVLAGE = (\w+);/.exec(fs.readFileSync(path.join(dist, 'js', 'prova-bygge.js'), 'utf8'))[1];

test('källträdet har provlägen av', () => {
  assert.equal(PROVLAGE, false);
  assert.equal(isProva('overraska'), false);
});

test('utan byggflaggan ignoreras parametern, med den läses flera namn', () => {
  assert.equal(provaNamn('?prova=overraska', false).size, 0);
  assert.deepEqual([...provaNamn('?prova=a,b&lang=en&prova=c', true)], ['a', 'b', 'c']);
  assert.equal(provaNamn('', true).size, 0);
  assert.equal(provaNamn('?prova=%3Cb%3E,Stor', true).size, 0);
});

test('delningsadressen lämnas orörd utan provläge och tappar bara prova med', () => {
  assert.equal(utanProva('?prova=a&lang=en', false), '?prova=a&lang=en');
  assert.equal(utanProva('?prova=a&lang=en', true), '?lang=en');
  assert.equal(utanProva('?prova=a', true), '');
});

test('dev (CF_PAGES_BRANCH=main) och växeln slår på, och kontrollen godkänner', () => {
  for (const env of [{ CF_PAGES_BRANCH: 'main' }, { INKLUDERA_PROVLAGE: '1' }]) {
    const dist = nyDist();
    assert.equal(kor('skriv', env, dist).status, 0);
    assert.equal(flagga(dist), 'true');
    assert.equal(kor('kontrollera', env, dist).status, 0);
  }
});

test('produktion och vanliga bygge utan växel har provlägen av', () => {
  for (const env of [{ CF_PAGES_BRANCH: 'production' }, {}, { CF_PAGES_BRANCH: 'claude/nagot' }]) {
    const dist = nyDist();
    assert.equal(kor('skriv', env, dist).status, 0);
    assert.equal(flagga(dist), 'false', JSON.stringify(env));
    assert.equal(kor('kontrollera', env, dist).status, 0);
  }
});

test('produktionsbygget med växeln avbryter, och ett påslaget bygge underkänns', () => {
  assert.equal(kor('skriv', { CF_PAGES_BRANCH: 'production', INKLUDERA_PROVLAGE: '1' }, nyDist()).status, 1);
  const dist = nyDist();
  kor('skriv', { CF_PAGES_BRANCH: 'main' }, dist);
  for (const env of [{ CF_PAGES_BRANCH: 'production' }, { CF_PAGES_BRANCH: 'production', INKLUDERA_PROVLAGE: '1' }, {}]) {
    const r = kor('kontrollera', env, dist);
    assert.equal(r.status, 1, JSON.stringify(env));
    assert.match(r.stderr, /får aldrig vara aktiva i produktion/);
  }
  fs.appendFileSync(path.join(dist, 'js', 'prova-bygge.js'), 'window.x = 1;\n');
  assert.equal(kor('kontrollera', { CF_PAGES_BRANCH: 'main' }, dist).status, 1);
});

test('godkända prov är på utan parameter bara i dev-bygget, och ?prova= går före', () => {
  assert.deepEqual([...aktivaNamn('', true)], PA_PA_DEV);
  assert.equal(aktivaNamn('', false).size, 0);
  assert.equal(aktivaNamn('?prova=medaljer', false).size, 0);
  assert.deepEqual([...aktivaNamn('?prova=av', true)], ['av']);
});
