// Sökningen (#570): js/search-index.js. Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalize, buildIndex, search, wordScore, scoreWords, isGroupQuery, keywordWords, themeKeywords } from '../js/search-index.js';

const json = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const events = json('data/genererat/handelser.json').events;
const empireGroups = json('data/genererat/riken.json').groups;
const visible = r => r === 'source-checked' || r === 'two-sources';
const t = x => (typeof x === 'string' ? x : x?.sv ?? x?.en ?? '');
const index = buildIndex({ events, empireGroups, routes: [
  { id: 'resa', kind: 'voyage', title: { sv: 'Testresan' }, start: 1492, end: 1493, review: 'source-checked' },
  { id: 'vag', kind: 'trade', title: { sv: 'Testvägen' }, start: 1, end: 2, review: 'source-checked' },
] }, { t, visible });

test('normalize tar bort accenter, versaler och skiljetecken', () => {
  assert.equal(normalize('  Pompéji, år 79! '), 'pompeji ar 79');
});

test('utkast finns inte i indexet, och resor och övriga linjer får var sin typ', () => {
  assert.ok(index.every(i => i.type !== 'event' || visible(i.ref.review)));
  assert.ok(index.some(i => i.id === 'resa' && i.type === 'route'));
  assert.ok(index.some(i => i.id === 'vag' && i.type === 'line'));
  const draft = buildIndex({ routes: [{ id: 'u', kind: 'trade', title: { sv: 'Utkastvägen' }, review: 'draft' }] }, { t, visible });
  assert.deepEqual(draft, []);
});

test('en händelse hittas på sin titel, oavsett versaler och accenter', () => {
  const e = events.find(x => visible(x.review) && x.kind !== 'war');
  const word = normalize(t(e.title)).split(' ').sort((a, b) => b.length - a.length)[0];
  const hits = search(index, word.toUpperCase());
  assert.ok(hits.some(h => h.id === e.id), `${word} hittade inte ${e.id}`);
});

test('krig får typen war och riken hittas på sina delrikens namn', () => {
  const war = events.find(x => x.kind === 'war' && visible(x.review));
  assert.equal(search(index, t(war.title)).find(h => h.id === war.id)?.type, 'war');
  const g = empireGroups.find(x => x.polities?.length > 1);
  const polity = t(g.polities.at(-1).name);
  assert.ok(search(index, polity).some(h => h.type === 'empire' && h.id === g.id), `${polity} hittade inte ${g.id}`);
});

test('alla ord måste finnas, och tom fråga eller nonsens ger inga träffar', () => {
  assert.deepEqual(search(index, ''), []);
  assert.deepEqual(search(index, '   '), []);
  assert.deepEqual(search(index, 'qxzvw'), []);
  const war = events.find(x => x.kind === 'war' && visible(x.review));
  assert.ok(!search(index, `${t(war.title)} qxzvw`).some(h => h.id === war.id));
});

test('namnträffar kommer före platsträffar, och gränsen följs', () => {
  const hits = search(index, 'a', 5);
  assert.equal(hits.length, 5);
  const place = events.find(x => visible(x.review) && t(x.place) && !normalize(t(x.title)).includes(normalize(t(x.place)).split(' ')[0]));
  const word = normalize(t(place.place)).split(' ')[0];
  const all = search(index, word, 1000);
  const firstPlaceOnly = all.findIndex(h => !h.names.some(n => n.includes(word)));
  const lastName = all.map(h => h.names.some(n => n.includes(word))).lastIndexOf(true);
  if (firstPlaceOnly >= 0) assert.ok(lastName < firstPlaceOnly, 'en platsträff kom före en namnträff');
});

// ---- Teman och linjer (#3462) ----
const themes = json('data/teman.json').themes;
const routeFiles = json('data/routes/index.json').files;
const routes = routeFiles.flatMap(f => json(f.includes('/') ? f : `data/routes/${f}`).routes);
const byId = new Map(events.map(e => [e.id, e]));
const full = buildIndex({ events, empireGroups, routes, themes }, { t, visible, eventById: id => byId.get(id) });
const ids = (query, type) => search(full, query, 200).filter(h => !type || h.type === type).map(h => h.id);

test('"förmörkelse" hittar temat Himlen och förmörkelsen 1919 (bandet är en yta på händelsen, #3461)', () => {
  assert.ok(ids('förmörkelse', 'theme').includes('himlen'));
  // Skuggbandet är sedan #3461 ingen linje utan fältet footprint på händelsen, så det hittas som händelse
  assert.ok(ids('förmörkelse', 'event').includes('eddingtons-formorkelse-pa-principe'));
  assert.ok(byId.get('eddingtons-formorkelse-pa-principe').footprint);
});

test('temat Himlen hittas på sitt namn, och en sökning på ett nyckelord visar vilket tema som menas', () => {
  assert.equal(search(full, 'himlen').find(h => h.type === 'theme')?.id, 'himlen');
  // Ord som många teman delar ("urval") är inga nyckelord, så de leder inte till något tema
  assert.deepEqual(ids('urval', 'theme'), []);
});

test('nyckelord för teman: ord som de flesta teman delar tas bort, ordens accenter finns kvar', () => {
  const kw = themeKeywords(themes);
  assert.equal(kw.size, themes.length);
  assert.ok(kw.get('himlen').includes('förmörkelser'));
  assert.ok(!kw.get('himlen').includes('urval'));
  assert.deepEqual(keywordWords(['Ett kort ord: åå, Förmörkelsen 1919!']), ['kort', 'förmörkelsen', '1919']);
  // Med bara två teman delar de allt som får delas
  const two = themeKeywords([{ id: 'a', intro: { sv: 'gemensamt eget' } }, { id: 'b', intro: { sv: 'gemensamt annat' } }]);
  assert.deepEqual(two.get('a'), ['gemensamt', 'eget']);
});

test('ett nyckelord inne i ett ord kräver minst fem tecken, så att "tema" inte träffar "matematik"', () => {
  const idx = buildIndex({ themes: [{ id: 'x', name: { sv: 'Siffror' }, intro: { sv: 'matematik och systemet' }, events: ['e'] }] },
    { t, visible, eventById: () => ({ id: 'e', start: 1, end: 1, review: 'source-checked' }) });
  assert.deepEqual(search(idx, 'tema'), []);
  assert.equal(search(idx, 'matemat')[0]?.id, 'x');
  assert.equal(search(idx, 'system')[0]?.id, 'x');
});

test('hela ord rankas före delar av ord', () => {
  assert.ok(wordScore('tema', ['tema']) > wordScore('tema', ['tema och mer']));
  assert.ok(wordScore('tema', ['tema och mer']) > wordScore('tema', ['mer om tema']) - 1);
  assert.ok(wordScore('tema', ['mer om tema']) > wordScore('tema', ['temalcatitlan']));
  assert.ok(wordScore('tema', ['temalcatitlan']) > wordScore('tema', ['guatemala']));
  assert.equal(wordScore('tema', ['guatemala']), 1);
  assert.equal(wordScore('tema', ['guatemala', 'mer tema']), 4);
  const idx = buildIndex({ events: [
    { id: 'a', title: { sv: 'Guatemala' }, start: 1, end: 1, review: 'source-checked' },
    { id: 'b', title: { sv: 'Ett tema om mat' }, start: 9, end: 9, review: 'source-checked' },
    { id: 'c', title: { sv: 'Temalcatitlán' }, start: 5, end: 5, review: 'source-checked' },
  ] }, { t, visible });
  assert.deepEqual(search(idx, 'tema').map(h => h.id), ['b', 'c', 'a']);
});

test('namn går före nyckelord, och nyckelord före plats', () => {
  assert.ok(scoreWords(['x'], { names: ['x'] }) > scoreWords(['x'], { keywords: ['x'] }));
  assert.ok(scoreWords(['x'], { keywords: ['x'] }) > scoreWords(['x'], { places: ['x'] }));
  assert.equal(scoreWords(['x', 'y'], { names: ['x'] }), -1);
});

test('"tema" och "teman" är namnet på gruppen Teman, men inte "tek" eller "guatemala"', () => {
  assert.ok(isGroupQuery('tema', 'Teman'));
  assert.ok(isGroupQuery('Teman', 'Teman'));
  assert.ok(isGroupQuery('tem', 'Teman'));
  assert.ok(isGroupQuery('thème', 'Thèmes'));
  assert.ok(!isGroupQuery('te', 'Teman'));
  assert.ok(!isGroupQuery('tek', 'Teman'));
  assert.ok(!isGroupQuery('guatemala', 'Teman'));
  assert.ok(!isGroupQuery('', 'Teman'));
  assert.ok(isGroupQuery('linj', 'Linjer'));
});

test('linjer hittas på namn: kablar, järnvägar och handelsvägar', () => {
  const lines = routes.filter(r => r.kind !== 'voyage' && visible(r.review));
  assert.ok(lines.length > 10);
  for (const r of lines) {
    const hit = search(full, t(r.title), 200).find(h => h.id === r.id);
    assert.equal(hit?.type, 'line', `${r.id} hittades inte på sitt namn`);
  }
  assert.ok(ids('telegrafkabeln', 'line').includes('atlantkabeln-1858-linje'));
});

test('linjer hittas på orden i den kopplade händelsens titel och plats, men inte på utkast', () => {
  // En linje vars händelsetitel har ett ord som linjens eget namn saknar: ordet ska ändå leda till linjen
  const words = s => normalize(t(s)).split(/[^\p{L}\p{N}]+/u).filter(w => w.length >= 6);
  const found = routes.filter(r => r.kind !== 'voyage' && r.event && visible(r.review) && byId.get(r.event) && visible(byId.get(r.event).review))
    .map(r => ({ r, word: words(byId.get(r.event).title).find(w => !normalize(t(r.title)).includes(w)) })).find(x => x.word);
  assert.ok(found, 'ingen linje har ett händelseord som saknas i namnet');
  assert.ok(ids(found.word, 'line').includes(found.r.id), `händelsens titel: ${found.word}`);
  // En händelse som inte får visas läcker inte ut genom linjen
  const hidden = buildIndex({ routes: [{ id: 'l', kind: 'trade', title: { sv: 'Linjen' }, event: 'e', review: 'source-checked' }] },
    { t, visible, eventById: () => ({ id: 'e', title: { sv: 'Hemlig händelse' }, review: 'draft' }) });
  assert.deepEqual(search(hidden, 'hemlig'), []);
  assert.equal(search(hidden, 'linjen')[0]?.id, 'l');
});

test('en resa (voyage) är fortfarande typen route och hittas på namnet', () => {
  const voyage = routes.find(r => r.kind === 'voyage' && visible(r.review));
  const hit = search(full, t(voyage.title), 200).find(h => h.id === voyage.id);
  assert.equal(hit?.type, 'route');
});

test('teman utan synliga händelser finns inte i indexet', () => {
  const idx = buildIndex({ themes: [{ id: 'tomt', name: { sv: 'Tomt tema' }, intro: { sv: 'inget' }, events: ['saknas', 'utkast'] }] },
    { t, visible, eventById: id => (id === 'utkast' ? { id, start: 1, end: 1, review: 'draft' } : null) });
  assert.deepEqual(idx, []);
});
