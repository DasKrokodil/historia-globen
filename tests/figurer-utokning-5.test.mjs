// Fler händelser får figur, omgång 5, istidsdjur och utbrott (#5654): formerna är hela, står på marken, går att rita i en mobil och påstår inget utan not och källa.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { THREE } from '../js/globe.js';
import { utokning5 } from '../js/figurer-utokning-5.js';

const las = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const FIGUR = { 'sista-mammutarna-pa-saint-paul': 'mammoth-at-lake', 'mammutungen-yuka': 'young-mammoth', 'mammutkalven-ljuba': 'mammoth-calf-in-mud', 'noshorning-i-vargvalpens-mage': 'woolly-rhino',
  'de-sista-jattehjortarna': 'giant-deer', 'grottbjornarna-i-prokosjevgrottan': 'hibernating-bear', 'de-sista-grottbjornarna': 'cave-bear', 'mount-st-helens-1980': 'flank-collapse-eruption',
  'monte-nuovo-bildas-1538': 'tuff-cone-birth', 'jorullo-bildas-1759': 'cinder-cones', 'fujis-utbrott-864': 'lava-into-lake', 'quilotoa-utbrottet': 'caldera-flows',
  'nyiragongo-utbrottet-2002': 'lava-lake-fissure', 'ambryms-kaldera': 'basalt-caldera' };

function bygg(namn) {
  const g = new THREE.Group(), steg = utokning5[namn](g);
  if (steg?.next) for (const _ of steg);
  let trianglar = 0, nat = 0;
  g.traverse(o => {
    assert.ok(!o.isLineSegments, `${namn}: konturlinjer`);
    if (!o.isMesh) return;
    nat++; const { position: p, normal: n } = o.geometry.attributes;
    trianglar += (o.geometry.index?.count ?? p.count) / 3 * (o.isInstancedMesh ? o.count : 1);
    assert.ok(p.array.every(Number.isFinite) && n.array.every(Number.isFinite), `${namn}: saknar läge`);
  });
  g.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(g);
  return { b, s: b.getSize(new THREE.Vector3()), trianglar, nat };
}

test('varje figur är hel, står på marken, har rimliga mått och är lätt nog för en mobil', () => {
  const tyngst = [];
  for (const namn of Object.keys(utokning5)) {
    const { b, s, trianglar, nat } = bygg(namn);
    assert.ok(trianglar > 2000 && trianglar < 65000, `${namn}: ${trianglar} trianglar`);
    assert.ok(nat <= 8, `${namn}: ${nat} nät att rita`);
    assert.ok(Math.abs(b.min.y) < 0.012, `${namn}: lägsta punkten är ${b.min.y}`);
    assert.ok(s.y > 0.15 && s.y < 1.55 && Math.max(s.x, s.z) > 0.6 && Math.max(s.x, s.z) < 1.65, `${namn}: ${s.toArray()}`);
    tyngst.push(trianglar);
  }
  assert.ok(tyngst.sort((a, b) => b - a).slice(0, 4).reduce((a, b) => a + b) < 240000, 'fyra samtidigt i smal skärm');
});

test('grottans skuggor räknas för samma vridning som figuren får på kartan', () => {
  const klar = +las('js/figurer-utokning-5.js').match(/b\.klar\(fig, (-?[\d.]+)\)/)[1];
  assert.equal(+las('js/figurer.js').match(/'hibernating-bear': (-?[\d.]+)/)[1], klar);
});

test('varje form finns i schemat och hos sin händelse, med not på alla fem språk och källor', () => {
  const schema = las('schemas/event.schema.json');
  const andra = readdirSync(new URL('../js/', import.meta.url)).filter(f => /^figurer.*\.js$/.test(f) && f !== 'figurer-utokning-5.js').map(f => las(`js/${f}`)).join('\n');
  const alla = readdirSync(new URL('../data/handelser/', import.meta.url)).filter(f => f.endsWith('.json')).flatMap(f => { const d = JSON.parse(las(`data/handelser/${f}`)); return Array.isArray(d) ? d : d.events; });
  assert.deepEqual(Object.values(FIGUR).sort(), Object.keys(utokning5).sort());
  for (const [id, namn] of Object.entries(FIGUR)) {
    assert.ok(schema.includes(`"${namn}"`), `${namn} saknas i schemat`);
    assert.ok(!andra.includes(`'${namn}'(fig`), `${namn} finns redan som figur`);
    assert.deepEqual(alla.filter(e => e.figure === namn).map(e => e.id), [id]);
    const e = alla.find(q => q.id === id);
    for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(e.figureNote?.[l] && e.figureNote[l].length <= 200, `${id}: ${l}`);
    assert.ok(e.sources.length && e.review !== 'draft' && !e.image, id);
  }
});
