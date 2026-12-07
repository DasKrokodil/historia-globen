// Landskap öppnar platsens karta av sig själva när man börjar följa dem (#2514), och fokusraden har en genväg dit och tillbaka.
// Regeln är ren (autoOpensRegion i js/region-frame.js); att vyn faktiskt öppnas, genvägen, statusraden och att Sverige inte öppnar
// någon vy prövas av webbläsartestet (tests/webblasare.mjs, "landskap öppnar platsens karta").
// Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { placeBounds } from '../js/place-geo.js';
import { autoOpensRegion, regionEligible, globeRegionEligible } from '../js/region-frame.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const places = JSON.parse(read('data/platser.json')).places;
const open = p => autoOpensRegion(p.type, p.boundary?.geometry ? placeBounds(p) : null);

test('alla landskap som får platsens karta öppnar den; ingen annan plats gör det', () => {
  const landskap = places.filter(p => p.type === 'landskap');
  assert.ok(landskap.length >= 20, 'datan har landskapen');
  for (const p of landskap) assert.equal(open(p), regionEligible(placeBounds(p)), `${p.id}: öppnas exakt när platsen får platsens karta`);
  for (const id of ['blekinge', 'skane', 'uppland']) assert.equal(open(places.find(p => p.id === id)), true, id);
  for (const p of places.filter(p => p.type !== 'landskap')) assert.equal(open(p), false, `${p.id} (${p.type}) behåller sitt beteende`);
});

test('länder: Sverige, Aotearoa, Grönland och Danmark öppnar ingen vy av sig själva, trots att de två sista får platsens karta', () => {
  const by = id => places.find(p => p.id === id);
  for (const id of ['sverige', 'aotearoa', 'gronland', 'danmark']) assert.equal(open(by(id)), false, id);
  assert.equal(regionEligible(placeBounds(by('danmark'))), true, 'Danmark får vyn i Platt vy (men öppnas med knappen)');
  assert.equal(globeRegionEligible(placeBounds(by('gronland'))), true, 'Grönland får vyn på globen (men öppnas med knappen)');
});

test('Lappland (5,18 grader) låg strax över den gamla gränsen på 5 grader och öppnar sedan #2700 platsens karta av sig själv', () => {
  assert.equal(open(places.find(p => p.id === 'lappland')), true);
});

test('länder öppnar aldrig platsens karta av sig själva, hur små de än är (Polen, Egypten, Sverige har knappen i kortet)', () => {
  for (const id of ['polen', 'egypten', 'sverige', 'osterrike', 'danmark']) {
    assert.equal(open(places.find(p => p.id === id)), false, id);
    assert.equal(regionEligible(placeBounds(places.find(p => p.id === id))), true, `${id} får ändå platsens karta med knappen`);
  }
});

test('okänd gräns eller typ ger nej', () => {
  assert.equal(autoOpensRegion('landskap', null), false);
  assert.equal(autoOpensRegion(undefined, placeBounds(places.find(p => p.id === 'blekinge'))), false);
});

test('texterna för genvägen finns på alla fem språk och är olika för de tre lägena', () => {
  const keys = ['focus.placeMap', 'focus.placeMapBackGlobe', 'focus.placeMapBackFlat'];
  const langs = JSON.parse(read('data/ui/sprak.json')).languages.map(l => l.id);
  assert.deepEqual([...langs].sort(), ['de', 'en', 'es', 'fr', 'sv']);
  for (const l of langs) {
    const ui = JSON.parse(read(`data/ui/${l}.json`));
    for (const k of keys) assert.ok(typeof ui[k] === 'string' && ui[k].trim(), `${l}: ${k} saknas`);
    assert.equal(new Set(keys.map(k => ui[k])).size, 3, `${l}: de tre texterna är olika`);
  }
});

test('platsen startar vyn bara när fokuset inte kommer ur en adress', () => {
  const src = read('js/focus/place.js');
  assert.match(src, /start\(f, \{ fromAddress = false \} = \{\}\)/, 'start tar emot fromAddress');
  assert.match(src, /if \(!fromAddress\) app\.region\?\.autoOpen\(f\.place\)/, 'adressen öppnar ingen vy');
  assert.match(read('js/controllers/focus.js'), /post\.start\?\.\(f, \{ fromAddress \}\)/, 'styrningen skickar fromAddress');
});
