// Animationen av Spanska sjukan 1918 (#4739, docs/animationer.md): platserna har källans månader och ursprunget är bara föreslaget
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const las = f => JSON.parse(fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8'));
const animationer = las('data/moments.json').moments.filter(m => m.type === 'animation');

test('Spanska sjukan: ursprunget är föreslaget, inte utpekat, och platserna har källans månader', () => {
  const m = animationer.find(x => x.event === 'spanska-sjukan'), { rows, places, start } = las(m.track);
  assert.equal(start.slice(0, 7), '1918-01');
  assert.deepEqual(places.filter(p => rows[p.row][5]).map(p => p.name.sv), ['Norra Kina?', 'Österrike?', 'Étaples?', 'Kansas?']);
  const manad = namn => Math.floor(rows[places.find(p => p.name.sv === namn).row][0]) + 1;
  assert.deepEqual(['Frankrike', 'Indien', 'Boston', 'Freetown', 'Sydafrika', 'Lima', 'Nairobi'].map(manad), [4, 5, 8, 8, 9, 11, 11]);
  for (const r of rows) assert.ok(r[3] === -1 || (rows[r[3]][0] < r[0] && !rows[r[3]][5] && !r[5]), String(r));
  assert.match(m.steps[0].text.sv, /okänt/);
  for (const l of ['sv', 'en', 'de', 'es', 'fr']) assert.ok(!m.steps.some(s => /miljon|million|Million|millón/i.test(s.text[l]))); // inga dödstal i rutan
  for (const [l, ord] of Object.entries({ sv: 'tragedi', en: 'tragedy', de: 'Tragödie', es: 'tragedia', fr: 'tragédie' })) assert.ok(m.steps.at(-1).text[l].includes(ord), l);
});
