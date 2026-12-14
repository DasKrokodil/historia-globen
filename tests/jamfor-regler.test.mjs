// Jämför två tider (#3485): de rena reglerna i js/compare-rules.js (andra årtalets reglage, skiljelinjens plats, startparet).
import test from 'node:test';
import assert from 'node:assert/strict';
import { sliderFromYear, yearFromSlider, splitFraction, sliderFromSplit, defaultPair, paintKey, SLIDER_MAX, DEFAULT_STEPS } from '../js/compare-rules.js';
import { Timeline } from '../js/timeline.js';

const scales = Timeline.prototype.scales;

test('reglagets läge och året hör ihop: ett år ger ett läge som ger tillbaka året (på det reglage året hör till)', () => {
  for (const y of [-2999, -1000, 0, 1, 500, 1325, 1913, 1999, 2026]) {
    const v = sliderFromYear(y, scales);
    assert.ok(v >= 0 && v <= SLIDER_MAX, `${y} ger läget ${v}`);
    const back = yearFromSlider(v, y, scales);
    // en tusendel av reglaget är flera år långt bort i tiden, så året kommer tillbaka inom en tusendel
    const sc = scales.find(s => y >= s.from && y <= s.to);
    assert.ok(Math.abs(back - y) <= (sc.to - sc.from) / SLIDER_MAX * 3, `${y} → ${v} → ${back}`);
  }
  assert.ok(sliderFromYear(1000, scales) < sliderFromYear(1900, scales), 'senare år ligger längre åt höger');
});

test('ett drag byter aldrig reglage och hålls inom reglagets kanter', () => {
  const sc = scales.find(s => 1913 >= s.from && 1913 <= s.to);
  assert.equal(yearFromSlider(0, 1913, scales), sc.from);
  assert.equal(yearFromSlider(SLIDER_MAX, 1913, scales), sc.to);
  assert.equal(yearFromSlider(-50, 1913, scales), sc.from, 'under 0 klipps');
  assert.equal(yearFromSlider(5000, 1913, scales), sc.to, 'över max klipps');
  // ur förhistorien (första reglaget) hamnar inget drag i det historiska reglaget
  const pre = scales.find(s => -20000 >= s.from && -20000 <= s.to);
  for (const v of [0, 400, 1000]) { const y = yearFromSlider(v, -20000, scales); assert.ok(y >= pre.from && y <= pre.to, `${v} → ${y}`); }
});

test('skiljelinjen följer knoppens mitt, inte hela reglagets bredd', () => {
  const W = 1000, T = 44;
  assert.equal(splitFraction(50, 5, 95, W, T), 0.5, 'mitten är mitten');
  assert.equal(splitFraction(5, 5, 95, W, T), 22 / W, 'längst till vänster står knoppens mitt en halv knapp in');
  assert.equal(splitFraction(95, 5, 95, W, T), (W - 22) / W);
  assert.ok(splitFraction(30, 5, 95, W, T) < splitFraction(31, 5, 95, W, T), 'ökar med värdet');
  assert.equal(splitFraction(50, 5, 95, 0, T), 0.5, 'utan bredd (dold) mitten');
  assert.equal(splitFraction(200, 5, 95, W, T), splitFraction(95, 5, 95, W, T), 'klipps vid kanten');
});

test('startparet: tio steg senare, eller huvudtiden tillbaka när det inte ryms', () => {
  const step = (y, n) => y + n;
  assert.deepEqual(defaultPair(1913, step, { max: 2026 }), { main: 1913, second: 1913 + DEFAULT_STEPS });
  assert.deepEqual(defaultPair(2020, step, { max: 2026 }), { main: 2010, second: 2020 });
  assert.deepEqual(defaultPair(2026, step, { max: 2026 }), { main: 2016, second: 2026 });
  // ett steg som inte flyttar året (kanten av tidslinjen) räknas som att det inte ryms
  assert.deepEqual(defaultPair(5, (y, n) => (n > 0 ? y : y + n), { max: 5 }), { main: 5 - DEFAULT_STEPS, second: 5 });
});

test('paintKey: huvudtidens år ingår inte, men allt som syns i den andra bilden gör det', () => {
  const s = { year: 1913, layers: { areas: true, routes: false }, filters: new Set(['krig', 'natur']), tag: null, calm: false, labels: { scale: 1 }, factsGroup: null, highlight: new Set(), selectedId: null };
  const view = { level: 1, pxPerImg: 0.7, keepouts: [{ x: 1 }], markers: [{ y: 2 }] };
  const base = paintKey(1923, s, view, ['sv', 4096]);
  assert.equal(paintKey(1923, { ...s, year: 1500 }, view, ['sv', 4096]), base, 'huvudtidens år');
  assert.equal(paintKey(1923, { ...s, filters: new Set(['natur', 'krig']) }, view, ['sv', 4096]), base, 'ordningen i en mängd');
  assert.equal(paintKey(1923, s, { ...view, keepouts: [], markers: [] }, ['sv', 4096]), base, 'huvudtidens markörer hör inte till den andra bilden');
  for (const [what, key] of [
    ['den andra tiden', paintKey(1924, s, view, ['sv', 4096])],
    ['ett lager', paintKey(1923, { ...s, layers: { areas: true, routes: true } }, view, ['sv', 4096])],
    ['kategorierna', paintKey(1923, { ...s, filters: new Set(['krig']) }, view, ['sv', 4096])],
    ['zoomnivån', paintKey(1923, s, { ...view, level: 2 }, ['sv', 4096])],
    ['namnstorleken', paintKey(1923, { ...s, labels: { scale: 2 } }, view, ['sv', 4096])],
    ['språket', paintKey(1923, s, view, ['en', 4096])],
    ['bildens storlek', paintKey(1923, s, view, ['sv', 2048])],
  ]) assert.notEqual(key, base, `${what} ska ändra nyckeln`);
});

test('sliderFromSplit är det omvända till splitFraction (delad länk, #3550)', () => {
  for (const width of [820, 1024, 1400, 1920]) {
    for (const pct of [3, 10, 30, 50, 70, 97]) {
      const value = sliderFromSplit(pct / 100, 5, 95, width, 44);
      assert.ok(value >= 5 && value <= 95, `${width}/${pct}: ${value}`);
      const back = splitFraction(value, 5, 95, width, 44);
      // reglaget är i hela steg: tillbaka hamnar linjen inom ett steg (en 90-del av den räckvidd knappen går)
      assert.ok(Math.abs(back - pct / 100) < (width - 44) / 90 / width + 0.012, `${width}/${pct}: ${back}`);
    }
  }
  assert.equal(sliderFromSplit(0.5, 5, 95, 1000, 44), 50);
  assert.equal(sliderFromSplit(0, 5, 95, 1000, 44), 5);
  assert.equal(sliderFromSplit(1, 5, 95, 1000, 44), 95);
  assert.equal(sliderFromSplit(0.5, 5, 95, 0, 44), 50, 'utan mått: mitten');
});
