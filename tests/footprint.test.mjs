// Händelsens yta (#3461, beslut 2026-12-12, docs/beslut/2026-12-12-footprint-pa-handelse.md): kontrollen av fältet footprint
// (samma regler i js/footprint.js och tools/dela_data.py), träffen för ett klick och totalitetsbandet 1919 på Eddingtons händelse.
// Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { footprintProblems, footprintBox, inFootprint, MIN_POSITIONS } from '../js/footprint.js';

const json = path => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), 'utf8'));
const root = new URL('..', import.meta.url).pathname;
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const ID = 'eddingtons-formorkelse-pa-principe';
const PRINCIPE = [7.4, 1.617], SOBRAL = [-40.2389, -3.6739];

const poly = ring => ({ type: 'Polygon', coordinates: [ring] });
const SQUARE = [[0, 0], [10, 0], [10, 5], [0, 5], [0, 0]];
const CASES = {
  giltig: poly(SQUARE),
  triangel: poly([[0, 0], [10, 0], [5, 5], [0, 0]]),
  oppen: poly([[0, 0], [10, 0], [10, 5], [0, 5]]),
  fafa: poly([[0, 0], [10, 0], [0, 0]]),
  tvaPunkter: poly([[0, 0], [10, 0], [0, 0], [0, 0]]),
  sjalvkorsning: poly([[0, 0], [10, 5], [10, 0], [0, 5], [0, 0]]),
  datumgransen: poly([[170, 0], [-170, 0], [-170, 5], [170, 5], [170, 0]]),
  longitud: poly([[0, 0], [190, 0], [190, 5], [0, 0]]),
  latitud: poly([[0, 0], [10, 0], [10, 95], [0, 0]]),
  multipolygon: { type: 'MultiPolygon', coordinates: [[SQUARE]] },
  hal: { type: 'Polygon', coordinates: [SQUARE, [[2, 2], [3, 2], [3, 3], [2, 2]]] },
  text: poly([[0, 0], ['10', 0], [10, 5], [0, 0]]),
};
const BAD = Object.keys(CASES).filter(k => !['giltig', 'triangel'].includes(k));

test('footprintProblems godkänner en sluten ring och avvisar fel', () => {
  assert.equal(MIN_POSITIONS, 4);
  assert.deepEqual(footprintProblems(CASES.giltig), []);
  assert.deepEqual(footprintProblems(CASES.triangel), [], 'tre olika punkter och den första igen räcker');
  for (const k of BAD) assert.ok(footprintProblems(CASES[k]).length, `${k} ska avvisas`);
  assert.match(footprintProblems(CASES.oppen)[0], /inte sluten/);
  assert.match(footprintProblems(CASES.fafa)[0], /minst 4/);
  assert.match(footprintProblems(CASES.tvaPunkter)[0], /tre olika punkter/);
  assert.match(footprintProblems(CASES.sjalvkorsning)[0], /korsar sig själv/);
  assert.match(footprintProblems(CASES.datumgransen)[0], /datumgränsen/);
  assert.match(footprintProblems(CASES.longitud)[0], /longitud/);
  assert.match(footprintProblems(CASES.latitud)[0], /latitud/);
  assert.match(footprintProblems(CASES.multipolygon)[0], /bara type "Polygon"/);
  assert.match(footprintProblems(CASES.hal)[0], /exakt en ring/);
  assert.match(footprintProblems(null)[0], /objekt/);
});

test('samma regler i tools/dela_data.py (footprint_problems)', () => {
  const out = execFileSync('python3', ['-I', '-c', `
import importlib.util, json, sys
spec = importlib.util.spec_from_file_location('dela_data', sys.argv[1])
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
cases = json.loads(sys.argv[2])
res = {k: m.footprint_problems({'footprint': v}) for k, v in cases.items()}
res['utan'] = m.footprint_problems({})
res['global'] = m.footprint_problems({'scope': 'global', 'footprint': cases['giltig']})
print(json.dumps(res, ensure_ascii=False))
`, `${root}tools/dela_data.py`, JSON.stringify(CASES)], { encoding: 'utf8' });
  const py = JSON.parse(out);
  for (const k of Object.keys(CASES)) assert.equal(py[k].length > 0, footprintProblems(CASES[k]).length > 0, `${k}: python och js är eniga`);
  for (const k of Object.keys(CASES)) if (py[k].length) assert.equal(py[k][0], footprintProblems(CASES[k])[0], `${k}: samma text`);
  assert.deepEqual(py.utan, [], 'fältet är valfritt');
  assert.match(py.global.join(), /global händelse/);
});

test('inFootprint: punkt i och utanför ytan, ramen först', () => {
  const fp = CASES.giltig;
  assert.deepEqual(footprintBox(fp), [0, 0, 10, 5]);
  assert.equal(inFootprint(fp, 5, 2), true);
  assert.equal(inFootprint(fp, 11, 2), false);
  assert.equal(inFootprint(fp, 5, -1), false);
  // En L-form: punkten i inbuktningen ligger i ramen men utanför ytan
  const L = poly([[0, 0], [10, 0], [10, 2], [2, 2], [2, 5], [0, 5], [0, 0]]);
  assert.equal(inFootprint(L, 1, 4), true);
  assert.equal(inFootprint(L, 6, 4), false);
});

// Avstånd i km längs jordytan, och kortaste avstånd från en punkt till en bruten linje (lokalt plant, räcker för ett band på 200 km)
const km = ([lon1, lat1], [lon2, lat2]) => {
  const r = Math.PI / 180, a = Math.sin((lat2 - lat1) * r / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin((lon2 - lon1) * r / 2) ** 2;
  return 12742 * Math.asin(Math.min(1, Math.sqrt(a)));
};
const toLine = (p, line) => {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const k = Math.cos(p[1] * Math.PI / 180), [ax, ay] = [line[i - 1][0] * k, line[i - 1][1]], [bx, by] = [line[i][0] * k, line[i][1]];
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((p[0] * k - ax) * dx + (p[1] - ay) * dy) / L)) : 0;
    best = Math.min(best, Math.hypot(p[0] * k - (ax + t * dx), p[1] - (ay + t * dy)) * 111.2);
  }
  return best;
};

test('totalitetsbandet 1919 ligger på Eddingtons händelse och följer NASA:s bantabell', () => {
  const e = json('data/events.json').events.find(x => x.id === ID);
  assert.ok(e, 'händelsen finns');
  assert.ok(e.location && e.place, 'händelsen har fortfarande plats');
  assert.deepEqual(footprintProblems(e.footprint), []);
  const ring = e.footprint.coordinates[0];
  // Nordgränsen (gränsrad, 69 minutrader, gränsrad) och sydgränsen (gränsrad, 67 minutrader, gränsrad), sluten: 141 positioner
  assert.equal(ring.length, 141);
  assert.deepEqual(ring[0], [-75.4, -18.9467], 'nordgränsen vid soluppgången: 18° 56,8′ S, 75° 24,0′ V');
  assert.deepEqual(ring[70], [42.7617, -11.6467], 'nordgränsen vid solnedgången: 11° 38,8′ S, 42° 45,7′ O');
  assert.deepEqual(ring[71], [42.2283, -13.1783], 'sydgränsen vid solnedgången: 13° 10,7′ S, 42° 13,7′ O');
  assert.deepEqual(ring[139], [-74.8133, -20.485], 'sydgränsen vid soluppgången: 20° 29,1′ S, 74° 48,8′ V');
  assert.ok(inFootprint(e.footprint, ...PRINCIPE), 'Príncipe ligger i bandet');
  assert.ok(inFootprint(e.footprint, ...SOBRAL), 'Sobral ligger i bandet');
  assert.ok(!inFootprint(e.footprint, 18.07, 59.33), 'Stockholm gör det inte');
  // Bredden: avståndet från sydgränsens minutpunkter till nordgränsen är cirka 179–244 km (tabellens Path Width)
  const north = ring.slice(0, 71), south = ring.slice(72, 139);
  const widths = south.map(p => toLine(p, north));
  assert.ok(Math.min(...widths) > 170 && Math.max(...widths) < 250, `bredden ${Math.min(...widths).toFixed(0)}–${Math.max(...widths).toFixed(0)} km`);
  assert.ok(km(ring[0], ring[139]) > 150 && km(ring[70], ring[71]) > 150, 'bandets ändar är cirka 180 km breda');
  for (let i = 1; i < 71; i++) assert.ok(ring[i][0] > ring[i - 1][0], 'nordgränsen går österut');
  for (let i = 72; i < 140; i++) assert.ok(ring[i][0] < ring[i - 1][0], 'sydgränsen går västerut');
  // Källorna och texterna
  const sources = new Set(json('data/sources.json').sources.map(s => s.id));
  for (const s of e.sources) assert.ok(sources.has(s), `källan ${s} finns`);
  assert.ok(e.sources.includes('nasa-espenak-se1919-bantabell') && e.sources.includes('nasa-espenak-se-dekad-1911'));
  assert.equal(e.review, 'source-checked');
  assert.equal(e.category, 'rymden', 'ingen ny kategori');
  const detail = json('data/handelser/1900-1945.json').events.find(x => x.id === ID);
  assert.ok(detail.summary.sv.length <= 300, 'svenska sammanfattningen högst 300 tecken');
  for (const lang of LANGS) {
    assert.match(detail.summary[lang], /179\s?(–|à)\s?244 km/, `summary nämner bredden på ${lang}`);
    for (const n of ['181 km', '244 km', '179 km', '6 ']) assert.ok(detail.note.text[lang].includes(n), `noten nämner ${n} på ${lang}`);
    assert.match(detail.note.text[lang], /51/, `totalitetens längd på ${lang}`);
  }
});

test('bara händelser med en verklig yta har footprint, och alla ytor är giltiga', () => {
  const withFp = json('data/events.json').events.filter(e => e.footprint);
  assert.deepEqual(withFp.map(e => e.id), [ID]);
  for (const e of withFp) assert.deepEqual(footprintProblems(e.footprint), [], e.id);
  // Ytan ligger i indexet som sidan laddar vid start (inte i periodfilerna), så att lagret kan rita den
  const index = json('data/genererat/handelser.json');
  assert.ok(!index.detail.includes('footprint'));
  assert.ok(index.events.find(e => e.id === ID).footprint);
});

test('mittlinjen är borttagen och temat Himlen slår inte längre på vyn Resor', () => {
  const files = json('data/routes/index.json').files;
  assert.ok(!files.includes('data/routes/himlen.json'));
  const routes = files.flatMap(f => json(f).routes);
  assert.ok(!routes.some(r => r.id === 'solformorkelsen-1919-mittlinje'));
  const himlen = json('data/teman.json').themes.find(th => th.id === 'himlen');
  assert.equal(himlen.view, undefined);
  assert.ok(himlen.events.includes(ID), 'händelsen med bandet ingår i temat');
});

test('schemat beskriver fältet: valfritt, bara Polygon, en ring med minst 4 positioner', () => {
  const item = json('schemas/event.schema.json').properties.events.items;
  assert.ok(!item.required.includes('footprint'));
  const fp = item.properties.footprint;
  assert.deepEqual(fp.properties.type.enum, ['Polygon']);
  assert.equal(fp.properties.coordinates.maxItems, 1);
  assert.equal(fp.properties.coordinates.items.minItems, 4);
  assert.equal(fp.additionalProperties, false);
});
