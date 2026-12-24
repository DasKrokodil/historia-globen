import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const doc = JSON.parse(fs.readFileSync(new URL('../data/prova-latin.json', import.meta.url), 'utf8'));
const sv = JSON.parse(fs.readFileSync(new URL('../data/ui/sv.json', import.meta.url), 'utf8'));

test('varje latinskt ord har en ordbokssida och pekar på texter som finns', () => {
  for (const o of doc.ord) {
    assert.match(o.url, /^https:\/\/en\.wiktionary\.org\/wiki\/\S+#Latin$/);
    for (const k of o.keys) assert.ok(k in sv, `okänd nyckel ${k}`);
  }
});
