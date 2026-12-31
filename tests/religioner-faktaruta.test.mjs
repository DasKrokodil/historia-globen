// Alla religioner går att läsa om (#5597): varje post i data/religions.json har en faktaruta på fem språk med källor som finns.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';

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

// Bilden överst i faktarutan (#5615): valfri, men en post utan bild ska stå här med skäl i docs/bilder-saknas.md.
const UTAN_BILD = ['candomble'];
test('religionernas bilder har fil, bildtext på fem språk, upphov, licens och filsida som källa (#5615)', () => {
  const kallor = new Map(read('sources.json').sources.map(s => [s.id, s]));
  for (const r of read('religions.json').religions) {
    const img = r.facts.image;
    if (!img) { assert.ok(UTAN_BILD.includes(r.id), `${r.id} saknar bild`); continue; }
    const fil = new URL(`../${img.file}`, import.meta.url);
    assert.ok(existsSync(fil), `${r.id}: ${img.file} finns inte`);
    assert.ok(statSync(fil).size < 200_000, `${r.id}: bilden är tyngre än 200 kB`);
    assert.equal(img.kind, 'historisk', `${r.id}: aldrig en illustration`);
    for (const s of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(img.caption[s], `${r.id}: bildtext saknas på ${s}`);
    assert.ok(img.credit && img.license, `${r.id}: upphov eller licens saknas`);
    assert.ok(!/[^\u00a0\u202f][:;?!]( |$)/.test(img.caption.fr), `${r.id}: franskan ska ha hårt mellanslag före : ; ? !`);
    assert.match(kallor.get(img.source)?.url ?? '', /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, `${r.id}: källan är ingen filsida på Commons`);
  }
});
