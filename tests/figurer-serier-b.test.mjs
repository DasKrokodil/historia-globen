// Figurerna till serierna och samtidigheten, andra halvan (#4904): varje form har en händelse, står i schemat och i beslutsfilen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const las = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const former = [...las('js/figurer-serier-b.js').matchAll(/^ {4}'?([a-z0-9-]+)'?\(fig\) \{/gm)].map(m => m[1]);
const { events } = JSON.parse(las('data/events.json'));

test('varje form används av exakt en händelse, som har en animation och står i beslutsfilen', () => {
  const beslut = las('docs/beslut/2026-12-25-figurer-serier-b-4904.md'), schema = las('schemas/event.schema.json');
  const animerade = new Set(JSON.parse(las('data/moments.json')).moments.filter(m => ['serie', 'samtidighet'].includes(m.scene)).map(m => m.event));
  assert.ok(former.length >= 4);
  for (const form of former) {
    const traffar = events.filter(e => e.figure === form);
    assert.equal(traffar.length, 1, form);
    assert.ok(animerade.has(traffar[0].id), `${traffar[0].id} har ingen animation`);
    assert.ok(schema.includes(`"${form}"`), `${form} saknas i schemat`);
    assert.ok(beslut.includes(`| \`${form}\` | \`${traffar[0].id}\` |`), `${form} saknas i beslutsfilen`);
  }
});

test('i samtidigheten har varje animation minst två figurer att jämföra', () => {
  const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
  const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));
  for (const id of ['angkor-wat', 'mohenjo-daro', 'la-cumparsita-1916']) {
    const post = las('data/moments.json').moments.find(m => m.event === id);
    assert.equal(post.scene, 'samtidighet');
    assert.ok(byId[id].figure && post.events.filter(e => byId[e].figure).length >= 2, id);
  }
});
