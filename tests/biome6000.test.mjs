// Vegetation för 6 000 år sedan ur pollen (BIOME 6000, #3803, del av #3667): raden biome6000 i data/bildlager.json, en bild med en prick per provplats
// som tools/biome_bild.py ritar ur data/utkast/biome6000/biome6000-6ka-21ka.csv. Provet gäller radens form, texterna och krediten på fem språk,
// märket "inte klimatet och inte en karta" i rubriken, tidsfönstret, källposten och att färgerna är desamma i skriptet, i CSS och i teckenförklaringen
// och går att skilja åt också med nedsatt färgseende. Körs med node --test 'tests/*.test.mjs'.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import { imageRows, sliceAt } from '../js/layers/images.js';
import { hexToRgb, skillnadFargblind } from './farg-berakning.mjs';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url)).toString('utf8');
const json = p => JSON.parse(read(p));
const doc = json('data/bildlager.json');
const row = doc.layers.find(r => r.id === 'biome6000');
const css = read('css/style.css');
const cssVar = name => css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))[1];
const LANG = ['sv', 'en', 'de', 'es', 'fr'];
const skript = [...read('tools/biome_bild.py').matchAll(/\('([a-z -]+)', '(#[0-9a-f]{6})'\),/g)].map(m => [m[1], m[2]]);

test('raden är ett lager i gruppen perspektiv med en skiva för cirka 4550–3550 f.Kr. och texter på fem språk', () => {
  assert.ok(row, 'raden biome6000 saknas');
  assert.equal(row.kind, 'lager');
  assert.equal(row.group, 'perspective');
  assert.ok(imageRows(doc).some(r => r.id === 'biome6000'));
  assert.equal(row.slices.length, 1);
  const s = row.slices[0];
  assert.equal(s.review, 'source-checked');
  assert.deepEqual(s.sources, ['biome6000']);
  assert.match(s.license, /CC BY 4\.0/);
  assert.ok(sliceAt(row.slices, -4050), 'skivan gäller år −4050 (6 000 år före nutid)');
  assert.ok(!sliceAt(row.slices, -4600) && !sliceAt(row.slices, -3500), 'skivan gäller bara fönstret');
  assert.ok(existsSync(new URL(`../${s.file}`, import.meta.url)), s.file);
  for (const f of [row.name, row.note, s.title, s.caveat, s.credit]) for (const l of LANG) assert.ok(f[l]?.length > 10, `${l} saknas`);
  for (const [l, re] of [['sv', /inte klimatet och inte en karta/], ['en', /not the climate and not a map/], ['de', /nicht das Klima und keine Karte/], ['es', /no el clima ni un mapa/], ['fr', /ni le climat ni une carte/]]) {
    assert.match(s.title[l], re, `märket saknas i rubriken (${l})`);
  }
  for (const l of LANG) assert.match(s.credit[l], /10\.17864\/1947\.99/, `krediten saknar doi (${l})`);
});

test('källposten biome6000 finns med licensen CC BY 4.0', () => {
  const src = json('data/sources.json').sources.find(x => x.id === 'biome6000');
  assert.ok(src, 'källposten saknas');
  assert.equal(src.license, 'CC BY 4.0');
  assert.match(src.url, /10\.17864\/1947\.99/);
});

test('åtta megabiom har samma färg i skriptet, i CSS och i teckenförklaringen, i samma ordning', () => {
  assert.equal(skript.length, 8);
  assert.equal(row.keys.length, 8);
  row.keys.forEach((k, i) => {
    assert.equal(k.swatch, `bio-${i + 1}`);
    assert.equal(cssVar(`--bio-${i + 1}`).toLowerCase(), skript[i][1], `--bio-${i + 1} mot tools/biome_bild.py`);
    for (const l of LANG) assert.ok(k.text[l]?.length > 2, `${k.swatch} saknar ${l}`);
  });
  for (let i = 1; i <= 8; i++) assert.ok(read('schemas/bildlager.schema.json').includes(`"bio-${i}"`), `schemat saknar bio-${i}`);
  for (let i = 1; i <= 8; i++) assert.ok(css.includes(`.rl-bio-${i}`), `CSS saknar .rl-bio-${i}`);
});

test('färgerna går att skilja åt också vid deuteranopi, protanopi och tritanopi', () => {
  const farger = skript.map(s => s[1]);
  for (let i = 0; i < farger.length; i++) for (let j = i + 1; j < farger.length; j++) {
    assert.ok(skillnadFargblind(farger[i], farger[j]) >= 8, `${skript[i][0]} mot ${skript[j][0]}: ${skillnadFargblind(farger[i], farger[j]).toFixed(1)}`);
  }
  assert.ok(hexToRgb(farger[0]).length === 3);
});
