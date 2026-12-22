// Provdatan för flödet får bara följa med dev-bygget, aldrig produktionen (#3868, scripts/flodesprov.py).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const SKRIPT = new URL('../scripts/flodesprov.py', import.meta.url).pathname;
const MAL = ['data', 'prov', 'flodesprov.json'];

function kor(kommando, env, dist) {
  const miljo = { ...process.env, CF_PAGES_BRANCH: '', INKLUDERA_FLODESPROV: '', ...env };
  return spawnSync('python3', ['-I', SKRIPT, kommando, dist], { env: miljo, encoding: 'utf8' });
}
function nyDist() { return fs.mkdtempSync(path.join(os.tmpdir(), 'flodesprov-')); }

test('dev (CF_PAGES_BRANCH=main) och växeln tar med provdatan, och kontrollen godkänner den', () => {
  for (const env of [{ CF_PAGES_BRANCH: 'main' }, { INKLUDERA_FLODESPROV: '1' }, { CF_PAGES_BRANCH: 'main', INKLUDERA_FLODESPROV: '1' }]) {
    const dist = nyDist();
    assert.equal(kor('kopiera', env, dist).status, 0);
    const fil = path.join(dist, ...MAL);
    assert.ok(fs.existsSync(fil), `filen saknas för ${JSON.stringify(env)}`);
    assert.equal(JSON.parse(fs.readFileSync(fil, 'utf8')).provdata, true);
    assert.equal(kor('kontrollera', env, dist).status, 0);
  }
});

test('produktion och vanliga bygge utan växel får ingen provdata', () => {
  for (const env of [{ CF_PAGES_BRANCH: 'production' }, {}, { CF_PAGES_BRANCH: 'claude/nagot' }]) {
    const dist = nyDist();
    assert.equal(kor('kopiera', env, dist).status, 0);
    assert.ok(!fs.existsSync(path.join(dist, 'data', 'prov')), `provdata kopierades för ${JSON.stringify(env)}`);
    assert.equal(kor('kontrollera', env, dist).status, 0);
  }
});

test('växeln i produktionsbygget avbryter, och produktion med filen underkänns även med växeln', () => {
  const dist = nyDist();
  const k = kor('kopiera', { CF_PAGES_BRANCH: 'production', INKLUDERA_FLODESPROV: '1' }, dist);
  assert.equal(k.status, 1);
  assert.ok(!fs.existsSync(path.join(dist, 'data', 'prov')));
  fs.mkdirSync(path.join(dist, 'data', 'prov'), { recursive: true });
  fs.copyFileSync(new URL('./fixtures/flodesprov.json', import.meta.url), path.join(dist, ...MAL));
  for (const env of [{ CF_PAGES_BRANCH: 'production' }, { CF_PAGES_BRANCH: 'production', INKLUDERA_FLODESPROV: '1' }, {}]) {
    const r = kor('kontrollera', env, dist);
    assert.equal(r.status, 1, `filen i produktionen godkändes för ${JSON.stringify(env)}`);
    assert.match(r.stderr, /Provdata får aldrig publiceras i produktion/);
  }
});

test('filen i dev-bygget måste vara märkt som provdata och mappen får inte ha annat', () => {
  const dist = nyDist();
  fs.mkdirSync(path.join(dist, 'data', 'prov'), { recursive: true });
  const fil = path.join(dist, ...MAL);
  fs.writeFileSync(fil, JSON.stringify({ schema: 'historia-globen/flodesprov@1', note: 'Siffror', routes: {} }));
  assert.equal(kor('kontrollera', { CF_PAGES_BRANCH: 'main' }, dist).status, 1);
  fs.copyFileSync(new URL('./fixtures/flodesprov.json', import.meta.url), fil);
  assert.equal(kor('kontrollera', { CF_PAGES_BRANCH: 'main' }, dist).status, 0);
  fs.writeFileSync(path.join(dist, 'data', 'prov', 'riktiga-siffror.json'), '{}');
  assert.equal(kor('kontrollera', { CF_PAGES_BRANCH: 'main' }, dist).status, 1);
});

test('fixturen är märkt PROVDATA och pekar på dev-bygget, och appen läser data/prov/', () => {
  const doc = JSON.parse(fs.readFileSync(new URL('./fixtures/flodesprov.json', import.meta.url), 'utf8'));
  assert.equal(doc.provdata, true);
  assert.match(doc.note, /^PROVDATA/);
  const flow = fs.readFileSync(new URL('../js/controllers/flow.js', import.meta.url), 'utf8');
  assert.match(flow, /FLOW_PROV_URL = 'data\/prov\/flodesprov\.json'/);
});
