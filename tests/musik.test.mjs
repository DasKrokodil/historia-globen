import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { musikHtml } from '../js/musik.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const { pieces } = las('data/musik.json');
const kallor = Object.fromEntries(las('data/sources.json').sources.map(s => [s.id, s]));

test('musik: varje stycke har utövare, källa och en fil', () => {
  for (const p of pieces) {
    assert.ok(p.performer.sv && kallor[p.source], p.id);
    assert.ok(fs.existsSync(new URL(`../${p.file}`, import.meta.url)), p.file);
  }
});

test('musik: spelaren startar inte själv, har ett namn och lägger källan i en stängd källknapp', () => {
  const html = musikHtml(pieces[0], kallor[pieces[0].source]);
  assert.match(html, /<audio controls preload="none"[^>]*aria-label="[^"]+"/);
  assert.doesNotMatch(html, /autoplay|loop/);
  assert.match(html, /<details class="musik-kalla"><summary>/);
  assert.ok(html.indexOf('Belov') < html.indexOf('<details'), 'utövaren står synligt före källknappen');
});

test('musik: utan källpost visas ingenting, och text görs säker', () => {
  assert.equal(musikHtml(pieces[0], undefined), '');
  assert.match(musikHtml({ ...pieces[0], performer: { sv: '<b>X</b>' } }, kallor[pieces[0].source]), /&lt;b&gt;X/);
});
