// Fordonen, farkosterna och föremålen i provläget 3D-figurer (#4906): byggda efter en förebild med öppnad källa, ett nät, på marken, utan konturlinjer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { THREE } from '../js/globe.js';
import { gemensamStil } from '../js/figurer-stil.js';
import { fordon as vagfordon } from '../js/figurer-fordon.js';
import { farkoster } from '../js/figurer-farkoster.js';
import { foremal } from '../js/figurer-foremal.js';
import { satelliter } from '../js/figurer-satelliter.js';
import { rymdskepp } from '../js/figurer-rymdskepp.js';
import { batar } from '../js/figurer-batar.js';

const fordon = { ...vagfordon, ...farkoster, ...foremal, ...satelliter, ...rymdskepp, ...batar };
const hanger = namn => namn in satelliter || (namn in rymdskepp && namn !== 'glider-shuttle'); // Buran står på landstället
const las = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const bygg = namn => { const g = new THREE.Group(); let steg = 0; for (const _ of fordon[namn](g)) steg++; return { g, steg }; };

test('varje fordon är ett enda nät som står på marken (satelliterna hänger ovanför den) och byggs i små steg', () => {
  for (const namn of Object.keys(fordon)) {
    const { g, steg } = bygg(namn), nat = g.children.filter(o => o.isMesh), b = new THREE.Box3().setFromObject(g), s = b.getSize(new THREE.Vector3());
    assert.equal(nat.length, 1, namn);
    assert.ok(steg > 10, `${namn}: ${steg} steg`);
    const p = nat[0].geometry.attributes;
    assert.ok(![...p.position.array, ...p.normal.array, ...p.color.array].some(Number.isNaN), `${namn}: saknar värde`);
    assert.ok(p.position.count / 3 > 1000 && p.position.count / 3 < 40000, `${namn}: ${p.position.count / 3} trianglar`);
    assert.ok(Math.abs(b.min.y - (hanger(namn) ? 0.32 : 0)) < 1e-4, `${namn}: lägsta punkten är ${b.min.y}`);
    assert.ok(Math.max(s.x, s.y, s.z) > 1 && Math.max(s.x, s.y, s.z) < 1.4, `${namn}: ${s.toArray()}`);
    assert.equal(gemensamStil(g, namn), false, `${namn} har redan stilen`);
  }
});

test('proportionerna följer förebildens mått', () => {
  const matt = namn => new THREE.Box3().setFromObject(bygg(namn).g).getSize(new THREE.Vector3());
  const nara = (varde, vantat, namn) => assert.ok(Math.abs(varde / vantat - 1) < 0.12, `${namn}: ${varde} mot ${vantat}`);
  const flyer = matt('biplane'); nara(flyer.z / flyer.x, 12.29 / 6.43, 'Wright Flyer, spännvidd mot längd');
  const bil = matt('vintage-racer'); nara(bil.x / bil.z, 3.68 / 1.32, 'Bugatti, längd mot bredd');
  const trieste = matt('bathyscaphe'); nara(trieste.x / trieste.z, 18.14 / 3.51, 'Trieste, längd mot bredd');
  const buran = matt('glider-shuttle'); nara(buran.z / buran.x, 23.92 / 36.37, 'Buran, spännvidd mot längd'); nara(buran.y / buran.x, 16.35 / 36.37, 'Buran, höjd mot längd');
  const oseberg = matt('viking-ship'); assert.ok(oseberg.z / oseberg.x > 0.2 && oseberg.z / oseberg.x < 0.3, `Osebergskeppet, bredd mot längd: ${oseberg.z / oseberg.x}`); // 5,10 mot 21,58 m, plus styråran
  const ohsumi = matt('stage-satellite'); assert.ok(ohsumi.y > ohsumi.x, 'Ohsumi är högre än bred');
  const radio = matt('radio-set'); nara(radio.x / radio.y, 13.5 / 9.75, 'Westinghouse RA-DA, bredd mot höjd');
});

test('varje fordon står i schemat och har en källa i beslutsfilen, och den äldre formen är borttagen', () => {
  const schema = las('schemas/event.schema.json'), beslut = las('docs/beslut/2026-12-25-figurer-fordon-och-foremal.md').split('\n');
  const aldre = ['figurer.js', 'figurer-kanda.js', 'figurer-uppfinningar.js', 'figurer-uppf-a.js', 'figurer-uppf-b.js', 'figurer-rest-ovrigt.js', 'figurer-rest-saknade.js', 'figurer-uppf-c.js'].map(f => las(`js/${f}`)).join('\n');
  for (const namn of Object.keys(fordon)) {
    assert.ok(schema.includes(`"${namn}"`), `${namn} saknas i schemat`);
    assert.match(beslut.find(r => r.startsWith(`| \`${namn}\``)) ?? '', /https:\/\//, `${namn} saknar källa`);
    assert.ok(!aldre.includes(`'${namn}'(fig`) && !new RegExp(`^\\s+${namn}\\(fig`, 'm').test(aldre), `${namn} finns två gånger`);
  }
});
