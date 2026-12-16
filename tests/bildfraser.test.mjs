import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const read = file => JSON.parse(readFileSync(new URL('../' + file, import.meta.url), 'utf8'));
const langs = ['sv', 'en', 'de', 'es', 'fr'];
const fixed = /^(?:Okänd(?:a)?\b|Fotograf okänd|AI-genererad med ChatGPT|Inga kända restriktioner|Fotografen namnges inte|Upphovsperson anges inte)/u;

test('bildfraser i händelser och turer har fem språk, med svenska i licensregistret (#2054)', () => {
  const manifest = read('images/licenses.json');
  const events = new Map(manifest.images.map(x => [x.eventId, x]));
  const steps = new Map(manifest.tourImages.map(x => [x.tourId + '/' + x.stepId, x]));
  for (const dir of ['handelser', 'turer']) {
    for (const file of readdirSync(new URL('../data/' + dir, import.meta.url)).filter(s => s.endsWith('.json'))) {
      const doc = read('data/' + dir + '/' + file);
      for (const item of doc.events ?? doc.steps ?? []) {
        if (!item.image) continue;
        const entry = doc.steps ? steps.get(doc.id + '/' + item.id) : events.get(item.id);
        for (const field of ['credit', 'license']) {
          const value = item.image[field];
          const where = file + '/' + item.id + '/' + field;
          if (typeof value === 'string') {
            assert.doesNotMatch(value, fixed, where);
            assert.notEqual(value, 'Public domain', where);
            assert.equal(value, entry[field], where);
          } else {
            for (const lang of langs) {
              assert.ok(typeof value[lang] === 'string' && value[lang].trim(), where + '/' + lang);
              if (lang !== 'sv') assert.doesNotMatch(value[lang], fixed, where + '/' + lang);
            }
            assert.equal(value.sv, entry[field], where);
          }
        }
      }
    }
  }
});
