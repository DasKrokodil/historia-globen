// Provläget ?prova= får bara vara på i dev-bygget, aldrig i produktion (#4458, scripts/provlage.py).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { provaNamn, utanProva, isProva, aktivaNamn, PA_PA_DEV, uppflyttade } from '../js/prova.js';
import { UPPFLYTTADE_I_PRODUKTION, AMNEN_I_PRODUKTION, AMNEN_STANDARD } from '../js/prova-uppflyttat.js';
import { PROVLAGE } from '../js/prova-bygge.js';

const SKRIPT = new URL('../scripts/provlage.py', import.meta.url).pathname;
const KALLA = new URL('../js/prova-bygge.js', import.meta.url);
const UPP = new URL('../js/prova-uppflyttat.js', import.meta.url);

function kor(kommando, env, dist) {
  const miljo = { ...process.env, CF_PAGES_BRANCH: '', INKLUDERA_PROVLAGE: '', ...env };
  return spawnSync('python3', ['-I', SKRIPT, kommando, dist], { env: miljo, encoding: 'utf8' });
}
function nyDist() {
  const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'provlage-'));
  fs.mkdirSync(path.join(dist, 'js'));
  fs.copyFileSync(KALLA, path.join(dist, 'js', 'prova-bygge.js'));
  fs.copyFileSync(UPP, path.join(dist, 'js', 'prova-uppflyttat.js'));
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

test('uppflyttade områden (#5127): på i dev utan parameter, av i produktion tills släppet, ?prova=av stänger dem i dev', () => {
  assert.equal(typeof UPPFLYTTADE_I_PRODUKTION, 'boolean');
  assert.ok(uppflyttade.includes('animationer'));
  const upp = ['animationer', 'figurer'];
  assert.deepEqual([...aktivaNamn('', true, upp)], [...PA_PA_DEV, ...upp]);
  assert.deepEqual([...aktivaNamn('?prova=gissa', true, upp)], ['gissa', ...upp]);
  assert.deepEqual([...aktivaNamn('?prova=av', true, upp)], ['av']);
  assert.deepEqual([...aktivaNamn('?prova=av', false, upp)], upp); // produktion ignorerar parametern
  assert.equal(aktivaNamn('', false).size, 0); // utan uppflyttade i listan (källträdet) är produktion tom
  assert.equal(isProva('animationer'), UPPFLYTTADE_I_PRODUKTION); // källträdet: PROVLAGE är av, så svaret följer bara släppet
  assert.equal(isProva('gissa'), false); // andra provlägen är alltid av utan PROVLAGE
});

test('produktionskontrollen godkänner bara de fem områdena i prova-uppflyttat.js', () => {
  const dist = nyDist();
  assert.equal(kor('kontrollera', { CF_PAGES_BRANCH: 'production' }, dist).status, 0);
  const fil = path.join(dist, 'js', 'prova-uppflyttat.js');
  const text = fs.readFileSync(fil, 'utf8');
  fs.writeFileSync(fil, text.replace('export const UPPFLYTTADE = {', 'export const UPPFLYTTADE = {\n  hemligt: true,'));
  const r = kor('kontrollera', { CF_PAGES_BRANCH: 'production' }, dist);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /får flyttas upp/);
  fs.writeFileSync(fil, text.replace(/UPPFLYTTADE_I_PRODUKTION = (true|false);/, 'UPPFLYTTADE_I_PRODUKTION = maybe;'));
  assert.equal(kor('kontrollera', { CF_PAGES_BRANCH: 'production' }, dist).status, 1);
  fs.rmSync(fil);
  assert.equal(kor('kontrollera', { CF_PAGES_BRANCH: 'production' }, dist).status, 1);
});

test('nya sidan är standard i dev men aldrig i produktion, ?vy=dagens och ?prova=av ger gamla läget (#5127)', async () => {
  const { nyaSidan } = await import('../js/prova.js');
  assert.equal(nyaSidan('', true), true);
  assert.equal(nyaSidan('?vy=dagens', true), false);
  assert.equal(nyaSidan('?prova=av', true), false);
  assert.equal(nyaSidan('', false, false), false); // produktion med växeln av: som förut
  assert.equal(nyaSidan('', false), AMNEN_STANDARD && AMNEN_I_PRODUKTION); // produktion: följer växeln i källträdet
});

test('AMNEN_I_PRODUKTION (#4572): växeln styr bara produktionen, ?vy=dagens och ?prova= ändrar inget där', async () => {
  const { nyaSidan } = await import('../js/prova.js');
  assert.equal(typeof AMNEN_I_PRODUKTION, 'boolean');
  // på: produktion (byggt=false) får nya sidan, dev likaså
  assert.equal(nyaSidan('', false, true), true);
  assert.equal(nyaSidan('?vy=dagens', false, true), false); // gamla läget finns kvar i produktion
  assert.equal(nyaSidan('?prova=amnen', false, true), true); // ?prova= läses inte i produktion, och ändrar inget
  assert.equal(nyaSidan('?prova=av', false, true), true); // ...och stänger inte heller något där; ?vy=dagens är vägen tillbaka
  assert.deepEqual([...provaNamn('?prova=gissa,medaljer,amnen', false)], []); // inget annat provläge slås på av växeln
  // av: produktion beter sig som före växeln, dev berörs inte
  assert.equal(nyaSidan('', false, false), false);
  assert.equal(nyaSidan('?prova=amnen', false, false), false);
  assert.equal(nyaSidan('', true, false), true);
  assert.equal(nyaSidan('?vy=dagens', true, false), false);
});

test('produktionskontrollen kräver exakt en AMNEN_I_PRODUKTION och inga andra exporter i prova-uppflyttat.js', () => {
  const dist = nyDist();
  const fil = path.join(dist, 'js', 'prova-uppflyttat.js');
  const text = fs.readFileSync(fil, 'utf8');
  const prod = { CF_PAGES_BRANCH: 'production' };
  for (const varde of ['true', 'false']) { // bägge lägena är giltiga
    fs.writeFileSync(fil, text.replace(/AMNEN_I_PRODUKTION = (true|false);/, `AMNEN_I_PRODUKTION = ${varde};`));
    assert.equal(kor('kontrollera', prod, dist).status, 0);
  }
  fs.writeFileSync(fil, text.replace(/AMNEN_I_PRODUKTION = (true|false);/, 'AMNEN_I_PRODUKTION = !location.search;'));
  let r = kor('kontrollera', prod, dist);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /AMNEN_I_PRODUKTION/);
  fs.writeFileSync(fil, `${text}\nexport const PROVA_ALLT_I_PRODUKTION = true;\n`); // en ny växel smugglas in
  r = kor('kontrollera', prod, dist);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /PROVA_ALLT_I_PRODUKTION/);
  fs.writeFileSync(fil, `${text}\nexport const AMNEN_I_PRODUKTION = true;\n`); // dubbel rad
  assert.equal(kor('kontrollera', prod, dist).status, 1);
  fs.writeFileSync(fil, text.replace(/^export const AMNEN_I_PRODUKTION.*$/m, '')); // saknas
  assert.equal(kor('kontrollera', prod, dist).status, 1);
  // provlägen i övrigt är fortfarande förbjudna i produktion, även med växeln på
  fs.writeFileSync(fil, text);
  fs.writeFileSync(path.join(dist, 'js', 'prova-bygge.js'), 'export const PROVLAGE = true;\n');
  r = kor('kontrollera', prod, dist);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /påslagna men bygget är inte för dev/);
});

test('?prova=jorden (#4659) finns inte mer: ignoreras utan att stänga av de andra proven', () => {
  assert.equal(provaNamn('?prova=jorden', true).size, 0);
  assert.deepEqual([...provaNamn('?prova=dittar,jorden', true)], ['dittar']);
  assert.deepEqual([...aktivaNamn('?prova=jorden', true)].sort(), [...aktivaNamn('', true)].sort(), 'samma som utan parametern');
  assert.equal(aktivaNamn('?prova=jorden', true).has('overraska'), true);
  assert.equal(aktivaNamn('?prova=jorden', false).size, 0);
  assert.equal(aktivaNamn('?prova=jorden,av', true).has('av'), true);
});
