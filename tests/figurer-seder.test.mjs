// Figurerna till seder, högtider och folktro (#4981): ett nät, på marken, i små steg, och varje figur har en källa i beslutsfilen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { THREE } from '../js/globe.js';
import { gemensamStil } from '../js/figurer-stil.js';
import { seder } from '../js/figurer-seder.js';

const las = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('varje figur är ett enda nät som står på marken och byggs i små steg', () => {
  for (const [namn, form] of Object.entries(seder)) {
    const g = new THREE.Group(); let steg = 0;
    for (const _ of form(g)) steg++;
    const nat = g.children.filter(o => o.isMesh), b = new THREE.Box3().setFromObject(g), s = b.getSize(new THREE.Vector3()), p = nat[0].geometry.attributes, n = p.position.count / 3;
    assert.equal(nat.length, 1, namn);
    assert.ok(steg > 5, `${namn}: ${steg} steg`);
    assert.ok(![...p.position.array, ...p.normal.array, ...p.color.array].some(Number.isNaN), `${namn}: saknar värde`);
    assert.ok(n > 1000 && n < 40000, `${namn}: ${n} trianglar`);
    assert.ok(Math.abs(b.min.y) < 1e-4, `${namn}: lägsta punkten är ${b.min.y}`);
    assert.ok(Math.max(s.x, s.y, s.z) > 1 && Math.max(s.x, s.y, s.z) < 1.45, `${namn}: ${s.toArray()}`);
    assert.equal(gemensamStil(g, namn), false, `${namn} har redan stilen`);
  }
});

test('varje figur används av en händelse, står i schemat och har en källa, och soldansen har ingen figur', () => {
  const mapp = new URL('../data/handelser/', import.meta.url), handelser = readdirSync(mapp).filter(f => f.endsWith('.json')).flatMap(f => { const d = JSON.parse(readFileSync(new URL(f, mapp), 'utf8')); return Array.isArray(d) ? d : d.events; });
  const schema = las('schemas/event.schema.json'), beslut = las('docs/beslut/2026-12-25-figurer-seder-4981.md').split('\n');
  for (const namn of Object.keys(seder)) {
    assert.ok(handelser.some(e => e.figure === namn), `${namn} används inte`);
    assert.ok(schema.includes(`"${namn}"`), `${namn} saknas i schemat`);
    assert.match(beslut.find(r => r.startsWith(`| \`${namn}\``)) ?? '', /https:\/\//, `${namn} saknar källa`);
  }
  assert.equal(handelser.find(e => e.id === 'soldansen-forbjuds-1883').figure, undefined); // helig ceremoni, se beslutsfilen
});
