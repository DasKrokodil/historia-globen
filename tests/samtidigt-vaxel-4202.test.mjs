// Samtidigt som växel och lista (#4202, beslut 1 i designgranskningen 2026-12-20): strukturen i index.html, texterna på fem språk och att startvalet är orört.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const json = p => JSON.parse(read(p));
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const html = read('index.html');

test('Händelser är en egen knapp med aria-pressed bredvid Samtidigt, och siffran hör till den', () => {
  const par = html.slice(html.indexOf('id="samtidigt-split"'), html.indexOf('id="btn-themes"'));
  assert.match(par, /<button id="btn-panel"[^>]*aria-expanded="false"[^>]*aria-controls="panel"/, 'Samtidigt öppnar listan');
  assert.match(par, /<button id="btn-events"[^>]*aria-pressed="false"/, 'Händelser är en växel');
  assert.match(par, /<button id="btn-events"[\s\S]*id="panel-count"[\s\S]*<\/button>/, 'siffran står i Händelser');
  assert.doesNotMatch(par.slice(0, par.indexOf('id="btn-events"')), /panel-count/, 'siffran står inte kvar i Samtidigt');
  assert.match(par, /id="btn-events"[^>]*data-human-only/, 'Händelser gäller bara människans läge, som Samtidigt');
});

test('texterna för växeln och arket finns på alla fem språk, och handtagets text är artig', () => {
  const panel = json('data/vyer.json').panel;
  for (const key of ['eventsToggleLabel', 'eventsToggleTitle', 'eventsStatusOn', 'eventsStatusOff', 'inView', 'handleMore', 'handleLess']) {
    for (const l of LANGS) assert.ok(panel[key]?.[l]?.trim(), `${key}.${l} saknas`);
  }
  for (const l of LANGS) assert.match(panel.eventsToggleLabel[l], /\{badge\}/, `${l}: etiketten saknar {badge}`);
  assert.match(panel.handleMore.de, /Tippen Sie/);
  assert.match(panel.handleMore.es, /Pulse/);
  assert.match(panel.handleMore.fr, /Touchez/);
  for (const l of LANGS) assert.ok(json(`data/ui/${l}.json`)['top.events']?.trim(), `top.events.${l} saknas`);
});

test('Händelser är av vid start: startvalet från 2026-12-10 är orört', () => {
  const vyer = json('data/vyer.json');
  const start = vyer.views.find(v => v.id === vyer.defaultView);
  assert.ok(start, 'förvalda vyn finns');
  assert.doesNotMatch(read('js/ui/panel.js'), /onEnableEvents\(\);\s*\n\s*this\.setOpen\(true\)/, 'ingen automatisk tändning vid uppstart');
  assert.match(read('js/ui/panel.js'), /if \(!root\.classList\.contains\('open'\) && this\.eventsOn === false\) this\.onEnableEvents\(\)/, 'Samtidigt tänder bara när besökaren öppnar listan (#4177)');
});

test('Samtidigt och Händelser står i toppraden på alla skärmar, och panelen följer stängregistret (#4261)', () => {
  const main = read('js/main.js');
  const html = read('index.html');
  const top = html.slice(html.indexOf('<div class="top-actions">'), html.indexOf('<div id="more-menu"'));
  assert.match(top, /<span id="samtidigt-split"[\s\S]*id="btn-panel"[\s\S]*id="btn-events"[\s\S]*id="btn-tour"[\s\S]*id="more-toggle"/, 'Samtidigt, Händelser, Turer och Meny står i toppraden i den ordningen');
  assert.doesNotMatch(main, /keep: \$\('samtidigt-split'\)/, 'ViewMenu flyttar inte längre paret');
  assert.match(main, /surfaces\.register\('panel', 'sidopanel'/);
  assert.match(main, /panel\.onToggleEvents = on =>/);
});
