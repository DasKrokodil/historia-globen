// Lagret Människans spridning följer arternas färg och märke (#1877, beslutet 2026-12-15 punkt 6 och 17): en post vars group är en arts id
// får färgen och märket ur data/arter.json, så att färgen aldrig är det enda tecknet. Körs med node --test 'tests/*.test.mjs'.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { SpreadLayer } from '../js/layers/spread.js';

const read = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const spridning = read('data/spridning.json');
const species = read('data/arter.json').species;

test('varje grupp i spridning.json är en art och har samma färg som arten', () => {
  for (const [group, color] of Object.entries(spridning.colors)) {
    const art = species.find(s => s.id === group);
    assert.ok(art, `${group} saknas i data/arter.json`);
    assert.equal(color.toLowerCase(), art.color.toLowerCase(), `${group}: färgen i spridning.json och arter.json ska vara densamma`);
  }
  for (const item of spridning.items) assert.ok(species.some(s => s.id === item.group), `${item.id}: ${item.group} är ingen art`);
});

test('legenden ger varje post artens färg och märke, och faller tillbaka på spridning.json utan arter', () => {
  const layer = new SpreadLayer();
  layer.enabled = true;
  layer.setData(spridning, species);
  const sapiens = species.find(s => s.id === 'sapiens');
  layer.update({ year: -60000 });
  const items = layer.legendItems().items;
  assert.ok(items.length > 0);
  const own = items.filter(i => spridning.items.find(x => x.id === i.id).group === 'sapiens');
  assert.ok(own.length > 0);
  for (const i of own) {
    assert.equal(i.color, sapiens.color);
    assert.deepEqual(i.species.marker, sapiens.marker);
    assert.ok(i.species.name);
  }
  const bare = new SpreadLayer();
  bare.enabled = true;
  bare.setData(spridning);
  bare.update({ year: -60000 });
  for (const i of bare.legendItems().items) { assert.equal(i.species, null); assert.match(i.color, /^#[0-9a-f]{6}$/i); }
});
