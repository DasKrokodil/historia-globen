// Förvarning före känsligt innehåll (#4183): fältet contentWarning på turer och teman pekar på en text i alla fem språkfiler,
// och förvarningen är datastyrd (ingen kod nämner ett enskilt tur- eller tema-id).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const json = p => JSON.parse(fs.readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const LANGS = ['sv', 'en', 'de', 'es', 'fr'];

const warned = [
  ...json('data/turer/index.json').tours.map(id => ({ kind: 'tur', id, key: json(`data/turer/${id}.json`).contentWarning })),
  ...json('data/teman.json').themes.map(th => ({ kind: 'tema', id: th.id, key: th.contentWarning })),
].filter(x => x.key != null);

test('Förintelsen har förvarning på både turen och temat', () => {
  assert.deepEqual(warned.map(x => `${x.kind}:${x.id}:${x.key}`).sort(), ['tema:forintelsen:forintelsen', 'tur:forintelsen:forintelsen']);
});

test('varje contentWarning har text i alla fem språken, och gränssnittets knappar och rubrik finns', () => {
  for (const lang of LANGS) {
    const ui = json(`data/ui/${lang}.json`);
    for (const key of ['warning.title', 'warning.continue', 'warning.back']) assert.ok(ui[key]?.trim(), `${lang}: ${key} saknas`);
    for (const { key } of warned) assert.ok(ui[`warning.${key}`]?.trim().length > 20, `${lang}: warning.${key} saknas`);
  }
});

test('nyckeln följer mönstret i schemat', () => {
  for (const { key } of warned) assert.match(key, /^[a-z0-9-]+$/);
});

test('koden är datastyrd: inget tur- eller tema-id står i förvarningens kod', () => {
  for (const f of ['js/ui/content-warning.js']) assert.ok(!/forintelsen/i.test(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8').replace(/\/\/.*$/gm, '')), f);
});
