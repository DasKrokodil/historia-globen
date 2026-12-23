// Epoker (#845, #476): formen på data/perioder.json, årtalen i Lgr22 (kursplanen) och de nordiska åldrarna (Historiska museet).
// Körs med node --test 'tests/*.test.mjs'. Appen läser filen i epokknapparna (#965); knapparnas intervall testas i tests/period-range.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = name => JSON.parse(readFileSync(new URL(`../data/${name}`, import.meta.url)));
const doc = read('perioder.json');
const sources = read('sources.json').sources;
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];
const lgr22 = doc.divisions.find(d => d.id === 'lgr22');

test('indelningen lgr22 finns, har namn och en förenklingstext på alla fem språk', () => {
  assert.ok(lgr22);
  for (const key of ['name', 'simplification']) for (const l of LANGS) assert.ok(lgr22[key][l]?.length > 10, `${key}.${l}`);
  assert.match(lgr22.simplification.sv, /förenkling/);
  assert.match(lgr22.simplification.sv, /europacentrerad/);
});

test('de fem perioderna har Skolverkets årtal, i kursplanens ordning', () => {
  // Ur Lgr22, kursplanen i historia, centralt innehåll (Skolverket, öppnad 2026-11-08): "cirka 800–1500",
  // "cirka 1500–1800", "cirka 1800–1900" (åk 4–6), "cirka 1850–1950" och "cirka 1900 till nutid" (åk 7–9).
  assert.deepEqual(lgr22.periods.map(p => [p.start, p.end ?? null, !!p.open, p.grades]), [
    [800, 1500, false, '4–6'], [1500, 1800, false, '4–6'], [1800, 1900, false, '4–6'], [1850, 1950, false, '7–9'], [1900, null, true, '7–9'],
  ]);
});

test('varje period har unikt id, namn på alla språk, EDTF som stämmer med start och slut, källa och granskningsnivå', () => {
  const ids = lgr22.periods.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length);
  const srcIds = new Set(sources.map(s => s.id));
  for (const p of lgr22.periods) {
    for (const l of LANGS) assert.ok(p.name[l]?.length > 3, `${p.id}.name.${l}`);
    const [from, to] = p.edtf.split('/');
    assert.equal(from, `${String(p.start).padStart(4, '0')}~`, `${p.id}: edtf start`);
    assert.equal(to, p.open ? '..' : `${String(p.end).padStart(4, '0')}~`, `${p.id}: edtf slut`);
    assert.ok(p.start <= (p.end ?? Infinity));
    assert.ok(p.sources.length >= 1 && p.sources.every(s => srcIds.has(s)), `${p.id}: källan finns i sources.json`);
    assert.ok(['source-checked', 'two-sources'].includes(p.review), `${p.id}: granskningsnivå`);
  }
});

test('källan är Skolverkets kursplan, bara länkad, och kontrollerad 2026-11-08', () => {
  const src = sources.find(s => s.id === 'skolverket-lgr22-historia');
  assert.ok(src);
  assert.match(src.url, /^https:\/\/www\.skolverket\.se\//);
  assert.match(src.license, /bara länkad/);
  assert.equal(src.checked, '2026-11-08');
});

test('Del 2 (epoknamn utan årtal i läroplanen) är inte med förrän en andra källa är öppnad', () => {
  const names = JSON.stringify(lgr22.periods.map(p => p.name.sv)).toLowerCase();
  for (const word of ['stenålder', 'bronsålder', 'järnålder', 'antiken', 'medeltid']) assert.ok(!names.includes(word), word);
});

const forntid = doc.divisions.find(d => d.id === 'norden-forntid');
const edtfYear = y => (Math.abs(y) > 9999 ? 'Y' : '') + (y < 0 ? '-' : '') + String(Math.abs(y)).padStart(4, '0');

test('Del 2a: de tre nordiska åldrarna har Historiska museets årtal (astronomiska år), i tidsordning och utan glapp', () => {
  // Historiska museet, perioderna i Norden (öppnad 2026-11-08): stenålder 12 000–1700 f.Kr., bronsålder 1700–500 f.Kr.,
  // järnålder 500 f.Kr.–550 e.Kr. (översikten; järnålderns egen sida säger 1100 e.Kr., se note). N f.Kr. = 1 − N.
  assert.ok(forntid);
  for (const key of ['name', 'simplification']) for (const l of LANGS) assert.ok(forntid[key][l]?.length > 10, `${key}.${l}`);
  assert.match(forntid.simplification.sv, /förenkling/);
  assert.deepEqual(forntid.periods.map(p => [p.id, p.start, p.end]), [
    ['nordisk-stenalder', -11999, -1699], ['nordisk-bronsalder', -1699, -499], ['nordisk-jarnalder', -499, 550],
  ]);
});

test('Del 2a: namn, EDTF, källor och granskningsnivå stämmer, och oenigheten om järnålderns slut står öppet', () => {
  const srcIds = new Set(sources.map(s => s.id));
  for (const p of forntid.periods) {
    for (const l of LANGS) assert.ok(p.name[l]?.length > 5, `${p.id}.name.${l}`);
    assert.equal(p.edtf, `${edtfYear(p.start)}~/${edtfYear(p.end)}~`, `${p.id}: edtf`);
    assert.ok(p.sources.every(s => srcIds.has(s)), `${p.id}: källan finns i sources.json`);
    assert.ok(p.sources.every(s => s.startsWith('historiska-')), `${p.id}: källan är Historiska museet`);
    assert.equal(p.review, 'source-checked', `${p.id}: en källa (museets sidor), inte two-sources`);
  }
  const iron = forntid.periods.find(p => p.id === 'nordisk-jarnalder');
  for (const l of LANGS) assert.match(iron.note[l], /1100/, `järnåldern.note.${l}`);
  assert.match(iron.note.sv, /Källorna skiljer sig/);
});

test('Del 2a: Historiska museets källor är bara länkade och kontrollerade 2026-11-08', () => {
  for (const id of ['historiska-perioder', 'historiska-stenalder', 'historiska-bronsalder', 'historiska-jarnalder']) {
    const src = sources.find(s => s.id === id);
    assert.ok(src, id);
    assert.match(src.url, /^https:\/\/historiska\.se\//);
    assert.match(src.license, /bara länkad/);
    assert.equal(src.checked, '2026-11-08');
  }
});

const antiken = doc.divisions.find(d => d.id === 'antiken');

test('Del 2b: antiken har en egen indelning, cirka 800 f.Kr.–500 e.Kr. (astronomiska år), märkt som europeiskt begrepp och förenkling', () => {
  // sv.wikipedia (hänvisar till Nationalencyklopedin) och Wikidata/en.wikipedia, öppnade 2026-11-08. 800 f.Kr. = 1 − 800 = −799.
  assert.ok(antiken);
  for (const key of ['name', 'simplification']) for (const l of LANGS) assert.ok(antiken[key][l]?.length > 10, `${key}.${l}`);
  assert.match(antiken.simplification.sv, /europeiskt begrepp/);
  assert.match(antiken.simplification.sv, /förenkling/);
  assert.deepEqual(antiken.periods.map(p => [p.id, p.start, p.end]), [['antiken', -799, 500]]);
});

test('Del 2b: antiken har EDTF som stämmer, tre öppnade källor, nivån source-checked och oenigheten om slutet öppet i note', () => {
  const srcIds = new Set(sources.map(s => s.id));
  const [p] = antiken.periods;
  assert.equal(p.edtf, `${edtfYear(p.start)}~/${edtfYear(p.end)}~`);
  assert.deepEqual(p.sources, ['wp-sv-antiken', 'wp-classical-antiquity', 'wikidata-classical-antiquity']);
  assert.ok(p.sources.every(s => srcIds.has(s)));
  assert.equal(p.review, 'source-checked', 'källorna är oense om slutet, så inte two-sources');
  for (const l of LANGS) { assert.ok(p.name[l].length > 5, `name.${l}`); assert.match(p.note[l], /476/, `note.${l}`); }
  assert.match(p.note.sv, /Källorna skiljer sig/);
  for (const id of p.sources) {
    const src = sources.find(s => s.id === id);
    assert.equal(src.checked, '2026-11-08', id);
    assert.match(src.license, /^(CC BY-SA 4\.0|CC0)$/, id);
  }
});

const industri = doc.divisions.find(d => d.id === 'industrialiseringen');

test('Del 2b: industrialiseringen är en egen indelning med den brittiska revolutionen (cirka 1760–1840) och Sverige (cirka 1800–1900), märkt som förenkling och med omdiskuterade gränser öppet i note', () => {
  // en.wikipedia (Industrial Revolution), öppnad 2026-11-08: "c. 1760 – c. 1840", "start and end ... debated among historians".
  // Sverige (beslut DasKrokodil 2026-12-04, förslag A i #2392): årtalen är Lgr22:s för åk 4–6 (Skolverket); övriga länder har ingen period
  // eftersom källorna bara anger en början utan slutår.
  assert.ok(industri);
  for (const key of ['name', 'simplification']) for (const l of LANGS) assert.ok(industri[key][l]?.length > 10, `${key}.${l}`);
  assert.match(industri.simplification.sv, /förenkling/);
  // #978: den brittiska perioden är inte Sveriges industrialisering, och förenklingstexten säger vad indelningen innehåller.
  for (const l of LANGS) assert.match(industri.name[l], /Storbritannien|Britain|Großbritannien|Gran Bretaña|Grande-Bretagne/, `name.${l}`);
  for (const l of LANGS) assert.match(industri.name[l], /Tyskland|Germany|Deutschland|Alemania|Allemagne/, `name.${l} (Tyskland, #3542)`);
  assert.match(industri.simplification.sv, /inte jämförbara/);
  const [p, se, de, be, us, jp] = industri.periods;
  assert.equal(industri.periods.length, 6);
  assert.deepEqual([p.id, p.start, p.end], ['industrialiseringen', 1760, 1840]);
  assert.equal(p.edtf, `${edtfYear(p.start)}~/${edtfYear(p.end)}~`);
  assert.deepEqual(p.sources, ['wp-industrial-revolution']);
  assert.equal(sources.find(s => s.id === 'wp-industrial-revolution').checked, '2026-11-08');
  assert.equal(p.review, 'source-checked');
  for (const l of LANGS) { assert.ok(p.name[l].length > 5, `name.${l}`); assert.match(p.note[l], /1760/, `note.${l}`); }
  assert.match(p.note.sv, /diskuteras/);
  assert.deepEqual([se.id, se.start, se.end, se.grades], ['industrialiseringen-sverige', 1800, 1900, '4–6']);
  assert.equal(se.edtf, `${edtfYear(se.start)}~/${edtfYear(se.end)}~`);
  assert.deepEqual(se.sources, ['skolverket-lgr22-historia', 'wp-industrial-revolution']);
  assert.equal(se.review, 'source-checked');
  for (const l of LANGS) { assert.ok(se.name[l].length > 5, `name.${l}`); assert.match(se.note[l], /1790/, `note.${l}`); }
  assert.match(se.note.sv, /läroplanens period/);
  // Tyskland (#3542): bara genombrottsfasen, 1830–1873 ur tyska Wikipedia (öppnad 2026-12-13), med omstridd början öppet i note
  // och Munro (Toronto, 2013) som anger genombrottet från 1850-talet.
  assert.deepEqual([de.id, de.start, de.end], ['industrialiseringen-tyskland', 1830, 1873]);
  assert.equal(de.edtf, `${edtfYear(de.start)}~/${edtfYear(de.end)}~`);
  assert.deepEqual(de.sources, ['dewp-industrielle-revolution-deutschland', 'munro-german-industrialization-2013']);
  for (const id of de.sources) assert.equal(sources.find(s => s.id === id).checked, '2026-12-13', id);
  assert.equal(de.review, 'source-checked');
  for (const l of LANGS) { assert.ok(de.name[l].length > 5, `name.${l}`); assert.match(de.note[l], /1815/, `note.${l}`); assert.match(de.note[l], /1850/, `note.${l}`); }
  assert.match(de.note.sv, /bara genombrottsfasen/);
  assert.match(industri.simplification.sv, /genombrottsfasen i Tyskland/);
  // Belgien, USA och Japan (#3542, DasKrokodil 2026-12-13: "skippa slutår"): bara en början ur engelska Wikipedia, öppna perioder utan `end`
  // (som "Från cirka 1900 till i dag"); noten säger att det inte betyder att industrialiseringen pågår än.
  for (const [q, id, start] of [[be, 'industrialiseringen-belgien', 1820], [us, 'industrialiseringen-usa', 1790], [jp, 'industrialiseringen-japan', 1870]]) {
    assert.deepEqual([q.id, q.start, q.open, q.end], [id, start, true, undefined]);
    assert.equal(q.edtf, `${edtfYear(q.start)}~/..`);
    assert.deepEqual(q.sources, ['wp-industrial-revolution']);
    assert.equal(q.review, 'source-checked');
    for (const l of LANGS) { assert.ok(q.name[l].length > 5, `${id} name.${l}`); assert.ok(q.note[l].length > 100, `${id} note.${l}`); }
    assert.match(q.note.sv, /Bara början är belagd/);
    assert.match(q.note.sv, /pågår än/);
  }
});

const jordbruk = doc.divisions.find(d => d.id === 'jordbrukets-borjan');

test('jordbrukets början (#3479) är en egen indelning, cirka 10 000–2500 f.Kr. (astronomiska år), märkt som förenkling och med oenigheten öppet i note', () => {
  // en.wikipedia (Neolithic Revolution och Eastern Agricultural Complex), öppnade 2026-12-13: "10,000 to 8,000 BCE in the Fertile Crescent",
  // östra Nordamerika "c. 2500 BCE" (kartbilden 4 000–3 000 BP, Riverton 1800 f.Kr.). 10 000 f.Kr. = 1 − 10 000 = −9999.
  assert.ok(jordbruk);
  for (const key of ['name', 'simplification']) for (const l of LANGS) assert.ok(jordbruk[key][l]?.length > 10, `${key}.${l}`);
  assert.match(jordbruk.simplification.sv, /förenkling/);
  const srcIds = new Set(sources.map(s => s.id));
  assert.equal(jordbruk.periods.length, 1);
  const [p] = jordbruk.periods;
  assert.deepEqual([p.id, p.start, p.end], ['jordbruket-vaxer-fram', -9999, -2499]);
  assert.equal(p.edtf, `${edtfYear(p.start)}~/${edtfYear(p.end)}~`);
  assert.ok(p.sources.every(s => srcIds.has(s)));
  assert.equal(p.review, 'source-checked', 'källorna är oense, så inte two-sources');
  for (const l of LANGS) { assert.ok(p.name[l].length > 5, `name.${l}`); assert.match(p.note[l], /1800/, `note.${l}`); }
  assert.match(p.note.sv, /Källorna skiljer sig/);
});

const hogkulturer = doc.divisions.find(d => d.id === 'hogkulturer');

test('högkulturerna (#971) är en egen regional indelning från minst tre världsdelar, med källans årtal (astronomiska år)', () => {
  // en.wikipedia, öppnade 2026-12-23. N f.Kr. = 1 − N, till exempel 4000 f.Kr. = −3999.
  assert.ok(hogkulturer);
  for (const key of ['name', 'simplification']) for (const l of LANGS) assert.ok(hogkulturer[key][l]?.length > 10, `${key}.${l}`);
  assert.match(hogkulturer.simplification.sv, /förenkling/);
  assert.match(hogkulturer.simplification.sv, /inte en fullständig lista/);
  assert.deepEqual(hogkulturer.periods.map(p => [p.id, 1 - p.start, 1 - p.end]), [
    ['hogkultur-mesopotamien-uruk', 4000, 3100], ['hogkultur-egypten', 3150, 2181], ['hogkultur-indusdalen', 3300, 1300],
    ['hogkultur-caral-supe', 3500, 1800], ['hogkultur-kerma', 2500, 1500], ['hogkultur-shang', 1600, 1046], ['hogkultur-olmeker', 1200, 400],
  ]);
});

test('varje högkultur har region, not, källa och EDTF, och ingen är two-sources', () => {
  const srcIds = new Set(sources.map(s => s.id));
  for (const p of hogkulturer.periods) {
    for (const l of LANGS) for (const key of ['name', 'region', 'note']) assert.ok(p[key][l]?.length > 4, `${p.id}.${key}.${l}`);
    assert.equal(p.edtf, `${edtfYear(p.start)}~/${edtfYear(p.end)}~`, p.id);
    assert.ok(p.sources.length && p.sources.every(s => srcIds.has(s)), p.id);
    assert.equal(p.review, 'source-checked', p.id);
  }
  assert.match(hogkulturer.periods.find(p => p.id === 'hogkultur-indusdalen').note.sv, /Källorna skiljer sig/);
});
