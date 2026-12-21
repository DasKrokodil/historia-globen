// #4223: reglerna för duken (js/duk-rules.js): ögonblicken, tidsremsan och tangenterna.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { moments, firstMoment, stepMoment, ribbonPercents, keyAction, talkOf } from '../js/duk-rules.js';

const tour = {
  lesson: { exitTicket: { sv: 'Avslutande fråga' }, exitAnswer: { text: { sv: 'Svar på avslutande' } } },
  steps: [
    { at: 793, title: { sv: 'A' } },
    { at: 860, question: { sv: 'Fråga B' }, answer: { text: { sv: 'Svar B' } } },
    { at: 1000, question: { sv: 'Fråga C' } },
  ],
};
const sv = x => (x && x.sv) || '';

test('ögonblicken: Berätta per steg, Samtal när steget har en fråga, sist den avslutande frågan', () => {
  assert.deepEqual(moments(tour).map(m => `${m.i}:${m.phase}`), ['0:beratta', '1:beratta', '1:samtal', '2:beratta', '2:samtal', '2:exit']);
});

test('en lektion utan avslutande fråga och utan frågor har bara Berätta', () => {
  assert.deepEqual(moments({ steps: [{ at: 1 }, { at: 2 }] }).map(m => m.phase), ['beratta', 'beratta']);
  assert.deepEqual(moments(null), []);
  assert.deepEqual(moments({ lesson: { exitTicket: { sv: 'x' } }, steps: [] }), []);
});

test('firstMoment och stepMoment stannar vid kanterna', () => {
  const ms = moments(tour);
  assert.equal(firstMoment(ms, 2), 3);
  assert.equal(firstMoment(ms, 99), 0);
  assert.equal(stepMoment(ms, 0, -1), 0);
  assert.equal(stepMoment(ms, ms.length - 1, 1), ms.length - 1);
  assert.equal(stepMoment(ms, 2, 1), 3);
});

test('tidsremsan placerar stegen efter år i lektionens spann', () => {
  assert.deepEqual(ribbonPercents(tour.steps, [793, 1068]).map(Math.round), [0, 24, 75]);
  assert.deepEqual(ribbonPercents(tour.steps).map(Math.round), [0, 32, 100]);
  assert.deepEqual(ribbonPercents([{ at: 5 }, { at: 5 }, { at: 5 }]), [0, 50, 100]);
  assert.deepEqual(ribbonPercents([{ at: 5 }]), [50]);
  assert.ok(ribbonPercents([{ at: 100 }], [200, 300])[0] === 0, 'ett år utanför spannet klipps');
});

test('tangenterna: klickern (PageDown och PageUp), pilar, S och Escape', () => {
  const k = (key, extra = {}) => keyAction({ key, target: { tagName: 'BODY' }, ...extra });
  assert.equal(k('PageDown'), 'next');
  assert.equal(k('PageUp'), 'prev');
  assert.equal(k('ArrowRight'), 'next');
  assert.equal(k('ArrowLeft'), 'prev');
  assert.equal(k('s'), 'answer');
  assert.equal(k('Escape'), 'escape');
  assert.equal(k(' '), null, 'mellanslag trycker på knappen som har fokus');
  assert.equal(k('PageDown', { ctrlKey: true }), null);
  assert.equal(keyAction({ key: 'PageDown', target: { tagName: 'INPUT' } }), null);
  assert.equal(keyAction({ key: 'ArrowRight', target: { tagName: 'DIV', getAttribute: () => 'slider' } }), null);
});

test('Samtal och avslutande fråga hämtas ur turens data', () => {
  const ms = moments(tour);
  assert.deepEqual(talkOf(tour, ms[2], sv), { kind: 'samtal', text: 'Fråga B', answer: 'Svar B' });
  assert.deepEqual(talkOf(tour, ms[4], sv), { kind: 'samtal', text: 'Fråga C', answer: '' });
  assert.deepEqual(talkOf(tour, ms[5], sv), { kind: 'exit', text: 'Avslutande fråga', answer: 'Svar på avslutande' });
  assert.equal(talkOf(tour, ms[0], sv), null);
});

test('riktiga lektioner: varje fråga i varje lektion får ett Samtal-ögonblick', () => {
  const dir = new URL('../data/turer/', import.meta.url);
  let lessons = 0;
  for (const f of fs.readdirSync(dir).filter(n => n.endsWith('.json') && n !== 'index.json')) {
    const d = JSON.parse(fs.readFileSync(new URL(f, dir), 'utf8'));
    if (!d.lesson) continue;
    lessons++;
    const ms = moments(d);
    assert.equal(ms.filter(m => m.phase === 'samtal').length, d.steps.filter(s => s.question).length, f);
    assert.equal(ms.filter(m => m.phase === 'beratta').length, d.steps.length, f);
  }
  assert.ok(lessons >= 10);
});
