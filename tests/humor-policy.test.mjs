// Humorläget (#924, #2623): när humor visas. Spärren är härledd ur lägena och adressen, och satiren visas bara om en människa har godkänt den.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { effectiveHumor, hashLocksHumor, humorLocked, humorText, parsePref, HUMOR_LANGS } from '../js/humor-policy.js';

const doc = JSON.parse(readFileSync(new URL('../data/humor/humor.json', import.meta.url), 'utf8'));

test('spärren: m=lektion i adressen, lektion eller jakt som pågår', () => {
  assert.equal(hashLocksHumor('#y=1492&m=lektion'), true);
  assert.equal(hashLocksHumor('#y=1492&m=lektion&t=x'), true);
  assert.equal(hashLocksHumor('#y=1492'), false);
  assert.equal(hashLocksHumor('#h=1&m=annat'), false);
  assert.equal(humorLocked({ hash: '', activeModes: ['lektion'] }), true);
  assert.equal(humorLocked({ hash: '', activeModes: ['jakt'] }), true);
  assert.equal(humorLocked({ hash: '', activeModes: ['tur', 'fokus'] }), false);
  assert.equal(humorLocked({}), false);
});

test('humor visas bara på svenska och engelska, och bara när valet är på och inget spärrar', () => {
  assert.deepEqual(HUMOR_LANGS, ['sv', 'en']);
  assert.deepEqual(effectiveHumor({ pref: true, lang: 'sv' }), { on: true, reason: null });
  assert.deepEqual(effectiveHumor({ pref: true, lang: 'en' }), { on: true, reason: null });
  assert.deepEqual(effectiveHumor({ pref: false, lang: 'sv' }), { on: false, reason: null });
  assert.deepEqual(effectiveHumor({ pref: true, lang: 'de' }), { on: false, reason: 'lang' });
  assert.deepEqual(effectiveHumor({ pref: true, lang: 'fr', locked: false }), { on: false, reason: 'lang' });
  assert.deepEqual(effectiveHumor({ pref: true, lang: 'sv', locked: true }), { on: false, reason: 'locked' });
  assert.deepEqual(effectiveHumor({ pref: 'yes', lang: 'sv' }), { on: false, reason: null }, 'bara true räknas');
});

test('det sparade valet: bara 1 är på, trasiga värden är av', () => {
  assert.equal(parsePref('1'), true);
  for (const raw of [null, undefined, '', '0', 'true', '{', 'på']) assert.equal(parsePref(raw), false);
});

test('en variant visas bara när den är godkänd och finns på språket, utan reservtext', () => {
  const d = { humor: { a: { text: { sv: ' Svenska ', en: 'English' }, approved: true }, b: { text: { sv: 'x' }, approved: false }, c: { text: { sv: 'x' }, approved: true }, d: { text: { sv: '  ', en: '' }, approved: true } } };
  assert.equal(humorText(d, 'a', 'sv'), 'Svenska');
  assert.equal(humorText(d, 'a', 'en'), 'English');
  assert.equal(humorText(d, 'b', 'sv'), null, 'ej godkänd');
  assert.equal(humorText(d, 'c', 'en'), null, 'ingen engelsk reservtext, ingen svensk för en');
  assert.equal(humorText(d, 'c', 'de'), null);
  assert.equal(humorText(d, 'd', 'sv'), null, 'tom text');
  assert.equal(humorText(d, 'saknas', 'sv'), null);
  assert.equal(humorText(null, 'a', 'sv'), null);
});

test('data/humor/humor.json: fem testhändelser, båda språken, och ingen godkänd av någon annan än en människa', () => {
  const ids = Object.keys(doc.humor);
  assert.equal(ids.length, 5);
  for (const id of ids) {
    assert.ok(doc.humor[id].text.sv && doc.humor[id].text.en, `${id} saknar sv eller en`);
    assert.equal(typeof doc.humor[id].approved, 'boolean');
  }
  for (const must of ['columbus', 'cheopspyramiden', 'mammutar-wrangel']) assert.ok(ids.includes(must), `${must} ska vara med`);
});

test('humorn gäller bara händelser som finns och inte krig, sjukdom eller katastrofer', () => {
  const events = JSON.parse(readFileSync(new URL('../data/events.json', import.meta.url), 'utf8')).events;
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  for (const id of Object.keys(doc.humor)) {
    assert.ok(byId[id], `${id} finns inte i events.json`);
    assert.ok(!['krig', 'halsa', 'katastrofer'].includes(byId[id].category), `${id} har förbjuden kategori`);
  }
});

test('hasApproved: kryssrutan visas bara när någon variant är godkänd (granskningen 2026-12-20, B2)', async () => {
  const { hasApproved } = await import('../js/humor-policy.js');
  assert.equal(hasApproved(null), false);
  assert.equal(hasApproved({ humor: {} }), false);
  assert.equal(hasApproved({ humor: { a: { approved: false }, b: {} } }), false);
  assert.equal(hasApproved({ humor: { a: { approved: false }, b: { approved: true } } }), true);
  assert.equal(hasApproved({ humor: { a: { approved: 'true' } } }), false, 'bara true räknas');
  assert.equal(hasApproved(doc), Object.values(doc.humor).some(v => v.approved === true));
});
