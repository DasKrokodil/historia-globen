// #4344 (T-25): Om projektet/Om källorna hänvisar till Lämna förslag. Knappen ligger i Mer-menyn (index.html,
// #btn-feedback i #extra-menu), inte i Hjälp. Hänvisningen ska använda knappens namn och Mer-menyns namn, på alla fem språk.
// Kör: node --test tests/lamna-forslag-hanvisning.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const rot = new URL('../', import.meta.url);
const lasa = sokvag => readFileSync(new URL(sokvag, rot), 'utf8');
const SPRAK = ['sv', 'en', 'de', 'es', 'fr'];
const ui = Object.fromEntries(SPRAK.map(l => [l, JSON.parse(lasa(`data/ui/${l}.json`))]));
const html = lasa('index.html');

test('Lämna förslag-knappen ligger i Mer-menyn och använder nyckeln help.feedbackBtn', () => {
  const meny = html.slice(html.indexOf('id="extra-menu"'));
  const knapp = meny.indexOf('id="btn-feedback"');
  assert.ok(knapp > 0, 'btn-feedback ska finnas i extra-menu');
  assert.match(meny.slice(knapp, knapp + 400), /data-i18n="help\.feedbackBtn"/);
  assert.match(html.slice(html.indexOf('id="btn-more"'), html.indexOf('id="btn-more"') + 400), /data-i18n="top\.more"/);
});

for (const l of SPRAK) {
  test(`${l}: sources.urval.p5 nämner knappnamnet och Mer-menyn, inte Hjälp`, () => {
    const text = ui[l]['sources.urval.p5'];
    const knapp = ui[l]['help.feedbackBtn'];
    const mer = ui[l]['top.more'];
    const hjalp = ui[l]['top.help'];
    assert.ok(text.includes(knapp), `${l}: texten ska nämna "${knapp}"`);
    const efter = text.slice(text.indexOf(knapp) + knapp.length).split(/[.!?]\s/)[0];
    assert.ok(efter.includes(mer), `${l}: efter "${knapp}" ska "${mer}" stå, fick "${efter}"`);
    assert.ok(!efter.toLowerCase().includes(hjalp.toLowerCase()), `${l}: hänvisningen får inte peka på "${hjalp}"`);
    assert.ok(!/in Help|in der Hilfe|en la Ayuda|dans l’aide/.test(text), `${l}: gammal hänvisning kvar`);
  });
}

test('reservtexten i index.html är samma som sv.json', () => {
  assert.ok(html.includes(`>${ui.sv['sources.urval.p5']}</p>`));
  assert.ok(!html.includes('Lämna förslag i Hjälp'));
});
