// Teckenförklaring för kategorierna (#4362, docs/beslut/2026-12-22-teckenforklaring-4362.md): ett rutnät i Hjälp ur CATEGORIES, CAT_ICON och CAT_SHAPE.
// Provet låser att rutnätet följer modellen utan egen lista: en kategori som läggs till eller tas bort syns eller försvinner, en kategori utan symbol
// visar bara färg och form, och varje ruta har ett namn i text. Webbläsarprovet (mått, fokus, mobil 400 px) ligger i tests/webblasare.mjs.
// Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { CATEGORIES, CAT_ICON, CAT_SHAPE } from '../js/model.js';
import { legendRows, renderCategoryLegend } from '../js/ui/kategoriforklaring.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];

/** Ett minimalt dokument som räcker för renderCategoryLegend (ingen jsdom i repot). */
function fakeDoc() {
  const el = tag => ({
    tag, children: [], dataset: {}, attrs: {}, style: { props: {}, setProperty(k, v) { this.props[k] = v; } }, className: '', textContent: '', src: '', alt: '',
    setAttribute(k, v) { this.attrs[k] = v; }, append(...c) { this.children.push(...c); }, replaceChildren(...c) { this.children = c; },
  });
  const doc = { createElement: el };
  const list = el('ul'); list.ownerDocument = doc;
  return list;
}
const names = li => li.children.find(c => c.className === 'cat-name').textContent;

test('rutnätet har en rad per kategori i den fasta ordningen, med namn och färg ur CATEGORIES', () => {
  const rows = legendRows();
  assert.equal(rows.length, CATEGORIES.length);
  assert.deepEqual(rows.map(r => r.id), CATEGORIES.map(c => c.id));
  for (const [i, r] of rows.entries()) {
    assert.ok(r.name && typeof r.name === 'string', `${r.id}: namn saknas`);
    assert.equal(r.color, CATEGORIES[i].color);
    assert.equal(r.icon, CAT_ICON[r.id] ?? null);
    assert.equal(r.shape, CAT_SHAPE[r.id] ?? null);
  }
});

test('en kategori som läggs till eller tas bort syns eller försvinner utan annan ändring; saknas symbolen finns bara färg och form', () => {
  const extra = { id: 'ny', name: { sv: 'Ny kategori' }, color: '#123456' };
  const rows = legendRows([...CATEGORIES, extra]);
  assert.equal(rows.length, CATEGORIES.length + 1);
  assert.deepEqual(rows.at(-1), { id: 'ny', name: 'Ny kategori', color: '#123456', icon: null, shape: null });
  assert.equal(legendRows(CATEGORIES.slice(1)).length, CATEGORIES.length - 1);
  assert.equal(legendRows(CATEGORIES.slice(1)).some(r => r.id === CATEGORIES[0].id), false);

  const list = renderCategoryLegend(fakeDoc(), rows);
  assert.equal(list.children.length, CATEGORIES.length + 1);
  const ny = list.children.at(-1);
  assert.equal(names(ny), 'Ny kategori');
  const [dot, sym] = ny.children;
  assert.equal(dot.style.props['--dot'], '#123456');
  assert.equal('shape' in dot.dataset, false, 'ingen form: en rund prick');
  assert.equal(sym.children.length, 0, 'ingen symbol: ingen bild');
  assert.ok('none' in sym.dataset, 'en tom plats så att namnen står i rad');
});

test('varje ruta har namnet som text, och pricken, formen och symbolen är dekor utan eget namn', () => {
  const list = renderCategoryLegend(fakeDoc());
  assert.equal(list.children.length, CATEGORIES.length);
  for (const li of list.children) {
    const [dot, sym, name] = li.children;
    assert.ok(name.textContent.length > 2, `${li.dataset.legendCat}: namnet saknas`);
    assert.equal(dot.attrs['aria-hidden'], 'true');
    assert.equal(sym.attrs['aria-hidden'], 'true');
    for (const img of sym.children) assert.equal(img.alt, '', 'symbolen har tom alt: namnet bär betydelsen');
  }
  const krig = list.children.find(li => li.dataset.legendCat === 'krig');
  assert.equal(krig.children[1].children[0].src, 'img/icons/swords.svg');
  const religion = list.children.find(li => li.dataset.legendCat === 'religion');
  assert.equal(religion.children[0].dataset.shape, 'triangle');
});

test('CAT_ICON och CAT_SHAPE hör till riktiga kategorier och varje symbolfil finns (annars skulle de tyst utebli i rutnätet)', () => {
  const ids = new Set(CATEGORIES.map(c => c.id));
  for (const id of Object.keys(CAT_ICON)) assert.ok(ids.has(id), `CAT_ICON: ${id} är ingen kategori`);
  for (const id of Object.keys(CAT_SHAPE)) assert.ok(ids.has(id), `CAT_SHAPE: ${id} är ingen kategori`);
  for (const icon of new Set(Object.values(CAT_ICON))) assert.ok(existsSync(new URL(`../img/icons/${icon}.svg`, import.meta.url)), `img/icons/${icon}.svg saknas`);
});

test('alla kategorier har en egen symbol (#4362, steg 2): filen finns, är en ren SVG i ikonstilen, och ingen symbol delas av två kategorier', () => {
  for (const c of CATEGORIES) assert.ok(CAT_ICON[c.id], `${c.id} saknar symbol i CAT_ICON`);
  const files = CATEGORIES.map(c => CAT_ICON[c.id]);
  const delade = files.filter((f, i) => files.indexOf(f) !== i);
  assert.deepEqual(delade, [], `symbolen delas av flera kategorier: ${delade.join(', ')}`);
  for (const f of files) {
    const svg = read(`img/icons/${f}.svg`);
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 24 24"[^>]*>[\s\S]*<\/svg>\s*$/, `${f}.svg är ingen SVG med 24-ruta`);
    assert.match(svg, /fill="none" stroke="#ecdfc2" stroke-width="1\.6" stroke-linecap="round" stroke-linejoin="round"/, `${f}.svg följer inte ikonstilen (linje 1,6, rundade ändar)`);
    assert.doesNotMatch(svg, /<script|<image|<use|<style|href=|data:|onload|<!\[CDATA|<foreignObject/i, `${f}.svg har inbäddat eller hämtat innehåll`);
    const taggar = svg.match(/<(\w+)/g).map(t => t.slice(1));
    const oppna = svg.match(/<(?!\/)(\w+)[^>]*[^/]>/g) ?? [], stang = svg.match(/<\/\w+>/g) ?? [];
    assert.ok(taggar.length > 1, `${f}.svg är tom`);
    assert.equal(oppna.length, stang.length, `${f}.svg har taggar som inte stängs`);
  }
});

test('Hjälp har avsnittet och genvägen i Lager är kopplad; texterna finns på alla fem språk', () => {
  const html = read('index.html');
  const markers = html.slice(html.indexOf('<details id="help-markers"'), html.indexOf('</details>', html.indexOf('<details id="help-markers"')));
  assert.match(markers, /<summary data-i18n="help\.marks">/, 'rutnätet ligger under Markörer, klungor och religioner');
  assert.match(markers, /<ul id="help-cats" class="cat-legend"/);
  assert.match(markers, /<h3 id="help-cats-h" class="help-cats-h" tabindex="-1" data-i18n="help\.cats">/);
  assert.doesNotMatch(markers, /data-cat=/, 'rutnätet byggs av js/ui/kategoriforklaring.js, inte skrivs för hand');
  const main = read('js/main.js');
  assert.match(main, /renderCategoryLegend\(\$\('help-cats'\)\)/);
  assert.match(main, /layers\.onCategorySymbols = /);
  const layers = read('js/ui/layers.js');
  assert.match(layers, /layers\.catLegend/);
  assert.match(layers, /aria-controls', 'help'/);
  assert.doesNotMatch(read('js/ui/kategoriforklaring.js'), /addEventListener/, 'rutnätet är bara text; Hjälp öppnas via stängregistret (js/surfaces.js)');
  for (const l of LANGS) {
    const d = JSON.parse(read(`data/ui/${l}.json`));
    for (const k of ['help.cats', 'help.catsT', 'layers.catLegend']) assert.ok(typeof d[k] === 'string' && d[k].length > 3, `${l}: ${k} saknas`);
    assert.doesNotMatch(d['help.catsT'], /\b14\b|\bfem\b|\bfive\b/i, `${l}: texten får inte hårdkoda antalet kategorier eller former`);
  }
});
