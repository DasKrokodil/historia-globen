// Alla religioner går att läsa om (#5597): varje post i data/religions.json har en faktaruta på fem språk med källor som finns.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = f => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));

test('varje religion har en faktaruta på fem språk med kända källor (#5597)', () => {
  const kallor = new Set(read('sources.json').sources.map(s => s.id));
  for (const r of read('religions.json').religions) {
    assert.ok(r.facts, `${r.id} saknar faktaruta`);
    assert.notEqual(r.facts.review, 'draft', `${r.id} är ett utkast`);
    assert.ok(r.facts.sources?.length && r.facts.sources.every(id => kallor.has(id)), `${r.id}: källor saknas`);
    const texter = [r.facts.summary, ...(r.facts.items ?? []).flatMap(i => [i.label, i.text])];
    for (const t of texter) for (const s of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(t[s], `${r.id}: text saknas på ${s}`);
  }
});
