// Krigartyperna i provläget 3D-figurer (#4695): varje form har en händelse i temat, ett namn på fem språk och en rad i beslutsfilen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { THREE } from '../js/globe.js';
import { krigare } from '../js/figurer-krigare.js';

const las = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const former = [...las('js/figurer-krigare.js').matchAll(/^ {4}'?([a-z-]+)'?\(fig\) \{/gm)].map(m => m[1]);

test('åtta krigartyper, och vikingen är med', () => {
  assert.equal(former.length, 8);
  assert.ok(former.includes('viking'));
});

test('varje krigartyp hör till exakt en händelse i temat Krigare och vapen och står i beslutsfilen', () => {
  const { events } = JSON.parse(las('data/events.json'));
  const teman = JSON.parse(las('data/teman.json'));
  const tema = (teman.themes ?? teman.teman ?? teman).find(t => t.id === 'krigare-och-vapen');
  const beslut = las('docs/beslut/2026-12-25-krigarfigurer-ny-design.md');
  for (const form of former) {
    const traffar = events.filter(e => e.figure === form);
    assert.equal(traffar.length, 1, form);
    assert.ok(tema.events.includes(traffar[0].id), `${traffar[0].id} ligger inte i temat`);
    assert.ok(beslut.includes(`\`${traffar[0].id}\``), `${traffar[0].id} saknas i beslutsfilen`);
  }
});

test('namnen och raden om att figuren inte är en verklig person finns på fem språk', () => {
  for (const sprak of ['sv', 'en', 'de', 'es', 'fr']) {
    const ui = JSON.parse(las(`data/ui/${sprak}.json`));
    assert.match(ui['prova.figurer.warrior'], /\{names\}/, sprak);
    for (const form of former) assert.ok(ui[`prova.figurer.type.${form}`], `${sprak}: ${form}`);
  }
});

test('de skulpterade figurerna (#4906) står med sulorna på marken, är jämnstora och delas upp i små steg', () => {
  for (const [namn, bygg] of Object.entries(krigare())) {
    const fig = new THREE.Group(), steg = bygg(fig);
    let n = 0, trianglar = 0;
    while (!steg.next().done) n++;
    fig.traverse(o => { if (o.isMesh) trianglar += (o.geometry.index ?? o.geometry.attributes.position).count / 3; });
    const { min, max } = new THREE.Box3().setFromObject(fig);
    assert.ok(Math.abs(min.y) < 0.02, `${namn}: undersidan ligger på ${min.y}`);
    assert.ok(max.y > 1.35 && max.y < 1.85, `${namn}: höjden är ${max.y}`);
    assert.ok(n > 50 && trianglar < 70000, `${namn}: ${n} steg och ${trianglar} trianglar`);
  }
});
