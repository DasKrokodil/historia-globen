// Religionslagret (#4317, beslut 2026-12-21 fråga 7): kolonier och kolonialvälden ärver inte religion. Riken med colonial i
// registret i data/religions.json (sources, valfritt home och until) får ingen religion i kolonierna, varken kolonialmaktens
// religion ur faktarutan eller en ärvd religion, så där står "uppgift saknas". Med home behåller kolonialmakten sin religion
// i sitt eget land (Lissabon är kristet 1910, Luanda har ingen religion). Läser data/religions.json som tools/religioner.py har byggt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inGeometry } from '../js/place-geo.js';

const read = f => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const data = read('religions.json');
const sourceIds = new Set(read('sources.json').sources.map(s => s.id));
const register = new Map(data.polities.map(p => [p.name, p]));
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];

/** Religionerna (id och om området är ärvt) vars område täcker platsen året y. */
function religionsAt(lon, lat, y) {
  const out = [];
  for (const r of data.religions) {
    for (const s of r.snapshots ?? []) {
      if (s.start <= y && y <= s.end && inGeometry(s.geometry, lon, lat)) out.push(`${r.id}${s.inherited ? ' (ärvd)' : ''}`);
    }
  }
  return out;
}

test('varje koloni har källa i sources.json och giltigt home och until', () => {
  const col = data.polities.filter(p => p.colonial);
  assert.ok(col.length >= 40, `för få kolonier: ${col.length}`);
  for (const p of col) {
    const c = p.colonial;
    assert.ok(Array.isArray(c.sources) && c.sources.length, `${p.name}: colonial saknar källor`);
    for (const id of c.sources) assert.ok(sourceIds.has(id), `${p.name}: källan ${id} finns inte i sources.json`);
    if (c.home !== undefined && c.home !== 'europe') {
      assert.ok(Array.isArray(c.home) && c.home.every(b => b.length === 4 && b[0] < b[2] && b[1] < b[3]), `${p.name}: colonial.home`);
    }
    if (c.until !== undefined) assert.ok(Number.isInteger(c.until), `${p.name}: colonial.until`);
  }
});

test('ett kolonialvälde ärver inte religion och får ingen egen (hela riket kolonialt)', () => {
  const fel = [];
  for (const r of data.religions) {
    for (const s of r.snapshots ?? []) {
      for (const name of s.polities ?? []) {
        const c = register.get(name)?.colonial;
        if (!c || c.home !== undefined) continue;
        if (c.until === undefined || s.start <= c.until) fel.push(`${name} i ${r.id} ${s.start}–${s.end}${s.inherited ? ' (ärvd)' : ''}`);
      }
    }
  }
  assert.deepEqual(fel, []);
});

test('år 1910 har kolonierna i Afrika och Australien ingen religion i lagret', () => {
  const orter = {
    Kinshasa: [15.3, -4.3], Windhoek: [17.1, -22.6], Accra: [-0.2, 5.6], Luanda: [13.2, -8.8], Lagos: [3.4, 6.5],
    Nairobi: [36.8, -1.3], Dakar: [-17.4, 14.7], Mogadishu: [45.3, 2.0], 'Alice Springs': [133.9, -23.7], Sydney: [151.2, -33.9],
  };
  const fel = Object.entries(orter).map(([ort, [lon, lat]]) => [ort, religionsAt(lon, lat, 1910)]).filter(([, r]) => r.length);
  assert.deepEqual(fel, []);
});

test('kolonialmakten behåller sin religion i sitt eget land, och Australien efter dominionstiden', () => {
  assert.ok(religionsAt(-9.1, 38.7, 1910).includes('kristendom'), 'Lissabon 1910');
  assert.ok(religionsAt(2.35, 48.85, 1910).includes('kristendom'), 'Paris 1910');
  assert.equal(register.get('Commonwealth of Australia').colonial.until, 1938);
  assert.ok(religionsAt(133.9, -23.7, 1950).length > 0, 'Australien 1950 har religion igen (Statute of Westminster Adoption Act 1942)');
});

test('teckenförklaringen förklarar "uppgift saknas" på alla fem språk', () => {
  for (const l of LANGS) {
    const s = read(`ui/${l}.json`)['legend.missingNote'];
    assert.ok(typeof s === 'string' && s.trim(), `legend.missingNote saknas på ${l}`);
  }
});

test('riken vars faktaruta själv anger år för islam visas med islam efter det (#4317)', () => {
  for (const [name, year] of [['Empire of Kanem', 1070], ['Bornu Empire', 1085], ['Ghurid Dynasty', 1011], ['Volga Bulgaria', 922]]) {
    const c = register.get(name)?.conversion;
    assert.equal(c?.religion, 'islam', `${name}: conversion.religion`);
    assert.equal(c.since, year, `${name}: conversion.since`);
    for (const id of c.sources) assert.ok(sourceIds.has(id), `${name}: källan ${id}`);
  }
});
