// 3D-figurerna till animationerna om rymd och teknik (#4904): varje händelse har en form som finns, och Challenger visas aldrig vid olyckan.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const las = f => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
const kod = las('js/figurer-rymd-och-teknik.js'), [fria, stilla] = kod.split('export function rymdOchTeknik');
const former = text => [...text.matchAll(/^ {2,4}'?([a-z-]+)'?(?:\(fig\) \{|: FRIA\[)/gm)].map(m => m[1]);
const { events } = JSON.parse(las('data/events.json')), { moments } = JSON.parse(las('data/moments.json'));

test('händelserna i animationerna har en figur som scenen känner till', () => {
  const steg = moments.find(m => m.event === 'sputnik' && m.type === 'animation').steps.map(s => s.event).filter(Boolean);
  for (const id of ['goddards-raket-auburn-1926', 'challenger-olyckan-1986', 'marconis-radiosignal-over-atlanten-1901', 'apollo-11', 'justinianska-pesten-541', 'cai-lun-papper', ...steg]) {
    const { figure } = events.find(e => e.id === id);
    assert.ok(former(fria).includes(figure) || (figure === 'paper-sheets' && las('js/figurer-omgang8.js').includes("'paper-sheets'(fig)") && las('js/animationer/spridning.js').includes("omgang8['paper-sheets'](g)")), `${id}: ${figure}`); // papperet ligger i åttonde omgången
  }
});

test('de stilla formerna finns i schemat och används av exakt en händelse', () => {
  const schema = las('schemas/event.schema.json');
  assert.equal(former(stilla).length, 5);
  for (const form of former(stilla)) {
    assert.ok(schema.includes(`"${form}"`), form);
    assert.equal(events.filter(e => e.figure === form).length, 1, form);
  }
});

test('Challenger: farkosten är borta innan texten berättar om felet', () => {
  const post = moments.find(m => m.event === 'challenger-olyckan-1986'), { play: [fran, till] } = JSON.parse(las(post.track));
  const borta = Number(las('js/animationer/uppfart.js').match(/const BORTA = \[[\d.]+, ([\d.]+)\]/)[1]);
  const start = post.steps.findIndex(s => s.at <= fran && s.at > fran - 2000); // steget då den lyfter
  assert.ok(start > 0 && fran + (till - fran) * borta < post.steps[start + 1].at);
});
