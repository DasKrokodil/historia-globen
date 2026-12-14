// Jämför två tider (#3484): områdenas minne ligger per vy (AreaViews), så att huvudtiden och den andra tiden inte blandas.
// Utan det gav år 1110 mot 1111 sammanlagt 23 områden som tonade ut och in (mätningen 2026-12-12).
import test from 'node:test';
import assert from 'node:assert/strict';
import { AreaTransition, AreaViews, MAX_JUMP_YEARS } from '../js/layers/area-transition.js';

// Ett lager med samma gränssnitt som AreasLayer.update, med riken som byter period vid ett visst år
const polity = id => ({ id });
const PERIODS = Array.from({ length: 23 }, (_, i) => ({ polity: polity(`p${i}`), a: { start: 1000, end: 1110 }, b: { start: 1111, end: 1200 } }));
function fakeLayer() {
  return {
    active: [], transition: new AreaTransition(), calls: [],
    update({ year, smooth = false, prev = this.active }) {
      this.calls.push({ year, smooth });
      this.active = PERIODS.map(p => ({ polity: p.polity, period: year >= p.b.start ? p.b : p.a }));
      this.transition.track(prev, this.active, year, smooth);
      return this.active;
    },
  };
}
const faded = layer => [...layer.transition.fading.values()].length;

test('huvudtid 1110 och andra tid 1111: ingenting tonar ut eller in', () => {
  const layer = fakeLayer(), views = new AreaViews(layer.transition), main = layer.transition;
  for (let i = 0; i < 3; i++) { // flera omritningar i rad, som i appen
    views.update(layer, 'compare', { year: 1111 });
    assert.equal(faded(layer), 0, 'den andra tiden har ingen övergång');
    views.update(layer, undefined, { year: 1110 });
    assert.equal(layer.transition, main, 'huvudtidens övergång gäller efter uppdateringen');
    assert.equal(faded(layer), 0, 'huvudtiden tonar inte ut områden som bara hör till den andra tiden');
    assert.equal(layer.transition.running, false);
  }
  assert.deepEqual(layer.active.map(a => a.period.start), PERIODS.map(() => 1000), 'huvudtiden visar sina egna perioder');
});

test('kontroll: med gemensamt minne blandas åren (23 områden tonar)', () => {
  const layer = fakeLayer();
  let last = 0;
  const naive = year => layer.update({ year, smooth: Math.abs(year - last) <= MAX_JUMP_YEARS }) && (last = year);
  naive(1111); naive(1110);
  assert.equal(faded(layer), 46, 'ut och in för 23 områden: det som AreaViews förhindrar');
});

test('huvudtiden flyttas ett år: övergången är mjuk som förut, och den andra tiden ändrar den inte', () => {
  const layer = fakeLayer(), views = new AreaViews(layer.transition);
  views.update(layer, 'compare', { year: 1500 });
  views.update(layer, undefined, { year: 1105 });
  assert.equal(faded(layer), 0, 'första ritningen: inget att tona mellan');
  views.update(layer, 'compare', { year: 1500 });
  views.update(layer, undefined, { year: 1111 }); // ett kort steg (6 år) över en periodgräns
  assert.equal(layer.calls.at(-1).smooth, true);
  assert.equal(faded(layer), 46, 'ett kort steg tonar som utan jämförelse');
  assert.ok(layer.transition.running);
});

test('långt hopp i huvudtiden visas direkt, och uppspelning är mjuk', () => {
  const layer = fakeLayer(), views = new AreaViews(layer.transition);
  views.update(layer, undefined, { year: 1000 });
  views.update(layer, undefined, { year: 1111 + 2 * MAX_JUMP_YEARS });
  assert.equal(layer.calls.at(-1).smooth, false);
  assert.equal(faded(layer), 0);
  views.update(layer, undefined, { year: 1000, playing: true });
  assert.equal(layer.calls.at(-1).smooth, true);
});

test('den andra tiden är aldrig mjuk, ens vid uppspelning, och minnet är skilt från huvudtidens', () => {
  const layer = fakeLayer(), views = new AreaViews(layer.transition);
  views.update(layer, 'compare', { year: 1105, playing: true });
  views.update(layer, 'compare', { year: 1111, playing: true });
  assert.equal(layer.calls.at(-1).smooth, false);
  assert.notEqual(views.slot('compare').transition, views.slot('main').transition);
  assert.equal(views.slot('main').lastYear, 0, 'huvudtidens minne är orört');
});
