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

// Skuggbandet 1919 (#3387, #3461): piloten med mittlinjen ersattes av bandet som yta på händelsen (fältet footprint,
// docs/beslut/2026-12-12-footprint-pa-handelse.md, prov i tests/footprint.test.mjs). Ingen linje får komma tillbaka för förmörkelsen,
// och temat Himlen slår inte längre på vyn Resor.
test('skuggbandet 1919 är ingen linje längre, och temat Himlen behöver inte vyn Resor', () => {
  assert.ok(!routes.some(x => x.id === 'solformorkelsen-1919-mittlinje' || x.event === 'eddingtons-formorkelse-pa-principe'));
  assert.ok(events.get('eddingtons-formorkelse-pa-principe')?.footprint, 'bandet ligger på händelsen');
  const himlen = read('data/teman.json').themes.find(th => th.id === 'himlen');
  assert.equal(himlen.view, undefined);
});
