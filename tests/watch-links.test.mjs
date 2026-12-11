// Filmtips i faktarutan (#2620): vilka poster i fältet watch som blir länkar, och kontrolldatumet. Testdata i
// tests/fixtures/filmtips.json (påhittade adresser på example.org, inga riktiga filmer: urvalet hör till #2621).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { watchLinks, isWatchUrl, checkedDate, WATCH_MAX } from '../js/watch-links.js';

const fixture = JSON.parse(fs.readFileSync(new URL('./fixtures/filmtips.json', import.meta.url), 'utf8'));
const channels = JSON.parse(fs.readFileSync(new URL('../data/watch-kanaler.json', import.meta.url), 'utf8')).channels;
const ui = Object.fromEntries(['sv', 'en', 'de', 'es', 'fr'].map(l => [l, JSON.parse(fs.readFileSync(new URL(`../data/ui/${l}.json`, import.meta.url), 'utf8'))]));

test('bara https-länkar med värdnamn och utan inloggning', () => {
  assert.ok(isWatchUrl('https://www.example.org/film/1'));
  for (const bad of ['http://www.example.org/film', 'javascript:alert(1)', 'data:text/html,x', 'https://user:pw@example.org/', '//example.org/x', '', null, 42]) {
    assert.equal(isWatchUrl(bad), false, String(bad));
  }
});

test('högst två filmer, i datans ordning, och okända kanaler eller trasiga poster visas inte', () => {
  const ok = fixture.events.find(e => e.id === 'apollo-11').watch;
  assert.deepEqual(watchLinks(ok).map(v => v.lang), ['sv', 'en']);
  const many = [...ok, { ...ok[0], title: 'Tredje' }];
  assert.equal(watchLinks(many).length, WATCH_MAX);
  const known = id => channels.includes(id);
  assert.deepEqual(watchLinks([{ ...ok[0], channel: 'youtube' }, ok[1]], known), [ok[1]]);
  assert.deepEqual(watchLinks([{ ...ok[0], url: 'javascript:alert(1)' }, { ...ok[0], title: ' ' }, null, 'x']), []);
  assert.deepEqual(watchLinks(undefined), []);
});

test('kontrolldatumet skrivs på sidans språk, och ett ogiltigt datum ger ingen rad', () => {
  assert.equal(checkedDate('2026-12-10', 'sv'), '10 december 2026');
  assert.equal(checkedDate('2026-12-10', 'en'), '10 December 2026');
  for (const bad of ['2026-02-30', '10/12/2026', '', undefined]) assert.equal(checkedDate(bad, 'sv'), '');
});

test('fixturens filmtips följer reglerna från #2619 (kanal i listan, svenska först, högst två)', () => {
  for (const e of fixture.events) {
    assert.ok(e.watch.length <= WATCH_MAX, e.id);
    for (const v of e.watch) {
      assert.ok(channels.includes(v.channel), `${e.id}: ${v.channel}`);
      assert.ok(isWatchUrl(v.url) && new URL(v.url).hostname.endsWith('example.org'), `${e.id}: bara påhittade adresser i testdata`);
      assert.match(v.checked, /^\d{4}-\d{2}-\d{2}$/);
    }
    const sv = e.watch.findIndex(v => v.lang.split('-')[0] === 'sv');
    assert.ok(sv <= 0, `${e.id}: svenska först`);
  }
});

test('varje godkänd kanal och filmtipsens texter finns på alla fem språken', () => {
  const keys = ['watch.label', 'watch.link', 'watch.tip', 'watch.checked', 'watch.notSource', ...channels.map(c => `watch.channel.${c}`)];
  for (const [lang, dict] of Object.entries(ui)) {
    for (const key of keys) assert.equal(typeof dict[key], 'string', `${lang}: ${key}`);
    assert.match(dict['watch.tip'], /\{channel\}/, lang);
    assert.match(dict['watch.checked'], /\{date\}/, lang);
  }
});
