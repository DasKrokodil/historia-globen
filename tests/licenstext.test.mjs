// Licensrader på valt språk (#5078, F-25): tabellen i js/license-text.js stämmer med språkfilerna, riktiga licensrader
// ur data/sources.json översätts utan att egennamn, koder och ©-rader förvanskas, och svenskan är orörd.
// Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LICENSE_PHRASES, makeLicenseText } from '../js/license-text.js';

const read = f => JSON.parse(readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const dict = Object.fromEntries(LANGS.map(l => [l, read(`data/ui/${l}.json`)]));
const tr = lang => makeLicenseText(k => dict[lang][k], lang === 'sv');
const sources = read('data/sources.json');
const rader = (Array.isArray(sources) ? sources : sources.sources).map(s => s.license).filter(Boolean);

test('varje fras finns i alla fem språkfilerna och svenskan är originalfrasen', () => {
  for (const [key, sv] of LICENSE_PHRASES) {
    for (const l of LANGS) assert.ok(typeof dict[l][key] === 'string' && dict[l][key].trim(), `${key} saknas i ${l}`);
    assert.equal(dict.sv[key], sv, `${key}: sv.json ska vara originalfrasen`);
  }
  assert.equal(new Set(LICENSE_PHRASES.map(([k]) => k)).size, LICENSE_PHRASES.length, 'dubbla nycklar');
  assert.equal(new Set(LICENSE_PHRASES.map(([, p]) => p.toLowerCase())).size, LICENSE_PHRASES.length, 'dubbla fraser');
});

test('svenska visas orört', () => {
  const sv = tr('sv');
  for (const r of rader) assert.equal(sv(r), r);
});

test('ett urval verkliga strängar översätts', () => {
  const cases = [
    ['Bara länkad källa, ingen text kopierad (licens ej granskad)', {
      en: 'Linked source only, no text copied (licence not reviewed)',
      de: 'Nur verlinkte Quelle, kein Text kopiert (Lizenz nicht geprüft)',
      es: 'Fuente solo enlazada, sin copiar ningún texto (licencia no revisada)',
      fr: 'Source simplement liée, aucun texte copié (licence non examinée)' }],
    ['Alla rättigheter förbehållna (bara länkad, ingen text kopierad)', {
      en: 'All rights reserved (linked only, no text copied)',
      de: 'Alle Rechte vorbehalten (nur verlinkt, kein Text kopiert)' }],
    ['© Store norske leksikon, begrenset gjenbruk (bara länkad, ingen text kopierad)', {
      en: '© Store norske leksikon, begrenset gjenbruk (linked only, no text copied)' }],
    ['CC BY (enligt Europe PMC)', { en: 'CC BY (according to Europe PMC)', de: 'CC BY (laut Europe PMC)', es: 'CC BY (según Europe PMC)', fr: 'CC BY (selon Europe PMC)' }],
    ['Public domain i USA enligt NASA:s riktlinjer för media', { en: 'Public domain in the US according to NASA:s riktlinjer för media', fr: 'Domaine public aux États-Unis selon NASA:s riktlinjer för media' }],
    ['Länkad källa: bara sammanfattningen läst, ingen text kopierad (beslut 2026-11-12)', { en: 'Linked source: only the abstract read, no text copied (beslut 2026-11-12)' }],
  ];
  for (const [raw, perLang] of cases) for (const [l, want] of Object.entries(perLang)) assert.equal(tr(l)(raw), want, `${l}: ${raw}`);
});

test('CC-koder, PD-koder, egennamn, ©-rader och årtal lämnas orörda', () => {
  const orort = ['CC BY-SA 4.0', 'CC0', 'CC0 1.0 (WHG:s tillägg CC BY 4.0)', 'Public domain (PD-ineligible, PD-shape)'.replace('Public domain ', ''),
    '© UNESCO', 'Datenlizenz Deutschland – Zero – Version 2.0', 'Open Government Licence v3.0', 'MIT', 'No known restrictions on publication', 'CC BY-NC-SA 3.0 IGO'];
  for (const l of ['en', 'de', 'es', 'fr']) for (const r of orort) assert.equal(tr(l)(r), r, `${l}: ${r}`);
  assert.equal(tr('de')('Public domain (PD-self, PD-shape)'), 'Gemeinfrei (PD-self, PD-shape)');
  // hela ord: "eller" i ett ord eller "och" i ett namn byts inte
  assert.equal(tr('en')('Hochschule och Söder'), 'Hochschule and Söder');
  assert.equal(tr('en')('Ochoa, Sellerbeck'), 'Ochoa, Sellerbeck');
});

test('versal i början ger versal, mitt i raden gemen; tomt och saknade rader tål anropet', () => {
  const de = tr('de');
  assert.equal(de('ingen text kopierad'), 'kein Text kopiert');
  assert.equal(de('Ingen text kopierad'), 'Kein Text kopiert');
  assert.equal(de(''), '');
  assert.equal(de(undefined), undefined);
});

test('alla verkliga licensrader: koder och © -egennamn finns kvar, och inget blir tomt', () => {
  const kod = /\b(?:CC0|CC BY[-A-Z]*|GFDL|PD-[\w-]+|IGO)\b|©[^,;()]*/g;
  for (const l of ['en', 'de', 'es', 'fr']) {
    const f = tr(l);
    let andrade = 0;
    for (const r of rader) {
      const v = f(r);
      assert.ok(v.trim(), r);
      if (v !== r) andrade++;
      for (const m of r.match(kod) ?? []) assert.ok(v.includes(m.trim()), `${l}: "${m}" förlorades i "${r}" → "${v}"`);
      assert.doesNotMatch(v, /lic\.\w+/, `${l}: nyckel läckte i "${v}"`);
    }
    assert.ok(andrade > 100, `${l}: för få rader översattes (${andrade})`);
  }
});

test('sökning matchar både originalet och den visade texten', () => {
  const f = tr('en');
  const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const raw = 'Bara länkad källa, ingen text kopierad';
  const hay = [raw, f(raw)];
  assert.ok(hay.some(x => norm(x).includes(norm('bara länkad'))));
  assert.ok(hay.some(x => norm(x).includes('linked source only')));
});
