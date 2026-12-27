// Midway i 3D (js/animationer/sjoslag.js, #4904 och #4925): texterna och klockan, och att försöksflaggan krig3d är borta.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const las = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), json = f => JSON.parse(las(f));
const SPRAK = ['sv', 'en', 'de', 'es', 'fr'], poster = json('data/moments.json').moments.filter(m => m.event === 'slaget-vid-midway' && m.type === 'animation');

test('Midway: en enda animation, i 3D, med fem steg, klocka och skylt på alla språk', () => {
  assert.equal(poster.length, 1);
  const [post] = poster, { times, places, source } = json(post.track);
  assert.equal(post.scene, 'sjoslag');
  assert.equal(post.tragedy, true);
  assert.equal(post.steps.length, 5); // en scen per steg och sluttexten
  for (const falt of [post.caption, places[0].name, ...post.steps.map(s => s.text), ...times.map(s => s.text)]) assert.ok(SPRAK.every(l => falt[l]?.trim()), JSON.stringify(falt));
  assert.deepEqual(times.map(s => s.at), post.steps.map(s => s.at)); // klockan och texten byts samtidigt
  assert.ok(post.sources.includes(source));
  assert.match(post.steps.at(-1).text.sv, /3\s057 japaner och 307 amerikaner/); // utgången för båda sidor
});

test('Midway: försöksflaggan krig3d och dess fil är borta', () => {
  assert.ok(!fs.existsSync(new URL('../data/prova-krig3d.json', import.meta.url)));
  for (const f of ['js/animationer.js', 'scripts/build-site.sh', 'docs/animationer.md']) assert.ok(!las(f).includes('krig3d'), f);
});
