// Fler händelser får figur, omgång 2, krig och gudagestalter (#5654): formerna är hela, står på marken, går att rita i en mobil och påstår inget utan not och källa.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { THREE } from '../js/globe.js';
import { krigare } from '../js/figurer-krigare.js';
import { utokning2, krigare2 } from '../js/figurer-utokning-2.js';
import { krigare3 } from '../js/figurer-utokning-3.js';
import { Foremal } from '../js/figurer-skulpt.js';

const las = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const SMALA = new Set(['lion-headed-archer', 'lanzon-stele', 'flemish-militiaman']); // en stående gestalt eller stod är smal
const FIGUR = { 'slaget-vid-mylae': 'corvus-ship', 'sjoslaget-vid-hansan': 'spiked-roof-ship', 'slaget-vid-kadesh': 'egyptian-chariot', 'slaget-vid-hydaspes': 'howdah-elephant', guldsporreslaget: 'flemish-militiaman', 'lejontemplet-i-musawwarat-es-sufra': 'lion-headed-archer',
  'solgudens-huvud-i-altun-ha': 'jade-head', 'chavin-de-huantar': 'lanzon-stele', 'jupitertemplet-i-baalbek': 'charioteer-god', 'durga-puja-unesco-2021': 'durga-clay-image' };
const FORMER = { ...utokning2, ...krigare2 };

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
  let tyngst = [];
  for (const namn of Object.keys(FORMER)) {
    const { b, s, trianglar, nat } = bygg(namn);
    assert.ok(trianglar > 2000 && trianglar < 60000, `${namn}: ${trianglar} trianglar`);
    assert.ok(nat <= 8, `${namn}: ${nat} nät att rita`);
    assert.ok(Math.abs(b.min.y) < 0.0075, `${namn}: lägsta punkten är ${b.min.y}`);
    assert.ok(s.y > 0.3 && s.y < 1.55 && Math.max(s.x, s.z) > (SMALA.has(namn) ? 0.25 : 0.6) && Math.max(s.x, s.z) < 1.5, `${namn}: ${s.toArray()}`);
    tyngst.push(trianglar);
  }
  tyngst = tyngst.sort((a, b) => b - a).slice(0, 4);
  assert.ok(tyngst.reduce((a, b) => a + b) < 220000, 'fyra samtidigt i smal skärm');
});

test('jadehuvudet har källans proportioner: 14,9 cm högt och 45,9 cm runt om', () => {
  const { s } = bygg('jade-head'); // reliefen (pannband och öron) sticker ut lite utanför rundan
  assert.ok(Math.abs(s.x / s.y - 45.9 / Math.PI / 14.9) < 0.06, `${s.x / s.y}`);
});

test('strid visas som typer: milismannen har krigarnas märkning, och noterna för vagnen och elefanten säger det', () => {
  const typer = las('js/ui/panel.js').match(/KRIGARTYPER = new Set\(\[(.*?)\]\)/)[1].match(/[a-z-]+/g);
  assert.deepEqual(typer.sort(), Object.keys({ ...krigare(), ...krigare2, ...krigare3 }).sort());
  const { events } = JSON.parse(las('data/events.json'));
  for (const sprak of ['sv', 'en', 'de', 'es', 'fr']) for (const namn of Object.keys(krigare2)) assert.ok(JSON.parse(las(`data/ui/${sprak}.json`))[`prova.figurer.type.${namn}`], `${sprak}: ${namn}`);
  for (const id of ['slaget-vid-kadesh', 'slaget-vid-hydaspes']) assert.match(events.find(e => e.id === id).figureNote.sv, /inte verkliga personer/, id);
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
    assert.ok(e.sources.length && e.review !== 'draft', id);
  }
});

test('Durga-lerbildens ögon är omålade (#5722): formade i lera, ingen vit ögonglob, pupill, tredje öga eller lejonöga', () => {
  const ton = f => new Foremal().lagg(new THREE.SphereGeometry(1, 4, 3), f).farg.slice(0, 3).map(v => v.toFixed(3)).join();
  const malat = new Set([0xd8cdb0, 0x2b2723, 0x92392f].map(ton)), hittat = (g, i) => {
    const ut = [];
    g.traverse(o => { if (!o.isMesh || !o.geometry.attributes.color) return; const { position: p, color: c } = o.geometry.attributes;
      for (let k = 0; k < p.count; k++) if (i(p.getX(k), p.getY(k), p.getZ(k))) ut.push([c.getX(k), c.getY(k), c.getZ(k)].map(v => v.toFixed(3)).join()); });
    return ut;
  };
  const { g } = bygg('durga-clay-image');
  const ogon = hittat(g, (x, y, z) => y > 0.966 && y < 0.982 && Math.abs(x - 0.02) < 0.032 && z > 0.05);
  assert.ok(ogon.includes(ton(0xc2a071)), 'ögonen ska vara formade i lera');
  assert.deepEqual(ogon.filter(f => malat.has(f)), [], 'målat öga');
  assert.deepEqual(hittat(g, (x, y, z) => y > 0.988 && y < 0.999 && Math.abs(x - 0.02) < 0.006 && z > 0.065).filter(f => f === ton(0x92392f)), [], 'tredje ögat');
  assert.deepEqual(hittat(g, (x, y, z) => y > 0.355 && y < 0.37 && Math.abs(x + 0.25) < 0.03 && z > 0.12 && z < 0.135).filter(f => f === ton(0x2b2723)), [], 'lejonets ögon');
});
