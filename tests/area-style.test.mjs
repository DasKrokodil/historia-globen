// Områden över datumlinjen (#1097, #1227): traceRing, hasSeam och strokeEdge i js/layers/area-style.js. Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { traceRing, tracePath, hasSeam, strokeEdge, covers, areaFirst, areaPattern, splitSmallParts, partAreaKm2, SMALL_PART_KM2 } from '../js/layers/area-style.js';

const W = 2048, H = 1024;
const X = lon => (lon + 180) / 360 * W, Y = lat => (90 - lat) / 180 * H;
// En låtsasduk som sparar banans delar (en del per moveTo)
const recorder = () => {
  const parts = [];
  return { parts, moveTo: (x, y) => parts.push([[x, y]]), lineTo: (x, y) => parts.at(-1).push([x, y]), closePath() {} };
};
const longestStep = part => Math.max(...part.slice(1).map(([x], i) => Math.abs(x - part[i][0])));

test('en ring som inte korsar datumlinjen läggs en gång, oförändrad', () => {
  const ctx = recorder();
  traceRing(ctx, [[10, 50], [30, 50], [30, 60], [10, 60], [10, 50]], X, Y);
  assert.equal(ctx.parts.length, 1);
  assert.deepEqual(ctx.parts[0].map(([x]) => Math.round(x)), [10, 30, 30, 10, 10].map(l => Math.round(X(l))));
});

test('en ring som korsar 180° går den korta vägen och läggs vid båda kanterna', () => {
  const ctx = recorder();
  traceRing(ctx, [[160, 50], [-170, 50], [-170, 62], [160, 62], [160, 50]], X, Y);
  assert.equal(ctx.parts.length, 2, 'en del vid östra och en vid västra kanten');
  for (const part of ctx.parts) assert.ok(longestStep(part) < W / 2, `ett streck går tvärs över kartan (${longestStep(part)} px)`);
  const xs = ctx.parts.flat().map(([x]) => x);
  assert.ok(xs.some(x => x > W - 120 && x <= W), 'ingen del vid östra kanten (160–180°)');
  assert.ok(xs.some(x => x >= 0 && x < 120), 'ingen del vid västra kanten (−180 till −170°)');
});

test('en ring som börjar väster om 180° vecklas ut åt andra hållet', () => {
  const ctx = recorder();
  traceRing(ctx, [[-175, 60], [175, 60], [175, 65], [-175, 65], [-175, 60]], X, Y);
  assert.equal(ctx.parts.length, 2);
  for (const part of ctx.parts) assert.ok(longestStep(part) < W / 2);
});

// Sömmen (#1227): data som delats vid ±180° (#1268) har segment där båda ändpunkterna ligger på kanten. Fyllningen behöver dem,
// strokningen ska hoppa över dem. En låtsasduk sparar linjerna: moveTo börjar en ny linje, lineTo fortsätter den.
const lines = parts => parts.map(part => part.length);
const east = [[160, 50], [180, 50], [180, 62], [160, 62], [160, 50]]; // sömmen är 180,50 → 180,62
const west = [[-180, 50], [-170, 50], [-170, 62], [-180, 62], [-180, 50]]; // sömmen är −180,62 → −180,50
const geometry = { type: 'MultiPolygon', coordinates: [[east], [west]] };

test('hasSeam: bara geometrier med ett segment mellan två punkter på ±180', () => {
  assert.equal(hasSeam(geometry), true);
  assert.equal(hasSeam({ type: 'Polygon', coordinates: [east] }), true);
  assert.equal(hasSeam({ type: 'Polygon', coordinates: [[[10, 50], [30, 50], [30, 60], [10, 50]]] }), false);
  assert.equal(hasSeam({ type: 'Polygon', coordinates: [[[160, 50], [180, 55], [160, 62], [160, 50]]] }), false, 'en enda punkt på 180 är ingen söm');
});

test('en ring med söm läggs som öppna linjer utan sömmen när skipSeams är sant', () => {
  const ctx = recorder();
  traceRing(ctx, east, X, Y, true);
  assert.equal(ctx.parts.length, 2, 'en sammanhängande linje och den ensamma slutpunkten där sömmen tar vid');
  const steps = ctx.parts.reduce((n, p) => n + p.length - 1, 0);
  assert.equal(steps, 3, 'sömmen (180,50 → 180,62) är borta, de andra tre kanterna finns kvar');
  const pts = ctx.parts.flat().map(([x, y]) => `${Math.round(x)},${Math.round(y)}`);
  assert.ok(pts.includes(`${Math.round(X(180))},${Math.round(Y(50))}`) && pts.includes(`${Math.round(X(180))},${Math.round(Y(62))}`), 'sömmens ändpunkter finns kvar som ändar på linjerna');
  let longest = 0;
  for (const part of ctx.parts) for (let i = 1; i < part.length; i++) longest = Math.max(longest, Math.hypot(part[i][0] - part[i - 1][0], part[i][1] - part[i - 1][1]));
  assert.ok(longest < W / 4, 'ingen linje går tvärs över kartan');
});

test('skipSeams ändrar inte fyllningen och inte en ring utan söm', () => {
  const plain = recorder(), skip = recorder(), ring = [[10, 50], [30, 50], [30, 60], [10, 60], [10, 50]];
  traceRing(plain, ring, X, Y);
  traceRing(skip, ring, X, Y, true);
  assert.deepEqual(skip.parts, plain.parts, 'utan söm lägger skipSeams ringen som förut');
  const fill = recorder(); // fyllningens bana (tracePath utan skipSeams) har sömmen med: ringen är sluten
  fill.beginPath = () => {};
  tracePath(fill, { type: 'Polygon', coordinates: [east] }, X, Y);
  assert.deepEqual(lines(fill.parts), [5], 'en sluten ring med alla fem punkterna');
});

test('en söm mitt i ringen: linjen börjar efter sömmen så att den inte klipps vid ringens början', () => {
  const ctx = recorder();
  const ring = [[170, 50], [175, 55], [180, 60], [180, 52], [175, 48], [170, 50]]; // sömmen är 180,60 → 180,52
  traceRing(ctx, ring, X, Y, true);
  assert.equal(ctx.parts.length, 2, 'en lång linje och den ensamma slutpunkten efter sömmen');
  assert.equal(ctx.parts[0].length, 5, 'från 180,52 runt hela ringen till 180,60: fem punkter');
  const first = ctx.parts[0][0], last = ctx.parts[0].at(-1);
  assert.equal(Math.round(first[0]), Math.round(X(180)));
  assert.equal(Math.round(first[1]), Math.round(Y(52)));
  assert.equal(Math.round(last[1]), Math.round(Y(60)));
});

test('strokeEdge: en geometri utan söm strokas ur banan som är lagd, med söm ur en egen bana utan sömmen', () => {
  const calls = [];
  const paths = [];
  globalThis.Path2D = class { constructor() { this.parts = recorder(); this.moveTo = this.parts.moveTo; this.lineTo = this.parts.lineTo; this.closePath = () => {}; paths.push(this); } };
  try {
    const ctx = { stroke: (...a) => calls.push(a) };
    strokeEdge(ctx, { type: 'Polygon', coordinates: [[[10, 50], [30, 50], [30, 60], [10, 50]]] }, X, Y);
    assert.deepEqual(calls, [[]], 'utan söm: ctx.stroke() ur den lagda banan, ingen ny bana');
    assert.equal(paths.length, 0);
    strokeEdge(ctx, geometry, X, Y);
    assert.equal(calls.length, 2);
    assert.equal(calls[1][0], paths[0], 'med söm: strokar den nya banan');
    assert.equal(paths[0].parts.parts.reduce((n, p) => n + p.length - 1, 0), 6, 'sex kanter (tre per del), de två sömmarna är borta');
  } finally { delete globalThis.Path2D; }
});

// Var en flyttad medalj får stå: på rikets yta, inte bara inom ytterrutan.
const square = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];

test('covers: punkter inne i och utanför en polygon', () => {
  const g = { type: 'Polygon', coordinates: [square(0, 50, 10, 60)] };
  assert.equal(covers(g, 5, 55), true);
  assert.equal(covers(g, 15, 55), false);
  assert.equal(covers(g, 5, 65), false);
});

test('covers: ett hål räknas inte som yta, och ett rike i flera delar gäller överallt (Danmark–Norge: Grönland och Norge, inte havet emellan)', () => {
  const hole = { type: 'Polygon', coordinates: [square(0, 50, 10, 60), square(4, 54, 6, 56)] };
  assert.equal(covers(hole, 5, 55), false, 'inne i hålet');
  assert.equal(covers(hole, 2, 52), true, 'på ytan runt hålet');
  const parts = { type: 'MultiPolygon', coordinates: [[square(-45, 60, -20, 80)], [square(5, 58, 30, 71)]] };
  assert.equal(covers(parts, -30, 70), true, 'Grönland');
  assert.equal(covers(parts, 12, 64), true, 'Norge');
  assert.equal(covers(parts, -3, 64.6), false, 'havet mellan delarna, inom ytterrutan men inte på ytan');
});

test('covers: en polygon över datumlinjen täcker båda sidor av 180°', () => {
  const g = { type: 'Polygon', coordinates: [[[170, 50], [-170, 50], [-170, 60], [170, 60], [170, 50]]] };
  assert.equal(covers(g, 175, 55), true);
  assert.equal(covers(g, -175, 55), true);
  assert.equal(covers(g, 0, 55), false);
  assert.equal(covers(g, 160, 55), false);
});

// Områden som inte är en stat (#1300): ritas först, under rikena, och får ett eget mönster
test('areaFirst lägger områden först och lämnar en lista utan områden orörd (#1300)', () => {
  const kindOf = p => p.areaKind ?? null;
  const riken = [{ polity: { id: 'a' } }, { polity: { id: 'b' } }];
  assert.equal(areaFirst(riken, kindOf), riken, 'utan områden ska samma lista komma tillbaka');
  const blandat = [{ polity: { id: 'a' } }, { polity: { id: 'm', areaKind: 'city-states' } }, { polity: { id: 'b' } }, { polity: { id: 's', areaKind: 'culture' } }];
  assert.deepEqual(areaFirst(blandat, kindOf).map(x => x.polity.id), ['m', 's', 'a', 'b']);
});

test('areaPattern ritar ringar i rutor på minst 18 i grundmåttet och återanvänder mönstret (#1300)', () => {
  const made = [];
  globalThis.OffscreenCanvas = class {
    constructor(w, h) { this.width = w; this.height = h; this.calls = []; made.push(this); }
    getContext() { const c = this; return { set strokeStyle(v) { c.stroke = v; }, set lineWidth(v) { c.lw = v; }, beginPath() {}, arc(x, y, r) { c.calls.push(['arc', x, y, r]); }, stroke() { c.calls.push(['stroke']); }, fill() { c.calls.push(['fill']); } }; }
  };
  const ctx = { createPattern: (c, rep) => ({ c, rep }) };
  try {
    const p1 = areaPattern(ctx, '#aa3311', 1), p2 = areaPattern(ctx, '#aa3311', 1.01);
    assert.equal(p1, p2, 'samma färg och nästan samma skala ger samma mönster');
    assert.equal(made.length, 1);
    assert.ok(made[0].width >= 18, `rutan är ${made[0].width}`);
    assert.ok(made[0].calls.some(c => c[0] === 'stroke') && !made[0].calls.some(c => c[0] === 'fill'), 'ringar (kant), inte fyllda prickar');
    assert.equal(p1.rep, 'repeat');
  } finally { delete globalThis.OffscreenCanvas; }
});

// Små delar som punkter (#2994, beslutet 2026-11-13 punkt 8): delar under cirka 1 000 km² blir punkter, resten yta.
const box = (lon, lat, d) => [[[lon, lat], [lon + d, lat], [lon + d, lat + d], [lon, lat + d], [lon, lat]]];

test('partAreaKm2: en grad vid ekvatorn är cirka 12 400 km², och hål räknas bort', () => {
  assert.ok(Math.abs(partAreaKm2(box(0, 0, 1)) - 12392) < 200);
  const withHole = [...box(0, 0, 1), [[0.25, 0.25], [0.25, 0.75], [0.75, 0.75], [0.75, 0.25], [0.25, 0.25]]];
  assert.ok(Math.abs(partAreaKm2(withHole) - 12392 * 0.75) < 200);
});

test('splitSmallParts delar i yta och punkter vid tröskeln', () => {
  assert.equal(SMALL_PART_KM2, 1000);
  const geom = { type: 'MultiPolygon', coordinates: [box(10, 40, 0.4), box(20, 40, 1), box(30, 40, 0.1)] }; // cirka 1 500, 9 500 och 95 km²
  const { rest, dots } = splitSmallParts(geom);
  assert.equal(rest.coordinates.length, 2, 'delen på 1 500 km² och den på 9 500 km² är ytor');
  assert.equal(dots.length, 1);
  assert.deepEqual(dots[0].map(v => +v.toFixed(2)), [30.05, 40.05]);
  assert.equal(splitSmallParts(geom), splitSmallParts(geom), 'sparas per geometri');
});

test('splitSmallParts: bara små delar ger ingen yta, bara stora inga punkter', () => {
  assert.equal(splitSmallParts({ type: 'Polygon', coordinates: box(0, 0, 0.1) }).rest, null);
  const big = splitSmallParts({ type: 'Polygon', coordinates: box(0, 0, 2) });
  assert.equal(big.dots.length, 0);
  assert.equal(big.rest.coordinates.length, 1);
});
