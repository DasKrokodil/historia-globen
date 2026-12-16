import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyQuestion } from '../js/daily-question.js';
import { isSafelyWrong } from '../js/quiz-rules.js';

const visible = r => r === 'source-checked';
const region = e => e.testRegion;
const date = new Date(2026, 3, 12, 12);
function fixture() {
  const events = [], funfacts = [];
  for (const [i, testRegion] of ['Afrika', 'Asien', 'Oceanien'].entries()) {
    const pair = ['a', 'b'].map(suffix => ({ id: `pair-${i}-${suffix}`, start: 100 + i * 500, end: 100 + i * 500, precision: 9, review: 'source-checked', testRegion }));
    events.push(...pair);
    funfacts.push({ id: `pair-${i}`, events: pair.map(e => e.id), review: 'source-checked' });
  }
  events.push(...['x', 'y'].map((id, i) => ({ id, start: 3000 + i * 500, end: 3000 + i * 500, precision: 9, review: 'source-checked', testRegion: 'Europa' })));
  return { events, funfacts, index: Object.fromEntries(events.map(e => [e.id, e])) };
}
const fingerprint = q => q && [q.funfact.id, q.a.id, q.answer.id, q.options.map(e => e.id)];
const pick = (f, day = date) => dailyQuestion(f.funfacts, f.index, f.events, visible, day, region);

test('samma kalenderdag ger samma fråga, par och svarsföljd vid upprepade besök', () => {
  const f = fixture();
  assert.deepEqual(fingerprint(pick(f)), fingerprint(pick(f, new Date(2026, 3, 12, 23, 59))));
  assert.deepEqual(fingerprint(pick(f)), fingerprint(pick(fixture())));
});

test('filordning, fun factens id-ordning och språk påverkar inte dagsfrågan', () => {
  const f = fixture(), expected = fingerprint(pick(f));
  f.events.reverse(); f.funfacts.reverse();
  for (const ff of f.funfacts) ff.events.reverse();
  for (const e of f.events) e.title = { sv: e.id, fr: `Autre titre ${e.id}` };
  assert.deepEqual(fingerprint(pick(f)), expected);
});

test('ett helt varv omfattar alla världsdelar och nästa dag ger en annan fråga', () => {
  const f = fixture(), questions = Array.from({ length: 3 }, (_, i) => pick(f, new Date(2026, 3, 12 + i)));
  assert.equal(new Set(questions.map(q => q.funfact.id)).size, 3);
  assert.deepEqual(new Set(questions.map(q => region(q.a))), new Set(['Afrika', 'Asien', 'Oceanien']));
});

test('alla svar följer det vanliga quizets regler för säkert felaktiga alternativ', () => {
  const f = fixture();
  for (let i = 0; i < 12; i++) {
    const q = pick(f, new Date(2026, 3, i + 1));
    assert.equal(q.options.length, 3);
    assert.equal(q.options.filter(e => e.id === q.answer.id).length, 1);
    for (const e of q.options.filter(e => e.id !== q.answer.id)) assert(isSafelyWrong(e, q.a, q.answer, q.funfact, visible));
  }
});

test('tomt underlag, utkast och par utan två säkert felaktiga svar blir ingen fråga', () => {
  assert.equal(pick({ funfacts: [], events: [], index: {} }), null);
  const f = fixture();
  for (const ff of f.funfacts) ff.review = 'draft';
  assert.equal(pick(f), null);
  const g = fixture(); g.events = g.events.slice(0, 2); g.index = Object.fromEntries(g.events.map(e => [e.id, e])); g.funfacts = g.funfacts.slice(0, 1);
  assert.equal(pick(g), null);
});

test('urvalet ändrar inte innehåll eller ordning i den gemensamma datan', () => {
  const f = fixture(), before = structuredClone(f);
  pick(f);
  assert.deepEqual(f, before);
});
