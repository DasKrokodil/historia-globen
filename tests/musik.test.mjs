import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { musikHtml } from '../js/musik.js';
import { schemalagg, langd, frekvens } from '../js/musik-noter.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const { pieces } = las('data/musik.json');
const kallor = Object.fromEntries(las('data/sources.json').sources.map(s => [s.id, s]));

test('musik: varje stycke har utövare, källa och en fil', () => {
  for (const p of pieces) {
    if (!p.file) { assert.ok(p.about?.sv && p.sources.every(id => kallor[id]), p.id); continue; }
    assert.ok(p.performer.sv && kallor[p.source], p.id);
    assert.ok(fs.existsSync(new URL(`../${p.file}`, import.meta.url)), p.file);
  }
});

test('musik: spelaren startar inte själv, har ett namn och lägger källan i en stängd källknapp', () => {
  const html = musikHtml(pieces[0], kallor);
  assert.match(html, /<audio controls preload="none"[^>]*aria-label="[^"]+"/);
  assert.doesNotMatch(html, /autoplay|loop/);
  assert.match(html, /<details class="musik-kalla"><summary>/);
  assert.ok(html.indexOf('Belov') < html.indexOf('<details'), 'utövaren står synligt före källknappen');
});

test('musik: utan källpost visas ingenting, och text görs säker', () => {
  assert.equal(musikHtml(pieces[0], {}), '');
  assert.match(musikHtml({ ...pieces[0], performer: { sv: '<b>X</b>' } }, kallor), /&lt;b&gt;X/);
});

test('musik: ett stycke utan inspelning visar text och källor men ingen spelare', () => {
  const p = pieces.find(x => !x.file);
  const html = musikHtml(p, kallor);
  assert.ok(html.includes('musik-titel') && !html.includes('<audio'));
});

// Noterna som datorn spelar i ?prova=figurer (js/musik-noter.js)
const { excerpts } = las('data/prova-noter.json');

test('musik: noterna hör till ett stycke utan inspelning, har fri källa och ryms i sina takter', () => {
  for (const u of excerpts) {
    const p = pieces.find(x => x.id === u.piece);
    assert.ok(p && !p.file, `${u.piece}: stycket saknas eller har redan en inspelning`);
    assert.match(kallor[u.source].license, /^(Public domain|CC0)$/, u.source);
    for (const [fran, lang, midi] of u.voices.flat()) assert.ok(fran >= 0 && lang > 0 && fran + lang <= u.bars * u.beatsPerBar && midi >= 36 && midi <= 96, `${u.piece}: ${[fran, lang, midi]}`);
  }
});

test('musik: utan inspelning visas notknappen med källa, men aldrig när en inspelning finns eller notkällan saknas', () => {
  const p = pieces.find(x => x.id === excerpts[0].piece), noter = { html: '<button data-noter="x"></button>', source: excerpts[0].source };
  const html = musikHtml(p, kallor, noter);
  assert.ok(html.includes('data-noter') && html.includes(kallor[noter.source].url) && !html.includes('<audio'));
  assert.ok(!musikHtml(p, kallor).includes('data-noter'));
  assert.ok(!musikHtml(p, { ...kallor, [noter.source]: undefined }, noter).includes('data-noter'));
  assert.ok(!musikHtml(pieces[0], kallor, noter).includes('data-noter'));
});

test('musik: varje ton blir en oscillator, i rätt tonhöjd och inom utdragets längd', () => {
  const toner = [], nod = () => ({ connect: x => x, frequency: { value: 0 }, gain: { setValueAtTime() {}, linearRampToValueAtTime() {} } });
  const ctx = { destination: {}, createBiquadFilter: nod, createGain: nod,
    createOscillator: () => { const o = { ...nod(), start: s => { o.s = s; }, stop: e => { o.e = e; } }; toner.push(o); return o; } };
  const u = excerpts[0];
  schemalagg(ctx, u, 1);
  assert.equal(toner.length, u.voices.flat().length);
  assert.ok(toner.every(o => o.s >= 1 && o.e > o.s && o.e <= 1 + langd(u)));
  assert.equal(frekvens(69), 440);
});
