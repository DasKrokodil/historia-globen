// Händelser som gäller hela jorden (#3386, beslut 2026-12-11): urvalet för rutan Hela jorden, datamodellens regel och den första
// globala händelsen (Miljöhistoria nr 30, 2024 över 1,5 °C). Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { isGlobal, hasPoint, splitGlobal, globalEventsFor } from '../js/global-events.js';
import { buildIndex, search } from '../js/search-index.js';

const json = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const root = new URL('..', import.meta.url).pathname;
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const ID = 'forsta-kalenderaret-over-1-5-grader-2024';

const ev = (id, start, end, extra = {}) => ({ id, category: 'klimat', start, end, review: 'source-checked', ...extra });
const global = (id, start, end, extra = {}) => ev(id, start, end, { scope: 'global', ...extra });
const point = (id, start, end, extra = {}) => ev(id, start, end, { location: { type: 'Point', coordinates: [10, 50] }, ...extra });
const visible = r => r === 'source-checked' || r === 'two-sources';
const ids = list => list.map(e => e.id);

test('isGlobal, hasPoint och splitGlobal skiljer globala händelser från dem med plats', () => {
  const g = global('g', 2024, 2024), p = point('p', 2024, 2024), wide = point('w', 2024, 2024, { scope: 'wide' });
  assert.equal(isGlobal(g), true);
  assert.equal(isGlobal(p), false);
  assert.equal(isGlobal(wide), false, 'scope "wide" har en markör och är inte global');
  assert.equal(hasPoint(g), false);
  assert.equal(hasPoint(p), true);
  assert.equal(hasPoint(global('g2', 1, 1, { location: { type: 'Point', coordinates: [0, 0] } })), false, 'en global händelse ritas aldrig som punkt');
  assert.deepEqual(splitGlobal([p, g, wide]), { local: [p, wide], global: [g] });
  assert.deepEqual(splitGlobal(), { local: [], global: [] });
});

test('rutan visar en global händelse bara när året ligger inom start–slut', () => {
  const list = [global('a', 2024, 2024), global('b', 2020, 2030), point('p', 2024, 2024)];
  assert.deepEqual(ids(globalEventsFor(list, { year: 2024, visible })), ['b', 'a'], 'äldst först; händelser med plats tas inte med');
  assert.deepEqual(ids(globalEventsFor(list, { year: 2023, visible })), ['b']);
  assert.deepEqual(ids(globalEventsFor(list, { year: 2025, visible })), ['b']);
  assert.deepEqual(ids(globalEventsFor(list, { year: 2031, visible })), []);
});

test('ett tidsintervall visar de globala händelser som överlappar det', () => {
  const list = [global('a', 2024, 2024), global('c', 1900, 1910)];
  assert.deepEqual(ids(globalEventsFor(list, { year: 2000, range: { from: 2020, to: 2026 }, visible })), ['a']);
  assert.deepEqual(ids(globalEventsFor(list, { year: 2024, range: { from: 2000, to: 2010 }, visible })), [], 'intervallet gäller, inte året');
  assert.deepEqual(ids(globalEventsFor(list, { year: 2000, range: { from: 1905, to: 2024 }, visible })), ['c', 'a']);
});

test('granskning, kategori, vyns urval, lagret och fokus gäller också rutan', () => {
  const list = [global('a', 2024, 2024), global('utkast', 2024, 2024, { review: 'draft' })];
  assert.deepEqual(ids(globalEventsFor(list, { year: 2024, visible })), ['a'], 'draft visas inte');
  assert.deepEqual(ids(globalEventsFor(list, { year: 2024, visible, filters: new Set(['krig']) })), [], 'kategorin klimat är avslagen');
  assert.deepEqual(ids(globalEventsFor(list, { year: 2024, visible, filters: new Set(['klimat']) })), ['a']);
  assert.deepEqual(ids(globalEventsFor(list, { year: 2024, visible, tag: 'oversikt', tags: () => [] })), [], 'vyns urval saknar händelsen');
  assert.deepEqual(ids(globalEventsFor(list, { year: 2024, visible, eventsOn: false })), [], 'lagret Händelser är avslaget');
  assert.deepEqual(ids(globalEventsFor(list, { year: 2024, visible, focus: { type: 'theme', eventIds: new Set(['a']) }, filters: new Set(['krig']) })), ['a'],
    'ett tema väljer själv sina händelser, oavsett kategorier');
  assert.deepEqual(ids(globalEventsFor(list, { year: 2024, visible, focus: { type: 'place', eventIds: new Set(['x']) } })), [], 'platsens urval har inte händelsen');
  assert.deepEqual(ids(globalEventsFor(list, { year: 2024, visible, focus: { type: 'war', id: 'k' } })), [], 'ett krig gäller en plats på jorden');
});

test('datamodellen: plats får saknas bara med scope "global" (schemat och tools/dela_data.py)', () => {
  const schema = json('schemas/event.schema.json');
  const item = schema.properties.events.items;
  assert.ok(!item.required.includes('location') && !item.required.includes('place'), 'location och place är inte alltid obligatoriska');
  assert.deepEqual(item.if, { required: ['scope'], properties: { scope: { const: 'global' } } });
  assert.deepEqual(item.else, { required: ['location', 'place'] }, 'en vanlig händelse kräver fortfarande plats');
  assert.deepEqual(item.then.not.anyOf.map(x => x.required[0]), ['location', 'place', 'locationPrecision']);
  assert.ok(item.properties.scope.enum.includes('global'));
  // Samma regel i tools/dela_data.py, som stoppar felet i redigeringsfilerna
  const out = execFileSync('python3', ['-I', '-c', `
import importlib.util, json, sys
spec = importlib.util.spec_from_file_location('dela_data', sys.argv[1])
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
cases = [{'scope': 'global'}, {'scope': 'global', 'location': {}}, {}, {'location': {}, 'place': {}}, {'scope': 'wide', 'place': {}}]
print(json.dumps([m.global_problems(c) for c in cases], ensure_ascii=False))
`, `${root}tools/dela_data.py`], { encoding: 'utf8' });
  const [ok, withPoint, none, normal, wideNoPoint] = JSON.parse(out);
  assert.deepEqual(ok, []);
  assert.match(withPoint.join(), /får inte ha location/);
  assert.equal(none.length, 2, 'location och place saknas');
  assert.deepEqual(normal, []);
  assert.match(wideNoPoint.join(), /location saknas/, 'scope "wide" har en markör och måste ha plats');
});

test('Miljöhistoria nr 30: 2024 är den första globala händelsen, källkontrollerad och på fem språk', () => {
  const events = json('data/events.json').events;
  const globals = events.filter(isGlobal);
  assert.deepEqual(ids(globals), [ID]);
  const e = globals[0];
  assert.equal(e.start, 2024); assert.equal(e.end, 2024); assert.equal(e.edtf, '2024'); assert.equal(e.precision, 9);
  assert.equal(e.category, 'klimat');
  assert.ok(!('location' in e) && !('place' in e) && !('locationPrecision' in e), 'ingen plats');
  assert.equal(e.review, 'source-checked', 'källorna skiljer sig i värdet, så nivån höjs inte till two-sources');
  for (const lang of LANGS) {
    for (const field of [e.title, e.summary, e.note.title, e.note.text]) assert.ok(field[lang]?.length > 5, `text saknas på ${lang}`);
    assert.match(e.summary[lang], /1[,.]60 °C/); assert.match(e.summary[lang], /1[,.]55 ± 0[,.]13 °C/);
    assert.match(e.note.text[lang], /1[,.]51–1[,.]55 °C/, `noten visar spannet på ${lang}`);
  }
  assert.equal(e.note.kind, 'disagreement');
  const sources = new Set(json('data/sources.json').sources.map(s => s.id));
  for (const s of e.sources) assert.ok(sources.has(s), `källan ${s} finns i sources.json`);
  assert.ok(e.sources.includes('c3s-global-climate-highlights-2024') && e.sources.includes('wmo-state-of-global-climate-2024'));
  // Temat Miljöhistoria har händelsen som sin 56:e
  const miljo = json('data/teman.json').themes.find(th => th.id === 'miljo');
  assert.ok(miljo.events.includes(ID));
  assert.equal(miljo.events.length, 56);
  // Inga andra händelser i datan saknar plats
  for (const x of events.filter(x => !isGlobal(x))) assert.ok(hasPoint(x) && x.place, `${x.id}: plats saknas`);
});

test('sökningen hittar den globala händelsen; den har ingen platstext', () => {
  const events = json('data/events.json').events;
  const index = buildIndex({ events: events.filter(isGlobal) }, { visible });
  const hits = search(index, '1,5');
  assert.equal(hits[0]?.id, ID);
  assert.ok(!hits[0].place, 'ingen plats; sidan skriver Hela jorden (global.place)');
});
