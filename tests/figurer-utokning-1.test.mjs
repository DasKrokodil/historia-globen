// Fler händelser får figur, omgång 1 (#5654): formerna är hela, står på marken, går att rita i en mobil och påstår inget utan not och källa.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { THREE } from '../js/globe.js';
import { utokning1 } from '../js/figurer-utokning-1.js';

const las = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const LAGA = new Set(['ridge-towers', 'earthen-dam']); // låga och breda i verkligheten, och visas så
const FIGUR = { 'chogha-zanbil-byggs': 'elamite-ziggurat', 'chankillo-tretton-torn': 'ridge-towers', 'laki-utbrottet': 'crater-row', 'philae-landar-pa-kometen-2014': 'comet-lander', 'viking-1-landar-pa-mars': 'mars-lander', 'stora-dammen-i-marib': 'earthen-dam', 'bronstrummor-fran-dong-son': 'frog-drum', 'befjadrade-ormens-tempel': 'serpent-head-pyramid' };

function bygg(namn) {
  const g = new THREE.Group(), steg = utokning1[namn](g);
  if (steg?.next) for (const _ of steg);
  let trianglar = 0, nat = 0;
  g.traverse(o => {
    assert.ok(!o.isLineSegments, `${namn}: konturlinjer`);
    if (!o.isMesh) return;
    nat++; const { position: p, normal: n } = o.geometry.attributes;
    trianglar += (o.geometry.index?.count ?? p.count) / 3;
    assert.ok(p.array.every(Number.isFinite) && n.array.every(Number.isFinite), `${namn}: saknar läge`);
  });
  const b = new THREE.Box3().setFromObject(g);
  return { g, b, s: b.getSize(new THREE.Vector3()), trianglar, nat };
}

test('varje figur är hel, står på marken, har rimliga mått och är lätt nog för en mobil', () => {
  let tyngst = [];
  for (const namn of Object.keys(utokning1)) {
    const { b, s, trianglar, nat } = bygg(namn);
    assert.ok(trianglar > 2000 && trianglar < 60000, `${namn}: ${trianglar} trianglar`);
    assert.ok(nat <= 8, `${namn}: ${nat} nät att rita`);
    assert.ok(Math.abs(b.min.y) < 0.005, `${namn}: lägsta punkten är ${b.min.y}`);
    assert.ok(s.y > (LAGA.has(namn) ? 0.15 : 0.3) && s.y < 1.35 && Math.max(s.x, s.z) > 0.6 && Math.max(s.x, s.z) < 1.5, `${namn}: ${s.toArray()}`);
    tyngst.push(trianglar);
  }
  tyngst = tyngst.sort((a, b) => b - a).slice(0, 4);
  assert.ok(tyngst.reduce((a, b) => a + b) < 220000, 'fyra samtidigt i smal skärm');
});

test('måtten ur källorna stämmer i formen', () => {
  // Chogha Zanbil: 105,2 m i sida och omkring 53 m hög. Porten sticker ut utanför sidan, så höjden jämförs med sidan 1,1
  assert.ok(Math.abs(bygg('elamite-ziggurat').s.y / 1.1 - 53 / 105.2) < 0.005);
  // Vikinglandaren: fötternas mitt i en liksidig triangel med 2,21 m sida, där basens långa sidor är 1,09 m
  const { g } = bygg('mars-lander'), p = g.children[0].geometry.attributes.position, fot = [[], [], []];
  for (let i = 0; i < p.count; i++) if (p.getY(i) < 0.004) { const x = p.getX(i), z = p.getZ(i); fot[z < -0.3 ? 0 : x < 0 ? 1 : 2].push([x, z]); }
  const mitt = fot.map(f => [0, 1].map(k => (Math.min(...f.map(q => q[k])) + Math.max(...f.map(q => q[k]))) / 2));
  for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) assert.ok(Math.abs(Math.hypot(mitt[a][0] - mitt[b][0], mitt[a][1] - mitt[b][1]) - 2.21 * 0.44) < 0.01);
});

test('varje form finns en gång, i schemat och hos sin händelse, med not på alla fem språk och källor', () => {
  const schema = las('schemas/event.schema.json');
  const kod = readdirSync(new URL('../js/', import.meta.url)).filter(f => /^figurer.*\.js$/.test(f)).map(f => las(`js/${f}`)).join('\n');
  const alla = readdirSync(new URL('../data/handelser/', import.meta.url)).filter(f => f.endsWith('.json')).flatMap(f => { const d = JSON.parse(las(`data/handelser/${f}`)); return Array.isArray(d) ? d : d.events; });
  assert.deepEqual(Object.values(FIGUR).sort(), Object.keys(utokning1).sort());
  for (const [id, namn] of Object.entries(FIGUR)) {
    assert.ok(schema.includes(`"${namn}"`), `${namn} saknas i schemat`);
    assert.equal(kod.split(`'${namn}'(fig`).length, 2, `${namn} finns på fler ställen`);
    assert.deepEqual(alla.filter(e => e.figure === namn).map(e => e.id), [id]);
    const e = alla.find(q => q.id === id);
    for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(e.figureNote?.[l] && e.figureNote[l].length <= 200, `${id}: ${l}`);
    assert.ok(e.sources.length && e.review !== 'draft', id);
  }
});
