// Turerna i jordens läge (#1520): formatet, källorna, språken och vägen mellan stegen.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { earthTourProblems, maBetween } from '../js/ui/jordens-tur.js';

const json = p => JSON.parse(fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const src = json('data/sources.json');
const sources = new Set((Array.isArray(src) ? src : Array.isArray(src.sources) ? src.sources : Object.values(src.sources)).map(s => s.id));
const dir = new URL('../data/turer/jordens/', import.meta.url);

for (const f of fs.readdirSync(dir)) {
  const tour = json(`data/turer/jordens/${f}`);
  test(`${f}: hel på fem språk, med källor som finns`, () => {
    assert.deepEqual(earthTourProblems(tour, { sources }), []);
    assert.equal(`${tour.id}.json`, f);
  });
  test(`${f}: förbjudna formuleringar (#1518) och fast mellanslag på franska`, () => {
    const all = JSON.stringify(tour);
    assert.doesNotMatch(all, /här levde|inga fynd/i);
    const fr = [];
    JSON.stringify(tour, (k, v) => { if (k === 'fr') fr.push(v); return v; });
    for (const s of fr) assert.doesNotMatch(s, /[^\u00a0\u202f][;?!]|[ ][:;?!»]/, s);
  });
}

test('en trasig tur ger problem: källa som saknas, tid som går bakåt och språk som saknas', () => {
  const tour = structuredClone(json('data/turer/jordens/pangea.json'));
  tour.steps[1].sources = ['finns-inte'];
  tour.steps[2].ma = 400;
  delete tour.steps[0].text.fr;
  const p = earthTourProblems(tour, { sources }).join('\n');
  assert.match(p, /finns-inte finns inte/);
  assert.match(p, /tiden går inte framåt/);
  assert.match(p, /text saknas på fr/);
});

test('vägen mellan två steg börjar och slutar exakt', () => {
  assert.equal(maBetween(300, 252, 0), 300);
  assert.equal(maBetween(300, 252, 0.5), 276);
  assert.equal(maBetween(300, 251.5, 1), 251.5);
  assert.equal(maBetween(300, 252, -1), 300);
});
