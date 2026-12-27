// Skog förr (#3798, del av #3667): raden skog-forr i data/bildlager.json, 25 tidsfönster ur LandClimII (Europa) och LegacyVegetation (Nordamerika, #3799). Provet gäller fönstrens
// gränser mot data/utkast/skog-forr/fonster.json, att ingen skiva gäller före 9751 f.Kr. eller efter 1949, texterna och krediten på fem språk, att märket
// "uppskattning ur pollen, inte en karta från tiden" står i varje rubrik, och färgerna (samma i bilden, i CSS och i teckenförklaringen).
// Körs med node --test 'tests/*.test.mjs'.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { imageRows, sliceAt, sliceCoverage, imageNotes } from '../js/layers/images.js';
import { hexToRgb, skillnadFargblind } from './farg-berakning.mjs';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url));
const json = p => JSON.parse(read(p).toString('utf8'));
const doc = json('data/bildlager.json');
const row = doc.layers.find(r => r.id === 'skog-forr');
const fonster = json('data/utkast/skog-forr/fonster.json');
const css = read('css/style.css').toString('utf8');
const cssVar = name => css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))[1];
const LANG = ['sv', 'en', 'de', 'es', 'fr'];

test('raden finns som lager i gruppen perspektiv med namn och anmärkning på fem språk, och 25 skivor som följer fönstren i fonster.json', () => {
  assert.ok(row, 'raden skog-forr saknas');
  assert.equal(row.kind, 'lager');
  assert.equal(row.group, 'perspective');
  assert.ok(imageRows(doc).some(r => r.id === 'skog-forr'));
  for (const f of [row.name, row.note]) for (const l of LANG) assert.ok(f[l]?.length > 3, `${l} saknas`);
  assert.equal(row.name.sv, 'Skog förr (pollen, uppskattning)');
  assert.match(row.note.sv, /inte en karta från tiden/);
  assert.equal(row.slices.length, 25);
  assert.equal(fonster.fonster.length, 25);
  for (const [i, x] of row.slices.entries()) {
    const w = fonster.fonster[i];
    assert.equal(x.id, `skog-forr-${String(w.fonster).padStart(2, '0')}`);
    assert.equal(x.file, `images/lager/${w.bild}`);
    assert.deepEqual([x.from, x.to], [w.from, w.to], `${x.id}: åren ur fonster.json`);
    assert.deepEqual(x.bounds, fonster.ruta, `${x.id}: kartans ruta`);
    assert.equal(x.width, 225 * fonster.faktor);
    assert.equal(x.height, 70 * fonster.faktor);
  }
  // Fönstren ansluter, nyaste först i filen; 1850–1949 är det yngsta och 9751–9252 f.Kr. det äldsta
  for (let i = 0; i < 24; i++) assert.equal(row.slices[i + 1].to + 1, row.slices[i].from, `fönster ${i + 1} och ${i + 2} ansluter`);
  assert.deepEqual([row.slices[0].from, row.slices[0].to], [1850, 1949]);
  assert.deepEqual([row.slices[24].from, row.slices[24].to], [-9750, -9251]);
});

test('ingen skiva gäller före 9751 f.Kr. eller efter 1949, och rätt skiva gäller däremellan', () => {
  for (const y of [-20000, -9751, 1950, 2000, 2025]) assert.equal(sliceAt(row.slices, y), null, `år ${y}`);
  assert.equal(sliceAt(row.slices, -9750).id, 'skog-forr-25');
  assert.equal(sliceAt(row.slices, 1949).id, 'skog-forr-01');
  assert.equal(sliceAt(row.slices, 1850).id, 'skog-forr-01');
  assert.equal(sliceAt(row.slices, 1849).id, 'skog-forr-02');
  assert.equal(sliceAt(row.slices, 1500).id, 'skog-forr-03');
  assert.equal(sliceAt(row.slices, 0).id, 'skog-forr-06');
  const span = sliceCoverage(row.slices);
  assert.equal(span.from, -9750);
  assert.equal(span.to, 1949);
  assert.equal(span.approxFrom, true, 'den äldsta gränsen är ungefärlig');
  assert.equal(span.approxTo, false, 'den yngsta gränsen (1949) är exakt, så raden säger inte cirka 2000');
});

test('varje skiva har rubrik med märket, osäkerhetstext, kredit och källa på fem språk', () => {
  for (const x of row.slices) {
    for (const f of ['title', 'caveat', 'credit']) for (const l of LANG) assert.ok(x[f]?.[l]?.length > 10, `${x.id}.${f}.${l}`);
    assert.match(x.title.sv, /uppskattning ur pollen, inte en karta från tiden/, `${x.id}: märket i rubriken`);
    assert.match(x.title.en, /estimate from pollen, not a map from the time/);
    assert.deepEqual(x.sources, ['landclim2-reveals-europa', 'legacyvegetation-nordamerika']);
    assert.equal(x.review, 'source-checked');
    assert.match(x.license, /CC BY 4\.0/);
    assert.match(x.credit.sv, /CC BY 4\.0/, 'kreditraden anger licensen');
    assert.match(x.credit.sv, /Earth System Science Data 14:1581–1619/);
    assert.match(x.credit.sv, /PANGAEA\.963612, CC BY 4\.0/, 'krediten för Nordamerika (#3799)');
    assert.match(x.caveat.sv, /hela tidsfönstret/);
    assert.match(x.caveat.sv, /Randiga rutor är osäkrare/);
    assert.match(x.caveat.sv, /bara Europa och Nordamerika/);
    assert.ok(x.opacity > 0 && x.opacity <= 1);
  }
  assert.match(row.slices[0].title.sv, /1850–1949/);
  assert.match(row.slices[5].title.sv, /251 f\.Kr\.–249 e\.Kr\./);
  assert.match(row.slices[24].title.sv, /9751–9252 f\.Kr\./);
  assert.match(row.slices[24].title.en, /9751–9252 BC/);
  assert.match(row.slices[0].caveat.sv, /Efter 1949 visar lagret Skog i dag/, 'första fönstret pekar på Skog i dag');
});

test('teckenförklaringen: fyra klasser och randiga rutor med ord, och krediten och källan följer med', () => {
  assert.deepEqual(row.keys.map(k => k.swatch), ['skog-1', 'skog-2', 'skog-3', 'skog-4', 'skog-osaker']);
  for (const k of row.keys) for (const l of LANG) assert.ok(k.text[l]?.length > 6, `${k.swatch}.${l}`);
  assert.deepEqual(row.keys.map(k => k.text.sv).slice(0, 4), ['Under 20 % träd', '20–40 % träd', '40–60 % träd', 'Minst 60 % träd']);
  const built = imageRows(doc).filter(r => r.id === 'skog-forr').map(r => ({ row: r, layer: { active: sliceAt(r.slices, 1500) } }));
  const [note] = imageNotes(built, { 'landclim2-reveals-europa': { title: 'LandClimII', url: 'https://doi.org/10.1594/PANGAEA.937075' }, 'legacyvegetation-nordamerika': { title: 'LegacyVegetation', url: 'https://doi.org/10.1594/PANGAEA.963612' } });
  assert.match(note.title, /^Skog förr, 1250–1599: uppskattning ur pollen/);
  assert.equal(note.keys.length, 5);
  assert.equal(note.sources.length, 2);
  assert.deepEqual(imageNotes([{ row, layer: { active: sliceAt(row.slices, 1960) } }]), [], 'efter 1949 finns ingen anteckning');
});

/** Paletten och alfa ur en palett-PNG (färgtyp 3). */
function pngPalett(buf) {
  let pos = 8, plte, trns, ihdr;
  while (pos < buf.length) {
    const n = buf.readUInt32BE(pos), typ = buf.toString('latin1', pos + 4, pos + 8), kropp = buf.subarray(pos + 8, pos + 8 + n);
    if (typ === 'PLTE') plte = kropp; else if (typ === 'tRNS') trns = kropp; else if (typ === 'IHDR') ihdr = kropp;
    pos += 12 + n;
  }
  return { w: ihdr.readUInt32BE(0), h: ihdr.readUInt32BE(4), colorType: ihdr[9], pal: Array.from({ length: plte.length / 3 }, (_, i) => [plte[3 * i], plte[3 * i + 1], plte[3 * i + 2], trns[i] ?? 255]) };
}

test('färgerna: samma i bilden, i CSS och i teckenförklaringen; lätta att skilja åt också vid färgblindhet; och skilda från Odlad mark', () => {
  const farger = [1, 2, 3, 4].map(k => cssVar(`--skog-${k}`));
  for (const x of row.slices) {
    const png = pngPalett(read(x.file));
    assert.equal(png.colorType, 3, `${x.file}: palett-PNG`);
    assert.deepEqual([png.w, png.h], [x.width, x.height], `${x.file}: måtten i datan`);
    assert.deepEqual(png.pal.slice(1, 5).map(c => c.slice(0, 3)), farger.map(hexToRgb), `${x.file}: palettens första fyra färger är --skog-1..4`);
    assert.deepEqual(png.pal.slice(5, 9).map(c => c.slice(0, 3)), farger.map(hexToRgb), `${x.file}: de randiga klasserna har samma färger`);
    assert.equal(png.pal[0][3], 0, `${x.file}: klass 0 är genomskinlig`);
  }
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(skillnadFargblind(farger[i], farger[j]) >= 8, `klass ${i + 1}/${j + 1}: ${skillnadFargblind(farger[i], farger[j]).toFixed(1)}`);
  // Skilda från Odlad mark (--odling-1..3), också vid färgblindhet
  for (const f of farger) for (const k of [1, 2, 3]) assert.ok(skillnadFargblind(f, cssVar(`--odling-${k}`)) >= 5, `${f} mot --odling-${k}: ${skillnadFargblind(f, cssVar(`--odling-${k}`)).toFixed(1)}`);
  for (const k of ['1', '2', '3', '4']) assert.match(css, new RegExp(`\\.religion-legend \\.rl-skog-${k} \\{ background: var\\(--skog-${k}\\); \\}`), `rl-skog-${k}`);
  assert.match(css, /\.religion-legend \.rl-skog-osaker \{ background: repeating-linear-gradient\(-45deg, var\(--skog-3\)/, 'randig ruta i teckenförklaringen');
});

test('bilderna är små: högst 16 KB per fönster (två världsdelar sedan #3799)', () => {
  for (const x of row.slices) assert.ok(read(x.file).length <= 16 * 1024, `${x.file}: ${read(x.file).length} byte`);
});
