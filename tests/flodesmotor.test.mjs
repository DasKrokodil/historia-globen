// Flödesmotorn (#399, beslut 2026-12-11): antalet prickar kommer ur datan (etappens flow och vägens flowUnit), flödet är av i lagret tills
// js/controllers/flow.js slår på det, registret ritar bara lager som anmäler drawFlow, och provdatan ligger utanför data/ och är märkt. Webbläsarkontrollen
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

test('en nedtonad linje har inga prickar', () => {
  const l = new LinesLayer([route(PERIODS)]);
  l.flowOn = true;
  l.emphasis = new Set(['en-annan-vag']);
  l.update({ year: 1720 });
  assert.equal(l.flowCount(), 0);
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

test('prickarna har fasta platser: när antalet ändras ligger de som är kvar där de låg', () => {
  const rita = people => {
    const l = new LinesLayer([route([{ from: 1700, to: 1800, people }])]);
    l.flowOn = true;
    l.update({ year: 1720 });
    const ctx = fakeCtx();
    l.drawFlow(ctx, 1024, 512, 0);
    return ctx.rects;
  };
  const fa = rita(20000), manga = rita(30000);
  assert.deepEqual(manga.slice(0, 20), fa.slice(0, 20));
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

test('provdatan visas bara med ?flodesprov=1; utan den är de källbelagda siffrorna på, och inget skapas förrän ett år har ett flöde', () => {
  assert.equal(flowProvOn('?flodesprov=1'), true);
  assert.equal(flowProvOn(''), false);
  assert.equal(flowProvOn('?flodesprov=0'), false);
  assert.equal(flowProvOn('?flow=1000'), false);
  const gammal = globalThis.matchMedia;
  globalThis.matchMedia = () => ({ matches: false });
  try {
    const routes = new LinesLayer([route(PERIODS)]);
    const skapad = () => { throw new Error('flödesbilden skapades utan flöde'); };
    const app = { registry: { get: () => routes, flowing: () => routes.flowCount() > 0 }, globe: { enableFlow: skapad }, flatMap: { region: null, enableFlow: skapad }, timeline: {}, state: {} };
    const flow = createFlow(app, { search: '' });
    assert.equal(routes.flowOn, true);
    routes.update({ year: 1600 });
    flow.update();
    assert.equal(flow.hidden(), false);
    app.state.compare = { year: 1700 };
    routes.update({ year: 1720 });
    flow.update();
    assert.equal(flow.hidden(), true, 'dolt i jämförelsen av två tider');
  } finally { globalThis.matchMedia = gammal; }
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
  // Artikelns kalkylblad: 2 470 resor 1650–1849 (Data4) gånger ombordförda och anlända per resa (Table 3); 1850–1869 visas inte
  assert.equal(leg.flow.at(-1).to, 1849);
  const lo = leg.flow.reduce((n, p) => n + p.people[0], 0);
  const hi = leg.flow.reduce((n, p) => n + p.people[1], 0);
  assert.ok(lo <= 2470 * 294.03 && 2470 * 359.09 <= hi, `summan ${lo}–${hi} rymmer källans anlända och ombordförda`);
  for (const p of leg.flow) assert.ok(p.people[0] <= p.people[1] && p.to - p.from === 9, 'ett årtionde per period, lägst före högst');
  const l = new LinesLayer([r]);
  l.flowOn = true;
  l.update({ year: 1725 });
  assert.equal(l.flowCount(), 99, 'år 1725: spannets lägsta värde 99 000 delat med 1 000');
  assert.deepEqual(l.flowLegend(), { flow: { units: [1000], prov: false, sources: ['manning-liu-2020-jwsr', 'manning-liu-slavvag-dataverse'] } });
  l.update({ year: 1600 });
  assert.equal(l.flowCount(), 0, 'före 1650 finns ingen källa och därmed inga prickar');
});

test('regionparen: tio etapper, en per källväg, hela årtionden till 1849 och spann som rymmer artikelns summor (#3749, #399)', () => {
  const routes = read('data/routes/slavhandeln.json').routes;
  const brazil = routes.find(r => r.id === 'slavhandel-angola-brasilien');
  const regions = routes.find(r => r.id === 'slavhandel-regionpar');
  assert.equal(brazil.legs[1].flow, undefined, 'Luanda–Rio har inget eget flöde: källan delar inte Brasilien');
  assert.equal(regions.legs.length, 8);
  assert.equal(routes.flatMap(r => r.legs).filter(l => l.flow).length, 10, 'källans tio största vägar, en etapp var');
  const luanda = [13.23, -8.8], salvador = [-38.6, -13.05], rio = [-43.15, -22.95], caribbean = [-76.8, 17.92];
  // Artikelns kalkylblad: antal resor per årtionde (Data4) gånger ombordförda och anlända per resa (Table 3), 1650–1849
  const expected = [
    ['7-4', luanda, salvador, 6305, 423.78, 385.03],
    ['6-2', [8.358, 3.933], caribbean, 4040, 311.90, 255.52],
    ['7-2', luanda, caribbean, 3397, 352.09, 312.03],
    ['5-4', [2.1, 6.25], salvador, 3151, 338.31, 317.34],
    ['4-2', [-1.249986, 5.110372], caribbean, 3561, 257.33, 223.06],
    ['3-2', [-10.8175, 6.31], caribbean, 1633, 241.63, 209.05],
    ['8-4', [40.75, -15.04], rio, 657, 528.81, 445.39],
    ['1-2', [-17.395, 14.665], caribbean, 1559, 193.03, 165.12],
    ['2-2', [-13.25, 8.5], caribbean, 1322, 222.45, 202.35],
  ];
  for (const [i, leg] of [brazil.legs[0], ...regions.legs].entries()) {
    const [namn, start, end, resor, om, an] = expected[i];
    assert.deepEqual(leg.path[0], start, namn);
    assert.deepEqual(leg.path.at(-1), end, namn);
    let lo = 0, hi = 0, prev = 1649;
    for (const p of leg.flow) {
      assert.ok(p.from > prev && p.from % 10 === 0 && p.to === p.from + 9 && p.to <= 1849, namn);
      assert.ok(p.from >= leg.from && p.to <= leg.to, `${namn}: perioden ${p.from} ligger i etappens tid`);
      prev = p.to;
      lo += p.people[0];
      hi += p.people[1];
    }
    assert.ok(lo <= resor * an, `${namn}: prickarna visar aldrig fler än källans anlända (${lo} mot ${Math.round(resor * an)})`);
    assert.ok(hi >= resor * om, `${namn}: spannet rymmer källans ombordförda (${hi} mot ${Math.round(resor * om)})`);
  }
  // Där tidskriftens och Dataverse-bladets versioner skiljer sig rymmer spannet båda, och prickarna följer det lägsta
  assert.deepEqual(regions.legs[0].flow.find(p => p.from === 1840).people, [2000, 22000]);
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
