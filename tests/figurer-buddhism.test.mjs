// Figurerna för platserna i serien Buddhismens väg (#5701): formerna är hela, står på marken, går att rita i en mobil, följer källornas mått och
// visar inga människor eller gudabilder. Vat Prei Val-stenen är försvunnen och obeskriven och har därför ingen figur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { THREE } from '../js/globe.js';
import { buddhism } from '../js/figurer-buddhism.js';

const las = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const FIGUR = { 'ashokas-pelare-i-lumbini': 'broken-ashoka-pillar', 'buddhismen-kommer-till-anuradhapura': 'young-bodhi-tree', 'khao-rang-inskriften-639': 'lotus-topped-slab',
  'klostret-samye-byggs-i-tibet': 'mandala-monastery', 'dong-duong-klostret-875': 'walled-temple-axis' };
const alla = readdirSync(new URL('../data/handelser/', import.meta.url)).filter(f => f.endsWith('.json')).flatMap(f => { const d = JSON.parse(las(`data/handelser/${f}`)); return Array.isArray(d) ? d : d.events; });

function bygg(namn) {
  const g = new THREE.Group();
  buddhism[namn](g);
  let trianglar = 0, nat = 0;
  g.traverse(o => {
    assert.ok(!o.isLineSegments, `${namn}: konturlinjer`);
    if (!o.isMesh) return;
    nat++; const { position: p, normal: n } = o.geometry.attributes;
    trianglar += p.count / 3;
    assert.ok(p.array.every(Number.isFinite) && n.array.every(Number.isFinite), `${namn}: saknar läge`);
  });
  const b = new THREE.Box3().setFromObject(g);
  return { b, s: b.getSize(new THREE.Vector3()), trianglar, nat };
}

test('varje figur är hel, står på marken, är ett enda nät och lätt nog för en mobil', () => {
  for (const namn of Object.keys(buddhism)) {
    const { b, s, trianglar, nat } = bygg(namn);
    assert.ok(trianglar > 1000 && trianglar < 40000, `${namn}: ${trianglar} trianglar`);
    assert.equal(nat, 1, namn);
    assert.ok(Math.abs(b.min.y) < 0.012, `${namn}: lägsta punkten är ${b.min.y}`);
    assert.ok(Math.max(s.x, s.y, s.z) > 1.1 && Math.max(s.x, s.y, s.z) < 1.65, `${namn}: ${s.toArray()}`);
  }
});

test('stenen följer nationalbibliotekets mått (26 × 152 × 11,5 cm) och pelaren är smal', () => {
  const { s } = bygg('lotus-topped-slab');
  assert.ok(Math.abs(s.y / s.x - 152 / 26) < 0.25, `${s.toArray()}`);
  const p = bygg('broken-ashoka-pillar').s;
  assert.ok(p.y / p.x > 6 && Math.abs(p.x - p.z) < 0.01, `${p.toArray()}`);
});

test('Dong Duong är avlång i öst–väst (326 × 155 m) och Samyes mur är rund', () => {
  const d = bygg('walled-temple-axis').s, s = bygg('mandala-monastery').s;
  assert.ok(Math.abs(d.x / d.z - 326 / 155) < 0.15, `${d.toArray()}`);
  assert.ok(Math.abs(s.x / s.z - 1) < 0.03, `${s.toArray()}`);
});

test('skuggorna räknas för samma vridning som figuren får på kartan', () => {
  const kod = las('js/figurer-buddhism.js'), karta = las('js/figurer.js');
  for (const namn of Object.keys(buddhism)) {
    const del = kod.slice(kod.indexOf(`'${namn}'(fig`)), klar = +del.match(/b\.klar\(fig, (-?[\d.]+)\)/)[1];
    const vrid = karta.match(new RegExp(`'${namn}': (-?[\\d.]+)`));
    assert.equal(vrid ? +vrid[1] : 0.5, klar, namn);
  }
});

test('varje form finns i schemat och hos sin händelse, med not på alla fem språk, och står i beslutet', () => {
  const schema = las('schemas/event.schema.json'), beslut = las('docs/beslut/2027-01-01-figurer-buddhism-5701.md');
  assert.deepEqual(Object.values(FIGUR).sort(), Object.keys(buddhism).sort());
  for (const [id, namn] of Object.entries(FIGUR)) {
    assert.ok(schema.includes(`"${namn}"`), `${namn} saknas i schemat`);
    assert.ok(beslut.includes(`\`${namn}\``), `${namn} saknas i beslutet`);
    assert.deepEqual(alla.filter(e => e.figure === namn).map(e => e.id), [id]);
    const e = alla.find(q => q.id === id);
    for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(e.figureNote?.[l] && e.figureNote[l].length <= 200, `${id}: ${l}`);
    assert.ok(e.sources.length && e.review !== 'draft' && !e.image, id);
  }
  assert.ok(!alla.find(e => e.id === 'vat-prei-val-inskriften-664').figure);
});
