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
    replaceState(state) { stack[stack.length - 1] = { state }; },
    back() { stack.pop(); },
    go(n) { stack.splice(stack.length + n); },
    get length() { return stack.length; },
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

function cardSetup(t, state = null) {
  const s = setup(t);
  s.stack[0].state = state;
  s.card = { open: true, kept: 0 };
  s.surfaces.register('kort', 'kort', () => { s.card.open = false; }, { isOpen: () => s.card.open, central: false, card: true });
  s.back = createBack({ surfaces: s.surfaces, history: s.hist, interval: 0, keepView: () => { s.card.kept++; } });
  return s;
}

test('ett öppet kort: Tillbaka stänger kortet och vyn läggs överst igen; inget eget led i historiken (#5346)', t => {
  const { stack, back, card } = cardSetup(t);
  stack.push({ state: null });
  back.sync();
  assert.equal(stack.length, 2, 'kortet lägger ingen post');
  stack.pop();
  assert.equal(back.consume({ state: null }), true);
  assert.equal(card.open, false);
  assert.equal(card.kept, 1);
});

test('Framåt med ett öppet kort är inte Tillbaka (#5346)', t => {
  const { back, card, stack } = cardSetup(t);
  back.sync(); // nummer 1
  assert.equal(back.consume({ state: { nr: 2 } }), false);
  assert.equal(card.open, true);
  assert.equal(stack.length, 1);
});

test('kort på sidans första post: en markering, och en ny adress ovanpå den tar bort den (#5346)', t => {
  const { stack, back, card, loc } = cardSetup(t, { forsta: 1 });
  back.sync();
  assert.equal(stack.length, 2);
  stack.push({ state: null }); loc.hash = '#y=1914'; // location.hash = …
  assert.equal(back.consume({ state: null }), true);
  assert.equal(back.consume({ state: stack.at(-1).state }), false, 'andra popstate läser in den nya adressen');
  assert.equal(stack.length, 2);
  assert.ok(!stack.some(e => e.state?.yta));
  assert.equal(card.open, true);
});

// #5576: webbläsaren behåller högst 50 poster. Vid taket växer history.length inte, och en ny adress togs för Tillbaka: kortet stängdes och
// den gamla vyn skrevs över länken.
test('full historik (50 poster): en ny adress med ett öppet kort läses in, den tas inte för Tillbaka (#5576)', t => {
  const { stack, back, card, loc } = cardSetup(t);
  while (stack.length < 50) stack.unshift({ state: { nr: 0 } });
  back.sync();
  stack.shift(); stack.push({ state: null }); loc.hash = '#y=1914'; // location.hash = … vid taket: den äldsta posten försvinner
  assert.equal(back.consume({ state: null }), false);
  assert.equal(card.open, true);
  assert.equal(card.kept, 0);
});

test('när markeringen tas bort får adressen skriva vyn i posten under den, annars står den gamla adressen kvar (#5580)', t => {
  const { stack, surfaces, open, opn, hist } = setup(t);
  let restored = 0;
  const back = createBack({ surfaces, history: hist, interval: 0, unmarked: () => { restored++; } });
  opn('a');
  open.a = false; surfaces.sync();
  assert.equal(stack.length, 1);
  assert.equal(restored, 0, 'först när webbläsaren har gått tillbaka');
  assert.equal(back.consume({ state: null }), true);
  assert.equal(restored, 1);
  assert.equal(back.consume({ state: null }), false);
  assert.equal(restored, 1, 'en vanlig Tillbaka skriver ingenting');
});
