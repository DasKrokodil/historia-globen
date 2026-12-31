// En exakt daterad period är inte historisk osäkerhet (#364).
import test from 'node:test';
import { MIN_YEAR } from '../js/state.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { figureNoteHtml, uncertaintyRow, mythsHtml, audioHtml, turningPointHtml, turningJumpHtml, perspectivesHtml, nameScale, nameState, emptyCause, emptyTextKey, beforeTimelineStart, overviewCount, panelTimeGroup, detailYearNote, speciesTimelineBand, speciesComparisonHtml, speciesShapeKeyHtml, bodyOutlineSvg } from '../js/ui/panel.js';

const events = JSON.parse(readFileSync(new URL('../data/events.json', import.meta.url))).events;

test('en exakt tidsperiod får ingen osäkerhetsrad', () => {
  const event = events.find(item => item.id === 'andra-slaget-i-hakatabukten');
  assert.ok(event, 'testhändelsen ska finnas i data');
  assert.equal(event.edtf, '1281-06/1281-08');
  assert.equal(uncertaintyRow(event), '');
});

// Vanliga missuppfattningar i faktarutan (#838)

const myth = {
  id: 'prov', events: ['x'], review: 'two-sources', sources: ['a', 'saknas'],
  claim: { sv: 'Påstående <b>fet</b>' }, truth: { sv: 'Sanningen' }, origin: { sv: 'Ursprunget' },
};
const srcs = { a: { id: 'a', title: 'Källan A', url: 'https://example.org/a' } };

test('missuppfattningen visar påstående, sanning, ursprung och källa, och undflyr HTML', () => {
  const html = mythsHtml([myth], srcs);
  assert.match(html, /data-myth="prov"/);
  assert.match(html, /Påstående &lt;b&gt;fet&lt;\/b&gt;/);
  assert.ok(!html.includes('<b>fet</b>'), 'texten ska inte tolkas som HTML');
  assert.match(html, /Sanningen/);
  assert.match(html, /<details class="myth-origin">[\s\S]*Ursprunget/);
  assert.match(html, /href="https:\/\/example\.org\/a"/);
  assert.ok(!/saknas/.test(html.replace(/detail\.sourceMissing/g, '')), 'ett okänt källa-id ska hoppas över');
  assert.match(html, /review-badge two/);
});

test('missuppfattningen ritas inte medan källorna laddas eller när listan är tom', () => {
  assert.equal(mythsHtml([myth], srcs, true), '');
  assert.equal(mythsHtml([], srcs), '');
  assert.equal(mythsHtml(undefined, srcs), '');
});

test('en lektion för åk 4–6 visar de enklare texterna (young) där de finns, annars vuxentexten (#1316)', () => {
  const both = { ...myth, young: { truth: { sv: 'Enkel sanning' }, origin: { sv: 'Enkelt ursprung' } } };
  const kids = mythsHtml([both], srcs, false, true);
  assert.match(kids, /Enkel sanning/);
  assert.match(kids, /Enkelt ursprung/);
  assert.ok(!/>Sanningen|Ursprunget/.test(kids), 'vuxentexten ska inte stå kvar där en enklare finns');
  assert.match(kids, /Påstående &lt;b&gt;fet/, 'påståendet utan enklare text visas som vanligt');
  const adults = mythsHtml([both], srcs, false, false);
  assert.match(adults, /Sanningen/);
  assert.ok(!/Enkel sanning/.test(adults), 'utanför lektionen visas vuxentexten');
});

test('missuppfattningarnas enklare texter har samma språk som vuxentexten (#1316)', () => {
  const doc = JSON.parse(readFileSync(new URL('../data/missuppfattningar.json', import.meta.url)));
  for (const m of doc.misconceptions.filter(x => x.young)) {
    assert.ok(m.young.truth?.sv, `${m.id}: young.truth.sv saknas`);
    for (const part of ['claim', 'truth', 'origin']) {
      if (!m.young[part]) continue;
      assert.deepEqual(Object.keys(m.young[part]).sort(), Object.keys(m[part]).sort(), `${m.id}: young.${part} har inte samma språk som ${part}`);
    }
  }
});

// Vändpunkt enligt källan (#2612): påhittat testexempel, ingen riktig data

const turn = { id: 'prov', turningPoint: { text: { sv: 'Det som stod <i>på spel</i>' }, sources: ['a', 'saknas'] } };

test('vändpunkten står i en egen ruta med källan under, och undflyr HTML', () => {
  const html = turningPointHtml(turn, srcs);
  assert.match(html, /class="detail-turning" role="note" id="detail-turning-note" data-turning-point aria-labelledby="detail-turning-title"/);
  assert.match(html, /<h4 id="detail-turning-title" tabindex="-1" aria-describedby="detail-turning-basis">/);
  assert.match(html, /<svg class="turning-mark"[^>]* aria-hidden="true"/);
  assert.match(html, /id="detail-turning-basis"/);
  assert.match(html, /Det som stod &lt;i&gt;på spel&lt;\/i&gt;/);
  assert.ok(!html.includes('<i>på spel</i>'), 'texten ska inte tolkas som HTML');
  assert.match(html, /href="https:\/\/example\.org\/a"/);
});

test('vändpunkten ritas inte utan fält, medan källorna laddas eller i en lektion för åk 4–6 (beslut 2026-11-13 punkt 4)', () => {
  assert.equal(turningPointHtml({ id: 'x' }, srcs), '');
  assert.equal(turningPointHtml(turn, srcs, true), '');
  assert.equal(turningPointHtml(turn, srcs, false, true), '');
});

test('knappen till randnoten finns bara när noten finns, och pekar på den (#465)', () => {
  const jump = turningJumpHtml(turningPointHtml(turn, srcs));
  assert.match(jump, /data-turning-jump aria-controls="detail-turning-note" aria-describedby="detail-turning-basis"/);
  assert.equal(turningJumpHtml(turningPointHtml(turn, srcs, false, true)), '');
});

// Raden om figuren (#5654): påhittat testexempel, ingen riktig data

test('raden Figuren visas som vanlig text när händelsen har figur och figureNote, och undflyr HTML', () => {
  const html = figureNoteHtml({ id: 'prov', figure: 'pyramid', figureNote: { sv: 'Höjden är <i>vald</i>' } });
  assert.match(html, /^<p class="detail-figure-note" data-figure-note><b>[^<]+<\/b> <span[^>]*>Höjden är &lt;i&gt;vald&lt;\/i&gt;<\/span><\/p>$/);
  assert.ok(!/aria-hidden|hidden/.test(html), 'raden ska läsas av skärmläsare');
  assert.equal(figureNoteHtml({ id: 'prov', figure: 'pyramid' }), '');
  assert.equal(figureNoteHtml({ id: 'prov', figureNote: { sv: 'Utan figur' } }), '');
});

// Namnspåret (#558): påhittat testexempel, ingen riktig data

const war = { id: 'prov-krig', kind: 'war', perspectives: [
  { side: { sv: 'Sida <b>A</b>' }, title: { sv: 'Namn A' }, original: { lang: 'ru', names: ['Имя'] }, scope: { sv: 'bara en del' }, start: 1941, end: 1945, note: { sv: 'Not A' }, sources: ['a', 'saknas'] },
  { side: { sv: 'Sida B' }, title: { sv: 'Namn B' }, end: 1945, sources: ['a'] },
] };

test('perspektiven står i en egen ruta märkt experiment, en rad per sida med källa, och undflyr HTML', () => {
  const html = perspectivesHtml(war, srcs);
  assert.match(html, /class="detail-note detail-perspectives" data-perspectives/);
  assert.match(html, /experiment-badge/);
  assert.equal((html.match(/data-perspective /g) ?? []).length, 2);
  assert.match(html, /Sida &lt;b&gt;A&lt;\/b&gt;/);
  assert.ok(!html.includes('<b>A</b>'), 'texten ska inte tolkas som HTML');
  assert.match(html, /1941–1945/);
  assert.match(html, /till 1945/, 'en sida utan startår visar bara slutet');
  assert.match(html, /Not A/);
  assert.match(html, /href="https:\/\/example\.org\/a"/);
});

test('Namnspåret: ordnat efter startår, med originalnamn, omfattning och band på samma skala', () => {
  const list = [
    { side: { sv: 'Sen' }, title: { sv: 'Sent namn' }, start: 1941, end: 1945, sources: ['a'] },
    { side: { sv: 'Tidig' }, title: { sv: 'Tidigt namn' }, start: 1931, end: 1945, sources: ['a'] },
  ];
  const html = perspectivesHtml({ ...war, perspectives: list }, srcs);
  assert.ok(html.indexOf('Tidigt namn') < html.indexOf('Sent namn'));
  assert.equal(list[0].start, 1941, 'datan sorteras inte om');
  assert.match(html, /left:0\.00%;width:100\.00%/);
  assert.match(html, /left:66\.67%;width:33\.33%/);
  const a = perspectivesHtml(war, srcs);
  assert.match(a, /lang="ru">Имя</);
  assert.match(a, /bara en del/);
});

test('Namnspåret: skalan räknar hela år, årtalen krockar inte, och läget är före, under eller efter', () => {
  const scale = nameScale([{ start: 1939, end: 1945 }, { start: 1941, end: 1945 }, { start: 1937, end: 1945 }, { start: 1931, end: 1945 }]);
  assert.deepEqual(scale.ticks.map(k => k.year), [1931, 1937, 1941, 1945]);
  assert.equal(scale.at(1938, .5), 50);
  assert.equal(nameScale([{}]), null);
  assert.deepEqual([1940, 1941, 1945, 1946].map(y => nameState({ start: 1941, end: 1945 }, y)), ['before', 'during', 'during', 'after']);
  assert.equal(nameState({ end: 1945 }, 1000), 'during', 'utan startår är början öppen');
});

test('perspektiven ritas inte utan fält, på något som inte är krig, medan källorna laddas eller i en lektion för åk 4–6', () => {
  assert.equal(perspectivesHtml({ id: 'x', kind: 'war' }, srcs), '');
  assert.equal(perspectivesHtml({ ...war, kind: 'battle' }, srcs), '');
  assert.equal(perspectivesHtml(war, srcs, true), '');
  assert.equal(perspectivesHtml(war, srcs, false, true), '');
});

// Varför listan är tom (#886)

test('tom lista: alla kategorier av ger filters, ett tomt år ger year, och en lista med träffar ger null', () => {
  assert.equal(emptyCause({ visibleCount: 0, filters: new Set() }), 'filters');
  assert.equal(emptyCause({ visibleCount: 0, filters: new Set(['krig']) }), 'year');
  assert.equal(emptyCause({ visibleCount: 3, filters: new Set() }), null);
  assert.equal(emptyCause({ visibleCount: 3, filters: new Set(['krig']) }), null);
});

// Meningen för tom lista (#1958): före 3000 f.Kr. säger den "Inga fynd i vår data", men ett kategorifilter förklaras alltid först
test('tom lista: texten följer orsaken, och förhistorien får sin egen mening när det är året som är tomt', () => {
  assert.equal(emptyTextKey({ cause: 'year' }), 'panel.empty');
  assert.equal(emptyTextKey({ cause: 'year', prehistory: true }), 'panel.emptyPrehistory');
  assert.equal(emptyTextKey({ cause: 'filters', prehistory: true }), 'panel.filtersOff');
  assert.equal(emptyTextKey({ cause: 'some', prehistory: true }), 'panel.filtersSome');
});

// Några kategorier av och noll träffar (#1304): bara när antalet kategorier som finns är känt
test('tom lista: några men inte alla kategorier av ger some, alla på ger year', () => {
  assert.equal(emptyCause({ visibleCount: 0, filters: new Set(['krig']), total: 3 }), 'some');
  assert.equal(emptyCause({ visibleCount: 0, filters: new Set(['krig', 'sport']), total: 3 }), 'some');
  assert.equal(emptyCause({ visibleCount: 0, filters: new Set(['krig', 'sport', 'natur']), total: 3 }), 'year');
  assert.equal(emptyCause({ visibleCount: 0, filters: new Set(), total: 3 }), 'filters');
  assert.equal(emptyCause({ visibleCount: 2, filters: new Set(['krig']), total: 3 }), null);
  assert.equal(emptyCause({ visibleCount: 0, filters: new Set(['krig']), total: null }), 'year');
});

test('texterna för avstängda kategorier finns på alla fem språken (#886, #1304)', async () => {
  for (const lang of ['sv', 'en', 'de', 'es', 'fr']) {
    const ui = JSON.parse(readFileSync(new URL(`../data/ui/${lang}.json`, import.meta.url)));
    for (const key of ['panel.filtersOff', 'panel.filtersOffHelp', 'panel.filtersSome', 'panel.filtersSomeHelp', 'panel.showAllCategories']) {
      assert.ok(typeof ui[key] === 'string' && ui[key].length > 5, `${lang}: ${key}`);
    }
  }
});

// Händelser som börjar före tidslinjens första år får en rad i faktarutan (#942)
test('beforeTimelineStart: före, vid och efter tidslinjens början', () => {
  assert.equal(beforeTimelineStart({ start: MIN_YEAR - 1 }), true);
  assert.equal(beforeTimelineStart({ start: MIN_YEAR }), false); // MIN_YEAR själv är inte före
  assert.equal(beforeTimelineStart({ start: -2999 }), false);
  assert.equal(beforeTimelineStart({ start: 1889 }), false);
  assert.equal(beforeTimelineStart({}), false);
  assert.equal(beforeTimelineStart(null), false);
});

// #892 gav de fem händelserna före den gamla gränsen (−2999) en rad i faktarutan. Sedan förhistorien fick ett eget segment
// (#1088) ligger de på tidslinjen och får ingen rad.
test('de fem händelserna före −2999 ligger på tidslinjen sedan #1088 (#892)', () => {
  const before = events.filter(beforeTimelineStart).map(e => e.id);
  for (const id of ['egypten-enas', 'gobekli-tepe', 'jordbrukets-borjan', 'kilskriften', 'stonehenge']) {
    const e = events.find(x => x.id === id);
    assert.ok(e && e.start < -2999 + 1000, `${id} finns`);
    assert.ok(!before.includes(id), `${id} ska ligga på tidslinjen`);
  }
  assert.ok(!beforeTimelineStart(events.find(e => e.id === 'eiffeltornet')));
});

// #1139: raden "Översikt: ett urval, cirka N händelser" räknar antalet ur datan och avrundar till tiotal
test('antalet i Översikts urvalsrad avrundas till tiotal och räknas ur datan (#1139)', () => {
  assert.equal(overviewCount(123), 120);
  assert.equal(overviewCount(126), 130);
  assert.equal(overviewCount(10), 10);
  assert.equal(overviewCount(7), 7, 'under tio står det exakta antalet');
  const n = events.filter(e => e.significance === 1).length;
  assert.ok(n > 0 && overviewCount(n) % 10 === 0, `datan har ${n} händelser i Översikt`);
});

// #1312: påhittade testspann prövar tidsregeln, inga historiska sakuppgifter.
test('panelens tre grupper skiljer årets händelser, pågående spann och närliggande', () => {
  const point = { e: { start: 2000, end: 2000 }, inside: true };
  const span = { e: { start: 1999, end: 2001 }, inside: true };
  assert.equal(panelTimeGroup(point), 'happened');
  assert.equal(panelTimeGroup(span), 'inside');
  assert.equal(panelTimeGroup({ ...point, inside: false }), 'near');
  assert.equal(panelTimeGroup({ ...span, inside: false, when: 'past' }), 'near');
  assert.equal(panelTimeGroup({ ...span, inside: false, when: 'future' }), 'near');
});

test('intervall och gamla öppna spann ger inga falska närliggande grupper (#1312)', () => {
  assert.equal(panelTimeGroup({ e: { start: 2000, end: 2000 }, inside: true }, { range: true }), 'happened');
  assert.equal(panelTimeGroup({ e: { start: 1990, end: 2010 }, inside: true, partial: true }, { range: true }), 'inside');
  const old = { e: { start: 1800, end: 2026 }, inside: false, longRunning: true };
  assert.equal(panelTimeGroup(old), 'inside');
  assert.equal(panelTimeGroup(old, { range: true }), 'inside');
});

test('datumläget skiljer en dag från ett spann inom samma år (#1312)', () => {
  const row = edtf => ({ e: { start: 2000, end: 2000, edtf }, inside: true });
  assert.equal(panelTimeGroup(row('2000-05-03'), { fine: true }), 'happened');
  assert.equal(panelTimeGroup(row('2000-05-01/2000-05-10'), { fine: true }), 'inside');
  assert.equal(panelTimeGroup(row('2000-05-01/2000-05-10')), 'happened', 'årsläget använder start och slut på årsnivå');
});

// Öppet kort när året flyttas (#3413, U-03)
test('arttabellens intervall delar axel, klipps till den och skiljs från punkter (#3724)', () => {
  const axis = { from: -100, to: 0 };
  assert.deepEqual(speciesTimelineBand(-90, -50, axis), { left: 10, width: 40, point: false });
  assert.deepEqual(speciesTimelineBand(-80, -40, axis), { left: 20, width: 40, point: false });
  assert.deepEqual(speciesTimelineBand(-120, -50, axis), { left: 0, width: 50, point: false });
  assert.deepEqual(speciesTimelineBand(-50, 20, axis), { left: 50, width: 50, point: false });
  assert.deepEqual(speciesTimelineBand(-50, -50, axis), { left: 50, width: 0, point: true });
  assert.equal(speciesTimelineBand(-200, -101, axis), null);
  assert.equal(speciesTimelineBand(-1, -2, axis), null);
  assert.equal(speciesTimelineBand(NaN, -2, axis), null);
  assert.equal(speciesTimelineBand(-50, -20, { from: 0, to: 0 }), null);
});

test('arttabellen har alfabetiska kolumnrubriker, radhuvuden och synlig källkonflikt (#3724)', () => {
  const row = { id: 'a', name: { sv: 'Alfa' }, start: -50, end: -50, span: 'Ett fynd',
    marker: { letter: 'A', shape: 'circle' }, color: '#ffffff', place: { sv: 'Plats <A>' },
    find: { sv: 'Ett <fynd>' }, dating: { sv: 'Datering A' }, sources: ['prov'],
    size: { scope: { sv: 'Gäller <gruppen>' }, height: { lo: 144.8, hi: 191.6, n: 60 }, mass: { lo: 42.7, hi: 91.3, n: 57 } },
    note: { kind: 'disagreement', title: { sv: 'Källorna skiljer sig' }, text: { sv: 'Metod <ett> och <två>' } } };
  const rows = [{ ...row, id: 'b', name: { sv: 'Beta' }, start: -90, end: -40, size: undefined }, row];
  const html = speciesComparisonHtml(rows, { from: -100, to: 0 }, { prov: { title: 'Provkälla', url: 'https://example.org/a' } });
  assert.ok(html.indexOf('>Alfa</span>') < html.indexOf('>Beta</span>'));
  assert.deepEqual(rows.map(r => r.id), ['b', 'a'], 'originalordningen får inte ändras');
  assert.match(html, /<caption[^>]*>Arter: fynd och datering<\/caption>/);
  assert.equal((html.match(/<th scope="col">/g) ?? []).length, 3);
  assert.equal((html.match(/<th scope="row">/g) ?? []).length, 8);
  // Längd och vikt (#3725): spann med antal och "uppskattat"; arten utan mått får "ingen uppgift"
  assert.match(html, /144,8–191,6 cm · n = 60 · uppskattat/);
  assert.match(html, /42,7–91,3 kg · n = 57 · uppskattat/);
  assert.match(html, /Gäller &lt;gruppen&gt;/);
  assert.equal((html.match(/Ingen uppgift i vår data/g) ?? []).length, 2, 'Beta saknar mått');
  assert.match(html, /species-compare-disagreement[^>]*><strong[^>]*>Källorna skiljer sig<\/strong><p[^>]*>Metod &lt;ett&gt; och &lt;två&gt;/);
  assert.ok(!html.includes('<details'), 'konflikten ska synas direkt i cellen');
  assert.match(html, /species-compare-point/);
  assert.match(html, /href="https:\/\/example.org\/a"/);
  assert.match(html, /Ett &lt;fynd&gt;/);
  assert.ok(!html.includes('<img'), 'inga bilder eller rekonstruktioner i tabellen');
});

test('kortet märks "Från …" när året flyttats bort från händelsen, annars inte', () => {
  const mansa = { id: 'prov', start: 1324, end: 1324, edtf: '1324', title: { sv: 'Mansa Musa i Kairo' } };
  assert.equal(detailYearNote(mansa, 1325, 1325), '', 'året står kvar där kortet öppnades');
  assert.match(detailYearNote(mansa, 1325, 1889), /^Från 1324 · du står nu på 1889$/);
  assert.equal(detailYearNote(mansa, 1325, 1325.5), '', 'ett decimalår i fokusläget är samma år');
  const war = { id: 'krig', start: 1337, end: 1453, edtf: '1337/1453' };
  assert.equal(detailYearNote(war, 1400, 1420), '', 'året ligger inom krigets tid: kortet gäller fortfarande');
  assert.match(detailYearNote(war, 1400, 1500), /^Från 1337–1453 · du står nu på 1500$/);
  const pyramid = { id: 'p', start: -3000, end: -3000, edtf: '-3000' };
  assert.match(detailYearNote(pyramid, -3000, 1889), /du står nu på 1889$/);
  assert.equal(detailYearNote(null, 1, 2), '');
  assert.equal(detailYearNote(mansa, null, 1889), '', 'okänt öppningsår ger ingen rad');
  const ongoing = { id: 'x', start: 1900 }; // utan slutår: samma som startåret
  assert.equal(detailYearNote(ongoing, 1900, 1900), '');
  assert.match(detailYearNote(ongoing, 1900, 1901), /^Från 1900/);
});

test('kroppskonturen skalas efter spannets mitt, har samma form för alla och finns inte för arter utan längd (#3725)', () => {
  const base = { name: { sv: 'Alfa' }, start: -50, end: -50, span: 'x', marker: { letter: 'A', shape: 'circle' }, color: '#abcdef', sources: [] };
  const rows = [
    { ...base, id: 'a', size: { scope: { sv: 's' }, height: { lo: 100, hi: 150, n: 3 }, mass: { lo: 30, hi: 40, n: 3 }, sources: [] } },
    { ...base, id: 'b', name: { sv: 'Beta' }, size: { scope: { sv: 's' }, height: { lo: 106, hi: 106, n: 1 }, mass: { lo: 30, hi: 30, n: 1 }, sources: [] } },
    { ...base, id: 'c', name: { sv: 'Gamma' } }];
  const reference = { label: { sv: 'Nutida vuxna' }, scope: { sv: 'Global medel <159>' }, height: { women: 159, men: 171, drawn: 165 }, sources: [] };
  const html = speciesComparisonHtml(rows, { from: -100, to: 0 }, {}, reference);
  assert.equal((html.match(/class="species-shape"/g) ?? []).length, 2, 'bara arter med längd får kontur');
  assert.match(html, /Kontur vid 125 cm \(spannets mitt\)/);
  assert.match(html, /Kontur vid 106 cm/);
  assert.equal((html.match(/Tolkning, inte fynd/g) ?? []).length, 2, 'varje kontur är märkt som tolkning (#4104)');
  assert.match(html, /106 cm · ett skelett · uppskattat/);
  assert.match(speciesShapeKeyHtml(reference, {}), /Global medel &lt;159&gt;/);
  assert.equal(speciesShapeKeyHtml(null), '');
  assert.match(html, /aria-hidden="true"/);
  // Samma kroppsform, bara skala: ritas med samma bana och skalfaktorn är längd / 100
  assert.match(bodyOutlineSvg(125, 165, '#abcdef'), /scale\(1\.25\)/);
  assert.match(bodyOutlineSvg(125, 165, '#abcdef'), /scale\(1\.65\)/);
  assert.equal(bodyOutlineSvg(NaN, 165), '');
  // Utan referens ritas ingen kontur och inga extra rader
  const plain = speciesComparisonHtml(rows, { from: -100, to: 0 }, {});
  assert.ok(!plain.includes('species-shape'));
});

// Ljudklipp (#2407, #2627): påhittade testexempel, ingen riktig data

const audioSrcs = { a: { id: 'a', title: 'Filsida A', url: 'https://example.org/a', license: 'CC BY-SA 4.0' }, r: { id: 'r', title: 'Rekonstruktionen', url: 'https://example.org/r', license: 'CC BY 4.0' } };
const clip = { file: 'audio/prov-1.mp3', source: 'a', speaker: 'Anna <b>Test</b>', lang: 'xx', text: 'Provtext', translation: { sv: 'Provöversättning' }, reconstructed: false };

test('ljudrutan har spelare utan autouppspelning, text, talare och licens med länk till filsidan', () => {
  const html = audioHtml({ id: 'prov', audio: [clip] }, audioSrcs);
  assert.match(html, /<audio controls preload="none" src="audio\/prov-1\.mp3"/);
  assert.ok(!/autoplay/.test(html), 'aldrig autouppspelning');
  assert.match(html, /lang="xx">Provtext</);
  assert.match(html, /Provöversättning/);
  assert.match(html, /Anna &lt;b&gt;Test&lt;\/b&gt;/);
  assert.ok(!html.includes('<b>Test</b>'), 'talarens namn ska undfly HTML');
  assert.match(html, /<a href="https:\/\/example\.org\/a"[^>]*>CC BY-SA 4\.0/);
  assert.ok(!/is-reconstructed/.test(html));
});

test('ett rekonstruerat klipp märks "ingen inspelning från tiden" med källa', () => {
  const html = audioHtml({ id: 'prov', audio: [{ ...clip, reconstructed: true, reconstruction: { text: { sv: 'Provmetoden' }, source: 'r' } }] }, audioSrcs);
  assert.match(html, /is-reconstructed/);
  assert.match(html, /Rekonstruerat uttal enligt Provmetoden, ingen inspelning från tiden/);
  assert.match(html, /href="https:\/\/example\.org\/r"/);
});

test('ljudrutan ritas inte utan klipp, medan källorna laddas eller när filsidan saknas i registret', () => {
  assert.equal(audioHtml({ id: 'x' }, audioSrcs), '');
  assert.equal(audioHtml({ id: 'x', audio: [clip] }, audioSrcs, true), '');
  assert.equal(audioHtml({ id: 'x', audio: [{ ...clip, source: 'saknas' }] }, audioSrcs), '');
});

test('en kort fakta om språket visas under klippet med källa, och ritas inte utan källa (#4199)', () => {
  const withAbout = { ...clip, about: { text: { sv: 'Provfakta <b>om</b> språket' }, sources: ['a'] } };
  const html = audioHtml({ id: 'prov', audio: [withAbout] }, audioSrcs);
  assert.match(html, /class="audio-about"/);
  assert.match(html, /Om språket:/);
  assert.match(html, /Provfakta &lt;b&gt;om&lt;\/b&gt; språket/);
  assert.ok(!html.includes('<b>om</b>'), 'texten ska undfly HTML');
  assert.match(html, /audio-about-src[^>]*>[^<]*<a href="https:\/\/example\.org\/a"/);
  assert.ok(!/audio-about/.test(audioHtml({ id: 'prov', audio: [clip] }, audioSrcs)), 'utan fält ingen rad');
  assert.ok(!/audio-about/.test(audioHtml({ id: 'prov', audio: [{ ...withAbout, about: { text: { sv: 'x' }, sources: ['saknas'] } }] }, audioSrcs)), 'utan känd källa ingen rad');
});
