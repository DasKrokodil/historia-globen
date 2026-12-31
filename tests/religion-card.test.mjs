// Tro utan stat som kort (#2615, beslut docs/beslut/2026-12-03-tro-utan-stat-kort-873.md): kortet är tidlöst, har raderna
// Tidsram, Status och vid behov Källurval först, och tidsramens källor räknas till rutans. Provkortet är inte riktig data.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { isReligionCard, isTimeless, timelessFacts, RELIGION_STATUS, RELIGION_SENSITIVITY, relationsFor } from '../js/religion-card.js';

const ui = (key, vars) => (vars ? `${key}:${JSON.stringify(vars)}` : key);
const card = (extra = {}) => ({ id: 'provkort', name: { sv: 'Provkort' }, color: '#123456', status: 'living', sensitivity: 'open',
  facts: { summary: { sv: 'Provtext.' }, timeframe: { text: { sv: 'Provtid.' }, sources: ['tidskalla'] },
    items: [{ label: { sv: 'Rad' }, text: { sv: 'Text' } }], sources: ['kalla'], review: 'draft' }, ...extra });

test('ett kort saknar snapshots och är tidlöst; en religion med områden är det bara med status', () => {
  assert.equal(isReligionCard(card()), true);
  assert.equal(isReligionCard({ ...card(), snapshots: [] }), true);
  assert.equal(isReligionCard({ ...card(), snapshots: [{ start: 1, end: 2 }] }), false);
  assert.equal(isTimeless({ id: 'x', snapshots: [{ start: 1, end: 2 }] }), false);
  assert.equal(isTimeless({ id: 'x', snapshots: [{ start: 1, end: 2 }], status: 'historical' }), true);
});

test('Tidsram och Status står först, och tidsramens källor läggs till', () => {
  const f = timelessFacts(card(), ui);
  assert.deepEqual(f.items.map(i => i.kind ?? 'egen'), ['timeframe', 'status', 'egen']);
  assert.equal(f.items[0].label, 'facts.card.timeframe');
  assert.deepEqual(f.items[0].text, { sv: 'Provtid.' });
  assert.equal(f.items[1].text, 'facts.card.status.living');
  assert.deepEqual(f.sources, ['kalla', 'tidskalla']);
  assert.equal(card().facts.items.length, 1, 'posten i datan ändras inte');
});

test('restricted-sources-only ger raden Källurval', () => {
  const f = timelessFacts(card({ sensitivity: 'restricted-sources-only' }), ui);
  assert.deepEqual(f.items.map(i => i.kind).slice(0, 3), ['timeframe', 'status', 'sensitivity']);
  assert.equal(f.items[2].text, 'facts.card.sensitivity.restricted');
});

test('noten står som egen rad efter Status', () => {
  const f = timelessFacts(card({ facts: { ...card().facts, note: { title: { sv: 'Nedtecknat i efterhand' }, text: { sv: 'Provnot.' } } } }), ui);
  assert.deepEqual(f.items.map(i => i.kind ?? 'egen'), ['timeframe', 'status', 'note', 'egen']);
  assert.deepEqual(f.items[2].label, { sv: 'Nedtecknat i efterhand' });
});

test('en vanlig religion med områden får sin faktaruta oförändrad', () => {
  const r = { id: 'x', snapshots: [{ start: 1, end: 2 }], facts: { summary: { sv: 'A' }, sources: ['k'] } };
  assert.equal(timelessFacts(r, ui), r.facts);
});

test('alla kortets texter finns på fem språk', () => {
  const keys = ['facts.card.timeframe', 'facts.card.status', 'facts.card.sensitivity', 'facts.card.sensitivity.restricted',
    'facts.card.listTitle', 'focus.religionCard', ...RELIGION_STATUS.map(s => `facts.card.status.${s}`)];
  for (const lang of ['sv', 'en', 'de', 'es', 'fr']) {
    const doc = JSON.parse(fs.readFileSync(new URL(`../data/ui/${lang}.json`, import.meta.url), 'utf8'));
    for (const k of keys) assert.ok(doc[k], `${lang}: ${k} saknas`);
  }
  assert.deepEqual(RELIGION_SENSITIVITY, ['open', 'restricted-sources-only']);
});

test('schemat och koden har samma värden för status och sensitivity', () => {
  const schema = JSON.parse(fs.readFileSync(new URL('../schemas/religions.schema.json', import.meta.url), 'utf8'));
  const props = schema.properties.religions.items.properties;
  assert.deepEqual(props.status.enum, RELIGION_STATUS);
  assert.deepEqual(props.sensitivity.enum, RELIGION_SENSITIVITY);
});

test('Besläktat (#5603): ett samband visas på alla kort det nämner, och knapparna går bara till religioner med faktaruta', () => {
  const doc = { religions: [card({ id: 'a' }), card({ id: 'b' }), { id: 'c' }],
    related: [{ id: 'x', between: ['a', 'b', 'c'], myths: ['m'], sources: ['kalla'] }, { id: 'y', between: ['b'], sources: ['kalla'] }] };
  assert.deepEqual(relationsFor(doc, { religion: 'a' }).map(x => [x.id, x.others.map(r => r.id)]), [['x', ['b']]]);
  assert.deepEqual(relationsFor(doc, { religion: 'b' }).map(x => x.id), ['x', 'y']);
  assert.deepEqual(relationsFor(doc, { myth: 'm' }).map(x => x.id), ['x']);
  assert.deepEqual(relationsFor(doc, { religion: 'okänd' }), []);
  assert.deepEqual(relationsFor({ religions: [] }, { religion: 'a' }), []);
  assert.deepEqual(relationsFor(null, {}), []);
});

test('Besläktat i data/religions.json: kända religioner, mytologier och källor, och alla fem språken (#5603)', () => {
  const read = f => JSON.parse(fs.readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
  const doc = read('religions.json'), kallor = new Set(read('sources.json').sources.map(s => s.id));
  const religioner = new Set(doc.religions.map(r => r.id)), myter = new Set(read('prova-vasen.json').intros.map(i => i.id));
  assert.ok(doc.related.length);
  for (const x of doc.related) {
    assert.ok(x.between.every(id => religioner.has(id)), `${x.id}: okänd religion`);
    assert.ok((x.myths ?? []).every(id => myter.has(id)), `${x.id}: okänd mytologi`);
    assert.ok(x.sources.length && x.sources.every(id => kallor.has(id)), `${x.id}: källa saknas`);
    for (const f of [x.title, x.text]) for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(f[l], `${x.id}: ${l} saknas`);
  }
});
