// #4344 (T-25), följd upp efter menyn i två nivåer (#4261): Om projektet/Om källorna hänvisar till Skicka förslag (namnet sedan #4355; filens namn är kvar från #4344).
// Knappen #btn-feedback ligger i gruppen Dela (data-group="share") i menyn Meny (#more-menu), inte i Hjälp och inte
// i den gamla Mer-menyn. Hänvisningen ska nämna knappens namn, menyns namn (top.menu) och gruppens namn (menu.share),
// på alla fem språk. Kör: node --test tests/lamna-forslag-hanvisning.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const rot = new URL('../', import.meta.url);
const lasa = sokvag => readFileSync(new URL(sokvag, rot), 'utf8');
const SPRAK = ['sv', 'en', 'de', 'es', 'fr'];
const ui = Object.fromEntries(SPRAK.map(l => [l, JSON.parse(lasa(`data/ui/${l}.json`))]));
const html = lasa('index.html');

test('Skicka förslag-knappen ligger i gruppen Dela i menyn Meny och använder nyckeln help.feedbackBtn', () => {
  const meny = html.slice(html.indexOf('id="more-menu"'));
  assert.ok(meny.length < html.length, 'more-menu ska finnas');
  const grupp = meny.indexOf('data-group="share"');
  assert.ok(grupp > 0, 'gruppen data-group="share" ska finnas i menyn');
  const knapp = meny.indexOf('id="btn-feedback"');
  assert.ok(knapp > grupp, 'btn-feedback ska ligga efter share-gruppens början');
  // Ingen annan grupp får börja mellan gruppen Dela och knappen.
  assert.ok(!meny.slice(grupp + 1, knapp).includes('class="menu-group"'), 'btn-feedback ska ligga i gruppen Dela, inte i en senare grupp');
  assert.match(meny.slice(knapp, knapp + 400), /data-i18n="help\.feedbackBtn"/);
  assert.match(meny.slice(grupp, grupp + 400), /data-i18n="menu\.share"/);
  assert.match(html.slice(html.indexOf('id="more-toggle"'), html.indexOf('id="more-toggle"') + 400), /data-i18n="top\.menu"/);
});

for (const l of SPRAK) {
  test(`${l}: sources.urval.p5 nämner knappnamnet, menyn Meny och gruppen Dela, inte Hjälp eller Mer`, () => {
    const text = ui[l]['sources.urval.p5'];
    const knapp = ui[l]['help.feedbackBtn'];
    const meny = ui[l]['top.menu'];
    const grupp = ui[l]['menu.share'];
    assert.ok(text.includes(knapp), `${l}: texten ska nämna "${knapp}"`);
    const efter = text.slice(text.indexOf(knapp) + knapp.length).split(/[.!?]\s/)[0];
    assert.ok(efter.includes(meny), `${l}: efter "${knapp}" ska "${meny}" stå, fick "${efter}"`);
    assert.ok(efter.includes(grupp), `${l}: efter "${knapp}" ska "${grupp}" stå, fick "${efter}"`);
    assert.ok(efter.indexOf(meny) < efter.indexOf(grupp), `${l}: menyn "${meny}" ska nämnas före gruppen "${grupp}"`);
    assert.ok(!efter.toLowerCase().includes(ui[l]['top.help'].toLowerCase()), `${l}: hänvisningen får inte peka på Hjälp`);
    assert.ok(!/Mer-menyn|More menu|der Hilfe|menú «Más»|menu « Plus »|in Help|en la Ayuda|dans l’aide/.test(text), `${l}: gammal hänvisning kvar`);
  });
}

test('reservtexten i index.html är samma som sv.json', () => {
  assert.ok(html.includes(`>${ui.sv['sources.urval.p5']}</p>`));
  assert.ok(!html.includes('Lämna förslag i Hjälp'));
  assert.ok(!html.includes('Mer-menyn'));
});
