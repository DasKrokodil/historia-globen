// Animationen om Challenger 1986 (#4739): kommissionens tid och höjd. Egen fil, så att grenar med nya animationer inte krockar.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const animationer = las('data/moments.json').moments.filter(m => m.type === 'animation');

test('Challenger 1986: kommissionens tid och höjd, talen i texten går att räkna fram, och ingen klocka räknar mot olyckan', () => {
  const m = animationer.find(x => x.event === 'challenger-olyckan-1986'), { rows, play } = las(m.track), [sek, hojd] = rows.at(-1);
  assert.equal(sek, 73); assert.ok(Math.abs(hojd - 46000 * 0.3048) < 50); // 46 000 fot
  assert.ok(m.steps[4].text.sv.includes(`${sek} sekunder`) && m.steps[4].text.sv.includes(`${hojd / 1000} kilometer`));
  assert.equal(Math.round(sek / ((play[1] - play[0]) / 1000)), 8); assert.ok(m.caption.sv.includes('åtta gånger'));
  assert.ok(m.steps[2].at <= play[0] && m.steps[4].at === play[1] && m.steps.at(-1).at > play[1]);
  for (const l of ['sv', 'en', 'de', 'es', 'fr']) for (const namn of ['Scobee', 'Smith', 'Onizuka', 'Resnik', 'McNair', 'Jarvis', 'McAuliffe']) assert.ok(m.steps.at(-1).text[l].includes(namn), `${l}: ${namn}`);
  assert.match(fs.readFileSync(new URL('../js/animationer/uppfart.js', import.meta.url), 'utf8'), /return dag;/); // rutan visar bara datumet
});

test('Knappen på kortet säger inte Spela efter en animation med tragedy', () => {
  assert.match(fs.readFileSync(new URL('../js/animationer.js', import.meta.url), 'utf8'), /refreshMoment\(e, \{[^}]*tragedy:/);
});
