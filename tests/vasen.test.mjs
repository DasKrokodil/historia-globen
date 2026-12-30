// Provläget Väsen (#5019): varje väsen har figur, plats, texter och källa, och figurerna står på marken och byggs i små steg.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { THREE } from '../js/globe.js';
import { vasen } from '../js/figurer-vasen.js';
import { KARTSTEG } from '../js/figurer-vasen-yta.js';

const las = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const { beings, intros } = JSON.parse(las('data/prova-vasen.json'));

test('varje väsen har figur, plats, texter på svenska och engelska och en öppen källa', () => {
  const beslut = las('docs/beslut/2026-12-25-vasen-prov-5019.md').split('\n');
  assert.equal(new Set(beings.map(b => b.id)).size, beings.length);
  assert.deepEqual(beings.map(b => b.figure).sort(), Object.keys(vasen).sort());
  for (const b of beings) {
    assert.ok(Math.abs(b.lat) <= 90 && Math.abs(b.lon) <= 180, b.id);
    for (const f of ['name', 'place', 'tale', 'origin']) for (const l of ['sv', 'en']) assert.ok(b[f][l]?.trim(), `${b.id} ${f} ${l}`);
    assert.ok(['draft', 'source-checked'].includes(b.review), b.id);
    assert.ok(b.sources.length && b.sources.every(s => s.title && /^https:\/\//.test(s.url)), b.id);
    assert.match(beslut.find(r => r.startsWith(`| \`${b.figure}\``)) ?? '', /https:\/\//, `${b.figure} saknas i beslutsfilen`);
  }
});

test('figurerna står på marken och byggs i små steg', () => {
  for (const [namn, form] of Object.entries(vasen)) {
    const g = new THREE.Group(); let steg = 0, n = 0; g.userData.steg = KARTSTEG; // kartans lättare version
    for (const _ of form(g)) steg++;
    g.traverse(o => { if (o.isMesh) { const a = o.geometry; n += (a.index?.count ?? a.attributes.position.count) / 3; assert.ok(!a.attributes.position.array.some(Number.isNaN), namn); } });
    const b = new THREE.Box3().setFromObject(g), s = b.getSize(new THREE.Vector3());
    assert.ok(steg > 5 && n > 1000 && n < 62000, `${namn}: ${steg} steg, ${n} trianglar`);
    assert.ok(Math.abs(b.min.y) < 1e-3, `${namn}: ${b.min.y}`);
    assert.ok(s.y > 0.7 && Math.max(s.x, s.y, s.z) < 2.1, `${namn}: ${s.toArray()}`);
  }
});

test('varje gammal bokbild finns, har bildtext, upphovsperson, fri licens och filsida, och ingen bildfil saknar post', () => {
  const bilder = [...beings, ...intros].filter(b => b.picture).map(b => b.picture);
  assert.deepEqual(readdirSync(new URL('../images/vasen', import.meta.url)).map(f => `images/vasen/${f}`).sort(), bilder.map(p => p.file).sort());
  for (const p of bilder) {
    assert.ok(p.caption.sv && p.caption.en && p.credit && p.width && p.height, p.file);
    assert.ok(['Public domain', 'CC0', 'CC BY 2.0', 'CC BY-SA 3.0', 'CC BY-SA 4.0'].includes(p.license), p.file);
    assert.match(p.url, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
  }
});

test('mytologierna i korthet: fem språk, lagom långa, källor, rubrik och varje gud eller hjälte under en av dem (#5485)', () => {
  // En sammanfattning per mytologi i ämnet Religion, i samma ordning (data/amnen.json). En levande religion har inga figurer: beings är då tom (#5515)
  const listade = JSON.parse(las('data/amnen.json')).amnen.flatMap(a => a.mytologier ?? []).map(m => m.id);
  assert.ok(listade.length >= 3);
  assert.deepEqual(intros.map(i => i.id), listade);
  assert.deepEqual(intros.flatMap(i => i.beings).sort(), beings.filter(b => b.group === 'myt').map(b => b.id).sort());
  for (const i of intros) {
    const ord = i.text.sv.split(/\s+/).length;
    assert.ok(ord >= 120 && ord <= 150, `${i.id}: ${ord} ord`);
    for (const l of ['sv', 'en', 'de', 'es', 'fr']) {
      assert.equal(i.text[l].split('\n\n').length, 3, `${i.id} ${l}`);
      assert.ok(i.known[l] && JSON.parse(las(`data/ui/${l}.json`))[`prova.vasen.brief.${i.id}`], `${i.id} ${l}`);
    }
    assert.equal(i.review, 'source-checked');
    assert.ok(i.sources.length > 1 && i.sources.every(s => s.title && /^https:\/\//.test(s.url)), i.id);
  }
});

test('figurer i turerna (#5485): ett väsen i gruppen myt, på ett steg med en markör, i turerna om Herakles och Tor', () => {
  const myt = new Map(beings.filter(b => b.group === 'myt').map(b => [b.id, b]));
  const hittade = new Map();
  for (const fil of readdirSync(new URL('../data/turer', import.meta.url)).filter(f => f.endsWith('.json') && f !== 'index.json')) {
    for (const s of JSON.parse(las(`data/turer/${fil}`)).steps ?? []) {
      if (s.figur === undefined) continue;
      assert.ok(myt.has(s.figur), `${fil} ${s.id}: ${s.figur}`);
      assert.ok(Number.isFinite(s.mark?.lat) && Number.isFinite(s.mark?.lon), `${fil} ${s.id}: figuren behöver en plats i mark`);
      hittade.set(s.figur, [...(hittade.get(s.figur) ?? []), s.id]);
    }
  }
  // Bara piloten: Herakles och Tor (beslut 2026-12-30). En levande religion har inga figurer
  assert.deepEqual([...hittade.keys()].sort(), ['herakles', 'tor']);
  assert.ok(['nemea', 'lerna'].every(id => hittade.get('herakles').includes(id)) && !hittade.get('herakles').includes('i-dag'));
  assert.ok(['hammaren-smids', 'altuna'].every(id => hittade.get('tor').includes(id)) && !hittade.get('tor').includes('i-dag'));
});
