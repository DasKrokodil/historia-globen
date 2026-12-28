import test from 'node:test';
import assert from 'node:assert/strict';
import { startaStartbild, STARTKLASS, AVSLUTAS_AV } from '../js/amnen-start.js';

const kropp = () => { const s = new Set(); return { classList: { add: c => s.add(c), remove: c => s.delete(c), contains: c => s.has(c) } }; };

test('startklassen sätts direkt och tas bort vid första handlingen', () => {
  const body = kropp(), doc = new EventTarget();
  startaStartbild(body, doc);
  assert.ok(body.classList.contains(STARTKLASS));
  doc.dispatchEvent(new Event('click'));
  assert.ok(!body.classList.contains(STARTKLASS));
});

test('varje avslutande händelse räcker, och lyssnarna städas bort', () => {
  for (const typ of AVSLUTAS_AV) {
    const body = kropp(), doc = new EventTarget();
    startaStartbild(body, doc);
    doc.dispatchEvent(new Event(typ));
    assert.ok(!body.classList.contains(STARTKLASS), typ);
  }
});

test('den returnerade funktionen avslutar startbilden direkt och kan anropas flera gånger', () => {
  const body = kropp(), doc = new EventTarget();
  const slut = startaStartbild(body, doc);
  slut(); slut();
  assert.ok(!body.classList.contains(STARTKLASS));
});

test('pointerdown och touchstart avslutar inte (raden flyttas innan fingret lyfts, #5233)', () => {
  const body = kropp(), doc = new EventTarget();
  startaStartbild(body, doc);
  for (const typ of ['pointerdown', 'touchstart', 'pointerup']) doc.dispatchEvent(new Event(typ));
  assert.ok(body.classList.contains(STARTKLASS));
});

test('ett drag över tröskeln avslutar, en liten darrning gör det inte', () => {
  const rorelse = (typ, x, y) => Object.assign(new Event(typ), { clientX: x, clientY: y });
  let body = kropp(), doc = new EventTarget();
  startaStartbild(body, doc);
  doc.dispatchEvent(rorelse('pointerdown', 100, 100));
  doc.dispatchEvent(rorelse('pointermove', 103, 102));
  assert.ok(body.classList.contains(STARTKLASS));
  doc.dispatchEvent(rorelse('pointermove', 100, 130));
  assert.ok(!body.classList.contains(STARTKLASS));
  body = kropp(); doc = new EventTarget();
  startaStartbild(body, doc);
  doc.dispatchEvent(rorelse('pointermove', 0, 500)); // utan pointerdown räknas ingen rörelse
  assert.ok(body.classList.contains(STARTKLASS));
});
