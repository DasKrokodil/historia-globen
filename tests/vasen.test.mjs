// Provläget Väsen (#5019): varje väsen har figur, plats, texter och källa, och figurerna står på marken och byggs i små steg.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { THREE } from '../js/globe.js';
import { vasen } from '../js/figurer-vasen.js';
import { KARTSTEG } from '../js/figurer-vasen-yta.js';
import { gestaltPoster, traffar } from '../js/gestalter.js';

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

test('gudar och gestalter (#5598): lista och kort stämmer, fem språk, öppna källor, källor per kort i beslutsfilen och aldrig koordinater', () => {
  const med = intros.filter(i => i.characters), filer = readdirSync(new URL('../data/gestalter', import.meta.url));
  assert.deepEqual(intros.filter(i => !i.characters).map(i => i.id), [], 'alla mytologier har en lista');
  assert.ok(med.length >= 3);
  assert.deepEqual(filer.sort(), med.map(i => `${i.id}.json`).sort());
  for (const i of med) {
    const { characters } = JSON.parse(las(`data/gestalter/${i.id}.json`));
    assert.deepEqual(characters.map(c => c.id), i.characters.map(c => c.id), i.id);
    assert.ok(i.characters.length + i.beings.length >= 4 && i.characters.length + i.beings.length <= 8, i.id);
    for (const [n, c] of characters.entries()) {
      const rad = i.characters[n], vem = `${i.id}/${c.id}`;
      for (const l of ['sv', 'en', 'de', 'es', 'fr']) {
        for (const v of [rad.name, rad.who, c.tale, c.origin, c.home, ...(c.note ? [c.note] : [])]) assert.ok(v[l]?.trim(), `${vem} ${l}`);
      }
      const antal = c.tale.sv.split(/\s+/).length;
      assert.ok(antal >= 35 && antal <= 90, `${vem}: ${antal} ord`); // ett kort att läsa, inte en artikel
      assert.equal(c.review, 'source-checked', vem);
      assert.ok(c.sources.length && c.sources.every(s => s.title && /^https:\/\//.test(s.url)), vem);
      assert.doesNotMatch(JSON.stringify([rad, c]), /"(lat|lon|coordinates|mark|figure)"/, vem);
    }
  }
});

test('sökningen bland gudar och gestalter: namn på alla språk, början av ord, namnet före beskrivningen', () => {
  const alla = gestaltPoster(intros, beings), hitta = f => traffar(alla, f).map(g => g.key);
  assert.equal(new Set(alla.map(g => g.key)).size, alla.length);
  assert.ok(alla.some(g => g.key === 'grekisk/herakles' && g.being) && alla.some(g => g.key === 'grekisk/zeus' && !g.being));
  assert.equal(hitta('zeu')[0], 'grekisk/zeus');
  assert.equal(hitta('Odin')[0], 'nordisk/oden');
  assert.ok(hitta('hustru').includes('nordisk/frigg'));
  assert.deepEqual(hitta('  '), []);
  assert.deepEqual(hitta('eus'), []);
});

test('märket "Texten: kontrollerad mot källa" på korten är översatt (#5598)', () => {
  assert.match(las('js/vasen.js'), /reviewLabel\(b\.review, 'Texten'\)/);
  for (const l of ['en', 'de', 'es', 'fr']) assert.ok(JSON.parse(las(`data/ui/${l}.json`))['review.subject.Texten'], `${l}.json saknar review.subject.Texten`);
});

test('en rad med hidden: true (#5722) syns varken i listan eller i sökningen, men kortets text ligger kvar: Baiame', () => {
  const rad = intros.find(i => i.id === 'aboriginsk').characters.find(c => c.id === 'baiame');
  assert.equal(rad.hidden, true);
  const alla = gestaltPoster(intros, beings);
  assert.ok(!alla.some(g => g.key === 'aboriginsk/baiame'));
  assert.ok(!traffar(alla, 'Baiame').some(g => g.id === 'baiame'));
  assert.ok(JSON.parse(las('data/gestalter/aboriginsk.json')).characters.some(c => c.id === 'baiame'), 'kortets text ska finnas kvar');
});
