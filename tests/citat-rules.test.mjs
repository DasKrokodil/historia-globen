// Dagens citat (#2617): urvalet efter datum i js/citat-rules.js. Påhittade citat, inte de riktiga i data/citat.json,
// plus en kontroll att de riktiga citaten aldrig ger samma citat två dagar i rad och sprids över världsdelarna.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SHORT_QUOTE_MAX, SONG_QUOTE_LINES, SONG_QUOTE_MAX, dayNumber, isShortQuote, quoteForDay, quoteOrder, shortQuoteOk } from '../js/citat-rules.js';

const q = (id, year, group) => ({ id, year, group });
const groupOf = x => x.group;
const SAMPLE = [
  q('a1', -500, 'Asien'), q('a2', 1689, 'Asien'), q('a3', 1945, 'Asien'),
  q('e1', 1215, 'Europa'), q('e2', 1784, 'Europa'), q('e3', 1859, 'Europa'),
  q('f1', 398, 'Afrika'), q('m1', 1776, 'Amerika'), q('o1', 1840, 'Oceanien'), q('x1', 1852, null),
];

test('samma datum ger samma citat, oavsett klockslag och ordningen i filen', () => {
  const morning = new Date(2026, 11, 11, 0, 5), evening = new Date(2026, 11, 11, 23, 59);
  assert.equal(dayNumber(morning), dayNumber(evening));
  const shuffled = [...SAMPLE].reverse();
  assert.equal(quoteForDay(SAMPLE, dayNumber(morning), groupOf).id, quoteForDay(shuffled, dayNumber(evening), groupOf).id);
});

test('aldrig samma citat två dagar i rad, inte heller när ordningen börjar om', () => {
  const start = dayNumber(new Date(2026, 0, 1));
  for (let d = start; d < start + 3 * SAMPLE.length + 5; d++) {
    assert.notEqual(quoteForDay(SAMPLE, d, groupOf).id, quoteForDay(SAMPLE, d + 1, groupOf).id, `dag ${d}`);
  }
  // Över en månadsgräns och ett årsskifte räknas dagarna i följd
  assert.equal(dayNumber(new Date(2027, 0, 1)) - dayNumber(new Date(2026, 11, 31)), 1);
});

test('alla citat kommer med innan något kommer tillbaka', () => {
  const order = quoteOrder(SAMPLE, groupOf);
  assert.equal(new Set(order.map(x => x.id)).size, SAMPLE.length);
});

test('världsdelarna växlar: aldrig samma världsdel två dagar i rad när det går', () => {
  const order = quoteOrder(SAMPLE, groupOf).map(x => x.group ?? '');
  for (let i = 1; i < order.length; i++) assert.notEqual(order[i], order[i - 1], `plats ${i}: ${order.join(',')}`);
});

test('inom en världsdel hoppar urvalet mellan äldst och nyast', () => {
  const asia = quoteOrder(SAMPLE, groupOf).filter(x => x.group === 'Asien').map(x => x.id);
  assert.deepEqual(asia, ['a1', 'a3', 'a2']);
});

test('inga citat ger null, ett citat ger samma varje dag', () => {
  assert.equal(quoteForDay([], 100, groupOf), null);
  assert.equal(quoteForDay([SAMPLE[0]], 100, groupOf).id, 'a1');
  assert.equal(quoteForDay([SAMPLE[0]], -3, groupOf).id, 'a1');
});

test('de riktiga citaten: aldrig samma två dagar i rad under ett år, och flera världsdelar varje vecka', async () => {
  globalThis.location ??= { search: '?lang=sv' }; // model.js läser språket ur adressen, som i date-format.test.mjs
  const { region } = await import('../js/model.js');
  const quotes = JSON.parse(fs.readFileSync(new URL('../data/citat.json', import.meta.url), 'utf8')).citat;
  const events = JSON.parse(fs.readFileSync(new URL('../data/events.json', import.meta.url), 'utf8')).events;
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const where = x => {
    const [lon, lat] = byId[x.event]?.location?.coordinates ?? [];
    return Number.isFinite(lat) ? region(lat, lon) : null;
  };
  const start = dayNumber(new Date(2026, 11, 11));
  for (let d = start; d < start + 366; d++) assert.notEqual(quoteForDay(quotes, d, where).id, quoteForDay(quotes, d + 1, where).id);
  for (let d = start; d < start + 28; d++) {
    const week = Array.from({ length: 7 }, (_, i) => where(quoteForDay(quotes, d + i, where)) ?? '');
    assert.ok(new Set(week).size >= 4, `veckan från dag ${d} har bara ${[...new Set(week)].join(', ')}`);
  }
});

test('korta citat: längd, lägre gräns för låttexter och krav på sammanhang (beslut 2026-12-24)', () => {
  const short = (text, more) => ({ rights: 'short-quote', original: { lang: 'en', text }, context: { sv: 'Sammanhang.' }, ...more });
  assert.ok(shortQuoteOk(short('x'.repeat(SHORT_QUOTE_MAX))));
  assert.ok(!shortQuoteOk(short('x'.repeat(SHORT_QUOTE_MAX + 1))));
  assert.ok(!shortQuoteOk(short('x', { context: undefined })));
  assert.ok(shortQuoteOk(short('x'.repeat(SONG_QUOTE_MAX), { song: true })));
  assert.ok(!shortQuoteOk(short('x'.repeat(SONG_QUOTE_MAX + 1), { song: true })));
  assert.ok(!shortQuoteOk(short('a\nb\nc', { song: true })));
  assert.ok(shortQuoteOk({ rights: 'public-domain', song: true, original: { lang: 'en', text: 'a\nb\nc\nd' } }), 'fria verk har ingen gräns');
});

test('gränserna är desamma i valideringen, och de riktiga korta citaten följer dem', () => {
  const py = fs.readFileSync(new URL('../scripts/validate-site.py', import.meta.url), 'utf8');
  for (const [name, value] of [['QUOTE_SHORT_MAX', SHORT_QUOTE_MAX], ['QUOTE_SONG_MAX', SONG_QUOTE_MAX], ['QUOTE_SONG_LINES', SONG_QUOTE_LINES]]) {
    assert.match(py, new RegExp(`^${name} = ${value}\\b`, 'm'));
  }
  const quotes = JSON.parse(fs.readFileSync(new URL('../data/citat.json', import.meta.url), 'utf8')).citat;
  assert.ok(quotes.some(isShortQuote));
  for (const q of quotes) assert.ok(shortQuoteOk(q), q.id);
});

test('varje originalspråk har ett namn: webbläsarens eget eller en text i data/ui', async () => {
  const { readFile } = await import('node:fs/promises');
  const read = async p => JSON.parse(await readFile(new URL(`../${p}`, import.meta.url), 'utf8'));
  // Språk som Chromium kan namnge på alla fem sidspråken (kontrollerat 2026-12-24); övriga behöver quote.lang.<kod>
  const known = new Set(['bn', 'de', 'en', 'es', 'fa', 'fr', 'id', 'it', 'ja', 'la', 'mi', 'no', 'pa', 'pt', 'sa', 'sw', 'ta', 'vi', 'xh', 'zh']);
  const codes = new Set((await read('data/citat.json')).citat.map(q => q.original.lang.split('-')[0]));
  for (const lang of ['sv', 'en', 'de', 'es', 'fr']) {
    const texts = await read(`data/ui/${lang}.json`);
    for (const code of codes) assert.ok(known.has(code) || texts[`quote.lang.${code}`], `${lang}: ${code} saknar namn`);
  }
});
