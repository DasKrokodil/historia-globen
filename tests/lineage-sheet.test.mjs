// Släktträdet (#3782): vilka grenar som går att följa och vilka som är grå. Arket, tangentbordet och stängreglerna provas i webbläsaren.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { lineageNodes } from '../js/ui/lineage-sheet.js';

const n = (sv, extra = {}) => ({ name: { sv }, ...extra });

test('lineageNodes: group som finns är en följbar riksnod, place en följbar landsnod, resten är grå', () => {
  const groups = [{ id: 'turkiet' }];
  const out = lineageNodes([n('Turkiet', { group: 'turkiet' }), n('Ryssland', { place: 'ryssland' }), n('Furstendömet Serbien'), n('Borta', { group: 'finns-inte' })], groups, true);
  assert.deepEqual(out.map(x => [x.kind, x.id]), [['group', 'turkiet'], ['place', 'ryssland'], [null, null], [null, null]]);
});

test('lineageNodes: ett land går inte att följa när följandet är låst (lektionsläge, jakt), då är noden grå', () => {
  const out = lineageNodes([n('Ryssland', { place: 'ryssland' })], [], false);
  assert.equal(out[0].kind, null);
});

test('lineageNodes: tom eller saknad lista ger inga noder', () => {
  assert.deepEqual(lineageNodes(undefined), []);
  assert.deepEqual(lineageNodes([], []), []);
});

test('Sovjetunionen, Tysk-romerska riket och Osmanska riket har grenar som trädet kan visa, och varje place finns i platser.json', () => {
  const emp = JSON.parse(fs.readFileSync(new URL('../data/empires/index.json', import.meta.url), 'utf8'));
  const places = new Set(JSON.parse(fs.readFileSync(new URL('../data/platser.json', import.meta.url), 'utf8')).places?.map(p => p.id) ?? []);
  for (const id of ['sovjetunionen', 'tysk-romerska-riket', 'osmanska-riket']) {
    const g = emp.groups.find(x => x.id === id), l = g?.vanished ?? g?.lineage;
    assert.ok(l && (l.predecessors?.length || l.successors?.length), `${id} saknar föregångare och efterföljare`);
    for (const x of [...(l.predecessors ?? []), ...(l.successors ?? [])]) {
      if (x.place && places.size) assert.ok(places.has(x.place), `${id}: platsen ${x.place} finns inte i platser.json`);
      if (x.group) assert.ok(emp.groups.some(y => y.id === x.group), `${id}: gruppen ${x.group} finns inte`);
    }
  }
});
