// Fler händelser får figur, omgång 7, borgar, murar, torn, palats och fästningar (#5654): formerna är hela, står på marken, går att rita i en mobil och påstår inget utan not och källa.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { THREE } from '../js/globe.js';
import { utokning7 } from '../js/figurer-utokning-7.js';

const las = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const LAGA = new Set(['moated-ring-wall']); // en rund vall sedd snett uppifrån är låg
const FIGUR = { 'biskupin-byggs': 'lake-stockade', 'murarna-kring-chengtoushan': 'moated-ring-wall', 'sungbos-eredo': 'deep-ditch-bank', 'krak-des-chevaliers-1142': 'concentric-castle', 'vita-tornet-i-kamjanets-1276': 'brick-keep-tower',
  'hodynastins-citadell-byggs': 'stone-citadel-gate', 'matsumoto-slott-1594': 'black-castle-keep', 'fastningen-hwaseong-1796': 'pavilion-fortress-wall', 'lalbaghfortet-i-dhaka-1678': 'garden-fort-tomb', 'chehel-sotoun-i-isfahan-1647': 'columned-pool-pavilion',
  'masmakfortet-borjar-byggas-1865': 'mud-corner-fort', 'brimstone-hill-belagras-1782': 'twin-peak-fort', 'xochicalco-blomstrar': 'terraced-hill-city', 'el-badi-palatset-1578-1593': 'sunken-garden-ruin' };
const FORMER = utokning7;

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

test('Chehel Sotouns paviljong är djupare än den är hög (bassängen framför) och Vita tornet högre än brett hus', () => {
  const a = bygg('columned-pool-pavilion').s, v = bygg('brick-keep-tower').s;
  assert.ok(a.z > a.y * 1.5, `${a.toArray()}`);
  assert.ok(v.y > 1.1, `${v.toArray()}`);
});

test('skuggorna räknas för samma vridning som figuren får på kartan', () => {
  const kod = las('js/figurer-utokning-7.js'), karta = las('js/figurer.js');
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
