// Klimatzoner (#3802, del av #55): raden klimatzoner i data/bildlager.json (Beck m.fl. 2023, Köppen–Geiger). Provet gäller periodernas gränser (ingen skiva före 1901),
// texterna och krediten på fem språk, siffrorna i texterna mot artikeln, regeln mot att läsa zonerna ihop med riken och religion, och färgerna (samma i bilden,
// i CSS och i teckenförklaringen, och möjliga att skilja åt också vid färgblindhet). Körs med node --test 'tests/*.test.mjs'.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { imageRows, sliceAt, sliceCoverage, imageNotes } from '../js/layers/images.js';
import { hexToRgb, kontrast, skillnadFargblind } from './farg-berakning.mjs';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url));
const json = p => JSON.parse(read(p).toString('utf8'));
const doc = json('data/bildlager.json');
const row = doc.layers.find(r => r.id === 'klimatzoner');
const css = read('css/style.css').toString('utf8');
const cssVar = name => css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))[1];
const LANG = ['sv', 'en', 'de', 'es', 'fr'];
const PERIODER = [[1901, 1930], [1931, 1960], [1961, 1990], [1991, 2020]];

test('raden finns som lager i gruppen perspektiv, med namn och anmärkning på fem språk, och ingen skiva gäller före 1901', () => {
  assert.ok(row, 'raden klimatzoner saknas');
  assert.equal(row.kind, 'lager');
  assert.equal(row.group, 'perspective');
  assert.ok(imageRows(doc).some(r => r.id === 'klimatzoner'));
  for (const f of [row.name, row.note]) for (const l of LANG) assert.ok(f[l]?.length > 3, `${l} saknas`);
  assert.equal(row.name.sv, 'Klimatzoner (1901–2020)');
  assert.match(row.note.sv, /finns från 1901/);
  assert.equal(row.slices.length, 4);
  assert.deepEqual(row.slices.map(x => [x.from, x.to]), PERIODER);
  for (const [i, x] of row.slices.entries()) {
    assert.equal(sliceAt(row.slices, PERIODER[i][0])?.id, x.id, `första året i ${x.id}`);
    assert.equal(sliceAt(row.slices, PERIODER[i][1])?.id, x.id, `sista året i ${x.id}`);
    assert.ok(!x.fixed, 'zonerna följer tidsreglaget');
  }
  for (const y of [-3000, 0, 1500, 1900, 2021, 2025]) assert.equal(sliceAt(row.slices, y), null, `år ${y}: ingen skiva`);
  const span = sliceCoverage(row.slices);
  assert.equal(span.from, 1901);
  assert.equal(span.to, 2020);
  assert.deepEqual([span.approxFrom, span.approxTo], [false, false], 'gränserna 1901 och 2020 är exakta, så raden säger inte "cirka"');
});

test('varje skiva har rubrik, osäkerhetstext, kredit och källa på fem språk; siffrorna stämmer med artikelns tabell och regeln mot att läsa zonerna ihop med riken och religion står i texten', () => {
  // Beck m.fl. 2023, tabellen över träffsäkerheten: stationer och andel rätt i fem huvudgrupper per period
  const tabell = { 'klimatzoner-1901-1930': [3783, '94,2'], 'klimatzoner-1931-1960': [7667, '94,7'], 'klimatzoner-1961-1990': [16417, '92,4'], 'klimatzoner-1991-2020': [19643, '91,7'] };
  for (const x of row.slices) {
    for (const f of ['title', 'caveat', 'credit']) for (const l of LANG) assert.ok(x[f]?.[l]?.length > 10, `${x.id}.${f}.${l}`);
    const per = x.id.replace('klimatzoner-', '').replace('-', '–');
    assert.equal(x.title.sv, `Klimatet under perioden ${per}, räknat ur mätningar`);
    assert.deepEqual(x.sources, ['beck-2023-koppen']);
    assert.equal(x.review, 'source-checked');
    assert.match(x.license, /CC BY 4\.0/);
    assert.match(x.credit.sv, /CC BY 4\.0/, 'kreditraden anger licensen');
    assert.match(x.credit.sv, /Scientific Data 10:724/);
    const [n, pc] = tabell[x.id];
    assert.ok(x.caveat.sv.includes(`${String(n).replace(/\B(?=(\d{3})+$)/g, ' ')} väderstationer`), `${x.id}: antalet stationer`);
    assert.ok(x.caveat.sv.includes(`${pc} % av stationerna`), `${x.id}: andelen rätt`);
    assert.match(x.caveat.sv, /Före 1901 finns inga sådana kartor/);
    assert.match(x.caveat.sv, /förklarar inte rikenas eller religionernas utbredning/);
    for (const l of LANG) assert.match(x.caveat[l], /1901/, `${x.id}: texten på ${l} nämner 1901`);
  }
});

test('teckenförklaringen: fem huvudgrupper med ord, och krediten och källan följer med', () => {
  assert.deepEqual(row.keys.map(k => k.swatch), ['zon-a', 'zon-b', 'zon-c', 'zon-d', 'zon-e']);
  for (const [i, k] of row.keys.entries()) for (const l of LANG) assert.ok(k.text[l]?.startsWith('ABCDE'[i] + ' '), `${k.swatch}.${l}: ${k.text[l]}`);
  assert.deepEqual(row.keys.map(k => k.text.sv), ['A Tropiskt', 'B Torrt: öken och stäpp', 'C Tempererat', 'D Kallt', 'E Polärt']);
  const built = imageRows(doc).filter(r => r.id === 'klimatzoner').map(r => ({ row: r, layer: { active: sliceAt(r.slices, 1975) } }));
  const [note] = imageNotes(built, { 'beck-2023-koppen': { title: 'Beck m.fl. 2023', url: 'https://doi.org/10.6084/m9.figshare.21789074.v2' } });
  assert.equal(note.title, 'Klimatet under perioden 1961–1990, räknat ur mätningar');
  assert.equal(note.keys.length, 5);
  assert.equal(note.sources.length, 1);
  assert.match(note.credit, /Beck/);
  assert.deepEqual(imageNotes([{ row, layer: { active: sliceAt(row.slices, 1850) } }]), [], 'före 1901 finns ingen anteckning i teckenförklaringen');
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

test('färgerna: samma i bilden, i CSS och i teckenförklaringen; lätta att skilja åt också vid färgblindhet', () => {
  const farger = ['a', 'b', 'c', 'd', 'e'].map(k => cssVar(`--zon-${k}`));
  for (const x of row.slices) {
    const png = pngPalett(read(x.file));
    assert.equal(png.colorType, 3, `${x.file}: palett-PNG`);
    assert.deepEqual([png.w, png.h], [x.width, x.height], `${x.file}: måtten i datan`);
    assert.deepEqual(png.pal.slice(1, 6).map(c => c.slice(0, 3)), farger.map(hexToRgb), `${x.file}: palettens färger är --zon-a..e`);
    assert.equal(png.pal[0][3], 0, `${x.file}: klass 0 (hav) är genomskinlig`);
  }
  // Ljushetens ordning: A mörkast, E ljusast, så att grupperna går att skilja även i gråskala
  const kontrastMotSvart = farger.map(f => kontrast(hexToRgb(f), [0, 0, 0]));
  assert.ok(kontrastMotSvart[0] < kontrastMotSvart[3] && kontrastMotSvart[3] < kontrastMotSvart[2] && kontrastMotSvart[2] < kontrastMotSvart[1] && kontrastMotSvart[1] < kontrastMotSvart[4], `ljushetens ordning: ${kontrastMotSvart.map(v => v.toFixed(1))}`);
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) assert.ok(skillnadFargblind(farger[i], farger[j]) >= 8, `${'ABCDE'[i]}/${'ABCDE'[j]}: ${skillnadFargblind(farger[i], farger[j]).toFixed(1)}`);
  // Swatcharna i teckenförklaringen har sina CSS-klasser
  for (const [i, k] of 'abcde'.split('').entries()) assert.match(css, new RegExp(`\\.religion-legend \\.rl-zon-${k} \\{ background: var\\(--zon-${k}\\); \\}`), `rl-zon-${k}`);
});

test('bilderna är små: högst 150 KB per period', () => {
  for (const x of row.slices) assert.ok(read(x.file).length <= 150 * 1024, `${x.file}: ${read(x.file).length} byte`);
});
