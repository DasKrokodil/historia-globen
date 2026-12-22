// Definitionen av "samtidigt" (#1311): regeln i js/samtidighet.js och fun facts i data/funfacts.json.
// Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RELATIONS, gapBetween, spread, together, nearLimit, relation, relationToYear, roundGap, funfactTiming, spanOf, overlapOf, arcLit, gapFigure, rulerLayout } from '../js/samtidighet.js';

const json = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const ev = (id, start, end = start, over = {}) => ({ id, start, end, precision: 9, edtf: String(start), ...over });
const table = [{ until: 0, years: 100 }, { years: 50 }];

test('samtidigt är minst ett gemensamt år, räknat på start och slut', () => {
  assert.equal(gapBetween(ev('a', 1900, 1910), ev('b', 1910, 1920)), 0, 'samma slutår och startår räknas');
  assert.equal(gapBetween(ev('a', 1903), ev('b', 1904)), 1, 'nästa år är inte samtidigt');
  assert.equal(spread([ev('a', 1324), ev('b', 1325), ev('c', 1325, 1521)]), 1, 'alla händelserna räknas');
  assert.ok(together([ev('a', 1096, 2026), ev('b', 1325, 1521)]));
  assert.ok(!together([]));
});

test('nära i tid följer tabellen i datan, efter året där avståndet börjar', () => {
  assert.equal(nearLimit(table, -1752), 100);
  assert.equal(nearLimit(table, 0), 100, '1 f.Kr. är år 0 och räknas före vår tideräkning');
  assert.equal(nearLimit(table, 1), 50);
  assert.equal(relation([ev('a', 1636), ev('b', 1664, 1666)], table), 'near');
  assert.equal(relation([ev('a', 1433), ev('b', 1488)], table), 'apart', '55 år efter vår tideräkning är tidsavstånd');
  assert.equal(relation([ev('a', -1752), ev('b', -1699)], table), 'near', '53 år före vår tideräkning är nära i tid');
  assert.equal(relation([ev('a', -887), ev('b', -775)], table), 'apart');
  assert.equal(relation([ev('a', 1889), ev('b', 1889)], table), 'together');
});

test('ett år och ett fönster, som i jakten', () => {
  assert.equal(relationToYear(ev('a', 1400, 1550), 1500, 25), 'together');
  assert.equal(relationToYear(ev('a', 1520), 1500, 25), 'near');
  assert.equal(relationToYear(ev('a', 1525), 1500, 25), 'near');
  assert.equal(relationToYear(ev('a', 1526), 1500, 25), null);
});

test('avståndet för visning avrundas bara när ett årtal är ungefärligt, och aldrig till noll', () => {
  assert.equal(roundGap(33, false), 33);
  assert.equal(roundGap(73, true), 70);
  assert.equal(roundGap(3, true), 3);
  const byId = { a: ev('a', -550, -478, { edtf: '-0550~/-0478~' }), b: ev('b', -469, -398) };
  assert.deepEqual(funfactTiming({ events: ['a', 'b'], relation: 'near' }, byId), { relation: 'near', years: 9, approx: true });
});

test('riktig data: varje fun fact har en relation som stämmer med händelsernas årtal', () => {
  const doc = json('data/funfacts.json');
  const byId = Object.fromEntries(json('data/events.json').events.map(e => [e.id, e]));
  assert.ok(Array.isArray(doc.near) && doc.near.length, 'tabellen near saknas i data/funfacts.json');
  for (const f of doc.funfacts) {
    assert.ok(RELATIONS.includes(f.relation), `${f.id}: relation saknas eller är okänd (${f.relation})`);
    const events = f.events.map(id => byId[id]);
    assert.ok(events.every(Boolean), `${f.id}: en händelse saknas`);
    const want = relation(events, doc.near);
    assert.equal(f.relation, want, `${f.id}: relation ska vara ${want} (avståndet är ${spread(events)} år)`);
  }
});

test('riktig data: en fun fact som inte är samtidig säger inte "samtidigt" eller "samma år" om alla sina händelser', () => {
  // Ordet får bara stå om ett par i fun facten pågår samma år (till exempel Mohenjo-daro och Caral).
  const doc = json('data/funfacts.json');
  const byId = Object.fromEntries(json('data/events.json').events.map(e => [e.id, e]));
  for (const f of doc.funfacts.filter(f => f.relation !== 'together')) {
    if (!/samtidig|samma år/i.test(f.text.sv)) continue;
    const es = f.events.map(id => byId[id]);
    const somePair = es.some((a, i) => es.some((b, j) => i < j && gapBetween(a, b) === 0));
    assert.ok(somePair, `${f.id}: texten säger "samtidigt" men inga av händelserna pågår samma år`);
  }
});

// Dubbelspåret i Visste du?-kortet (#4222)
test('överlappet är åren där alla händelserna pågår, annars inget', () => {
  assert.deepEqual(overlapOf([ev('a', -2999, -1999), ev('b', -2599)]), { start: -2599, end: -2599 });
  assert.deepEqual(overlapOf([ev('a', 1900, 1920), ev('b', 1910, 1930), ev('c', 1915, 1950)]), { start: 1915, end: 1920 });
  assert.equal(overlapOf([ev('a', 1903), ev('b', 1904)]), null, 'nästa år är inte samtidigt');
  assert.equal(overlapOf([]), null);
  assert.deepEqual(spanOf({ start: 5 }), { start: 5, end: 5 }, 'utan slut är det ett enda år');
});

test('bågen lyser bara när det valda året ligger där båda händelserna pågår', () => {
  const a = ev('a', -2999, -1999), b = ev('b', -2599);
  assert.ok(arcLit(a, b, -2599));
  assert.ok(!arcLit(a, b, -2600), 'året före: bara den ena pågår');
  assert.ok(!arcLit(a, b, -2598), 'året efter: bara den ena pågår');
  assert.ok(arcLit(ev('c', 1900, 1910), ev('d', 1910, 1920), 1910), 'gemensamt slutår och startår räknas');
  assert.ok(!arcLit(ev('c', 1900, 1909), ev('d', 1910, 1920), 1909), 'ingen överlapp: bågen lyser aldrig');
  assert.ok(!arcLit(a, b, NaN));
});

test('den stora siffran: avstånd i år, avrundat med cirka när ett årtal är ungefärligt, ingen siffra för samtidigt', () => {
  const byId = { a: ev('a', 1903), b: ev('b', 1904), c: ev('c', 1700, 1700, { edtf: '1700~', precision: 7 }), d: ev('d', 1963, 1963, { edtf: '1963~', precision: 7 }) };
  assert.deepEqual(gapFigure({ events: ['a', 'b'], relation: 'near' }, byId), { years: 1, approx: false }, 'exakt: "1 år isär", inte cirka');
  assert.deepEqual(gapFigure({ events: ['a', 'c'], relation: 'apart' }, byId), { years: 200, approx: true }, 'ungefärligt: avrundat till tiotal och cirka');
  assert.deepEqual(gapFigure({ events: ['c', 'd'], relation: 'near' }, byId), { years: 260, approx: true });
  assert.deepEqual(gapFigure({ events: ['a', 'b'], relation: 'near' }, { a: ev('a', 1900, 1900, { edtf: '1900~', precision: 8 }), b: byId.b }), { years: 4, approx: true }, 'under 10 år avrundas inte: aldrig "cirka 0 år"');
  assert.equal(gapFigure({ events: ['a', 'b'], relation: 'together' }, byId), null);
  assert.equal(gapFigure({ events: ['a'], relation: 'near' }, byId), null);
  assert.equal(gapFigure({ events: ['a', 'b'] }, byId), null);
});

test('spårets skala går från första start till sista slut och står still när året ändras', () => {
  const evs = [ev('a', 0, 100), ev('b', 50, 60)];
  const L = rulerLayout(evs, 55), L2 = rulerLayout(evs, 90);
  assert.deepEqual(L.bars, L2.bars);
  assert.ok(L.bars[0].left > 0 && L.bars[0].left + L.bars[0].width < 100, 'luft på båda sidor');
  assert.ok(L.bars[1].left > L.bars[0].left && L.bars[1].left + L.bars[1].width < L.bars[0].left + L.bars[0].width);
  assert.ok(Math.abs(L.overlap.left - L.bars[1].left) < 1e-9 && Math.abs(L.overlap.width - L.bars[1].width) < 1e-9, 'överlappet är det kortare bandet');
  assert.ok(L.now > L2.now - 100 && L2.now > L.now, 'tråden följer året');
  assert.equal(rulerLayout(evs, -500).now, 0, 'året utanför skalan hålls vid kanten');
  assert.equal(rulerLayout([ev('a', 1900), ev('b', 1950)], 1925).overlap, null, 'inget överlapp ritas när händelserna inte pågår samtidigt');
  assert.equal(rulerLayout([ev('a', 1900), ev('b', 1900)], 1900).now, 50, 'ett enda år ger inte division med noll');
});

// ---------- Avståndet mellan platserna (#4263) ----------
import { haversineKm, hasExactPoint, distanceFigure } from '../js/samtidighet.js';
const pt = (id, lon, lat, over = {}) => ({ id, start: 0, end: 0, location: { type: 'Point', coordinates: [lon, lat] }, ...over });
const km = (a, b) => distanceFigure({ events: [a.id, b.id] }, { [a.id]: a, [b.id]: b });

test('avståndet räknas med haversine ur gradtal och visas bara för två exakta punkter', () => {
  const a = pt('a', 0, 0), b = pt('b', 10, 0);
  assert.ok(Math.abs(haversineKm(a.location.coordinates, b.location.coordinates) - 1111.95) < 0.1, '10 grader längs ekvatorn med radien 6 371 km');
  assert.equal(haversineKm([179, 0], [-179, 0]) < 223, true, 'datumgränsen klaras');
  assert.deepEqual(km(a, b), { km: 1100 });
  for (const over of [{ locationPrecision: 'region' }, { locationPrecision: 'country' }, { scope: 'wide' }, { scope: 'place' }, { scope: 'global' }, { kind: 'war' }]) {
    assert.equal(hasExactPoint(pt('x', 0, 0, over)), false, JSON.stringify(over));
    assert.equal(km(a, pt('b', 10, 0, over)), null, `område eller krig: ${JSON.stringify(over)}`);
  }
  assert.equal(km(a, { id: 'b', location: { type: 'Polygon', coordinates: [] } }), null, 'område (Polygon)');
  assert.equal(km(a, { id: 'b' }), null, 'saknar plats');
});

test('avståndet kräver exakt två händelser och minst 100 km, och avrundas till hela hundratal', () => {
  const a = pt('a', 0, 0), c = pt('c', 20, 0);
  assert.equal(distanceFigure({ events: ['a'] }, { a }), null);
  assert.equal(distanceFigure({ events: ['a', 'a', 'c'] }, { a, c }), null, 'tre händelser: inget avstånd');
  assert.equal(km(a, pt('n', 0.5, 0)), null, 'cirka 56 km: under 100 km');
  assert.equal(km(a, pt('n', 0.89, 0)), null, 'cirka 99 km: under 100 km');
  assert.equal(km(a, pt('n', 0.9, 0))?.km, 100, 'cirka 100 km är med');
  assert.equal(km(a, pt('n', 0.99, 0))?.km, 100, 'avrundas till hundratal');
  assert.equal(km(a, c).km, 2200, '2 224 km blir 2 200');
});

test('de tre exemplen ur historikerns kommentar, räknade ur datan', () => {
  const byId = {}, all = {};
  const src = json('data/events.json');
  const list = Array.isArray(src) ? src : (src.events ?? []);
  for (const e of list) all[e.id] = e;
  for (const f of json('data/funfacts.json').funfacts ?? json('data/funfacts.json')) byId[f.id] = f;
  const want = { 'mammut-pyramid': 8500, 'konfucius-sokrates': 7900, 'www-berlinmuren': 900 };
  for (const [id, km_] of Object.entries(want)) assert.equal(distanceFigure(byId[id], all)?.km, km_, id);
});
