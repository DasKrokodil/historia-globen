// Affisch A, "Vad hände samtidigt?" (#2582): urval, korttexter, källnummer och kartpunkter.
// Kör: node --test 'tests/*.test.mjs'
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  candidatesForYear, spreadPick, selectPosterA, sentences, shortText, numberSources, markerPositions, hasSpan,
  MAX_CARDS, MAX_SOURCES_PER_CARD,
} from '../js/poster-a.js';

const json = p => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const ev = (id, lon, lat, extra = {}) => ({
  id, start: 1000, end: 1000, review: 'source-checked', location: { type: 'Point', coordinates: [lon, lat] }, ...extra,
});
// Europa, Afrika, Asien, Amerika, Oceanien (koordinater som region() i model.js sorterar rätt)
const WORLD = [
  ev('eu1', 10, 50, { major: true }), ev('eu2', 12, 48, { major: true }), ev('eu3', 2, 47),
  ev('af1', 20, 5), ev('as1', 100, 30), ev('am1', -100, 40), ev('oc1', -156, 20),
];

test('kandidaterna är granskade, pågår året och är inte underordnade delhändelser', () => {
  const events = [
    ev('ok', 10, 50),
    ev('utkast', 10, 50, { review: 'draft' }),
    ev('fel-ar', 10, 50, { start: 1200, end: 1200 }),
    ev('slag', 10, 50, { partOf: 'krig' }),
    ev('stort-slag', 10, 50, { partOf: 'krig', major: true }),
  ];
  assert.deepEqual(candidatesForYear(1000, events).map(e => e.id).sort(), ['ok', 'stort-slag']);
});

test('spridning: en per världsdel i taget, och aldrig fler än sex', () => {
  const picked = spreadPick(WORLD);
  assert.equal(picked.length, 6);
  // De fem världsdelarna kommer före en andra händelse från Europa
  assert.deepEqual(new Set(picked.slice(0, 5).map(e => e.id[0] + e.id[1])), new Set(['eu', 'af', 'as', 'am', 'oc']));
  assert.equal(picked[0].id, 'eu1'); // viktigast först
  assert.deepEqual(spreadPick(WORLD).map(e => e.id), picked.map(e => e.id), 'samma indata ger samma blad');
});

test('ett tunt år ger färre kort, inget fylls upp; ett tomt år ger inga kort', () => {
  const one = selectPosterA({ year: 1000, events: [ev('a', 10, 50)] });
  assert.equal(one.cards.length, 1);
  assert.equal(one.rule, 'spread');
  const none = selectPosterA({ year: 1000, events: [ev('a', 10, 50, { review: 'draft' })] });
  assert.equal(none.cards.length, 0);
  assert.equal(none.rule, 'none');
  assert.equal(selectPosterA({ year: 5000, events: WORLD }).cards.length, 0);
});

test('kortare spann går före längre inom samma nivå', () => {
  const events = [ev('lang', 10, 50, { start: 900, end: 1100 }), ev('kort', 11, 51)];
  assert.equal(spreadPick(events, 1)[0].id, 'kort');
  assert.ok(hasSpan(events[0]) && !hasSpan(events[1]));
});

test('det godkända bladet för år 1000 används i sin ordning, med sina källor', () => {
  const curated = json('data/affisch-a.json');
  const events = json('data/events.json').events;
  const sheet = selectPosterA({ year: 1000, events, curated });
  assert.equal(sheet.rule, 'curated');
  assert.deepEqual(sheet.cards.map(c => c.event.id), curated.sheets['1000'].events.map(e => e.id));
  assert.equal(sheet.cards.length, 6);
});

test('bladet i data/affisch-a.json pekar bara på granskade händelser som pågår året och på källor som finns', () => {
  const curated = json('data/affisch-a.json');
  const events = json('data/events.json').events;
  const byId = Object.fromEntries(events.map(e => [e.id, e]));
  const sources = new Set(json('data/sources.json').sources.map(s => s.id));
  for (const [year, sheet] of Object.entries(curated.sheets)) {
    assert.ok(sheet.events.length <= MAX_CARDS, year);
    for (const item of sheet.events) {
      const e = byId[item.id];
      assert.ok(e, `${item.id} finns i data/events.json`);
      assert.ok(['source-checked', 'two-sources'].includes(e.review), `${item.id} är granskad`);
      assert.ok(e.start <= Number(year) && e.end >= Number(year), `${item.id} pågår år ${year}`);
      assert.ok(item.sources.length >= 1 && item.sources.length <= MAX_SOURCES_PER_CARD, `${item.id}: källor`);
      for (const s of item.sources) {
        assert.ok(sources.has(s), `${s} finns i sources.json`);
        assert.ok(e.sources.includes(s), `${s} står i ${item.id}:s sources`);
      }
    }
  }
});

test('korttexten kortas bara vid meningsslut och bryter inte efter förkortningar', () => {
  assert.equal(shortText('Första meningen är ganska lång och tydlig, så den räcker till själv i kortet utan hjälp. Andra meningen kommer inte med.'),
    'Första meningen är ganska lång och tydlig, så den räcker till själv i kortet utan hjälp.');
  assert.equal(shortText('Kort. Nästa mening hör också till. Och en tredje som inte får plats i kortet, eftersom ' + 'x'.repeat(200) + '.'),
    'Kort. Nästa mening hör också till.');
  assert.deepEqual(sentences('Det hände 300 f.Kr. Därefter kom ett nytt rike. Slut.'), ['Det hände 300 f.Kr. Därefter kom ett nytt rike.', 'Slut.']);
  // Ordningstal på tyska ("11. Jahrhundert") är inte meningsslut
  assert.deepEqual(sentences('Zu Beginn des 11. Jahrhunderts wurde es geschrieben. Es ist berühmt.', { ordinals: true }),
    ['Zu Beginn des 11. Jahrhunderts wurde es geschrieben.', 'Es ist berühmt.']);
  assert.equal(shortText(''), '');
});

test('källorna numreras efter första förekomst, högst två per kort, och dubbletter får samma nummer', () => {
  const srcById = {
    a: { url: 'https://a', title: 'A' }, b: { url: 'https://b', title: 'B' }, c: { url: 'https://c', title: 'C' },
    nourl: { title: 'Utan adress' },
  };
  const cards = [
    { event: { sources: ['a', 'b', 'c'] }, sourceIds: null },
    { event: { sources: ['wikidata', 'nourl', 'b'] }, sourceIds: null },
    { event: { sources: ['c'] }, sourceIds: ['c', 'a'] },
  ];
  const { list, byCard } = numberSources(cards, srcById);
  assert.deepEqual(byCard, [[1, 2], [2], [3, 1]]);
  assert.deepEqual(list.map(s => s.id), ['a', 'b', 'c']);
  assert.ok(list.every(s => s.url.startsWith('https://')), 'varje källa har en adress som kan skrivas ut');
});

test('kartmarkörer ligger inte över varandra och håller sig inom utsnittet', () => {
  // Fyra händelser på samma plats och ett par i Europa
  const cards = [0, 1, 2, 3].map(i => ({ event: ev(`x${i}`, 10, 50) })).concat([{ event: ev('y', 12, 51) }, { event: ev('pol', 0, 89) }]);
  const pts = markerPositions(cards);
  for (let i = 0; i < pts.length; i++) {
    assert.ok(pts[i].y > 136 && pts[i].y < 136 + 1550, 'inom kartutsnittet');
    for (let j = i + 1; j < pts.length; j++) assert.ok(Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y) >= 95 * 2 - 1, `${i}/${j} överlappar`);
  }
});
