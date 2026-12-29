// Tillbaka stänger översta ytan (#5074): historikposten följer de öppna ytorna (js/controllers/back.js). Syntetiska ytor, ingen webbläsare.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createSurfaces } from '../js/surfaces.js';
import { createBack } from '../js/controllers/back.js';

function setup(t) {
  const loc = { hash: '#y=1066', href: 'https://example.invalid/#y=1066' };
  const before = Object.getOwnPropertyDescriptor(globalThis, 'location');
  Object.defineProperty(globalThis, 'location', { configurable: true, writable: true, value: loc });
  t.after(() => { if (before) Object.defineProperty(globalThis, 'location', before); else delete globalThis.location; });
  const stack = [{ state: null }]; // historiken: sista posten är den nuvarande
  const hist = {
    get state() { return stack.at(-1).state; },
    pushState(state) { stack.push({ state }); },
    back() { stack.pop(); },
  };
  const surfaces = createSurfaces();
  const open = { a: false, b: false, jakt: false };
  const reg = (id, group) => surfaces.register(id, group, () => { open[id] = false; }, { isOpen: () => open[id], central: true });
  reg('a', 'dialog'); reg('b', 'meny'); reg('jakt', 'uppdrag');
  const back = createBack({ surfaces, history: hist, interval: 0 });
  const opn = id => { open[id] = true; surfaces.opened(id); };
  return { stack, surfaces, open, back, opn, loc, hist };
}

test('en öppnad yta lägger en post och Tillbaka stänger ytan utan att byta vy', t => {
  const { stack, open, back, opn } = setup(t);
  opn('a');
  assert.equal(stack.length, 2);
  assert.equal(back.consume({ state: null }), true); // Tillbaka: posten är borta (webbläsaren tog den), ytan stängs
  assert.equal(open.a, false);
  assert.equal(back.marked, false);
});

test('två öppna ytor: Tillbaka stänger en i taget, den senast öppnade först', t => {
  const { stack, open, back, opn } = setup(t);
  opn('a'); opn('b'); // en meny stänger inte en dialog (CLOSES), så båda är öppna
  assert.equal(stack.length, 2); // en post så länge någon yta är öppen
  stack.pop(); // webbläsarens Tillbaka
  assert.equal(back.consume({ state: null }), true);
  assert.equal(open.b, false, 'den senast öppnade stängs först');
  assert.equal(open.a, true);
  assert.equal(back.marked, true, 'en ny post ligger för nästa Tillbaka');
  assert.equal(stack.length, 2);
});

test('en yta som stängs med krysset tar bort posten, så att nästa Tillbaka går till föregående vy', t => {
  const { stack, surfaces, open, back, opn } = setup(t);
  opn('a');
  open.a = false; surfaces.sync();
  assert.equal(stack.length, 1);
  assert.equal(back.consume({ state: null }), true, 'popstate som vi själva orsakade ignoreras');
  assert.equal(back.consume({ state: null }), false, 'nästa Tillbaka är en vanlig vy-Tillbaka');
});

test('ett uppdrag räknas inte, och en ändrad adress gör att Tillbaka inte stänger ytan', t => {
  const { stack, loc, back, opn } = setup(t);
  opn('jakt');
  assert.equal(stack.length, 1);
  opn('a');
  stack.pop(); loc.hash = '#y=1000'; // vyn byttes: posten ligger inte längre överst
  assert.equal(back.consume({ state: null }), false);
});

test('en yta med backable (Samtidigt i smal skärm) stänger Tillbaka, och en med backable som ger falskt (bred skärm) ger ingen post (#5099)', t => {
  const { stack, surfaces, back } = setup(t);
  let smal = true, oppen = false;
  surfaces.register('panel', 'sidopanel', () => { oppen = false; }, { isOpen: () => oppen, backable: () => smal });
  oppen = true; surfaces.opened('panel');
  assert.equal(stack.length, 2);
  stack.pop();
  assert.equal(back.consume({ state: null }), true);
  assert.equal(oppen, false);
  smal = false; oppen = true; surfaces.opened('panel');
  assert.equal(stack.length, 1); // bred skärm: ingen markering
});

test('ny vy medan en yta är öppen: vyn tar markeringens plats och markeringen läggs ovanpå (#5346)', t => {
  const { stack, open, back, opn, loc, hist } = setup(t);
  hist.replaceState = (state, _, url) => { stack[stack.length - 1] = { state, url }; if (url) loc.hash = url; };
  opn('a');
  assert.equal(back.replace('#y=1200', true), true);
  assert.equal(stack.length, 3); // vyn före, den nya vyn och en ny markering
  assert.equal(back.marked, true);
  stack.pop();
  assert.equal(back.consume({ state: null }), true, 'Tillbaka stänger ytan också efter vybytet');
  assert.equal(open.a, false);
});

test('en justerad vy behåller markeringen med den nya adressen, och utan markering gör replace ingenting (#5346)', t => {
  const { stack, open, back, opn, loc, hist } = setup(t);
  hist.replaceState = (state, _, url) => { stack[stack.length - 1] = { state, url }; if (url) loc.hash = url; };
  assert.equal(back.replace('#y=1066&c=1', false), false);
  opn('a');
  assert.equal(back.replace('#y=1066&c=2', false), true);
  stack.pop();
  assert.equal(back.consume({ state: null }), true);
  assert.equal(open.a, false);
});
