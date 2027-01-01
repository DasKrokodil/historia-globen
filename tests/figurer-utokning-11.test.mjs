// Fler händelser får figur, omgång 11, föremål, skatter, gravar och konstverk (#5654): formerna är hela, står på marken, går att rita i en mobil och påstår inget utan not och källa.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { THREE } from '../js/globe.js';
import { utokning11 } from '../js/figurer-utokning-11.js';

const las = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const LAGA = new Set();
const FIGUR = {
  'lyrorna-fran-ur': 'bull-headed-lyre',
  'pyramidtexterna-unas': 'star-ceiling-burial-chamber',
  'medracen': 'columned-tumulus',
  'krukslatten-i-laos': 'stone-jar-field',
  'duenos-inskriften': 'joined-triple-vase',
  'markis-yis-klockspel': 'bronze-bell-rack',
  'la-tolita-storhetstid': 'gold-mask-platinum-eyes',
  'guldhornen-fran-gallehus': 'golden-horns',
  'hovdingagravarna-i-snartemo': 'gilt-hilt-sword',
  'stenkloten-i-diquis': 'stone-sphere-row',
  'orkhoninskrifterna': 'turtle-borne-stele',
  'bakhshalimanuskriptet': 'birch-bark-leaves',
  'laguna-kopparplattan': 'embossed-copper-plate',
  'koreansk-stjarnkarta-i-sten-1395': 'carved-star-map-slab' };
const FORMER = utokning11;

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
    assert.ok(s.y > (LAGA.has(namn) ? 0.15 : 0.3) && s.y < 1.55 && Math.max(s.x, s.z) > 0.6 && Math.max(s.x, s.z) < 1.65, `${namn}: ${s.toArray()}`);
    tyngst.push(trianglar);
  }
  assert.ok(tyngst.sort((a, b) => b - a).slice(0, 4).reduce((a, b) => a + b) < 220000, 'fyra samtidigt i smal skärm');
});

test('stelen, hällen och klockspelet står resta, och raden av klot och hornen är längre än höga', () => {
  for (const namn of ['turtle-borne-stele', 'carved-star-map-slab']) { const m = bygg(namn).s; assert.ok(m.y > m.x, `${namn}: ${m.toArray()}`); }
  for (const namn of ['stone-sphere-row', 'golden-horns', 'joined-triple-vase']) { const m = bygg(namn).s; assert.ok(m.x > m.y * 1.5, `${namn}: ${m.toArray()}`); }
});

test('skuggorna räknas för samma vridning som figuren får på kartan', () => {
  const kod = las('js/figurer-utokning-11.js'), karta = las('js/figurer.js');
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
