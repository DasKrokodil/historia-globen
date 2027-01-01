// Provläget Språkens historia (#4725): vad som syns i varje läge ett visst år, och tidsreglagets skala
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { rost, ensamt, vy, finnsI, TILL_AR, TILL_LAGE, LAGEN } from '../js/sprakhistoria.js';
import { yearToPos } from '../js/timeline.js';
import { HISTORY_SCALE } from '../js/time-scale.js';
import { MAX_YEAR } from '../js/state.js';

const data = JSON.parse(fs.readFileSync(new URL('../data/sprak.json', import.meta.url), 'utf8'));
const s = (textsFrom, textsTo, spokenTo) => ({ textsFrom, textsTo, spokenTo });

test('ett språk går att läsa mellan första och sista texten, och skrivs även när det inte talas', () => {
  const d = s(-3000, 100, -1800);
  assert.deepEqual([-3001, -3000, -1800, -1799, 100, 101].map(y => rost(d, y)), ['inte', 'laser', 'laser', 'skrivs', 'skrivs', 'slut']);
  assert.equal(rost(s(null, null, null), 2000), 'inte');
  assert.equal(rost(s(1000, null, null), 2000), 'laser');
});

test('ett ensamt språk utan belägg sägs varken vara tyst eller belagt', () => {
  assert.deepEqual([900, 1000, 1500, 1501].map(y => ensamt(s(1000, null, 1500), y)), ['inga', 'talas', 'talas', 'tyst']);
});

test('reglaget i scenen följer tidslinjens skala: når båda ändarna, går aldrig bakåt och har ingen egen brytpunkt', () => {
  const forst = -3500, i = new Date().getFullYear();
  assert.equal(TILL_AR(0, forst), forst); assert.equal(TILL_AR(1000, forst), MAX_YEAR);
  for (let p = 1; p <= 1000; p++) assert.ok(TILL_AR(p, forst) >= TILL_AR(p - 1, forst), `läge ${p}`);
  for (const y of [-3500, -3299, -1249, 700, 1500, 1770, i]) assert.ok(Math.abs(TILL_AR(TILL_LAGE(y, forst), forst) - y) <= (y < -2999 ? 13 : 5), `år ${y}`);
  // Från 3000 f.Kr. är delarna desamma som på tidslinjens historiska reglage (#5229, steg 2)
  const start = TILL_LAGE(-2999, forst);
  for (const y of [-500, 1000, 1500, 1800, 1950]) assert.ok(Math.abs((TILL_LAGE(y, forst) - start) / (1000 - start) - yearToPos(y, HISTORY_SCALE)) < .002, `år ${y}`);
});

test('varje läge har minst tre poster, och allt på globen går att välja i listan', () => {
  for (const lage of LAGEN) for (const y of [-2499, -1249, 700, 1770, 2026]) {
    const v = vy(data, lage, y), nycklar = new Set(v.poster.map(p => p.nyckel));
    assert.ok(v.poster.length >= 3, lage);
    for (const p of v.punkter) assert.ok(nycklar.has(p.val), `${lage} ${y}: ${p.nyckel} saknas i listan`);
  }
});

test('mörkret har platser att trycka på i alla tider före 1500, och omstridda släktskap är streckade', () => {
  assert.ok(vy(data, 'roster', 1000).punkter.filter(p => p.sort === 'fraga').length >= 3);
  const v = vy(data, 'slakt', 2026);
  assert.equal(v.tradar.filter(t => t.streckad).length, data.links.filter(l => l.status === 'disputed').length);
  assert.ok(v.tradar.some(t => t.streckad));
});

test('ett nytt språk visas först när det har vuxit fram', () => {
  for (const m of data.meetings) {
    assert.ok(!vy(data, 'moten', m.yearFrom - 1).punkter.some(p => p.nyckel === m.language));
    assert.ok(vy(data, 'moten', m.yearFrom).punkter.some(p => p.nyckel === m.language));
  }
});

test('hoppen till ett annat läge leder till en post som finns där', () => {
  for (const x of data.languages) for (const [lage, nyckel] of finnsI(data, x.id)) assert.ok(vy(data, lage, 2026).poster.some(p => p.nyckel === nyckel), `${x.id}: ${lage}`);
  assert.deepEqual(finnsI(data, 'sumerian').map(([l]) => l), ['roster', 'ensamma']);
});

test('svenskan har inget eget kort men syns som släkting (#4725)', () => {
  assert.ok(data.swedish.text.sv);
  assert.deepEqual(finnsI(data, 'swedish').map(([l]) => l), ['slakt']);
});

test('ett språk som väcktes igen skrivs men talas inte under tystnaden', () => {
  const d = { ...s(-900, null, null), silentFrom: 400, silentTo: 1880 };
  assert.deepEqual([399, 400, 1879, 1880].map(y => rost(d, y)), ['laser', 'skrivs', 'skrivs', 'laser']);
  assert.equal(ensamt(d, 1000), 'tyst');
});

test('ett ensamt språk utan känd första text talas i dag, men vi säger inget om tidigare', () => {
  assert.deepEqual([1900, new Date().getFullYear()].map(y => ensamt(s(null, null, null), y)), ['inga', 'talas']);
});
