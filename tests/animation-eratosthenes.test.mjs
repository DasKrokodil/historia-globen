// Animationen av Eratosthenes mätning (#4739): vinkeln, sträckorna och varvet är källans tal.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { pinnen, vinkel } from '../js/animationer/bana.js';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const animationer = las('data/moments.json').moments.filter(m => m.type === 'animation');
const byId = Object.fromEntries(las('data/events.json').events.map(e => [e.id, e]));

test('Eratosthenes: vinkeln, sträckorna och varvet är Kleomedes tal, och strålen går genom pinnens topp', async () => {
  const post = animationer.find(m => m.event === 'eratosthenes-mater-jordens-omkrets'), { rows: [syene, alexandria], exaggerate } = las(post.track), sv = post.steps.map(s => s.text.sv.replaceAll('\u00a0', ' '));
  assert.deepEqual([syene.slice(2), alexandria.slice(2)], [[0, 0], [50, 5000]]);
  assert.ok(sv.at(-1).includes('5 000 stadier') && sv.at(-1).includes('250 000 stadier') && sv[2].includes('förstorad'));
  assert.match(post.caption.sv, /Kleomedes.*långt senare.*förlorad.*tre och en halv.*Ingen vet hur lång/);
  assert.equal(exaggerate, 3.5);
  assert.ok(vinkel([alexandria[1], alexandria[0]], byId[post.event].location.coordinates) * 6371 < 10);
  for (const gg of [1, exaggerate]) {
    const v = gg * 2 * Math.PI / 50, { fot, topp, skugga: slut } = pinnen(v, 22, 11);
    assert.ok(Math.abs(Math.hypot(...fot) - 22) < 1e-9 && Math.abs(Math.hypot(...slut) - 22) < 1e-9); // foten och skuggans slut ligger på marken
    assert.equal(slut[0], topp[0]); // den lodräta strålen genom toppen
    assert.ok(slut[0] < fot[0]);    // skuggan faller bort från platsen där solen står rakt över
    assert.ok(Math.abs(Math.atan2(fot[0] - topp[0], topp[1] - fot[1]) - v) < 1e-9); // vinkeln vid toppen är lika stor som vid jordens mitt
  }
  const kod = fs.readFileSync(new URL('../js/animationer/skugga.js', import.meta.url), 'utf8');
  assert.deepEqual(post.steps.slice(1).map(s => s.at), ['stralar', 'skugga', 'krymp'].map(k => Number(kod.match(new RegExp(`${k}: (\\d+)`))[1])));
});
