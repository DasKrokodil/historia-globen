// Religionslagret (#866, beslut 2026-12-19): germansk och nordisk religion (asatro) över Norden före kristnandet. Danmark, Sverige,
// Norge, Jämtland och de skandinaviska småkungadömena har en religion före kristnandet (before) med öppnade källor, visas osäkert
// (streckat) före bytet, och inget område över Norden är kristet före sitt år. Läser data/religions.json som tools/religioner.py har byggt.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(new URL('../data/religions.json', import.meta.url), 'utf8'));
const sourceIds = new Set(JSON.parse(readFileSync(new URL('../data/sources.json', import.meta.url), 'utf8')).sources.map(s => s.id));
const register = new Map(data.polities.map(p => [p.name, p]));
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const NORDEN = ['Scandinavian minor kingdoms', 'Kingdom of Denmark', '(Kingdom of Denmark)', 'Kingdom of Sweden', 'Old Kingdom of Norway', 'Jaemtland'];

function religionsAt(polity, year) {
  const out = [];
  for (const r of data.religions) {
    for (const s of r.snapshots ?? []) {
      if (!s.inherited && s.start <= year && year <= s.end && (s.polities || []).includes(polity)) out.push({ id: r.id, sure: s.sure !== false });
    }
  }
  return out;
}

test('de nordiska rikena har before med germansk religion, öppnade källor och en note på fem språk', () => {
  for (const name of NORDEN) {
    const b = register.get(name)?.before;
    assert.equal(b?.religion, 'germansk', `${name}: before.religion`);
    assert.ok(Array.isArray(b.sources) && b.sources.length, `${name}: before saknar källor`);
    for (const id of b.sources) assert.ok(sourceIds.has(id), `${name}: källan ${id} finns inte i sources.json`);
    for (const l of LANGS) assert.ok(b.note?.[l]?.trim(), `${name}: before.note saknar ${l}`);
  }
});

test('Norge och Jämtland har ett eget kristnande med källa; Danmark och Sverige behåller sitt', () => {
  const kr = n => register.get(n).conversion;
  assert.equal(kr('Old Kingdom of Norway').since, 1030);
  assert.equal(kr('Jaemtland').since, 1050);
  assert.equal(kr('Kingdom of Denmark').since, 965);
  assert.equal(kr('(Kingdom of Denmark)').since, 965);
  assert.equal(kr('Kingdom of Sweden').since, 1100);
  assert.match(register.get('Old Kingdom of Norway').before.note.sv, /Källorna skiljer sig/);
});

test('före kristnandet är riket germansk och nordisk religion, osäkert; från bytet kristet och säkert', () => {
  const fel = [];
  const kolla = (namn, ar, vantat, sure) => {
    const r = religionsAt(namn, ar);
    if (!r.some(x => x.id === vantat && x.sure === sure)) fel.push(`${namn} ${ar}: ${JSON.stringify(r)}`);
    if (!sure && r.some(x => x.id === 'kristendom')) fel.push(`${namn} ${ar} är kristet före sitt år`);
  };
  kolla('Scandinavian minor kingdoms', 600, 'germansk', false);
  kolla('Scandinavian minor kingdoms', 900, 'germansk', false);
  kolla('Old Kingdom of Norway', 900, 'germansk', false);
  kolla('Old Kingdom of Norway', 1000, 'germansk', false);
  kolla('Old Kingdom of Norway', 1100, 'kristendom', true);
  kolla('Kingdom of Denmark', 950, 'germansk', false);
  kolla('Kingdom of Denmark', 1000, 'kristendom', true);
  kolla('Kingdom of Sweden', 1000, 'germansk', false);
  kolla('Kingdom of Sweden', 1050, 'germansk', false);
  kolla('Kingdom of Sweden', 1100, 'kristendom', true);
  kolla('Jaemtland', 1000, 'germansk', false);
  kolla('Jaemtland', 1100, 'kristendom', true);
  assert.deepEqual(fel, []);
});

test('Norse Greenland är kristet från omkring år 1000 enligt källan (#866)', () => {
  assert.equal(register.get('Norse Greenland').conversion.since, 1000);
  assert.deepEqual(register.get('Norse Greenland').conversion.sources, ['wp-norse-greenland']);
  for (const ar of [1100, 1200, 1250]) {
    const r = religionsAt('Norse Greenland', ar);
    assert.ok(r.some(x => x.id === 'kristendom' && x.sure === true), `Norse Greenland ${ar}: ${JSON.stringify(r)}`);
  }
});

test('ingen ögonblicksbild av germansk religion över Norden är markerad som säker', () => {
  const g = data.religions.find(r => r.id === 'germansk');
  for (const s of g.snapshots) {
    if ((s.polities || []).some(n => NORDEN.includes(n))) assert.equal(s.sure, false, `germansk ${s.start}–${s.end} ${s.polities}`);
  }
});
