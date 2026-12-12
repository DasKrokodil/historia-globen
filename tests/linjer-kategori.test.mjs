// Linjernas kategori (beslut 2026-12-11, docs/beslut/2026-12-11-linjer-kategori-och-synlighet.md): en linje får
// `upptackter`, `ekonomi` eller `vetenskap`, kategorin har en färg i model.js, och en linje kopplad till en händelse
// får samma kategori som händelsen när den kategorin är tillåten för linjer.
// node --test tests/linjer-kategori.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const ALLOWED = read('schemas/route.schema.json');
const enumOf = obj => {
  if (obj && typeof obj === 'object') {
    if (obj.category?.enum) return obj.category.enum;
    for (const v of Object.values(obj)) { const r = enumOf(v); if (r) return r; }
  }
  return null;
};
const allowed = enumOf(ALLOWED);
const routes = read('data/routes/index.json').files.flatMap(f => read(f).routes);
const events = new Map(readdirSync(new URL('../data/handelser/', import.meta.url))
  .filter(f => f.endsWith('.json'))
  .flatMap(f => { const d = read(`data/handelser/${f}`); return Array.isArray(d) ? d : d.events; })
  .map(e => [e.id, e]));
const modelSrc = readFileSync(new URL('../js/model.js', import.meta.url), 'utf8');

test('linjernas tillåtna kategorier är upptackter, ekonomi och vetenskap', () => {
  assert.deepEqual([...allowed].sort(), ['ekonomi', 'upptackter', 'vetenskap']);
});

test('varje tillåten linjekategori har en färg i model.js', () => {
  for (const c of allowed) assert.match(modelSrc, new RegExp(`id: '${c}',[^\\n]*color: '#[0-9a-f]{6}'`), c);
});

test('varje linje har en tillåten kategori', () => {
  for (const r of routes) assert.ok(allowed.includes(r.category), `${r.id}: ${r.category}`);
});

test('en linje kopplad till en händelse har händelsens kategori när den är tillåten', () => {
  for (const r of routes) {
    const e = r.event && events.get(r.event);
    if (!e || !allowed.includes(e.category)) continue;
    assert.equal(r.category, e.category, `${r.id} (händelse ${e.id})`);
  }
});

// Skuggbandet 1919 som linje (pilot, #3387, docs/beslut/2026-12-11-skuggband-pilot-1919.md): mittlinjen ur NASA:s
// bantabell, högst source-checked, kategori vetenskap, inget flöde, och temat Himlen slår på vyn Resor.
test('skuggbandets mittlinje 1919 är en källbelagd linje som syns i temat Himlen', () => {
  const r = routes.find(x => x.id === 'solformorkelsen-1919-mittlinje');
  assert.ok(r, 'linjen finns i en fil som index.json listar');
  assert.equal(r.category, 'vetenskap');
  assert.equal(r.review, 'source-checked');
  assert.equal(r.start, 1919); assert.equal(r.end, 1919); assert.equal(r.edtf, '1919-05-29');
  assert.ok(events.has(r.event), `händelsen ${r.event} finns`);
  const src = new Set(read('data/sources.json').sources.map(s => s.id));
  for (const id of [...r.sources, ...r.legs.flatMap(l => l.sources)]) assert.ok(src.has(id), `källan ${id} finns`);
  assert.ok(r.sources.includes('nasa-espenak-se1919-bantabell'));
  for (const lang of ['sv', 'en', 'de', 'es', 'fr']) {
    assert.ok(r.title[lang] && r.summary[lang] && r.note.text[lang], `text på ${lang}`);
    assert.ok(r.summary[lang].length <= 300, `summary ${lang} högst 300 tecken`);
  }
  assert.equal(r.legs.length, 1);
  const [leg] = r.legs;
  assert.equal(leg.flow, undefined, 'inget flöde');
  // Bantabellen: ändpunkt vid soluppgång, en punkt per minut 11.30–14.47 och ändpunkt vid solnedgång
  assert.equal(leg.path.length, 200);
  assert.deepEqual(leg.path[0], [-75.105, -19.7133]);
  assert.deepEqual(leg.path.at(-1), [42.4933, -12.4117]);
  for (let i = 1; i < leg.path.length; i++) assert.ok(leg.path[i][0] > leg.path[i - 1][0], 'mittlinjen går österut');
  const himlen = read('data/teman.json').themes.find(th => th.id === 'himlen');
  assert.equal(himlen.view, 'resor');
});
