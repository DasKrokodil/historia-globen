// Fler händelser får figur, omgång 3, andra sidor i krigen och andra världsdelar (#5654): formerna är hela, står på marken, går att rita i en mobil och påstår inget utan not och källa.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { THREE } from '../js/globe.js';
import { utokning3, krigare3 } from '../js/figurer-utokning-3.js';

const las = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const SMALA = new Set(['carved-wooden-idol', 'flute-silenus', 'hide-hoop-warrior', 'white-shaft-spearman']); // en stolpe, en liten staty eller en stående gestalt är smal
const FIGUR = { 'tjuktjerna-besegrar-pavlutskij-1747': 'hide-hoop-warrior', 'general-qin-liangyu-1630': 'white-shaft-spearman', 'slaget-vid-jao-modo-1696': 'camel-cannon', 'slaget-vid-haengju': 'rocket-cart', 'slaget-vid-riachuelo': 'paddle-frigate', 'belagringen-av-tyros': 'siege-tower',
  'andra-slaget-vid-dongola-652': 'rope-pulled-catapult', pachacamac: 'carved-wooden-idol', kotoshtraditionen: 'crossed-hands-relief', 'offren-vid-solon-i-titicaca': 'puma-incense-burner', 'oxustemplet-i-takht-i-sangin': 'flute-silenus', 'ifa-unesco-2005': 'divination-tray' };
const FORMER = { ...utokning3, ...krigare3 };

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

test('måtten följer källorna: hjulfregatten, raketvagnen och stolpen från Pachacámac', () => {
  const kod = las('js/figurer-utokning-3.js');
  const skepp = kod.slice(kod.indexOf("'paddle-frigate'(fig"), kod.indexOf("'siege-tower'(fig")).match(/S = (\[\[.*?\]\])/)[1], S = JSON.parse(skepp);
  const langd = S.at(-1)[0] - S[0][0], bredd = 2 * Math.max(...S.map(q => q[1])); // skrovet utan hjulhus och bogspröt
  assert.ok(Math.abs(langd / bredd - 56.88 / 9.81) < 0.1, `${langd / bredd}`);
  const { s } = bygg('rocket-cart'); assert.ok(Math.abs(s.x - 2.3 / 2) < 0.03, `${s.x}`); // vagnen är 2,3 m lång, 1 m = 0,5
  const stolpe = bygg('carved-wooden-idol').s; assert.ok(Math.abs(stolpe.x / stolpe.y - 13 / 75) < 0.02, `${stolpe.x / stolpe.y}`); // 13 cm tjock, här ungefär 75 cm av höjden
});

test('hwachan har hundra raketer: tio i nedersta raden och femton i de sex andra', () => {
  assert.match(las('js/figurer-utokning-3.js'), /r < 7; r\+\+\) \{ const n = r \? 15 : 10/);
});

test('strid visas som typer eller föremål: de två nya krigarna har krigarnas märkning och är inga porträtt', () => {
  const typer = las('js/ui/panel.js').match(/KRIGARTYPER = new Set\(\[(.*?)\]\)/)[1].match(/[a-z-]+/g);
  const { events } = JSON.parse(las('data/events.json'));
  for (const namn of Object.keys(krigare3)) {
    assert.ok(typer.includes(namn), namn);
    for (const sprak of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(JSON.parse(las(`data/ui/${sprak}.json`))[`prova.figurer.type.${namn}`], `${sprak}: ${namn}`);
    assert.match(events.find(e => e.figure === namn).figureNote.sv, /inte en verklig person/, namn);
  }
  assert.match(events.find(e => e.id === 'general-qin-liangyu-1630').figureNote.sv, /inte hon själv/);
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
