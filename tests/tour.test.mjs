// Turformatet (#47): kontrollen i js/tour-format.js och turerna i data/turer/. Körs med node --test 'tests/*.test.mjs'.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { tourProblems, playedTour, TOUR_VERSION } from '../js/tour-format.js';
import { isVisibleReview } from '../js/model.js';
import { eventRegion } from '../js/uppdrag-rules.js';
import { imageRows } from '../js/layers/images.js';

const read = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const step = (over = {}) => ({ id: 'a', at: 1200, camera: { lat: 0, lon: 0, zoom: 1.4 }, text: { sv: 'Text.' }, layers: ['events'], sources: ['s1'], ...over });
const tour = (over = {}) => ({ version: TOUR_VERSION, id: 'exempel', title: { sv: 'Exempel' }, review: 'source-checked', steps: [step()], ...over });
const known = { events: new Set(['e1']), layers: new Set(['events', 'areas']), sources: new Set(['s1']) };

test('en hel tur har inga problem', () => {
  assert.deepEqual(tourProblems(tour({ steps: [step(), step({ id: 'b', at: 1200.5, open: 'e1' })] }), known), []);
});

test('fel i steg och tur hittas', () => {
  const problems = tourProblems(tour({
    version: 2,
    steps: [step({ camera: { lat: 95, lon: 0, zoom: 1 } }), step({ open: 'okand', layers: ['finns-inte'], sources: [] })],
  }), known);
  const all = problems.join('\n');
  for (const part of ['okänd version', 'kameran ligger utanför', 'id finns redan', 'händelsen okand', 'lagret finns-inte', 'källor saknas']) {
    assert.match(all, new RegExp(part), `saknar ${part}`);
  }
});

test('berättelseläget: kapitel, fråga och krig kontrolleras (#247)', () => {
  const ok = tour({ war: 'e1', steps: [step({ chapter: { sv: 'Början' }, question: { sv: 'Varför?' } })] });
  assert.deepEqual(tourProblems(ok, known), []);
  const bad = tour({ war: 'okant-krig', steps: [step({ chapter: 'Början', question: { en: 'Why?' } })] });
  const all = tourProblems(bad, known).join('\n');
  for (const part of ['kriget okant-krig', 'kapitlet ska vara text', 'frågan ska vara text']) assert.match(all, new RegExp(part), `saknar ${part}`);
});

test('rikens fall: status per steg och riket kontrolleras (#499)', () => {
  const k = { ...known, empires: new Set(['romarriket']) };
  assert.deepEqual(tourProblems(tour({ empire: 'romarriket', steps: [step({ status: 'omtvistat' })] }), k), []);
  const all = tourProblems(tour({ empire: 'atlantis', steps: [step({ status: 'kanske' })] }), k).join('\n');
  for (const part of ['riket atlantis', 'okänd status kanske']) assert.match(all, new RegExp(part), `saknar ${part}`);
});

test('lärarfälten för en lektionstur kontrolleras (#737)', () => {
  const lesson = (over = {}) => ({
    grades: '7-9', minutes: 30,
    curriculum: [{ text: { sv: 'Kopplad till Lgr22.' }, sources: ['s1'] }],
    teacher: { sv: 'Instruktion.' }, exitTicket: { sv: 'Fråga.' }, ...over,
  });
  assert.deepEqual(tourProblems(tour({ lesson: lesson() }), known), []);
  assert.deepEqual(tourProblems(tour({ lesson: lesson({ prerequisites: { sv: 'Inga.' } }) }), known), []);
  const all = tourProblems(tour({ lesson: lesson({
    grades: '10', minutes: 5, curriculum: [{ text: { en: 'x' }, sources: ['okand'] }],
    teacher: undefined, exitTicket: 'Fråga', prerequisites: 'Inga',
  }) }), known).join('\n');
  for (const part of ['okänd årskurs 10', 'minutes ska vara', 'texten saknas', 'källan okand', 'lärarinstruktionen saknas', 'exit ticket saknas', 'förkunskaperna ska vara']) {
    assert.match(all, new RegExp(part), `saknar ${part}`);
  }
  assert.match(tourProblems(tour({ lesson: lesson({ curriculum: [] }) }), known).join(), /läroplanen saknas/);
  assert.match(tourProblems(tour({ lesson: [] }), known).join(), /ska vara ett objekt/);
});

test('Källdetektiven: händelser som ett steg öppnar, med 1–4 frågor (#742)', () => {
  const lesson = sd => ({
    grades: '7-9', minutes: 30, curriculum: [{ text: { sv: 'Kopplad till Lgr22.' }, sources: ['s1'] }],
    teacher: { sv: 'Instruktion.' }, exitTicket: { sv: 'Fråga.' }, sourceDetective: sd,
  });
  const steps = [step(), step({ id: 'b', open: 'e1' })];
  assert.deepEqual(tourProblems(tour({ steps, lesson: lesson([{ event: 'e1', questions: [{ sv: 'Vad säger källorna?' }] }]) }), known), []);
  const k = { ...known, events: new Set(['e1', 'e2']) };
  const all = [
    tourProblems(tour({ steps, lesson: lesson([{ event: 'e2', questions: [{ sv: 'X?' }] }]) }), k),
    tourProblems(tour({ steps, lesson: lesson([{ event: 'okand', questions: [] }]) }), k),
    tourProblems(tour({ steps, lesson: lesson([{ event: 'e1', questions: [{ en: 'X?' }] }]) }), k),
    tourProblems(tour({ steps, lesson: lesson([]) }), k),
  ].flat().join('\n');
  for (const part of ['öppnas inte i något steg', 'händelsen okand finns inte', '1–4 frågor', 'text per språk', '1–2 händelser']) {
    assert.match(all, new RegExp(part), `saknar ${part}`);
  }
});

test('förväntade svar och ordförklaringar bygger på turens källor (#1316)', () => {
  const k = { ...known, sources: new Set(['s1', 's2']) };
  const lesson = (over = {}) => ({
    grades: '4-6', minutes: 30, curriculum: [{ text: { sv: 'Kopplad till Lgr22.' }, sources: ['s1'] }],
    teacher: { sv: 'Instruktion.' }, exitTicket: { sv: 'Fråga.' }, ...over,
  });
  const ok = tour({
    steps: [step({ question: { sv: 'Varför?' }, answer: { text: { sv: 'Därför.' }, sources: ['s1'] } })],
    lesson: lesson({ exitAnswer: { text: { sv: 'Svar.' }, sources: ['s1'] }, glossary: [{ term: { sv: 'ord' }, text: { sv: 'Förklaring.' }, sources: ['s1'] }] }),
  });
  assert.deepEqual(tourProblems(ok, k), []);
  const all = tourProblems(tour({
    steps: [
      step({ answer: { text: { sv: 'Svar utan fråga.' }, sources: ['s1'] } }),
      step({ id: 'b', question: { sv: 'Varför?' }, answer: { text: { en: 'x' }, sources: ['s2'] } }),
    ],
    lesson: lesson({ exitAnswer: { text: { sv: 'Svar.' }, sources: [] }, glossary: [{ term: { sv: 'ord' }, text: 'x', sources: ['s2'] }] }),
  }), k).join('\n');
  for (const part of ['har ingen fråga', 'saknar text', 'källan s2 är inte en av källorna', 'exitAnswer\\) saknar källor', 'förklaringen saknas', 'källan s2 anges inte av något steg']) {
    assert.match(all, new RegExp(part), `saknar ${part}`);
  }
  assert.match(tourProblems(tour({ lesson: lesson({ glossary: [] }) }), k).join(), /1–8 ord/);
});

test('lektionernas förväntade svar och ordförklaringar har alla språk som frågan (#1316)', () => {
  for (const id of read('data/turer/index.json').tours) {
    const t = read(`data/turer/${id}.json`);
    const langs = x => Object.keys(x).sort();
    for (const s of t.steps) if (s.answer) assert.deepEqual(langs(s.answer.text), langs(s.question), `${id} ${s.id}: svaret har inte samma språk som frågan`);
    if (t.lesson?.exitAnswer) assert.deepEqual(langs(t.lesson.exitAnswer.text), langs(t.lesson.exitTicket), `${id}: svaret på exit ticket har inte samma språk`);
    for (const g of t.lesson?.glossary ?? []) assert.deepEqual(langs(g.text), langs(g.term), `${id}: ordförklaringen ${g.term.sv} har inte samma språk som ordet`);
  }
});

test('"För gymnasiet" i lärarfältet kontrolleras och har alla språk (#3544)', () => {
  const lesson = (over = {}) => ({
    grades: '7-9', minutes: 30, curriculum: [{ text: { sv: 'Kopplad till Lgr22.' }, sources: ['s1'] }],
    teacher: { sv: 'Instruktion.' }, exitTicket: { sv: 'Fråga.' }, ...over,
  });
  assert.deepEqual(tourProblems(tour({ lesson: lesson({ gymnasium: { text: { sv: 'Fråga.' }, sources: ['s1'] } }) }), known), []);
  assert.match(tourProblems(tour({ lesson: lesson({ gymnasium: 'x' }) }), known).join(), /ska vara ett objekt/);
  assert.match(tourProblems(tour({ lesson: lesson({ gymnasium: { text: { en: 'x' }, sources: ['s1'] } }) }), known).join(), /saknar text/);
  assert.match(tourProblems(tour({ lesson: lesson({ gymnasium: { text: { sv: 'x' }, sources: [] } }) }), known).join(), /saknar källor/);
  assert.match(tourProblems(tour({ lesson: lesson({ gymnasium: { text: { sv: 'x' }, sources: ['okand'] } }) }), known).join(), /källan okand finns inte/);
  const sources = new Set(read('data/sources.json').sources.map(x => x.id));
  let n = 0;
  for (const id of read('data/turer/index.json').tours) {
    const g = read(`data/turer/${id}.json`).lesson?.gymnasium;
    if (!g) continue;
    n += 1;
    assert.deepEqual(Object.keys(g.text).sort(), ['de', 'en', 'es', 'fr', 'sv'], `${id}: "För gymnasiet" saknar ett språk`);
    for (const src of g.sources) assert.ok(sources.has(src), `${id}: källan ${src} finns inte i sources.json`);
  }
  assert.ok(n >= 3, `bara ${n} lektioner har "För gymnasiet"`);
});

test('Källdetektivens händelser har en anteckning om källorna (note.kind, #742)', () => {
  const byId = new Map(read('data/events.json').events.map(e => [e.id, e]));
  for (const id of read('data/turer/index.json').tours) {
    for (const d of read(`data/turer/${id}.json`).lesson?.sourceDetective ?? []) {
      assert.ok(byId.get(d.event)?.note?.kind, `${id}: ${d.event} saknar note.kind`);
    }
  }
});

test('lektionsläget (lesson.lock) kontrolleras och får inte ge tomma lägen (#795)', () => {
  const lesson = (lock) => ({
    grades: '7-9', minutes: 30, curriculum: [{ text: { sv: 'Kopplad till Lgr22.' }, sources: ['s1'] }],
    teacher: { sv: 'Instruktion.' }, exitTicket: { sv: 'Fråga.' }, lock,
  });
  const k = { ...known, regionsIn: (a, b) => (a === 1200 && b === 1300 ? 3 : 1) };
  assert.deepEqual(tourProblems(tour({ lesson: lesson({ years: [1200, 1300], layers: ['events'], escape: false }) }), k), []);
  assert.deepEqual(tourProblems(tour({ lesson: lesson({}) }), k), []); // utan lås gör läget bara att menyerna döljs
  const all = tourProblems(tour({ lesson: lesson({ years: [1250, 1300], layers: ['finns-inte'], escape: 'nej' }) }), k).join('\n');
  for (const part of ['utanför years', 'från 1 världsdelar', 'lagret finns-inte', 'escape ska vara']) assert.match(all, new RegExp(part), `saknar ${part}`);
  assert.match(tourProblems(tour({ lesson: lesson({ years: [1300, 1200] }) }), k).join(), /från före till/);
  assert.match(tourProblems(tour({ lesson: lesson({ layers: [] }) }), k).join(), /layers ska vara/);
  assert.match(tourProblems(tour({ lesson: lesson({ years: [1200.5, 1300] }) }), k).join(), /hela år/); // heltal (#795)
  assert.match(tourProblems(tour({ lesson: lesson([]) }), k).join(), /lesson\.lock ska vara ett objekt/);
});

test('stegfältet place öppnar en plats och kontrolleras mot platserna (#1163)', () => {
  const k = { ...known, places: new Set(['gronland', 'aotearoa']) };
  assert.deepEqual(tourProblems(tour({ steps: [step({ place: 'gronland' }), step({ id: 'b', open: 'e1' })] }), k), []);
  // Utan places i known (webbläsaren, där platserna laddas först när de behövs) kontrolleras bara formen
  assert.deepEqual(tourProblems(tour({ steps: [step({ place: 'vad-som-helst' })] }), known), []);
  assert.match(tourProblems(tour({ steps: [step({ place: 'atlantis' })] }), k).join(), /platsen atlantis finns inte/);
  assert.match(tourProblems(tour({ steps: [step({ place: 'Fel Tecken' })] }), known).join(), /platsen Fel Tecken finns inte/);
  assert.match(tourProblems(tour({ steps: [step({ place: 5 })] }), known).join(), /platsen 5 finns inte/);
  // Ett steg öppnar en händelse eller en plats, inte båda
  assert.match(tourProblems(tour({ steps: [step({ place: 'gronland', open: 'e1' })] }), k).join(), /antingen en händelse \(open\) eller en plats \(place\)/);
});

test('en tur utan steg eller med fel typ', () => {
  assert.equal(tourProblems(null).length, 1);
  assert.match(tourProblems(tour({ steps: [] })).join(), /inga steg/);
});

/** Antal världsdelar med synliga händelser som överlappar [från, till] (för lesson.lock.years, #795). */
const allEvents = read('data/events.json').events;
const regionsIn = (from, to) => new Set(allEvents.filter(e => isVisibleReview(e.review) && e.end >= from && e.start <= to).map(eventRegion).filter(Boolean)).size;

test('turerna i data/turer/ följer formatet och pekar på befintliga händelser och källor', () => {
  const index = read('data/turer/index.json');
  const events = new Set(read('data/events.json').events.map(e => e.id));
  const sources = new Set(read('data/sources.json').sources.map(s => s.id));
  const empires = new Set(read('data/empires/index.json').groups.map(g => g.id));
  const places = new Set(read('data/platser.json').places.filter(p => p.review !== 'draft').map(p => p.id)); // stegfältet place (#1163)
  // Lagrens id: posterna i js/layers/index.js heter som lagren (events, areas, …)
  const list = readFileSync(new URL('../js/layers/index.js', import.meta.url), 'utf8').match(/export const LAYERS = \[([^\]]*)\]/)[1];
  const layers = new Set(list.split(',').map(x => x.trim()).filter(Boolean));
  // Bildlagren ger en post per rad i data/bildlager.json (#1325): radernas id är lager-id, inte "images"
  layers.delete('images');
  for (const row of imageRows(read('data/bildlager.json'))) layers.add(row.id);
  assert.ok(index.tours.length > 0);
  for (const id of index.tours) {
    const t = read(`data/turer/${id}.json`);
    assert.equal(t.id, id, 'filnamnet och id ska vara samma');
    assert.deepEqual(tourProblems(t, { events, sources, layers, empires, places, regionsIn }), []);
  }
});

test('lektionsturerna har lås, och intervallet har händelser från minst två världsdelar (#795)', () => {
  for (const id of ['andra-varldskriget', 'vikingatiden-och-varlden', 'kungar-tro-och-riken', 'stockholm-hansan-och-varlden', 'tro-makt-och-fyra-stand', 'tag-kanaler-och-emigranter', 'vasa-och-varlden']) {
    const t = read(`data/turer/${id}.json`);
    const years = t.lesson?.lock?.years;
    assert.ok(Array.isArray(years), `${id} saknar lesson.lock.years`);
    assert.ok(regionsIn(years[0], years[1]) >= 2, `${id}: färre än två världsdelar i intervallet`);
  }
});

test('turen Hur vet vi det här? (#938) har sex steg med kapitel, fråga och text på alla fem språken', () => {
  const t = read('data/turer/hur-vet-vi-det-har.json');
  const langs = ['sv', 'en', 'de', 'es', 'fr'];
  const full = v => langs.every(l => typeof v?.[l] === 'string' && v[l].trim() !== '');
  assert.equal(t.steps.length, 6);
  assert.ok(full(t.title) && full(t.summary), 'titel och sammanfattning på alla språk');
  for (const s of t.steps) {
    assert.ok(full(s.title) && full(s.chapter) && full(s.question) && full(s.text), `${s.id}: titel, kapitel, fråga och text på alla språk`);
    assert.ok(s.open && s.sources.length >= 2, `${s.id}: öppnar en händelse och har minst två källor`);
  }
});

test('turen Det här har du hört (#947) har sex steg med kapitel, fråga, text och källor på alla fem språken', () => {
  const t = read('data/turer/det-har-har-du-hort.json');
  const langs = ['sv', 'en', 'de', 'es', 'fr'];
  const full = v => langs.every(l => typeof v?.[l] === 'string' && v[l].trim() !== '');
  assert.equal(t.steps.length, 6);
  assert.ok(full(t.title) && full(t.summary), 'titel och sammanfattning på alla språk');
  for (const s of t.steps) {
    assert.ok(full(s.title) && full(s.chapter) && full(s.question) && full(s.text), `${s.id}: titel, kapitel, fråga och text på alla språk`);
    assert.ok(s.sources.length >= 1, `${s.id}: minst en källa`);
  }
  // Gymnasiet: artigt tilltal (bokstäver med accent räknas, så att "tué" inte läses som "tu") i tyska, spanska och franska (beslut 2026-11-08), alltså inga du-former
  const informal = { de: /(?<!\p{L})(du|dich|dir|dein\p{L}*)(?!\p{L})/iu, es: /(?<!\p{L})(tú|puedes|sabes|crees)(?!\p{L})/iu, fr: /(?<!\p{L})(tu|toi|ton|ta|tes)(?!\p{L})/iu };
  for (const s of t.steps) for (const [l, re] of Object.entries(informal)) {
    for (const f of ['question', 'text', 'title', 'chapter']) assert.ok(!re.test(s[f][l]), `${s.id}.${f}.${l}: du-form`);
  }
});

test('turen Vad vet vi egentligen? (#948) har sex steg som öppnar händelser, med artigt tilltal i tyska, spanska och franska', () => {
  const t = read('data/turer/vad-vet-vi-egentligen.json');
  const langs = ['sv', 'en', 'de', 'es', 'fr'];
  const full = v => langs.every(l => typeof v?.[l] === 'string' && v[l].trim() !== '');
  assert.equal(t.steps.length, 6);
  assert.ok(full(t.title) && full(t.summary), 'titel och sammanfattning på alla språk');
  const informal = { de: /(?<!\p{L})(du|dich|dir|dein\p{L}*)(?!\p{L})/iu, es: /(?<!\p{L})(tú|puedes|sabes|crees)(?!\p{L})/iu, fr: /(?<!\p{L})(tu|toi|ton|ta|tes)(?!\p{L})/iu };
  for (const s of t.steps) {
    assert.ok(full(s.title) && full(s.chapter) && full(s.question) && full(s.text), `${s.id}: titel, kapitel, fråga och text på alla språk`);
    assert.ok(s.open && s.sources.length >= 1, `${s.id}: öppnar en händelse och har källor`);
    for (const [l, re] of Object.entries(informal)) for (const f of ['question', 'text', 'title', 'chapter']) assert.ok(!re.test(s[f][l]), `${s.id}.${f}.${l}: du-form`);
  }
});

// Markören på kartan i ett steg (#1785): namn per språk, valfri plats och valfritt ungefärlig
test('markören i ett steg kontrolleras (#1785)', () => {
  const ok = { label: { sv: 'Federal Hall, New York', en: 'Federal Hall, New York' } };
  assert.deepEqual(tourProblems(tour({ steps: [step({ mark: ok }), step({ id: 'b', mark: { ...ok, lat: 40.4, lon: 116.5, approx: true } })] }), known), []);
  const bad = tourProblems(tour({ steps: [
    step({ mark: { label: {} } }),
    step({ id: 'b', mark: { label: { sv: 'X' }, lat: 40 } }),
    step({ id: 'c', mark: { label: { sv: 'X' }, lat: 95, lon: 0 } }),
    step({ id: 'd', mark: { label: { sv: 'X' }, approx: 'ja' } }),
    step({ id: 'e', mark: 'plats' }),
  ] }), known).join('\n');
  for (const part of ['markörens namn saknas', 'både lat och lon', 'utanför jorden', 'approx ska vara', 'ska vara ett objekt']) assert.match(bad, new RegExp(part), `saknar ${part}`);
});

// Turen Det här har du hört (#1784, #1785): händelserna är av i steg utan egen händelse, en plats har en markör och Columbus resa är på
test('Det här har du hört: händelserna av utom där steget har en egen händelse, och markörer på platserna', async () => {
  const { readFileSync } = await import('node:fs');
  const data = JSON.parse(readFileSync(new URL('../data/turer/det-har-har-du-hort.json', import.meta.url)));
  assert.deepEqual(tourProblems(data, {}), []);
  for (const st of data.steps) {
    if (st.open) assert.ok(st.layers.includes('events'), `${st.id} öppnar en händelse och ska visa händelser`);
    else assert.ok(!st.layers.includes('events'), `${st.id} har ingen egen händelse och ska inte visa andras`);
  }
  assert.ok(data.steps.find(st => st.id === 'platt-jord').layers.includes('routes'), 'Columbus resa är på i steg 5');
  const marked = Object.fromEntries(data.steps.filter(st => st.mark).map(st => [st.id, st.mark]));
  assert.deepEqual(Object.keys(marked), ['washingtons-tander', 'kinesiska-muren', 'sfinxens-nasa', 'el-dorado']);
  assert.equal(marked['kinesiska-muren'].approx, true, 'muren är lång: markören är en ungefärlig punkt');
  for (const [id, m] of Object.entries(marked)) for (const lang of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(m.label[lang], `${id}: namn på ${lang} saknas`);
});

// Turkortets text i stycken (#1793): lika många stycken i alla språk, rubriker per stycke ur data/turer/index.json
test('stycken och partLabels kontrolleras (#1793)', () => {
  const two = { sv: 'Ett.\n\nTvå.', en: 'One.\n\nTwo.' };
  assert.deepEqual(tourProblems(tour({ steps: [step({ text: two, partLabels: ['said', 'sourcesSay'] }), step({ id: 'b', text: two, partLabels: [null, 'sourcesSay'] })] }), known), []);
  const bad = tourProblems(tour({ steps: [
    step({ text: { sv: 'Ett.\n\nTvå.', en: 'One. Two.' } }),
    step({ id: 'b', text: two, partLabels: ['said'] }),
    step({ id: 'c', text: two, partLabels: [1, 'sourcesSay'] }),
  ] }), known).join('\n');
  for (const part of ['har 1 stycken, svenskan 2', 'ett värde per stycke', 'nycklar eller null']) assert.match(bad, new RegExp(part), `saknar ${part}`);
});

test('Det här har du hört: stycken med rubriker på alla fem språk, orden oförändrade (#1793)', async () => {
  const { readFileSync } = await import('node:fs');
  const data = JSON.parse(readFileSync(new URL('../data/turer/det-har-har-du-hort.json', import.meta.url)));
  const index = JSON.parse(readFileSync(new URL('../data/turer/index.json', import.meta.url)));
  for (const key of ['said', 'sourcesSay']) for (const lang of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(index.labels[key]?.[lang], `rubriken ${key} saknas på ${lang}`);
  for (const st of data.steps) {
    const n = st.text.sv.split(/\n\n+/).length;
    assert.ok(n >= 2, `${st.id}: texten är ett enda stycke`);
    assert.equal(st.partLabels.length, n, `${st.id}: partLabels`);
    for (const key of st.partLabels.filter(Boolean)) assert.ok(index.labels[key], `${st.id}: rubriken ${key} finns inte i index.json`);
    for (const lang of ['en', 'de', 'es', 'fr']) assert.equal(st.text[lang].split(/\n\n+/).length, n, `${st.id}: ${lang} har ett annat antal stycken`);
  }
  const wash = data.steps.find(st => st.id === 'washingtons-tander');
  assert.deepEqual(wash.partLabels, [null, 'said', 'sourcesSay'], 'Washington: sammanhang, det sägs, vad källorna säger');
});

// Bild i ett steg (#1794): fil, slag, bildtext per språk, kredit, licens och källa
test('bilden i ett steg kontrolleras (#1794)', () => {
  const ok = { file: 'images/turer/muren.webp', kind: 'photo', caption: { sv: 'Kinesiska muren.' }, credit: 'Wikimedia Commons', license: 'CC0', source: 's1' };
  assert.deepEqual(tourProblems(tour({ steps: [step({ image: ok })] }), known), []);
  const labels = { sv: 'Bild', en: 'Image', de: 'Bild', es: 'Imagen', fr: 'Image' };
  const problems = image => tourProblems(tour({ steps: [step({ image })] }), known);
  for (const key of ['credit', 'license']) {
    assert.deepEqual(problems({ ...ok, [key]: labels }), []);
    assert.ok(problems({ ...ok, [key]: { ...labels, fr: ' ' } }).some(s => s.includes('image.' + key)));
  }
  const bad = tourProblems(tour({ steps: [
    step({ image: { ...ok, file: 'images/events/x.webp' } }),
    step({ id: 'b', image: { ...ok, kind: 'foto' } }),
    step({ id: 'c', image: { ...ok, caption: {} } }),
    step({ id: 'd', image: { ...ok, kind: 'illustration', caption: { sv: 'Muren.' } } }),
    step({ id: 'e', image: { ...ok, credit: '', license: '' } }),
    step({ id: 'f', image: { ...ok, source: 'saknas' } }),
    step({ id: 'g', image: 'bild.webp' }),
  ] }), known).join('\n');
  for (const part of ['images/turer/<namn>.webp', 'photo eller illustration', 'bildtexten saknas', 'är en illustration', 'kredit saknas', 'licens saknas', 'finns inte i källregistret', 'ska vara ett objekt']) assert.match(bad, new RegExp(part), `saknar ${part}`);
});

test('Det här har du hört: Kinesiska muren har en CC0-bild med bildtext på alla fem språk och en post i licensregistret (#1794)', () => {
  const t = read('data/turer/det-har-har-du-hort.json');
  const st = t.steps.find(s => s.id === 'kinesiska-muren');
  assert.ok(st.image, 'steget har ingen bild');
  assert.ok(readFileSync(new URL(`../${st.image.file}`, import.meta.url)).length > 10000, 'bildfilen saknas');
  assert.equal(st.image.license, 'CC0 1.0');
  for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(st.image.caption[l], `bildtext saknas på ${l}`);
  const src = read('data/sources.json').sources.find(s => s.id === st.image.source);
  assert.ok(src, 'bildkällan saknas i sources.json');
  assert.match(src.url, /commons\.wikimedia\.org\/wiki\/File:/);
  assert.ok(st.sources.includes(st.image.source), 'bildens källa ska stå bland stegets källor');
  const manifest = read('images/licenses.json');
  assert.ok(manifest.tourImages.some(i => i.stepId === 'kinesiska-muren' && i.license === 'CC0 1.0'), 'bilden saknas i images/licenses.json');
});

// Lektionen om andra världskriget (#1874): varje steg öppnar en händelse, och händelsens bild visas i faktarutan.
// Auschwitz och atombomberna får bara riktiga historiska bilder, aldrig en illustration.
test('Andra världskriget: varje händelse som ett steg öppnar har en historisk bild med källa och licens (#1874)', () => {
  const t = read('data/turer/andra-varldskriget.json');
  const raw = read('data/events.json'), byId = new Map((Array.isArray(raw) ? raw : raw.events).map(e => [e.id, e]));
  const sources = new Map(read('data/sources.json').sources.map(s => [s.id, s]));
  const manifest = JSON.stringify(read('images/licenses.json'));
  for (const s of t.steps.filter(x => x.open)) {
    const img = byId.get(s.open)?.image;
    assert.ok(img && !img.placeholder, `${s.open} saknar bild`);
    assert.equal(img.file, `images/events/${s.open}.webp`);
    assert.ok(readFileSync(new URL(`../${img.file}`, import.meta.url)).length > 10000, `${img.file} saknas`);
    for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(img.caption?.[l], `${s.open}: bildtext saknas på ${l}`);
    assert.ok(img.license && img.credit, `${s.open}: licens eller kredit saknas`);
    if (img.kind === 'historisk') {
      assert.match(sources.get(img.source)?.url ?? '', /commons\.wikimedia\.org\/wiki\/File:|loc\.gov/, `${s.open}: filsidan saknas i sources.json`);
      assert.ok(manifest.includes(img.file), `${s.open}: bilden saknas i images/licenses.json`);
    }
  }
  for (const id of ['auschwitz-befrias', 'atombomberna-hiroshima-nagasaki']) {
    const img = byId.get(id).image;
    assert.equal(img.kind, 'historisk', `${id} ska ha en riktig historisk bild`);
    assert.equal(img.prompt, undefined, `${id} ska inte ha någon prompt`);
  }
});

// Linje på kartan i ett steg (#1785): filen, namnet och källan
test('linjen i ett steg kontrolleras (#1785)', () => {
  const ok = { file: 'data/turer/linjer/muren.json', label: { sv: 'Muren' }, source: 's1' };
  assert.deepEqual(tourProblems(tour({ steps: [step({ line: ok })] }), known), []);
  const bad = tourProblems(tour({ steps: [
    step({ line: { ...ok, file: 'data/muren.json' } }),
    step({ id: 'b', line: { ...ok, label: {} } }),
    step({ id: 'c', line: { ...ok, source: 'saknas' } }),
    step({ id: 'd', line: 'muren.json' }),
  ] }), known).join('\n');
  for (const part of ['data/turer/linjer/<namn>.json', 'linjens namn saknas', 'linjens källa saknas finns inte', 'ska vara ett objekt']) assert.match(bad, new RegExp(part), `saknar ${part}`);
});

test('Det här har du hört: Mingmuren som linje har källa med licens, namn på fem språk och en text som säger att det är Mingmuren (#1785)', () => {
  const t = read('data/turer/det-har-har-du-hort.json');
  const st = t.steps.find(s => s.id === 'kinesiska-muren');
  const line = read(st.line.file);
  assert.equal(line.source, st.line.source);
  assert.ok(st.sources.includes(st.line.source), 'linjens källa ska stå bland stegets källor');
  const src = read('data/sources.json').sources.find(s => s.id === st.line.source);
  assert.equal(src.license, 'MIT');
  assert.match(src.url, /github\.com\/Adl3rAi\//);
  for (const l of ['sv', 'en', 'de', 'es', 'fr']) {
    assert.ok(st.line.label[l], `linjens namn saknas på ${l}`);
    assert.match(st.text[l], /1368–1644/, `texten säger inte vilken mur linjen är på ${l}`);
  }
  assert.ok(line.lines.length > 100 && line.lines.every(l => l.length >= 2 && l.every(([lon, lat]) => Math.abs(lon) <= 180 && Math.abs(lat) <= 90)));
  const lons = line.lines.flat().map(p => p[0]);
  assert.ok(Math.min(...lons) > 97 && Math.max(...lons) < 126, 'linjen ska ligga i Kina');
});

// Resespelet (#2625, beslut 2026-12-11): stegfältet task och gruppen resa
const all5 = txt => ({ sv: txt, en: `${txt} en`, de: `${txt} de`, es: `${txt} es`, fr: `${txt} fr` });
const choices = () => [{ id: 'a', text: all5('Svar A') }, { id: 'b', text: all5('Svar B') }, { id: 'c', text: all5('Svar C') }];
const taskStep = (kind, over = {}, task = {}) => step({
  id: kind.toLowerCase(), ...(kind === 'goToYear' ? {} : { open: 'e1' }),
  task: { kind, prompt: all5('Gör så här.'), ...(kind === 'answerFromChoices' ? { choices: choices(), correct: 'b', explain: { text: all5('Därför.'), sources: ['s1'] } } : {}), ...task },
  ...over,
});
const resa = (steps, over = {}) => tour({ group: 'resa', steps, ...over });
const allKinds = () => [taskStep('goToYear'), taskStep('openEvent'), taskStep('answerFromChoices')];

test('en resa med tre uppgifter har inga problem (#2625)', () => {
  assert.deepEqual(tourProblems(resa(allKinds()), known), []);
  assert.deepEqual(tourProblems(resa([taskStep('goToYear', {}, { hint: all5('Titta i biljetten.') })]), known), []);
});

test('uppgiftens fält kontrolleras (#2625)', () => {
  const run = (st, over) => tourProblems(resa([st], over), known).join('\n');
  const cases = [
    [taskStep('goToYear', {}, { kind: 'flyg' }), 'okänd sort flyg'],
    [taskStep('goToYear', {}, { prompt: { sv: 'Bara svenska.' } }), 'uppmaningen \\(prompt\\) ska finnas på alla fem språk'],
    [taskStep('goToYear', {}, { hint: { sv: 'x' } }), 'ledtråden \\(hint\\)'],
    [taskStep('goToYear', { question: { sv: 'Varför?' } }), 'har inte question eller answer'],
    [taskStep('goToYear', {}, { correct: 'a' }), 'correct hör bara till answerFromChoices'],
    [taskStep('openEvent', { open: undefined }), 'openEvent kräver att steget har open'],
    [taskStep('answerFromChoices', {}, { choices: [{ id: 'a', text: all5('A') }] }), 'choices ska vara 2–3 svar'],
    [taskStep('answerFromChoices', {}, { choices: [...choices(), { id: 'd', text: all5('D') }, { id: 'e', text: all5('E') }] }), 'choices ska vara 2–3 svar'],
    [taskStep('answerFromChoices', {}, { choices: [{ id: 'a', text: all5('A') }, { id: 'a', text: all5('B') }] }), 'finns två gånger'],
    [taskStep('answerFromChoices', {}, { choices: [{ id: 'a', text: { sv: 'A' } }, { id: 'b', text: all5('B') }] }), 'ska ha text på alla fem språk'],
    [taskStep('answerFromChoices', {}, { choices: [{ id: 'A B', text: all5('A') }, { id: 'b', text: all5('B') }] }), 'inget giltigt id'],
    [taskStep('answerFromChoices', {}, { correct: 'z' }), 'correct \\(z\\) är inte ett av svaren'],
    [taskStep('answerFromChoices', {}, { explain: undefined }), 'förklaringen \\(explain\\) krävs'],
    [taskStep('answerFromChoices', {}, { explain: { text: { sv: 'x' }, sources: ['s1'] } }), 'explain.text'],
    [taskStep('answerFromChoices', {}, { explain: { text: all5('x'), sources: [] } }), 'saknar källor'],
    [taskStep('answerFromChoices', {}, { explain: { text: all5('x'), sources: ['s2'] } }), 'källa s2 är inte en av stegets källor'],
  ];
  for (const [st, part] of cases) assert.match(run(st), new RegExp(part), `saknar: ${part}`);
});

test('en resa är en tur med uppgifter och group resa, och bara då (#2625)', () => {
  const run = t => tourProblems(t, known).join('\n');
  assert.match(run(tour({ steps: allKinds() })), /har uppgifter \(task\) men group är inte "resa"/);
  assert.match(run(tour({ group: 'resa', steps: [step()] })), /kräver minst ett steg med uppgift/);
  assert.match(run(resa(allKinds(), { war: 'e1' })), /en resa har inte war/);
  assert.match(run(resa(allKinds(), { lesson: {} })), /en resa har inte lesson/);
  assert.match(run(resa(allKinds(), { empire: 'x' })), /en resa har inte empire/);
  assert.doesNotMatch(run(tour({ group: 'tid' })), /group/);
});

test('schemat har gruppen resa och uppgiftens fält (#2625)', () => {
  const schema = read('schemas/tour.schema.json');
  assert.ok(schema.properties.group.enum.includes('resa'));
  assert.deepEqual(schema.$defs.task.properties.kind.enum, ['goToYear', 'openEvent', 'answerFromChoices']);
  assert.equal(schema.$defs.task.properties.choices.minItems, 2);
  assert.equal(schema.$defs.task.properties.choices.maxItems, 3);
});

test('Mammuten och pyramiden: resan följer händelsernas data och har uppgifterna på alla fem språk (#2625)', () => {
  const t = read('data/turer/mammuten-och-pyramiden.json');
  const events = Object.fromEntries(read('data/events.json').events.map(e => [e.id, e]));
  const sources = new Set(read('data/sources.json').sources.map(s => s.id));
  assert.equal(t.group, 'resa');
  assert.deepEqual(t.steps.map(s => s.task.kind), ['goToYear', 'openEvent', 'answerFromChoices']);
  assert.deepEqual(tourProblems(t, { events: new Set(Object.keys(events)), layers: new Set(['events']), sources }), []);
  const pyramid = events.cheopspyramiden, mammoth = events['mammutar-wrangel'];
  // Biljettens år är pyramidens år (samma värde som händelsen), och båda händelserna syns det året
  assert.equal(t.steps[0].at, pyramid.start);
  for (const s of t.steps) assert.equal(s.at, pyramid.start);
  assert.ok(mammoth.start <= pyramid.start && pyramid.start <= mammoth.end, 'mammutarna ska synas pyramidens år');
  for (const id of ['cheopspyramiden', 'mammutar-wrangel']) assert.notEqual(events[id].review, 'draft');
  // Rätt svar avgörs av id och förklaringen säger det som händelsens uppgifter säger (omkring 2000 f.Kr.)
  const q = t.steps[2].task;
  assert.equal(q.correct, 'b');
  assert.match(q.choices.find(c => c.id === q.correct).text.sv, /mammut/i);
  assert.match(q.explain.text.sv, /2000 f\.Kr\./);
  assert.deepEqual([...q.explain.sources].sort(), [...mammoth.sources].sort());
  // Samma uppgift står i det källkontrollerade fun factet
  const ff = read('data/funfacts.json').funfacts.find(f => f.id === 'mammut-pyramid');
  assert.deepEqual([...ff.events].sort(), ['cheopspyramiden', 'mammutar-wrangel']);
  assert.match(ff.text.sv, /2000 f\.Kr\./);
});

test('turens egna punkter att ta med sig kontrolleras och finns på pilotturen (#1920)', () => {
  const k = { ...known, sources: new Set(['s1', 's2']) };
  const ok = tour({ takeaways: [{ status: 'belagt', text: { sv: 'Ett påstående.' }, sources: ['s1'] }, { status: 'okant', text: { sv: 'Ett vi inte vet.' }, sources: ['s2'] }] });
  assert.deepEqual(tourProblems(ok, k), []);
  const bad = tour({ war: 'e1', takeaways: [{ status: 'vet-ej', text: { en: 'x' }, sources: [] }, { status: 'belagt', text: { sv: 'Y.' }, sources: ['saknas'] }] });
  const all = tourProblems(bad, k).join('\n');
  for (const part of ['krigstur', 'okänd status vet-ej', 'texten saknas', 'källor saknas', 'källan saknas finns inte']) assert.match(all, new RegExp(part), `saknar ${part}`);
  assert.match(tourProblems(tour({ takeaways: [] }), k).join('\n'), /minst en punkt/);
  // Pilotturen: varje punkt har text på alla fem språk och källor som finns, och minst en punkt säger vad vi inte vet
  const sources = new Set(read('data/sources.json').sources.map(x => x.id));
  const pilot = read('data/turer/mammuten-och-pyramiden.json');
  assert.ok(pilot.takeaways.length >= 3);
  assert.ok(pilot.takeaways.some(x => x.status === 'okant'));
  for (const x of pilot.takeaways) {
    for (const lang of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(x.text[lang]?.trim(), `${x.sources}: ${lang}`);
    for (const id of x.sources) assert.ok(sources.has(id), id);
  }
});

test('turregistret bär en post per tur och stämmer med turfilerna (#4247)', async () => {
  const { buildIndex, format } = await import('../tools/tur_index.mjs');
  const index = read('data/turer/index.json');
  assert.deepEqual(Object.keys(index.meta), index.tours, 'en post per tur, i registrets ordning');
  for (const id of index.tours) {
    const m = index.meta[id], t = read(`data/turer/${id}.json`);
    assert.deepEqual(m.title, t.title, `${id}: rubriken`);
    assert.equal(m.stepCount, t.steps.filter(s => !s.prova).length, `${id}: antal steg`);
    for (const lang of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(m.title[lang], `${id}: rubriken saknar ${lang}`);
  }
  assert.equal(readFileSync(new URL('../data/turer/index.json', import.meta.url), 'utf8'), format(buildIndex(index)), 'kör node tools/tur_index.mjs och checka in data/turer/index.json');
});

test('Människans vandring som berättelse finns bara med ?prova=berattelse (#4135)', () => {
  const tour = read('data/turer/manniskans-vandring.json');
  const off = playedTour(tour, () => false);
  assert.equal(off.steps.length, 8);
  assert.ok(off.steps.every(s => s.status === undefined && s.layers.join() === 'events'));
  const on = playedTour(tour, n => n === 'berattelse');
  assert.equal(on.steps.length, 13);
  assert.ok(on.steps.every(s => s.layers.join() === 'events,spread' && ['belagt', 'omtvistat'].includes(s.status)));
  assert.deepEqual(on.steps.map(s => s.at), on.steps.map(s => s.at).toSorted((a, b) => a - b));
});
