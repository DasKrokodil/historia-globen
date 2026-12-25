// Försöket Midway i 3D (#4904): texterna i data/prova-krig3d.json, och att den vanliga animationen är orörd.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const las = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'), json = f => JSON.parse(las(f));
const SPRAK = ['sv', 'en', 'de', 'es', 'fr'], post = json('data/prova-krig3d.json').moments[0], vanlig = json('data/moments.json').moments.find(m => m.event === 'slaget-vid-midway' && m.type === 'animation');

test('krig3d: alla fem språken, fem steg i ordning, källor som finns och samma sluttext som den vanliga animationen', () => {
  for (const falt of [post.caption, post.placeLabel, ...post.steps.map(s => s.text), ...post.times.map(s => s.text)]) assert.ok(SPRAK.every(l => falt[l]?.trim()), JSON.stringify(falt));
  for (const lista of [post.steps, post.times]) { const at = lista.map(s => s.at); assert.equal(at[0], 0); assert.ok(at.every((v, i) => !i || v > at[i - 1]) && at.at(-1) < post.duration); }
  assert.deepEqual(post.times.map(s => s.at), post.steps.map(s => s.at)); // klockan och texten byts samtidigt
  assert.equal(post.steps.length, 5); // scenen sjoslag har en scen per steg och sluttexten
  const kallor = new Set(json('data/sources.json').sources.map(k => k.id));
  assert.ok(post.sources.length && post.sources.every(id => kallor.has(id)));
  assert.deepEqual(post.steps.at(-1).text, vanlig.steps.at(-1).text);
  assert.equal(post.tragedy, true);
});

test('krig3d: utan flaggan är Midway den vanliga skissen, och filen hämtas bara med den', () => {
  assert.equal(vanlig.scene, 'strid');
  assert.match(las('js/animationer.js'), /if \(isProva\('krig3d'\)\) \{\s+const prov = await loadTrack\('data\/prova-krig3d\.json'\)/);
  assert.ok(!/PA_PA_DEV = \[[^\]]*krig3d/.test(las('js/prova.js')));
  assert.match(las('scripts/build-site.sh'), /copy data\/prova-krig3d\.json/);
});
