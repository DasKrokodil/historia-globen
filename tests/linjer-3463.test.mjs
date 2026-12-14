// Linjer och händelser (#3463, del av #3460): en handelslinje ritas aldrig före sin start (tidsfönstret framåt gäller händelser, inte
// linjer), en linje hittas via händelsen den hör till (route.event), linjens mitt ligger halvvägs längs vägen, och ett klick väljer den
// närmaste linjen. Webbläsarkontrollen "händelse och linje länkar till varandra (#3463)" i tests/webblasare.mjs provar knappen, namnet
// och kortets plats i en riktig sida.
// node --test tests/linjer-3463.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { register } from 'node:module';

// Linjelagret importerar moduler som hämtar three.js från en adress; här byts den mot en tom modul (ingenting ritas)
register('data:text/javascript,' + encodeURIComponent(`
  export async function resolve(specifier, context, next) {
    if (specifier.startsWith('https://')) return { url: 'data:text/javascript,export default {}', shortCircuit: true };
    return next(specifier, context);
  }
`));
const { LinesLayer } = await import('../js/layers/lines.js');

const read = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const route = (id, kind, legs, extra = {}) => ({ id, kind, category: 'vetenskap', review: 'source-checked', title: { sv: id }, legs, ...extra });
const leg = (from, to, path) => ({ from, to, path });
const trade = route('handel', 'trade', [leg(1900, 1910, [[0, 0], [20, 0]])], { event: 'handelsen' });
const voyage = route('resa', 'voyage', [leg(1900, 1910, [[0, 0], [20, 0]])]);
const shown = (layer, year, opts = {}) => { layer.update({ year, window: 83, windowBefore: 83, ...opts }); return layer.active.map(a => a.route.id); };

test('en handelslinje ritas inte före sin start, hur långt tidsfönstret framåt än är', () => {
  const layer = new LinesLayer([trade]);
  assert.deepEqual(shown(layer, 1830, { windowAfter: 83 }), [], '70 år före starten');
  assert.deepEqual(shown(layer, 1899, { windowAfter: 83 }), [], 'året före starten');
  assert.deepEqual(shown(layer, 1900, { windowAfter: 83 }), ['handel'], 'startåret');
  assert.deepEqual(shown(layer, 1905), ['handel'], 'medan den pågår');
});

test('en handelslinje ligger kvar lika länge som händelserna efter sitt slut, och en resa ritas inte heller före sin start', () => {
  const layer = new LinesLayer([trade]);
  assert.deepEqual(shown(layer, 1993), ['handel'], 'inom fönstret efter slutet');
  assert.deepEqual(shown(layer, 1994), [], 'efter fönstret');
  const both = new LinesLayer([trade, voyage]);
  assert.deepEqual(shown(both, 1850), [], 'ingen av dem före starten');
  assert.deepEqual(shown(both, 1905).sort(), ['handel', 'resa']);
});

test('linjerna som hör till en händelse hittas via route.event, och bara de som syns enligt granskningsstatus', () => {
  const draft = route('utkast', 'trade', [leg(1900, 1910, [[0, 0], [5, 0]])], { event: 'handelsen', review: 'draft' });
  const layer = new LinesLayer([trade, voyage, draft]);
  assert.deepEqual(layer.routesFor('handelsen').map(r => r.id), ['handel']);
  assert.deepEqual(layer.routesFor('finns-inte'), []);
  layer.update({ year: 1905, window: 0 });
  assert.equal(layer.isActive(trade), true);
  layer.update({ year: 1700, window: 0 });
  assert.equal(layer.isActive(trade), false);
});

test('linjens mitt ligger halvvägs längs den del som ritas, över alla etapper, och en linje som inte ritas har ingen mitt', () => {
  const two = route('tva', 'trade', [leg(1900, 1905, [[0, 0], [10, 0]]), leg(1906, 1910, [[10, 0], [30, 0]])]);
  const layer = new LinesLayer([trade, two]);
  assert.equal(layer.midOf(trade), null, 'innan första update ritas inget');
  layer.update({ year: 1908, window: 83 });
  const mid = layer.midOf(trade);
  assert.ok(Math.abs(mid.at[0] - 10) < 0.01 && Math.abs(mid.at[1]) < 0.01, `mitt ${mid.at}`);
  const m2 = layer.midOf(two); // sammanlagt 30 grader: mitten vid 15, på den andra etappen
  assert.ok(Math.abs(m2.at[0] - 15) < 0.01, `mitt ${m2.at}`);
  assert.equal(m2.leg, two.legs[1]);
  layer.update({ year: 1700, window: 0 });
  assert.equal(layer.midOf(trade), null, 'ritas inte: ingen mitt');
  assert.equal(layer.midOf({ id: 'okänd' }), null);
});

test('en resa som pågår får sin mitt på den del som har ritats', () => {
  const v = route('lang-resa', 'voyage', [leg(1900, 1910, [[0, 0], [40, 0]])]);
  const layer = new LinesLayer([v]);
  layer.update({ year: 1905, window: 0, fine: true }); // halva etappen
  const mid = layer.midOf(v);
  assert.ok(mid.at[0] > 8 && mid.at[0] < 12, `halva vägen ritad: mitten ligger vid cirka 10, inte 20 (${mid.at})`);
  layer.update({ year: 1910.5, window: 83, fine: true });
  assert.ok(Math.abs(layer.midOf(v).at[0] - 20) < 0.5, 'hela vägen ritad: mitten vid 20');
});

test('ett klick väljer den närmaste linjen inom träffytan, och ingen utanför den', () => {
  const near = route('nara', 'trade', [leg(1900, 1910, [[-20, 0], [20, 0]])]);
  const far = route('lang', 'trade', [leg(1900, 1910, [[-20, 1.2], [20, 1.2]])]);
  const layer = new LinesLayer([far, near]);
  layer.update({ year: 1905, window: 0 });
  assert.equal(layer.hitTest(0, 0.3, 2).route.id, 'nara', 'båda ligger inom träffytan: den närmaste vinner');
  assert.equal(layer.hitTest(0, 0.9, 2).route.id, 'lang');
  assert.equal(layer.hitTest(0, 5, 2), null, 'utanför träffytan');
  assert.equal(layer.hitTest(0, 0.3, 0.2), null, 'en smalare träffyta (inzoomad karta) träffar inte');
});

test('de nya texterna finns på alla fem språken och har samma platshållare', () => {
  for (const key of ['detail.showRoute', 'detail.showRouteLabel']) {
    const texts = ['sv', 'en', 'de', 'es', 'fr'].map(l => read(`data/ui/${l}.json`)[key]);
    assert.ok(texts.every(x => typeof x === 'string' && x.length), key);
  }
  for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(read(`data/ui/${l}.json`)['detail.showRouteLabel'].includes('{title}'), l);
});
