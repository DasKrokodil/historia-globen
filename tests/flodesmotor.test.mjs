// Flödesmotorn (#399, beslut 2026-12-11): antalet prickar kommer ur datan (etappens flow och vägens flowUnit), flödet är av tills det
// slås på, registret ritar bara lager som anmäler drawFlow, och provdatan ligger utanför data/ och är märkt. Webbläsarkontrollen
// "flödesprovet (#399)" i tests/webblasare.mjs provar ritningen på klotet och i Platt vy, paus och minskad rörelse.
// node --test tests/flodesmotor.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { register } from 'node:module';
import { LayerRegistry, FADE } from '../js/layers/registry.js';
import { flowProvOn, createFlow, FLOW_PROV_URL } from '../js/controllers/flow.js';

// Linjelagret importerar moduler som hämtar three.js från en adress; här byts den mot en tom modul (ingenting ritas)
register('data:text/javascript,' + encodeURIComponent(`
  export async function resolve(specifier, context, next) {
    if (specifier.startsWith('https://')) return { url: 'data:text/javascript,export default {}', shortCircuit: true };
    return next(specifier, context);
  }
`));
const { LinesLayer } = await import('../js/layers/lines.js');

const read = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));

// Syntetiska värden, bara för provet: en handelsväg med två perioder, den andra med ett spann
const route = (flow, flowUnit = 1000) => ({
  id: 'prov-vag', kind: 'trade', category: 'ekonomi', review: 'source-checked', title: { sv: 'Prov' }, flowUnit,
  legs: [{ from: 1700, to: 1800, path: [[0, 0], [-40, 10]], flow }],
});
const PERIODS = [{ from: 1700, to: 1750, people: 500000 }, { from: 1751, to: 1800, people: [200000, 400000] }];

/** En ritsyta som räknar anropen och sparar rektanglarnas mitt. */
function fakeCtx() {
  const rects = [];
  return {
    rects, fills: 0, globalAlpha: 1, fillStyle: '',
    save() {}, restore() {}, beginPath() {},
    moveTo() {}, arc(x, y) { rects.push([x, y]); },
    fill() { this.fills++; },
  };
}

test('flödet är av tills det slås på', () => {
  const l = new LinesLayer([route(PERIODS)]);
  l.update({ year: 1720 });
  assert.equal(l.flowCount(), 0);
  assert.deepEqual(l.flowLegend(), {});
  assert.equal(l.drawFlow(fakeCtx(), 1024, 512, 0), 0);
});

test('antalet prickar är periodens människor delat med flowUnit, och spannets lägsta värde', () => {
  const l = new LinesLayer([route(PERIODS)]);
  l.flowOn = true;
  l.update({ year: 1720 });
  assert.equal(l.flowCount(), 500);
  assert.deepEqual(l.flowLegend(), { flow: { units: [1000], prov: false } });
  l.update({ year: 1760 });
  assert.equal(l.flowCount(), 200, 'ett spann ger det lägsta värdet, aldrig mer än källorna säger säkert');
  l.update({ year: 1650 });
  assert.equal(l.flowCount(), 0, 'vägen syns inte före etappen');
  l.enabled = false;
  l.update({ year: 1720 });
  assert.equal(l.flowCount(), 0, 'avslaget lager har inget flöde');
});

test('utan flowUnit eller utan flow blir det inga prickar', () => {
  for (const r of [route(PERIODS, null), route(undefined)]) {
    const l = new LinesLayer([r]);
    l.flowOn = true;
    l.update({ year: 1720 });
    assert.equal(l.flowCount(), 0);
  }
});

test('drawFlow ritar varje prick två gånger (kant och prick) i två fill, och rör prickarna bara när klockan går', () => {
  const l = new LinesLayer([route(PERIODS)]);
  l.flowOn = true;
  l.update({ year: 1720 });
  const a = fakeCtx(), b = fakeCtx(), c = fakeCtx();
  assert.equal(l.drawFlow(a, 1024, 512, 0), 500);
  assert.equal(a.rects.length, 1000);
  assert.equal(a.fills, 2);
  l.drawFlow(b, 1024, 512, 0);
  assert.deepEqual(a.rects, b.rects, 'samma klocka, samma platser');
  l.drawFlow(c, 1024, 512, 1.5);
  assert.notDeepEqual(a.rects, c.rects, 'klockan flyttar prickarna');
  for (const [x, y] of a.rects) {
    assert.ok(x > -10 && x < 1034 && y > -10 && y < 522, `pricken ${x},${y} ligger på bilden`);
  }
  // Etappen går från 0° till 40° väst: prickarna ligger mellan longitud -40 och 0 (plus spridningen åt sidan)
  for (const [x] of a.rects) assert.ok(x > 395 && x < 516, `pricken x=${x} ligger längs etappen`);
});

test('provdatan läggs ovanpå vägarna utan att ändra dem, med etappens index som nyckel', () => {
  const r = route(undefined, null);
  const l = new LinesLayer([r]);
  l.flowOn = true;
  l.setFlowOverlay({ provdata: true, perParticle: 500, routes: { 'prov-vag': { 0: [{ from: 1700, to: 1800, people: 100000 }] } } });
  l.update({ year: 1720 });
  assert.equal(l.flowCount(), 200);
  assert.deepEqual(l.flowLegend(), { flow: { units: [500], prov: true } });
  assert.equal(r.legs[0].flow, undefined, 'vägens data är orörd');
});

test('registret ritar bara lager med drawFlow och flowing, i z-ordning, och dämpar ett dämpat lager', () => {
  const reg = new LayerRegistry();
  const calls = [];
  reg.add({ id: 'utan', z: 1, drawOverlay() {} });
  reg.add({ id: 'b', z: 20, flowing: () => true, drawFlow: (ctx, W, H, t) => { calls.push(['b', ctx.globalAlpha, t]); return 3; } });
  reg.add({ id: 'a', z: 10, flowing: () => true, drawFlow: (ctx) => { calls.push(['a', ctx.globalAlpha]); return 2; } });
  reg.add({ id: 'stilla', z: 5, flowing: () => false, drawFlow: () => { calls.push(['stilla']); return 9; } });
  assert.equal(reg.flowing(), true);
  const ctx = { globalAlpha: 1, save() { this._a = this.globalAlpha; }, restore() { this.globalAlpha = this._a; } };
  const n = reg.drawFlow(ctx, 1024, 512, { faded: new Set(['b']) }, 2.5);
  assert.equal(n, 5);
  assert.deepEqual(calls, [['a', 1], ['b', FADE, 2.5]]);
  const tom = new LayerRegistry();
  tom.add({ id: 'x', drawOverlay() {} });
  assert.equal(tom.flowing(), false);
  assert.equal(tom.animating(), false, 'flödet gör inte att lagerbilden ritas om varje bildruta');
});

test('provläget slås bara på med ?flodesprov=1, och utan det skapas ingenting', () => {
  assert.equal(flowProvOn('?flodesprov=1'), true);
  assert.equal(flowProvOn(''), false);
  assert.equal(flowProvOn('?flodesprov=0'), false);
  assert.equal(flowProvOn('?flow=1000'), false);
  const app = new Proxy({}, { get: () => { throw new Error('createFlow rörde appen utan provparametern'); } });
  assert.equal(createFlow(app, { search: '' }), null);
});

test('provdatan ligger utanför data/ i källträdet, är märkt som provdata och pekar på slavhandelns etapper', () => {
  // Appen läser data/prov/flodesprov.json, som bara dev-bygget får (scripts/flodesprov.py, #3868); i repot ligger källan i tests/fixtures/
  assert.equal(FLOW_PROV_URL, 'data/prov/flodesprov.json');
  assert.ok(!existsSync(new URL('../data/prov', import.meta.url)), 'data/prov/ får inte finnas i repot: provdatan ligger bara i tests/fixtures/');
  const prov = read('tests/fixtures/flodesprov.json');
  assert.equal(prov.provdata, true);
  assert.match(prov.note, /PROVDATA/);
  assert.ok(prov.perParticle > 0);
  const routes = new Map(read('data/routes/slavhandeln.json').routes.map(r => [r.id, r]));
  for (const [id, legs] of Object.entries(prov.routes)) {
    assert.ok(routes.has(id), `vägen ${id} finns`);
    for (const i of Object.keys(legs)) assert.ok(routes.get(id).legs[Number(i)], `${id} har etappen ${i}`);
  }
});

test('flöde i data/routes/ har källor för varje period och en flowUnit (inga siffror utan källa)', () => {
  const sources = new Set(read('data/sources.json').sources?.map(s => s.id) ?? read('data/sources.json').map(s => s.id));
  for (const f of readdirSync(new URL('../data/routes/', import.meta.url)).filter(n => n.endsWith('.json') && n !== 'index.json')) {
    for (const r of read(`data/routes/${f}`).routes) {
      const flows = r.legs.filter(l => l.flow);
      if (!flows.length) continue;
      assert.ok(r.flowUnit > 0, `${r.id}: flow kräver flowUnit`);
      for (const l of flows) for (const p of l.flow) {
        assert.ok(Number.isFinite(p.from) && Number.isFinite(p.to) && p.from <= p.to, `${r.id}: perioden har from och to`);
        const okPeople = Number.isInteger(p.people) ? p.people >= 0
          : Array.isArray(p.people) && p.people.length === 2 && p.people.every(n => Number.isInteger(n) && n >= 0) && p.people[0] <= p.people[1];
        assert.ok(okPeople, `${r.id}: people är ett heltal eller ett spann [lägst, högst]`);
        assert.ok(p.sources?.length, `${r.id}: varje period i flow har källor`);
        for (const s of p.sources) assert.ok(sources.has(s), `${r.id}: källan ${s} finns i sources.json`);
      }
    }
  }
});

test('slavhandelns flöde i datan: Beninbukten–Karibien håller ihop med källans summa och ger rätt antal prickar (#399)', () => {
  const r = read('data/routes/slavhandeln.json').routes.find(x => x.id === 'slavhandel-triangeln');
  const leg = r.legs.find(l => l.flow);
  assert.ok(leg, 'etappen Ouidah–Kingston har flow');
  assert.equal(r.legs.filter(l => l.flow).length, 1, 'bara den etapp som källans väg 5-2 motsvarar har flow');
  assert.deepEqual(leg.path[0], [2.1, 6.25], 'riktningen: etappen börjar i Ouidah (Beninbukten) och slutar i Kingston, som väg 5-2 (embarkation → ankomst)');
  assert.deepEqual(leg.path.at(-1), [-76.8, 17.92]);
  // Manning och Liu (2020), tabell 5: väg 5-2 har 921 134 embarkerade 1650–1869; spannet [kom fram, embarkerade] ska rymma den
  const lo = leg.flow.reduce((n, p) => n + p.people[0], 0);
  const hi = leg.flow.reduce((n, p) => n + p.people[1], 0);
  assert.ok(lo <= 921134 && 921134 <= hi, `summan ${lo}–${hi} rymmer tabell 5 (921 134)`);
  for (const p of leg.flow) assert.ok(p.people[0] <= p.people[1] && p.to - p.from === 9, 'ett årtionde per period, lägst före högst');
  const l = new LinesLayer([r]);
  l.flowOn = true;
  l.update({ year: 1725 });
  assert.equal(l.flowCount(), 99, 'år 1725: spannets lägsta värde 99 000 delat med 1 000');
  assert.deepEqual(l.flowLegend(), { flow: { units: [1000], prov: false, sources: ['manning-liu-2020-jwsr', 'manning-liu-slavvag-dataverse'] } });
  l.update({ year: 1600 });
  assert.equal(l.flowCount(), 0, 'före 1650 finns ingen källa och därmed inga prickar');
});

test('fem regionpar använder hela årtionden till 1849 utan att dubbelräkna Brasilien (#3749)', () => {
  const routes = read('data/routes/slavhandeln.json').routes;
  const brazil = routes.find(r => r.id === 'slavhandel-angola-brasilien');
  const regions = routes.find(r => r.id === 'slavhandel-regionpar');
  assert.equal(brazil.legs[1].flow, undefined);
  assert.equal(regions.legs.length, 4);
  // Data8, summor av anlända och ombordförda avrundade till personer, kolumner F–BM.
  const luanda = [13.23, -8.8], brazilEnd = [-38.6, -13.05], caribbean = [-76.8, 17.92];
  const expected = [
    [luanda, brazilEnd, 2431464, 2676171],
    [[8.358, 3.933], caribbean, 1034856, 1263195],
    [luanda, caribbean, 1063086, 1199571],
    [[2.1, 6.25], brazilEnd, 999938, 1066015],
    [[-1.249986, 5.110372], caribbean, 794317, 916352],
  ];
  for (const [i, leg] of [brazil.legs[0], ...regions.legs].entries()) {
    const [start, end, arrived, embarked] = expected[i];
    assert.deepEqual(leg.path[0], start);
    assert.deepEqual(leg.path.at(-1), end);
    let lo = 0, hi = 0, prev = 1649;
    for (const p of leg.flow) {
      assert.ok(p.from > prev && p.from % 10 === 0 && p.to === p.from + 9 && p.to <= 1849);
      prev = p.to;
      lo += p.people[0];
      hi += p.people[1];
    }
    assert.ok(lo <= arrived && arrived - lo < 1000 * leg.flow.length);
    assert.ok(hi >= embarked && hi - embarked < 1000 * leg.flow.length);
  }
  const layer = new LinesLayer([regions]);
  layer.update({ year: 1750 });
  assert.equal(layer.flowCount(), 0);
  layer.flowOn = true;
  layer.setFlowOverlay(read('tests/fixtures/flodesprov.json'));
  layer.update({ year: 1750 });
  assert.equal(layer.flowCount(), 0, 'inga källvärden bland provdata');
  layer.setFlowOverlay(null);
  layer.update({ year: 1750 });
  assert.ok(layer.flowCount() > 0);
});
