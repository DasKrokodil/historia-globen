// Den växlande grundkartan (#1420, del av #397): urvalet av skiva (js/base-map.js) och posten som byter globens land
// (js/layers/basemap.js), med en falsk glob och en falsk hämtning. Ritningen och märkningen provas i webbläsaren.
import test from 'node:test';
import assert from 'node:assert/strict';
import { baseRows, baseSliceAt, baseNote, nearestSlice } from '../js/base-map.js';
import { entry } from '../js/layers/basemap.js';
import { baseMapNoteText } from '../js/ui/poster.js';
import { LayerRegistry } from '../js/layers/registry.js';
import { readFileSync, existsSync } from 'node:fs';
import { mapStepAt } from '../js/jordens-skala.js';

const slice = (id, from, to, extra = {}) => ({ id, format: 'vektor', file: `data/${id}.json`, from, ...(to == null ? {} : { to }), sources: ['k'], review: 'source-checked', license: 'CC BY 4.0', ...extra });
const row = (id, slices, extra = {}) => ({ id, kind: 'grund', name: { sv: id }, label: { sv: `Rekonstruktion: ${id}` }, domains: ['human'], slices, ...extra });
const doc = rows => ({ layers: rows });

test('baseRows: bara hela grundkartor — kind grund med label, domains och en vektorskiva utan bounds', () => {
  const ok = row('a', [slice('a1', 0, 99)]);
  const rows = baseRows(doc([
    ok,
    row('utan-domains', [slice('x', 0)], { domains: undefined }),
    row('tom-domains', [slice('y', 0)], { domains: [] }),
    row('utan-label', [slice('z', 0)], { label: undefined }),
    row('regional', [slice('r', 0, null, { bounds: [0, 0, 10, 10] })]),
    row('raster', [slice('s', 0, null, { format: 'raster', file: 'images/s.webp' })]),
    row('utkast', [slice('u', 0, null, { review: 'draft' })]),
    { id: 'lager', kind: 'lager', name: {}, domains: ['human'], slices: [slice('l', 0)] },
  ]));
  assert.deepEqual(rows.map(r => r.id), ['a']);
  assert.equal(baseRows(null).length, 0);
});

test('baseSliceAt: skivan som täcker året, null utanför och i domäner som raden inte listar', () => {
  const rows = baseRows(doc([row('a', [slice('a1', 100, 199), slice('a2', 200)]), row('b', [slice('b1', 150, 160)], { domains: ['geologic'] })]));
  assert.equal(baseSliceAt(rows, 150)?.slice.id, 'a1');
  assert.equal(baseSliceAt(rows, 199)?.slice.id, 'a1');
  assert.equal(baseSliceAt(rows, 200)?.slice.id, 'a2');
  assert.equal(baseSliceAt(rows, 9999)?.slice.id, 'a2', 'en skiva utan to gäller tills vidare');
  assert.equal(baseSliceAt(rows, 99), null, 'före första skivan: dagens karta');
  assert.equal(baseSliceAt(rows, 155, 'geologic')?.slice.id, 'b1');
  assert.equal(baseSliceAt(rows, 150, 'geologic')?.row.id, 'b', 'raden a listar inte geologic');
  assert.equal(baseSliceAt(rows, 155, 'okänd')?.slice.id, 'a1', 'en okänd domän är standarden');
});

test('baseNote och affischens rad: label, skivans rubrik och osäkerhet, licensen och källorna', () => {
  const r = baseRows(doc([row('a', [slice('a1', 0, null, { title: { sv: 'Jura' }, caveat: { sv: 'Tolkning.' } })], { keys: [{ swatch: 'shelf', text: { sv: 'Hav' } }] })]))[0];
  const n = baseNote({ row: r, slice: r.slices[0] }, { k: { id: 'k', title: 'Källa K', url: 'https://x' } });
  assert.deepEqual(n, { id: 'a', title: 'Rekonstruktion: a', text: 'Jura · Tolkning.', credit: 'CC BY 4.0', keys: [{ swatch: 'shelf', text: 'Hav' }], sources: [{ title: 'Källa K', url: 'https://x' }] });
  assert.equal(baseMapNoteText(n), 'Rekonstruktion: a · Jura · Tolkning. · CC BY 4.0');
  assert.equal(baseMapNoteText(null), '');
});

/** En falsk glob som bara minns vad som ritades. */
function fakeGlobe() { const g = { calls: [], setBase(land, today) { g.calls.push([land.name, today]); } }; return g; }
const today = { name: 'dagens', width: 4096, height: 2048, path: 'M0 0' };
function setup(rows, load) {
  const globe = fakeGlobe(); let soon = 0;
  const made = entry({ globe, data: { imageLayers: doc(rows), land: today, srcById: {} }, refreshSoon: () => { soon++; } }, load);
  return { globe, made, soon: () => soon };
}
const settle = () => new Promise(r => setImmediate(r));

test('posten: utan grundkartor finns ingen post, så ingenting ändras för besökaren', () => {
  assert.deepEqual(entry({ globe: fakeGlobe(), data: { imageLayers: doc([row('r', [slice('r1', 0, null, { bounds: [0, 0, 1, 1] })])]) } }), []);
  assert.deepEqual(entry({ globe: fakeGlobe(), data: { imageLayers: doc([]) } }), []);
  const reg = new LayerRegistry();
  assert.doesNotThrow(() => { for (const e of [entry({ globe: fakeGlobe(), data: { imageLayers: doc([]) } })].flat()) reg.add(e); });
});

test('posten: den gamla kartan står kvar tills den nya är laddad, sedan byts landet och märkningen visas', async () => {
  let release; const files = [];
  const { globe, made, soon } = setup([row('a', [slice('a1', 100, 199)])], file => { files.push(file); return new Promise(r => { release = () => r({ name: 'forntida', width: 4096, height: 2048, path: 'M1 1' }); }); });
  assert.equal(made.update({ year: 50 }), null);
  assert.deepEqual(globe.calls, [], 'utanför skivan och ingen karta har bytts: dagens står kvar');
  assert.equal(made.update({ year: 150 }), null, 'laddningen pågår: inget visas än');
  made.update({ year: 150 }); made.update({ year: 151 });
  assert.deepEqual(files, ['data/a1.json'], 'samma skiva hämtas en gång');
  assert.deepEqual(made.legend(), {}, 'ingen märkning före bytet: den ska beskriva det som ritas');
  assert.deepEqual(globe.calls, []);
  release(); await settle();
  assert.deepEqual(globe.calls, [['forntida', false]]);
  assert.equal(soon(), 1);
  assert.equal(made.legend().baseNote.title, 'Rekonstruktion: a');
  assert.equal(made.update({ year: 160 })?.slice.id, 'a1');
  assert.equal(globe.calls.length, 1, 'ingen ny ritning så länge skivan gäller');
  assert.equal(made.update({ year: 300 }), null);
  assert.deepEqual(globe.calls.at(-1), ['dagens', true], 'när året lämnar skivan byter globen tillbaka till dagens karta');
  assert.deepEqual(made.legend(), {}, 'och märkningen försvinner');
});

test('posten: året hinner gå vidare medan skivan laddas — den gamla laddningen ritas inte', async () => {
  const waiting = [];
  const { globe, made } = setup([row('a', [slice('a1', 100, 199)])], () => new Promise(r => waiting.push(() => r({ name: 'sen', width: 4096, height: 2048, path: 'M2 2' }))));
  made.update({ year: 150 });
  made.update({ year: 500 }); // lämnade skivan innan den kom
  waiting[0](); await settle();
  assert.deepEqual(globe.calls, [], 'bytet gjordes aldrig: året ber om dagens karta');
});

test('posten: en hämtning som misslyckas låter den gamla kartan stå kvar, märker inget och försöker inte om vid varje omritning', async () => {
  let n = 0; const warn = console.warn; console.warn = () => {};
  try {
    const { globe, made } = setup([row('a', [slice('a1', 100, 199)])], async () => { n++; throw new Error('404'); });
    made.update({ year: 150 }); await settle();
    made.update({ year: 151 }); made.update({ year: 152 }); await settle();
    assert.equal(n, 1);
    assert.deepEqual(globe.calls, []);
    assert.deepEqual(made.legend(), {});
    made.update({ year: 500 }); made.update({ year: 150 }); await settle(); // lämnar och kommer tillbaka: ett nytt försök
    assert.equal(n, 2);
  } finally { console.warn = warn; }
});

test('posten: domänen styr — en rad för geologic byter inte kartan i människans historia', async () => {
  const { globe, made } = setup([row('a', [slice('a1', 0)], { domains: ['geologic'] })], async () => ({ name: 'g', width: 4096, height: 2048, path: 'M0 0' }));
  made.update({ year: 150 }); await settle();
  assert.deepEqual(globe.calls, []);
  made.update({ year: 150, domain: 'geologic', ma: 3 }); await settle();
  assert.deepEqual(globe.calls, [['g', false]]);
});

test('den riktiga raden forntida-kust (#51): osynlig, bara i jordens läge, en skiva per kartsteg i källans egna steg', () => {
  const bildlager = JSON.parse(readFileSync(new URL('../data/bildlager.json', import.meta.url), 'utf8'));
  const steg = JSON.parse(readFileSync(new URL('../data/forntida-kartsteg.json', import.meta.url), 'utf8')).steps;
  const rows = baseRows(bildlager);
  const r = rows.find(x => x.id === 'forntida-kust');
  assert.ok(r, 'raden finns och räknas som en hel grundkarta');
  assert.deepEqual(r.domains, ['geologic']);
  assert.deepEqual(r.slices.map(x => x.from), steg, 'samma steg som data/forntida-kartsteg.json');
  for (const x of r.slices) {
    assert.equal(x.from, x.to);
    assert.ok(existsSync(new URL(`../${x.file}`, import.meta.url)), x.file);
    assert.deepEqual(x.sources, ['paleocoastlines-v7-3']);
  }
  // Aldrig i människans historia, hur året än är; i jordens läge bara vid ett kartsteg
  for (const year of [-100000, -3000, 0, 1500, 2025]) assert.equal(baseSliceAt(rows, year, 'human'), null);
  assert.equal(baseSliceAt(rows, 65, 'geologic')?.slice.id, 'forntida-kust-65ma');
  assert.equal(baseSliceAt(rows, 100, 'geologic')?.slice.id, 'forntida-kust-95ma', 'källan har inget steg för 100 Ma: det närmaste, och vid lika avstånd det yngre');
  assert.equal(baseSliceAt(rows, 540, 'geologic')?.slice.id, 'forntida-kust-535ma');
  assert.equal(baseSliceAt(rows, 541, 'geologic'), null, 'äldre än källan: ingen karta');
  assert.equal(baseSliceAt(rows, null, 'geologic'), null);
  for (let ma = 0; ma <= 545; ma += 0.5) assert.equal(baseSliceAt(rows, ma, 'geologic')?.slice.from ?? null, mapStepAt({ mapSteps: steg }, ma)?.ma ?? null, `samma steg som reglaget säger vid ${ma} Ma`);
  assert.ok(r.badge?.sv && r.label.sv.startsWith('Rekonstruktion.'), 'etiketten och märkningen');
});

test('nearestSlice: närmaste skivan, den yngre vid lika avstånd, null utan tid och för tid äldre än kartorna', () => {
  const list = [slice('a', 0, 0), slice('b', 10, 10), slice('c', 20, 20)];
  assert.equal(nearestSlice(list, 4).id, 'a');
  assert.equal(nearestSlice(list, 5).id, 'a');
  assert.equal(nearestSlice(list, 5.1).id, 'b');
  assert.equal(nearestSlice(list, 25).id, 'c');
  assert.equal(nearestSlice(list, 25.1), null);
  assert.equal(nearestSlice(list, undefined), null);
});

/** Jordens läge med hämtningar som släpps fram en i taget, i valfri ordning. */
function earth(opts = {}) {
  const globe = fakeGlobe(), files = [], waiting = {}, bases = [];
  const rows = [row('e', [0, 10, 20, 30, 40].map(n => slice(`e${n}`, n, n)), { domains: ['geologic'] })];
  const made = entry({ globe, data: { imageLayers: doc(rows), land: today, srcById: {} }, refreshSoon() {}, onBase: b => bases.push(b?.slice.id ?? null), ...opts },
    file => { files.push(file.slice(5, -5)); return new Promise((ok, no) => { waiting[file.slice(5, -5)] = { ok: () => ok({ name: file.slice(5, -5), width: 4096, height: 2048, path: 'M0 0' }), no: () => no(new Error('404')) }; }); });
  const at = ma => made.update({ domain: 'geologic', year: 2000, ma });
  return { globe, files, waiting, bases, made, at };
}

test('jordens läge: den yngre grannen hämtas i förväg och ritas direkt när tiden når dit', async () => {
  const e = earth();
  e.at(30); e.waiting.e30.ok(); await settle();
  assert.deepEqual(e.files, ['e30', 'e20']);
  e.waiting.e20.ok(); await settle();
  assert.deepEqual(e.globe.calls.map(c => c[0]), ['e30'], 'grannen ritas inte förrän tiden är där');
  e.at(21);
  assert.deepEqual(e.globe.calls.map(c => c[0]), ['e30', 'e20'], 'ingen väntan');
  assert.deepEqual(e.files, ['e30', 'e20', 'e10']);
  e.made.update({ domain: 'human', year: 2000, ma: null });
  assert.deepEqual(e.globe.calls.at(-1), ['dagens', true]);
  assert.deepEqual(e.bases, ['e30', 'e20', null], 'märkningen följer det som ritas');
});

test('jordens läge: en sen skiva ritas bara om den ligger närmare tiden än den som visas', async () => {
  const e = earth();
  e.at(40); e.waiting.e40.ok(); await settle();
  e.at(20); e.at(10); // uppspelningen hinner förbi 20 innan den är hämtad
  e.waiting.e20.ok(); await settle();
  assert.equal(e.globe.calls.at(-1)[0], 'e20', 'närmare 10 än 40 är');
  e.waiting.e30.ok(); await settle();
  assert.equal(e.globe.calls.at(-1)[0], 'e20', '30 ligger längre bort och ritas inte');
  e.waiting.e10.ok(); await settle();
  assert.equal(e.globe.calls.at(-1)[0], 'e10');
});

test('jordens läge: en misslyckad hämtning i förväg försöks igen när skivan behövs', async () => {
  const warn = console.warn; console.warn = () => {};
  try {
    const e = earth();
    e.at(30); e.waiting.e30.ok(); await settle(); e.waiting.e20.no(); await settle();
    e.at(20);
    assert.deepEqual(e.files, ['e30', 'e20', 'e20']);
  } finally { console.warn = warn; }
});

test('utan provläget (earthMap: false) finns inga forntida kartor, ens i jordens läge', () => {
  assert.deepEqual(entry({ globe: fakeGlobe(), data: { imageLayers: doc([row('e', [slice('e0', 0, 0)], { domains: ['geologic'] })]) }, earthMap: false }), []);
});
