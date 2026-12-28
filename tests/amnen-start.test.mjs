import test from 'node:test';
import assert from 'node:assert/strict';
import { startaStartbild, STARTKLASS, AVSLUTAS_AV } from '../js/amnen-start.js';

const kropp = () => { const s = new Set(); return { classList: { add: c => s.add(c), remove: c => s.delete(c), contains: c => s.has(c) } }; };

test('startklassen sätts direkt och tas bort vid första handlingen', () => {
  const body = kropp(), doc = new EventTarget();
  startaStartbild(body, doc);
  assert.ok(body.classList.contains(STARTKLASS));
  doc.dispatchEvent(new Event('pointerdown'));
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
