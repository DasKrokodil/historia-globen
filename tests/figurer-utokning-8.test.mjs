// Fler händelser får figur, omgång 8, broar, kanaler, fyrar, dammar, akvedukter och vägar (#5654): formerna är hela, står på marken, går att rita i en mobil och påstår inget utan not och källa.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { THREE } from '../js/globe.js';
import { utokning8 } from '../js/figurer-utokning-8.js';

const las = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const FIGUR = { 'cumbemayo-byggs-omkring-1500-fkr': 'rock-cut-channel', 'upanodalens-stader': 'platform-road-city', 'lingqukanalen-214-fkr': 'ploughshare-weir', 'shushtars-dammar-200-talet': 'arched-weir-bridge', 'vagen-ara-metua-pa-rarotonga': 'island-ring-road',
  'alekoko-fiskdammen': 'walled-fishpond', 'akvedukten-i-skopje': 'pierced-arcade', 'bron-over-drina-i-visegrad': 'eleven-arch-bridge', 'lyab-i-hauz-1620': 'stepped-pool', 'u-bein-bron-1849': 'teak-post-bridge',
  'dalslands-kanal-byggs': 'iron-trough-aqueduct', 'fyren-vid-kap-spartel-1864': 'square-lighthouse', 'grand-coulee-dammen-1942': 'gorge-spillway-dam', 'matadibron-1983': 'gorge-suspension-bridge' };
// Allt utom fyren är brett och lågt: broar, dammar, vägar och kanaler sedda snett uppifrån.
const HOGA = new Set(['square-lighthouse']);
const FORMER = utokning8;

function bygg(namn) {
  const g = new THREE.Group(), steg = FORMER[namn](g);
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
  const tyngst = [];
  for (const namn of Object.keys(FORMER)) {
    const { b, s, trianglar, nat } = bygg(namn);
    assert.ok(trianglar > 2000 && trianglar < 60000, `${namn}: ${trianglar} trianglar`);
    assert.ok(nat <= 8, `${namn}: ${nat} nät att rita`);
    assert.ok(Math.abs(b.min.y) < 0.012, `${namn}: lägsta punkten är ${b.min.y}`);
    assert.ok(s.y > (HOGA.has(namn) ? 0.5 : 0.15) && s.y < 1.55 && Math.max(s.x, s.z) > 0.6 && Math.max(s.x, s.z) < 1.65, `${namn}: ${s.toArray()}`);
    tyngst.push(trianglar);
  }
  assert.ok(tyngst.sort((a, b) => b - a).slice(0, 4).reduce((a, b) => a + b) < 220000, 'fyra samtidigt i smal skärm');
});

test('skuggorna räknas för samma vridning som figuren får på kartan', () => {
  const kod = las('js/figurer-utokning-8.js'), karta = las('js/figurer.js');
  for (const namn of Object.keys(FORMER)) {
    const del = kod.slice(kod.indexOf(`'${namn}'(fig`)), klar = +del.match(/b\.klar\(fig, (-?[\d.]+)\)/)[1];
    const vrid = karta.match(new RegExp(`'${namn}': (-?[\\d.]+)`));
    assert.equal(vrid ? +vrid[1] : 0.5, klar, namn);
  }
});

test('varje form finns en gång, i schemat och hos sin händelse, med not på alla fem språk och källor', () => {
  const schema = las('schemas/event.schema.json');
  const kod = readdirSync(new URL('../js/', import.meta.url)).filter(f => /^figurer.*\.js$/.test(f)).map(f => las(`js/${f}`)).join('\n');
  const alla = readdirSync(new URL('../data/handelser/', import.meta.url)).filter(f => f.endsWith('.json')).flatMap(f => { const d = JSON.parse(las(`data/handelser/${f}`)); return Array.isArray(d) ? d : d.events; });
  assert.deepEqual(Object.values(FIGUR).sort(), Object.keys(FORMER).sort());
  for (const [id, namn] of Object.entries(FIGUR)) {
    assert.ok(schema.includes(`"${namn}"`), `${namn} saknas i schemat`);
    assert.equal(kod.split(`'${namn}'(fig`).length, 2, `${namn} finns på fler ställen`);
    assert.deepEqual(alla.filter(e => e.figure === namn).map(e => e.id), [id]);
    const e = alla.find(q => q.id === id);
    for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(e.figureNote?.[l] && e.figureNote[l].length <= 200, `${id}: ${l}`);
    assert.ok(e.sources.length && e.review !== 'draft' && !e.image, id);
  }
});
