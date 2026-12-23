// Metern (#1103): talen räknas ur tidslinjens gränser, och exemplen i förstudien stämmer för år 2026.
import test from 'node:test';
import assert from 'node:assert/strict';
import { metreFacts, metrePosition } from '../js/time-metaphor.js';

test('metern för 2026: 102 025 år, 1 020 mm, 102 cm; sista delen 5 025 år, 50 mm, 5 cm', () => {
  const f = metreFacts({ min: -99999, max: 2026, split: -3000 });
  assert.equal(f.years, 102025);
  assert.equal(f.mm, 1020);
  assert.equal(f.cm, 102);
  assert.equal(f.recentYears, 5025);
  assert.equal(f.recentMm, 50);
  assert.equal(f.recentCm, 5);
  assert.equal(f.beforeCm, 97);
  assert.ok(Math.abs(f.recentShare - 0.0493) < 0.001);
});

test('metern följer slutåret: 2027 ger ett år mer', () => {
  assert.equal(metreFacts({ min: -99999, max: 2027, split: -3000 }).years, 102026);
});

test('metern utan argument använder tidslinjens egna gränser', () => {
  const f = metreFacts();
  assert.ok(f.years >= 102025);
  assert.equal(f.cm, Math.round(f.mm / 10));
});

test('en händelses plats på metern: kilskriften (-3299) ligger cirka 97 cm från början och 5 cm från i dag', () => {
  const p = metrePosition(-3299, { min: -99999, max: 2026 });
  assert.equal(p.fromStart, 97);
  assert.equal(p.fromNow, 5);
});

test('metern klipper år utanför tidslinjen till kanterna', () => {
  const p = metrePosition(-200000, { min: -99999, max: 2026 });
  assert.equal(p.fromStart, 0);
  assert.equal(p.fromNow, 102);
});

test('Tidsbilden på lektionsbladen: bara när något steg eller lock.years når före 3000 f.Kr. (#1103, del 4)', async () => {
  const { reachesDeepTime, paperFacts, questionAnswer, longQuestionAnswer } = await import('../js/time-metaphor.js');
  const step = at => ({ at });
  assert.equal(reachesDeepTime({ steps: [step(1939), step(1945)] }), false);
  assert.equal(reachesDeepTime({ steps: [step(-2999), step(100)] }), false, '-2999 är första året i det historiska reglaget, inte djup tid');
  assert.equal(reachesDeepTime({ steps: [step(-3000), step(100)] }), true);
  assert.equal(reachesDeepTime({ steps: [step(1900)], lesson: { lock: { years: [-99999, -9999] } } }), true);
  assert.equal(reachesDeepTime({}), false);
  const f = paperFacts({ steps: [step(-99999), step(-8539)] }, { min: -99999, max: 2026, split: -3000 });
  assert.equal(f.paperMm, 102);
  assert.equal(f.paperRecentMm, 5);
  assert.equal(f.firstCm, 0);
  assert.equal(f.lastCm, 91);
  assert.deepEqual(questionAnswer(), { years: 3000, mm: 30, cm: 3 });
  assert.deepEqual(longQuestionAnswer(), { years: 100000, mm: 1000, m: 1 }, 'följdfrågan: 100 000 år är en meter');
});
