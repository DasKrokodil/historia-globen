// 3D-figurerna i serierna (#4904): varje händelse i en serie med figurer har en form som finns, och skrivtecken är streck, inte text.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const las = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const KLARA = ['asokas-inskrifter', 'lydiska-mynt', 'diamantsutran-trycks', 'kilskriften', 'ulugh-begs-observatorium', 'forsta-landskampen-i-fotboll', 'olympiska-spelen', 'haffkines-pestvaccin-1897'];
const byId = Object.fromEntries(JSON.parse(las('data/events.json')).events.map(e => [e.id, e]));
const former = new Set(fs.readdirSync(new URL('../js/', import.meta.url)).filter(f => /^figurer.*\.js$/.test(f))
  .flatMap(f => [...las(`js/${f}`).matchAll(/^ {2,4}'?([a-z][a-z0-9-]*)'?\(fig[^)]*\) \{/gm)].map(m => m[1])));

test('varje plats i serierna med figurer har en egen figur som finns', () => {
  const poster = JSON.parse(las('data/moments.json')).moments.filter(m => m.scene === 'serie' && KLARA.includes(m.event));
  assert.equal(poster.length, KLARA.length);
  for (const p of poster) for (const id of p.events) {
    assert.ok(byId[id].figure, `${id} saknar figure`);
    assert.ok(former.has(byId[id].figure), `${id}: formen ${byId[id].figure} finns inte`);
  }
});

test('varje ny form används av en händelse och står i beslutet', () => {
  const nya = [...las('js/figurer-serier-a.js').matchAll(/^ {4}'([a-z0-9-]+)'\(fig\)/gm)].map(m => m[1]), beslut = las('docs/beslut/2026-12-25-figurer-i-serierna-4904.md');
  const anvanda = new Set(Object.values(byId).map(e => e.figure));
  assert.ok(nya.length > 20);
  for (const f of nya) { assert.ok(anvanda.has(f), f); assert.ok(beslut.includes(`\`${f}\``), `${f} saknas i beslutet`); }
});
