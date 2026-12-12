// Odlad mark (#3452, del av #8): raden odlad-mark i data/bildlager.json (HYDE 3.2.1). Provet gäller skivornas gränser (närmaste steg, ingen toning),
// nedtoningen före år 1, texterna och krediten, färgerna (samma i bilden, i CSS och i teckenförklaringen, med kontrast mot kartans land) och att
// summan i texten är den som skriptet räknade fram (data/hyde/odling-summor.json). Körs med node --test 'tests/*.test.mjs'.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { imageRows, sliceAt, sliceCoverage, imageNotes } from '../js/layers/images.js';
import { hexToRgb, kontrast, skillnadFargblind } from './farg-berakning.mjs';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url));
const json = p => JSON.parse(read(p).toString('utf8'));
const doc = json('data/bildlager.json');
const row = doc.layers.find(r => r.id === 'odlad-mark');
const css = read('css/style.css').toString('utf8');
const cssVar = name => css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))[1];
const summor = Object.fromEntries(json('data/hyde/odling-summor.json').steg.map(r => [r.steg, r]));
const LANG = ['sv', 'en', 'de', 'es', 'fr'];

// Stegens astronomiska år (tools/hyde_odling.py, STEG): 4000 f.Kr. = -3999, HYDE:s 0AD = år 1
const STEG = [['4000BC', -3999], ['0AD', 1], ['1000AD', 1000], ['1500AD', 1500], ['1800AD', 1800], ['1900AD', 1900], ['1950AD', 1950], ['2000AD', 2000]];

test('raden finns som lager i gruppen perspektiv, avslagen från början, med namn och märkning på fem språk', () => {
  assert.ok(row, 'raden odlad-mark saknas');
  assert.equal(row.kind, 'lager');
  assert.deepEqual(imageRows(doc).map(r => r.id).includes('odlad-mark'), true);
  for (const f of [row.name, row.note]) for (const l of LANG) assert.ok(f[l]?.length > 3, `${l} saknas`);
  assert.match(row.name.sv, /uppskattning/, 'namnet säger uppskattning');
  assert.match(row.note.sv, /Modellerad uppskattning \(HYDE 3\.2\)/, 'märkningen i radens anmärkning');
  assert.match(row.note.en, /Modelled estimate \(HYDE 3\.2\)/);
});

test('skivorna gäller närmaste steg: gränserna ligger mitt emellan stegen, utan glapp, överlapp eller toning', () => {
  const slices = row.slices;
  // En skiva per steg (år 1 delas i före och efter år 1, med samma fil)
  const filer = [...new Set(slices.map(s => s.file))];
  assert.equal(filer.length, STEG.length, 'en bild per steg');
  for (let i = 1; i < slices.length; i++) assert.equal(slices[i].from, slices[i - 1].to + 1, `${slices[i].id}: glapp eller överlapp`);
  assert.equal(slices[0].from, -4499, 'skivan 4000 f.Kr. börjar -4499');
  assert.equal(slices.at(-1).to, undefined, 'senaste skivan gäller tills vidare');
  // Varje år ger bilden för närmaste steg (vid jämna avstånd ligger gränsen på det senare steget)
  for (const [namn, ar] of STEG) {
    const file = `images/lager/odlad-mark-${namn.toLowerCase()}.png`;
    assert.equal(sliceAt(slices, ar).file, file, `${namn}: steget självt`);
  }
  for (let y = -4499; y <= 2026; y += 7) {
    const narmast = STEG.reduce((a, b) => (Math.abs(b[1] - y) < Math.abs(a[1] - y) ? b : a));
    const x = sliceAt(slices, y);
    assert.ok(x, `år ${y} saknar skiva`);
    const dubbel = STEG.filter(s => Math.abs(s[1] - y) === Math.abs(narmast[1] - y)).length > 1;
    if (!dubbel) assert.equal(x.file, `images/lager/odlad-mark-${narmast[0].toLowerCase()}.png`, `år ${y}: närmaste steg är ${narmast[0]}`);
  }
  assert.equal(sliceAt(slices, -4500), null, 'före -4499 visas inget');
  assert.ok(sliceCoverage(slices), 'lagret har ett spann i tiden');
});

test('bilden är nedtonad före år 1 och inte efter', () => {
  for (const x of row.slices) {
    if (x.from < 1) assert.ok(x.opacity > 0 && x.opacity <= 0.55, `${x.id}: nedtonad före år 1 (${x.opacity})`);
    else assert.equal(x.opacity, 1, `${x.id}: inte nedtonad från år 1`);
    assert.ok(x.to == null || x.to <= 0 || x.from >= 1, `${x.id}: ingen skiva går över gränsen vid år 1`);
  }
  assert.match(row.slices[0].caveat.sv, /nedtonad/, 'texten säger varför bilden är nedtonad');
});

test('varje skiva har rubrik med märkningen, osäkerhetstext, kredit och källor på fem språk, och summan stämmer med skriptets', () => {
  for (const x of row.slices) {
    for (const f of ['title', 'caveat', 'credit']) for (const l of LANG) assert.ok(x[f]?.[l]?.length > 10, `${x.id}.${f}.${l}`);
    for (const l of LANG) assert.match(x.title[l], /HYDE 3\.2/, `${x.id}: rubriken säger HYDE 3.2 (${l})`);
    assert.deepEqual(x.sources, ['hyde-3-2-1', 'klein-goldewijk-2017-essd']);
    assert.equal(x.review, 'source-checked');
    assert.match(x.license, /CC BY 3\.0/);
    assert.match(x.credit.sv, /CC BY 3\.0/, 'kreditraden anger licensen');
    assert.match(x.caveat.sv, /Bete ingår inte/);
    assert.match(x.caveat.sv, /mindre än 5 %/);
  }
  // Summan i texten: stegets summa avrundad till hela miljoner hektar, som artikelns tabeller
  for (const x of row.slices) {
    const steg = x.file.match(/odlad-mark-(.*)\.png/)[1].toUpperCase();
    const mha = Math.round(summor[steg].summa_Mha);
    assert.match(x.caveat.sv, new RegExp(`cirka ${String(mha).replace(/\B(?=(\d{3})+$)/, ' ')} miljoner hektar`), `${x.id}: ${mha} Mha i texten`);
    assert.equal(summor[steg].stammer, true, `${steg}: summan stämmer med artikeln`);
  }
});

test('teckenförklaringen: tre klasser med ord, och krediten och källorna följer med', () => {
  assert.deepEqual(row.keys.map(k => k.swatch), ['crop1', 'crop2', 'crop3']);
  for (const k of row.keys) for (const l of LANG) assert.ok(k.text[l]?.length > 10, `${k.swatch}.${l}`);
  assert.match(row.keys[0].text.sv, /5–20 %/); assert.match(row.keys[1].text.sv, /20–50 %/); assert.match(row.keys[2].text.sv, /minst 50 %/);
  const built = imageRows(doc).filter(r => r.id === 'odlad-mark').map(r => ({ row: r, layer: { active: sliceAt(r.slices, 1500) } }));
  const [note] = imageNotes(built, { 'hyde-3-2-1': { title: 'HYDE', url: 'https://doi.org/10.17026/DANS-25G-GEZ3' }, 'klein-goldewijk-2017-essd': { title: 'Artikeln', url: 'https://essd.copernicus.org/articles/9/927/2017/' } });
  assert.match(note.title, /Odlad mark, 1500: modellerad uppskattning \(HYDE 3\.2\)/);
  assert.equal(note.keys.length, 3);
  assert.equal(note.sources.length, 2);
  assert.match(note.credit, /Klein Goldewijk/);
});

/** Paletten och alfa ur en palett-PNG (färgtyp 3): [[r, g, b, a], ...], och bildens mått. */
function pngPalett(buf) {
  let pos = 8, plte, trns, ihdr;
  while (pos < buf.length) {
    const n = buf.readUInt32BE(pos), typ = buf.toString('latin1', pos + 4, pos + 8), kropp = buf.subarray(pos + 8, pos + 8 + n);
    if (typ === 'PLTE') plte = kropp; else if (typ === 'tRNS') trns = kropp; else if (typ === 'IHDR') ihdr = kropp;
    pos += 12 + n;
  }
  return { w: ihdr.readUInt32BE(0), h: ihdr.readUInt32BE(4), colorType: ihdr[9], pal: Array.from({ length: plte.length / 3 }, (_, i) => [plte[3 * i], plte[3 * i + 1], plte[3 * i + 2], trns[i] ?? 255]) };
}

test('färgerna: samma i bilden, i CSS och i teckenförklaringen; minst 3:1 mot kartans land och synliga för färgblinda', () => {
  const farger = [1, 2, 3].map(k => cssVar(`--odling-${k}`));
  const land = hexToRgb(cssVar('--land'));
  for (const x of row.slices) {
    const png = pngPalett(read(x.file));
    assert.equal(png.colorType, 3, `${x.file}: palett-PNG`);
    assert.deepEqual([png.w, png.h], [x.width, x.height], `${x.file}: måtten i datan`);
    assert.deepEqual(png.pal.slice(1).map(c => c.slice(0, 3)), farger.map(hexToRgb), `${x.file}: palettens färger är --odling-1..3`);
    assert.equal(png.pal[0][3], 0, `${x.file}: klass 0 är genomskinlig`);
  }
  for (const f of farger) assert.ok(kontrast(hexToRgb(f), land) >= 3, `${f} mot --land: ${kontrast(hexToRgb(f), land).toFixed(2)}`);
  // Klasserna ska gå att skilja åt också vid färgblindhet (de skiljer sig mest i ljushet)
  for (const [a, b] of [[0, 1], [1, 2]]) assert.ok(skillnadFargblind(farger[a], farger[b]) >= 5, `klass ${a + 1}/${b + 1}: ${skillnadFargblind(farger[a], farger[b]).toFixed(1)}`);
});

test('bilderna är små: högst 25 KB per steg', () => {
  for (const x of row.slices) assert.ok(read(x.file).length <= 25 * 1024, `${x.file}: ${read(x.file).length} byte`);
});
