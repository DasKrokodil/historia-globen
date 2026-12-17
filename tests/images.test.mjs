// Bildlagren (#54, format 2 i #1325): urvalet av rader och skivor, utsnittet (bounds), rensningen av bilder
// som inte visas och äldre lager-id i delade länkar. Körs med node --test 'tests/*.test.mjs'.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { ImageLayer, imageRows, imageAliases, sliceAt, sliceCoverage, sliceFile, boundsRect, entries, imageNotes, opacityControl } from '../js/layers/images.js';

const read = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const example = read('tests/fixtures/bildlager-exempel.json');
const slice = (over = {}) => ({ id: 'a', format: 'raster', file: 'a.jpg', from: 1500, to: 1599, ...over });
/** Ett bildobjekt som beter sig som en färdigladdad bild. */
const fakeImage = () => ({ complete: true, naturalWidth: 10, src: '' });
const fakeCtx = () => { const calls = []; return { calls, save() {}, restore() {}, set globalAlpha(v) { calls.push(['alpha', v]); }, drawImage(...a) { calls.push(['draw', ...a.slice(1)]); } }; };

test('bara rader med kind lager och rasterskivor som inte är utkast visas', () => {
  const rows = imageRows(example);
  assert.deepEqual(rows.map(r => r.id), ['exempel-kallkarta'], 'kind grund är kartbotten för platsens karta (#2702), inte ett bildlager');
  assert.deepEqual(rows[0].slices.map(s => s.id), ['exempel-utsnitt'], 'vektor (och utkast) hoppas över');
  const drafts = { layers: [{ id: 'x', kind: 'lager', slices: [slice({ review: 'draft' })] }] };
  assert.deepEqual(imageRows(drafts), [], 'en rad med bara utkast får ingen rad i Lager');
  assert.deepEqual(imageRows(null), []);
});

test('varje rad blir en egen post i lagerregistret med radens id', () => {
  const doc = { layers: [
    { id: 'ett', kind: 'lager', name: { sv: 'Ett' }, note: { sv: 'Not' }, slices: [slice()] },
    { id: 'tva', kind: 'lager', name: { sv: 'Två' }, group: 'power', slices: [slice({ id: 'b', file: 'b.jpg' })] },
  ] };
  const list = entries({ data: { imageLayers: doc }, refreshSoon() {} });
  assert.deepEqual(list.map(e => [e.id, e.group, e.menu.on]), [['ett', 'perspective', false], ['tva', 'power', false]]);
  assert.equal(list[0].enabled({ layers: { ett: true } }), true);
  assert.equal(list[1].enabled({ layers: { ett: true } }), undefined, 'raderna slås på var för sig');
});

test('skivan väljs efter året, och to som saknas betyder tills vidare', () => {
  const slices = [slice(), slice({ id: 'b', file: 'b.jpg', from: 1600, to: undefined })];
  assert.equal(sliceAt(slices, 1499), null);
  assert.equal(sliceAt(slices, 1500).id, 'a');
  assert.equal(sliceAt(slices, 1599).id, 'a');
  assert.equal(sliceAt(slices, 1600).id, 'b');
  assert.equal(sliceAt(slices, 2026).id, 'b');
});

test('bounds ger rutan på den ekvirektangulära bilden, och utan bounds hela bilden', () => {
  assert.deepEqual(boundsRect(undefined, 4096, 2048), { x: 0, y: 0, w: 4096, h: 2048 });
  assert.deepEqual(boundsRect([-180, -90, 180, 90], 360, 180), { x: 0, y: 0, w: 360, h: 180 });
  // Väst −30, syd 30, öst 60, nord 75 på en bild med en bildpunkt per grad
  assert.deepEqual(boundsRect([-30, 30, 60, 75], 360, 180), { x: 150, y: 15, w: 90, h: 45 });
});

test('lagret ritar skivan i sin ruta med sin täckning, också i en större bild (det skarpa utsnittet)', () => {
  const layer = new ImageLayer([slice({ bounds: [-30, 30, 60, 75], opacity: 0.8 })], fakeImage);
  layer.enabled = true;
  layer.update(1550);
  for (const [W, H, rect] of [[360, 180, [150, 15, 90, 45]], [3600, 1800, [1500, 150, 900, 450]]]) {
    const ctx = fakeCtx();
    layer.drawOverlay(ctx, W, H);
    assert.deepEqual(ctx.calls, [['alpha', 0.8], ['draw', ...rect]]);
  }
});

test('bilder som inte visas släpps: avstängt lager, annan skiva och år utan skiva', () => {
  const made = [];
  const layer = new ImageLayer([slice(), slice({ id: 'b', file: 'b.jpg', from: 1600, to: 1699 })], () => { const i = fakeImage(); made.push(i); return i; });
  layer.update(1550);
  assert.equal(layer.images.size, 0, 'ett avstängt lager laddar ingenting');
  layer.enabled = true;
  layer.update(1550);
  layer.update(1560);
  assert.deepEqual([...layer.images.keys()], ['a.jpg']);
  assert.equal(made.length, 1, 'samma skiva laddas inte om');
  layer.update(1650);
  assert.deepEqual([...layer.images.keys()], ['b.jpg'], 'den förra skivans bild släpps');
  assert.equal(made[0].src, '', 'bilden som släpps töms');
  layer.update(1750);
  assert.equal(layer.images.size, 0, 'ett år utan skiva håller ingen bild');
  layer.update(1650);
  layer.enabled = false;
  layer.update(1650);
  assert.equal(layer.images.size, 0, 'ett avstängt lager håller ingen bild');
  const ctx = fakeCtx();
  layer.drawOverlay(ctx, 360, 180);
  assert.deepEqual(ctx.calls, [], 'och ritar ingenting');
});

test('en bild som inte har laddats ritas inte', () => {
  const layer = new ImageLayer([slice()], () => ({ complete: false, naturalWidth: 0, src: '' }));
  layer.enabled = true;
  layer.update(1550);
  const ctx = fakeCtx();
  layer.drawOverlay(ctx, 360, 180);
  assert.deepEqual(ctx.calls, []);
});

// Lagrens id i dag: posterna i js/layers/index.js, där "images" står för bildlagrens rader
const layerIds = () => {
  const list = readFileSync(new URL('../js/layers/index.js', import.meta.url), 'utf8').match(/export const LAYERS = \[([^\]]*)\]/)[1];
  const ids = new Set(list.split(',').map(x => x.trim()).filter(Boolean));
  ids.delete('images');
  for (const row of imageRows(read('data/bildlager.json'))) ids.add(row.id);
  return ids;
};

test('nattljuset är en rad med id nattljus, och det äldre id:t images pekar dit', () => {
  const doc = read('data/bildlager.json');
  assert.ok(imageRows(doc).some(r => r.id === 'nattljus'));
  assert.deepEqual(imageAliases(doc), { images: 'nattljus' });
});

test('varje lager i länkarkivet finns kvar, direkt eller som alias (#1326, #1325)', () => {
  const ids = layerIds(), renamed = imageAliases(read('data/bildlager.json'));
  const links = read('tests/lankarkiv.json').links;
  const names = new Set(links.flatMap(l => l.expected.state?.layers ?? []));
  assert.ok(names.has('images'), 'arkivet ska ha en länk med det äldre id:t images');
  for (const name of names) assert.ok(ids.has(renamed[name] ?? name), `lagret ${name} i en äldre länk finns inte längre och saknar alias`);
});

test('en skiva med caveat står i teckenförklaringen med rubrik, text och källor (#1096)', () => {
  const text = { sv: 'Tolkning' }, srcById = { s1: { id: 's1', title: 'Källa', url: 'https://example.org/' } };
  const layer = new ImageLayer([slice({ title: { sv: 'Kusten' }, caveat: text, sources: ['s1', 'saknas'] })], fakeImage);
  const built = [{ row: { id: 'kust', name: { sv: 'Kust' } }, layer }];
  assert.deepEqual(imageNotes(built, srcById), [], 'avstängt lager: ingen post');
  layer.enabled = true; layer.update(1550);
  assert.deepEqual(imageNotes(built, srcById), [{ id: 'kust', title: 'Kusten', text: 'Tolkning', keys: [], sources: [{ title: 'Källa', url: 'https://example.org/' }] }]);
  built[0].row.keys = [{ swatch: 'ice', text: { sv: 'Inlandsis' } }];
  assert.deepEqual(imageNotes(built, srcById)[0].keys, [{ swatch: 'ice', text: 'Inlandsis' }], 'radens tecken följer med (#1564)');
  delete built[0].row.keys;
  layer.update(1700);
  assert.deepEqual(imageNotes(built, srcById), [], 'året utanför skivorna: ingen post');
  const plain = new ImageLayer([slice()], fakeImage); plain.enabled = true; plain.update(1550);
  assert.deepEqual(imageNotes([{ row: { id: 'n', name: { sv: 'N' } }, layer: plain }]), [], 'utan caveat: ingen post');
});

test('istidens kust: skivorna följer på varandra utan glapp, och 20 000 år sedan har en egen skiva (#1096)', () => {
  const row = read('data/bildlager.json').layers.find(r => r.id === 'istidens-kust');
  assert.ok(row, 'raden istidens-kust finns');
  const slices = [...row.slices].sort((a, b) => a.from - b.from);
  for (const [a, b] of slices.slice(1).map((x, i) => [slices[i], x])) assert.equal(b.from, a.to + 1, `${a.id} och ${b.id} ska mötas`);
  assert.equal(sliceAt(slices, 1950 - 20000).id, 'istidens-kust-20ka');
  for (const x of slices) assert.ok(x.caveat?.sv && x.caveat.en && x.caveat.de && x.caveat.es && x.caveat.fr, `${x.id} har caveat på fem språk`);
  assert.equal(sliceAt(slices, 2026), null, 'i nutid visas ingen istidskust');
  // Inlandsisen har en egen rad i teckenförklaringen (#1564), och texten säger inte längre "land eller is"
  assert.deepEqual(row.keys.map(k => k.swatch), ['shelf', 'ice']);
  for (const k of row.keys) assert.ok(k.text.sv && k.text.en && k.text.de && k.text.es && k.text.fr, `tecknet ${k.swatch} har text på fem språk`);
  for (const x of slices) assert.ok(!x.caveat.sv.includes('land eller is') && x.caveat.sv.includes('inlandsis'), `${x.id}: texten skiljer is från land`);
});

// Historisk karta (#2694): fast tidsskiva, reglage för genomskinlighet, kreditrad och mindre bild i smal skärm
test('en fast skiva visas vid alla år och har ingen gräns i tiden (#2694)', () => {
  const fixed = [slice({ id: 'karta', from: 1570, to: undefined, fixed: true })];
  for (const year of [-50000, 0, 1570, 2026, undefined]) assert.equal(sliceAt(fixed, year)?.id, 'karta', `året ${year}`);
  assert.equal(sliceCoverage(fixed), null, 'ingen rad om data som saknas i Lager');
  assert.equal(sliceCoverage([slice()]).from, 1500, 'en vanlig skiva har kvar sin täckning');
  // En skiva med caveat har ungefärliga gränser, utom när den säger approx: false (#3802, mätperioder med exakta år)
  const modell = sliceCoverage([slice({ caveat: { sv: 'tolkning' }, from: 1900, to: 1930 })]);
  assert.deepEqual([modell.approxFrom, modell.approxTo], [true, true], 'caveat ger ungefärlig gräns');
  const period = sliceCoverage([slice({ caveat: { sv: 'tolkning' }, approx: false, from: 1900, to: 1930 }), slice({ caveat: { sv: 'tolkning' }, approx: false, from: 1931, to: 1960 })]);
  assert.deepEqual([period.from, period.to, period.approxFrom, period.approxTo], [1900, 1960, false, false], 'approx: false ger exakta gränser');
  const layer = new ImageLayer(fixed, fakeImage);
  layer.enabled = true;
  layer.update(-3000);
  assert.deepEqual([...layer.images.keys()], ['a.jpg']);
  layer.update(1900);
  assert.equal(layer.active.id, 'karta', 'samma bild när året ändras');
});

test('i smal skärm laddas skivans mindre bild, och bara en storlek hålls i minnet (#2694)', () => {
  const x = slice({ file: 'stor.webp', small: { file: 'liten.webp', width: 2048, height: 1024 } });
  assert.equal(sliceFile(x, false), 'stor.webp');
  assert.equal(sliceFile(x, true), 'liten.webp');
  assert.equal(sliceFile(slice(), true), 'a.jpg', 'utan small används file också i smal skärm');
  let narrow = true;
  const layer = new ImageLayer([x], fakeImage, () => narrow);
  layer.enabled = true;
  layer.update(1550);
  assert.deepEqual([...layer.images.keys()], ['liten.webp']);
  const ctx = fakeCtx();
  layer.drawOverlay(ctx, 360, 180);
  assert.equal(ctx.calls.length, 2, 'den mindre bilden ritas');
  narrow = false;
  layer.update(1550);
  assert.deepEqual([...layer.images.keys()], ['stor.webp'], 'den mindre bilden släpps när skärmen blir bred');
});

test('reglaget ändrar hur starkt bilden ritas, och börjar på skivans opacity (#2694)', () => {
  const layer = new ImageLayer([slice({ opacity: 0.6 })], fakeImage);
  layer.enabled = true; layer.update(1550);
  let refreshed = 0;
  const control = opacityControl({ name: { sv: 'Kartan' }, slices: layer.slices }, layer, () => refreshed++);
  assert.equal(control.value, 40, '0,6 i täckning är 40 % genomskinlighet');
  let ctx = fakeCtx(); layer.drawOverlay(ctx, 360, 180);
  assert.deepEqual(ctx.calls[0], ['alpha', 0.6], 'utan ändring gäller skivans opacity');
  control.set(75);
  ctx = fakeCtx(); layer.drawOverlay(ctx, 360, 180);
  assert.equal(ctx.calls[0][0], 'alpha');
  assert.ok(Math.abs(ctx.calls[0][1] - 0.25) < 1e-9, `75 % genomskinlighet ritar med 0,25 (${ctx.calls[0][1]})`);
  assert.equal(refreshed, 1, 'kartan ritas om');
  control.set(140);
  assert.equal(layer.opacity, 0, 'värdet hålls inom 0–100 %');
  assert.match(control.valueText(40), /^40\s?%$/);
});

test('teckenförklaringen har kartans år och kreditraden för en fast skiva (#2694)', () => {
  const layer = new ImageLayer([slice({ from: 1570, to: undefined, fixed: true, title: { sv: 'Kartan' }, caveat: { sv: 'Inramning' }, credit: { sv: 'Kredit' }, sources: [] })], fakeImage);
  layer.enabled = true; layer.update(2000);
  const [note] = imageNotes([{ row: { id: 'k', name: { sv: 'K' } }, layer }]);
  assert.equal(note.text, 'Inramning');
  assert.equal(note.credit, 'Kredit');
  assert.match(note.fixed, /1570/);
  const list = entries({ data: { imageLayers: { layers: [{ id: 'k', kind: 'lager', opacityControl: true, name: { sv: 'K' }, slices: [layer.slices[0]] }] } }, refreshSoon() {} });
  assert.match(list[0].menu.note, /1570/, 'raden i Lager säger kartans år');
  assert.equal(list[0].menu.opacity.value, 0, 'utan opacity börjar reglaget på 0 % genomskinlighet');
  assert.equal(list[0].coverage({ areaYear: 0 }).span, null);
});

test('Ortelius 1570: en fast skiva med reglage, mindre bild, inramning, kreditrad och källor på fem språk (#2694)', () => {
  const doc = read('data/bildlager.json');
  const row = doc.layers.find(r => r.id === 'ortelius-1570');
  assert.ok(row, 'raden ortelius-1570 finns');
  assert.equal(row.kind, 'lager');
  assert.equal(row.opacityControl, true);
  assert.equal(row.slices.length, 1);
  const [x] = row.slices;
  assert.equal(x.fixed, true);
  assert.equal(x.from, 1570);
  assert.equal(x.to, undefined);
  assert.deepEqual([x.width, x.height, x.small.width, x.small.height], [4096, 2048, 2048, 1024]);
  assert.deepEqual(x.sources, ['ortelius-1570-typus', 'loc-theatrum-1570']);
  for (const lang of ['sv', 'en', 'de', 'es', 'fr']) {
    for (const field of ['caveat', 'credit']) assert.ok(x[field][lang], `${field} på ${lang}`);
    assert.ok(row.name[lang], `namnet på ${lang}`);
    assert.match(x.credit[lang], /Hogenberg/, `kreditraden nämner gravören på ${lang}`);
    assert.match(x.credit[lang], /CC BY 4\.0/, `kreditraden har licensen på ${lang}`);
  }
  assert.ok(x.caveat.sv.includes('Den visar dåtidens kunskap, inte dagens. Därför ligger vissa kuster fel.'), 'historikerns inramning (beslut 2026-12-02)');
  assert.ok(imageRows(doc).some(r => r.id === 'ortelius-1570'), 'raden visas i Lager');
});
