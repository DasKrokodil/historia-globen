// Banor runt jorden (#3742): markspåret, vilka objekt som syns ett år, och datafilen data/rymd-banor.json.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { activeAt, coverageItems, groundTrack, orbitPoint, isDrawable, labelPoint, maxLatitude, shiftFor, span, wrap, yearOf } from '../js/orbit-track.js';
import { spanOf } from '../js/layer-coverage.js';

const read = p => JSON.parse(fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];

test('yearOf: året i en EDTF-sträng, annars null', () => {
  assert.equal(yearOf('1957-10-04'), 1957);
  assert.equal(yearOf('1986'), 1986);
  assert.equal(yearOf('Y-100'), null);
  assert.equal(yearOf(undefined), null);
});

test('activeAt: från uppsändningsåret till slutåret, och tills vidare utan slutdatum', () => {
  const sputnik = { launch: { edtf: '1957-10-04' }, end: { edtf: '1958-01-04' } };
  assert.equal(activeAt(sputnik, 1956), false);
  assert.equal(activeAt(sputnik, 1957), true);
  assert.equal(activeAt(sputnik, 1958), true);
  assert.equal(activeAt(sputnik, 1959), false);
  const hubble = { launch: { edtf: '1990-04-24' } };
  assert.equal(activeAt(hubble, 1989), false);
  assert.equal(activeAt(hubble, 2026), true);
  assert.equal(activeAt({}, 2000), false);
  assert.equal(activeAt(hubble, NaN), false);
  assert.deepEqual(span(sputnik), { from: 1957, to: 1958 });
  assert.deepEqual(span(hubble), { from: 1990, to: null });
});

test('groundTrack: ett varv, högst lutningens bredd, delat vid datumgränsen', () => {
  for (const inc of [28.5, 51.6, 65.1, 98]) {
    const parts = groundTrack(inc, 0);
    const all = parts.flat();
    const top = Math.max(...all.map(p => p.lat));
    assert.ok(Math.abs(top - maxLatitude(inc)) < 0.5, `lutning ${inc}: högsta bredd ${top}`);
    assert.ok(all.every(p => p.lon >= -180 && p.lon <= 180 && Math.abs(p.lat) <= 90));
    // ingen sträcka hoppar tvärs över kartan inom en del
    for (const part of parts) for (let i = 1; i < part.length; i++) assert.ok(Math.abs(part[i].lon - part[i - 1].lon) < 180, `hopp i del vid lutning ${inc}`);
    // varvet slutar där det började (samma bredd)
    assert.ok(Math.abs(parts[0][0].lat - parts.at(-1).at(-1).lat) < 1e-6);
  }
});

test('groundTrack: en bana i ekvatorn är en rak linje, och förskjutningen flyttar kurvan i längd', () => {
  const flat = groundTrack(0, 0).flat();
  assert.ok(flat.every(p => Math.abs(p.lat) < 1e-9));
  const a = groundTrack(51.6, 0)[0][0], b = groundTrack(51.6, 40)[0][0];
  assert.ok(Math.abs(wrap(b.lon - a.lon) - 40) < 1e-6);
});

test('labelPoint och shiftFor: etiketten på kurvans nordligaste punkt, och banorna fördelas jämnt', () => {
  const [lon, lat] = labelPoint(51.6, 20);
  assert.equal(lat, 51.6);
  assert.equal(lon, 110);
  assert.deepEqual([0, 1, 2].map(i => shiftFor(i, 3)), [-120, 0, 120]);
  assert.equal(shiftFor(0, 0), 0);
});

test('isDrawable: bara en jordbana med lutning och omloppstid ritas, aldrig card-only', () => {
  const ok = { kind: 'earth-orbit', orbit: { inclinationDeg: { value: 51.6 }, periodMin: { value: 92 } } };
  assert.equal(isDrawable(ok), true);
  assert.equal(isDrawable({ ...ok, kind: 'card-only' }), false);
  assert.equal(isDrawable({ kind: 'earth-orbit', orbit: { periodMin: { value: 92 } } }), false);
});

test('data/rymd-banor.json: varje värde har en källa, varje källa finns, och Webb ritas inte', () => {
  const doc = read('data/rymd-banor.json');
  const sources = new Set(read('data/sources.json').sources.map(s => s.id));
  assert.equal(doc.schema, 'historia-globen/rymd-banor@1');
  for (const l of LANGS) assert.ok(doc.caption[l]?.length > 10, `bildtexten saknas på ${l}`);
  assert.match(doc.caption.sv, /schematisk bana, inte verklig position/i);
  const ids = new Set();
  for (const o of doc.objects) {
    assert.ok(!ids.has(o.id), `id ${o.id} förekommer flera gånger`);
    ids.add(o.id);
    for (const l of LANGS) assert.ok(o.name[l], `${o.id}: namn saknas på ${l}`);
    assert.notEqual(o.review, 'draft', `${o.id}: ett utkast visas inte`);
    assert.ok(o.sources.length > 0 && o.sources.every(s => sources.has(s)), `${o.id}: källa saknas i sources.json`);
    assert.ok(yearOf(o.launch.edtf) != null, `${o.id}: launch`);
    if (o.end) assert.ok(yearOf(o.end.edtf) >= yearOf(o.launch.edtf), `${o.id}: slutet före uppsändningen`);
    if (o.note) for (const l of LANGS) assert.ok(o.note[l], `${o.id}: noten saknas på ${l}`);
    if (o.kind === 'card-only') {
      assert.equal(o.orbit, undefined, `${o.id}: card-only ska inte ha någon bana`);
      assert.equal(isDrawable(o), false);
    } else {
      assert.equal(isDrawable(o), true, `${o.id}: en jordbana ska ha lutning och omloppstid`);
      for (const [field, v] of Object.entries(o.orbit)) {
        assert.ok(Number.isFinite(v.value), `${o.id}.${field}: värde`);
        assert.ok(o.sources.includes(v.source) && sources.has(v.source), `${o.id}.${field}: källan ${v.source} saknas`);
      }
      // höjderna tas med bara när källan anger båda
      assert.equal(!!o.orbit.periapsisKm, !!o.orbit.apoapsisKm, `${o.id}: periapsis och apoapsis hör ihop`);
    }
  }
  assert.equal(doc.objects.find(o => o.id === 'jwst')?.kind, 'card-only');
});

test('täckningen: från Sputnik 1 (1957) och tills vidare, räknad ur datan', () => {
  const doc = read('data/rymd-banor.json');
  const cover = spanOf(coverageItems(doc.objects));
  assert.equal(cover.from, 1957);
  assert.equal(cover.to, Infinity);
});

test('OrbitsLayer: objekten per år, teckenförklaringen och ritningen (Webb ritas aldrig som kurva)', async () => {
  const { register } = await import('node:module');
  register('data:text/javascript,' + encodeURIComponent(`
    export async function resolve(specifier, context, next) {
      if (specifier.startsWith('https://')) return { url: 'data:text/javascript,export default {}', shortCircuit: true };
      return next(specifier, context);
    }
  `));
  const { OrbitsLayer } = await import('../js/layers/orbits.js');
  const doc = read('data/rymd-banor.json');
  const srcById = Object.fromEntries(read('data/sources.json').sources.map(s => [s.id, s]));
  const layer = new OrbitsLayer(srcById);
  layer.setData(doc);
  const at = year => { layer.enabled = true; layer.update({ year }); return layer.active.map(o => o.id); };
  assert.deepEqual(at(1950), []);
  assert.deepEqual(at(1957), ['sputnik-1']);
  assert.deepEqual(at(1960), ['explorer-1']);
  assert.deepEqual(at(1999), ['mir', 'hubble', 'iss']);
  assert.deepEqual(at(2022), ['hubble', 'iss', 'jwst']);
  assert.deepEqual(layer.coverage(), { from: 1957, to: Infinity, approxFrom: false, approxTo: false });
  // av: inget syns och inget ritas
  layer.enabled = false; layer.update({ year: 1999 });
  assert.deepEqual(layer.active, []);
  // teckenförklaringen: bildtexten först, sedan en anteckning per objekt med källor
  at(2022);
  const notes = layer.legendNotes();
  assert.equal(notes.length, 4);
  assert.match(notes[0].text, /./);
  assert.equal(notes[0].id, 'orbits');
  assert.ok(notes.slice(1).every(n => n.sources.length > 0 && n.sources.every(s => s.url.startsWith('https://'))));
  assert.match(notes.find(n => n.id === 'orbits-jwst').text, /./);
  // ritningen: ett streck per del av kurvan för de två banorna, inget för Webb
  const calls = { stroke: 0, text: [] };
  const ctx = new Proxy({}, { get: (_, k) => k === 'stroke' ? () => { calls.stroke++; } : k === 'strokeText' ? (s) => { calls.text.push(s); } : k === 'measureText' ? () => ({ width: 50 }) : () => {}, set: () => true });
  layer.drawOverlay(ctx, 2048, 1024);
  assert.ok(calls.stroke >= 4, `för få streck: ${calls.stroke}`);
  assert.equal(calls.text.length, 2);
  assert.ok(!calls.text.some(s => /Webb/.test(s)));
});

test('orbitPoint: samma kurva som groundTrack, med början på ekvatorn och nordligast efter ett kvarts varv', () => {
  const p = orbitPoint(51.6, 20, 0), topp = orbitPoint(51.6, 20, Math.PI / 2);
  assert.ok(Math.abs(p.lat) < 1e-9 && Math.abs(p.lon - 20) < 1e-9);
  assert.ok(Math.abs(topp.lat - 51.6) < 1e-9 && Math.abs(topp.lon - 110) < 1e-9);
  assert.deepEqual(groundTrack(51.6, 20)[0][0], { lon: p.lon, lat: p.lat });
});

test('event i rymd-banor.json: varje ritat objekt har en skylt som leder till en händelse som finns', () => {
  const ids = new Set(read('data/events.json').events.map(e => e.id));
  for (const o of read('data/rymd-banor.json').objects.filter(isDrawable)) assert.ok(ids.has(o.event), `${o.id}: ${o.event}`);
});
