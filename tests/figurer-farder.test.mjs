// 3D-figurerna till ruttanimationerna (#4904): varje form har en händelse, står i schemat och har sina källor i beslutsfilen.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const las = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const former = [...las('js/figurer-farder.js').matchAll(/^ {2}'?([a-z0-9-]+)'?\((?:fig|ut)\) \{/gm)].map(m => m[1]);

test('varje färdfigur hör till en händelse med en animation och står i schemat och beslutsfilen', () => {
  assert.ok(former.length >= 4);
  const { events } = JSON.parse(las('data/events.json')), { moments } = JSON.parse(las('data/moments.json'));
  const schema = las('schemas/event.schema.json'), beslut = las('docs/beslut/2026-12-25-figurer-farder.md');
  for (const form of former) {
    const rad = beslut.split('\n').find(r => r.startsWith('|') && r.includes(`\`${form}\``));
    assert.match(rad ?? '', /https:\/\//, `${form} saknar källa i beslutsfilen`);
    if (rad.includes('bara i animationen')) continue; // det andra fartyget i en animation med två
    assert.ok(schema.includes(`"${form}"`), `${form} saknas i schemat`);
    const traffar = events.filter(e => e.figure === form);
    assert.ok(traffar.length, `${form} har ingen händelse`);
    for (const e of traffar) assert.ok(moments.some(m => m.event === e.id && m.type === 'animation'), `${e.id} har ingen animation`);
  }
});

test('figurerna i rutterna finns: varje namn i figures har en byggare i scenen eller en siluett, och en färdfigur finns i FARDER', () => {
  const rutt = las('js/animationer/rutt.js'), tabell = rutt.slice(rutt.indexOf('const FIGURER_3D = {')), dar = new Set([...tabell.slice(0, tabell.indexOf('\n};')).matchAll(/^ {2}'?([a-z0-9-]+)'?: \{ bygg/gm)].map(m => m[1]));
  const siluetter = new Set([...rutt.slice(rutt.indexOf('const SILUETTER = {'), rutt.indexOf('\n};')).matchAll(/^ {2}([a-z]+): \[/gm)].map(m => m[1]));
  for (const fil of fs.readdirSync(new URL('../data/animationer', import.meta.url))) for (const f of JSON.parse(las(`data/animationer/${fil}`)).figures ?? []) assert.ok(dar.has(f) || siluetter.has(f), `${fil}: ${f} går inte att rita`);
  for (const f of dar) if (tabell.includes(`fard('${f}')`)) assert.ok(former.includes(f), `${f} saknas i FARDER`);
});
